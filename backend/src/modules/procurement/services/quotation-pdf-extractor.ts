import { PDFParse } from 'pdf-parse';

// Best-effort auto-extraction of a supplier quotation PDF into a
// draft the user reviews and completes before saving. There is no
// AI/OCR step here — this only reads the PDF's text layer (a
// scanned image PDF with no embedded text will yield nothing) and
// applies the same kind of flexible, header/keyword-driven
// heuristics the Excel importers use elsewhere in this module. It
// is deliberately conservative: when a value can't be confidently
// located it is left blank rather than guessed, since every field
// is fully editable by the user afterwards anyway.

const ARABIC_INDIC_DIGITS = '٠١٢٣٤٥٦٧٨٩';

function westernizeDigits(raw: string): string {
  return raw.replace(
    /[٠-٩]/g,
    (digit) =>
      String(ARABIC_INDIC_DIGITS.indexOf(digit)),
  );
}

function parseNumberToken(
  raw: string,
): number | undefined {
  const cleaned = westernizeDigits(raw)
    .replace(/,/g, '')
    .replace(/[^\d.\-]/g, '');

  if (!cleaned || cleaned === '-') {
    return undefined;
  }

  const value = Number(cleaned);

  return Number.isFinite(value)
    ? value
    : undefined;
}

// A token "looks numeric" only when it's a plain number (optionally
// with thousand-separator commas and a decimal point) once
// Arabic-Indic digits are converted — deliberately strict, since a
// looser match (e.g. allowing a letter prefix for "SAR 1,200") also
// catches unit abbreviations like "M3" or "KG" and corrupts the
// column split.
function looksNumeric(token: string): boolean {
  const westernized = westernizeDigits(
    token,
  ).trim();

  return /^-?\d[\d,]*(\.\d+)?$/.test(
    westernized,
  );
}

// A short, letters-containing token sitting where a unit column
// would be (TON, BAG, M3, قطعة...). Never pure digits — those are a
// quantity, not a unit.
function looksLikeUnit(token: string): boolean {
  return (
    token.length <= 8 &&
    /[A-Za-z؀-ۿ]/.test(token) &&
    /^[A-Za-z0-9؀-ۿ²³.]+$/.test(
      token,
    )
  );
}

const SUMMARY_LINE_START =
  /^(sub\s*total|grand\s*total|total|vat|tax|discount|net\s*amount|الإجمالي|الاجمالي|الضريبة|الخصم|الصافي|المجموع)\b/i;

const DATE_PATTERN =
  /\b(\d{1,2}[\/\-.]\d{1,2}[\/\-.]\d{2,4}|\d{4}[\/\-.]\d{1,2}[\/\-.]\d{1,2})\b/;

function findDateNear(
  lines: string[],
  keywords: RegExp,
): string | undefined {
  for (const line of lines) {
    if (
      keywords.test(line) &&
      DATE_PATTERN.test(line)
    ) {
      const match = line.match(DATE_PATTERN);

      if (match) {
        return normalizeDate(match[1]);
      }
    }
  }

  return undefined;
}

function normalizeDate(
  raw: string,
): string | undefined {
  const westernized = westernizeDigits(
    raw,
  ).replace(/[.\-]/g, '/');

  const parts = westernized
    .split('/')
    .map((p) => p.trim());

  if (parts.length !== 3) {
    return undefined;
  }

  let [a, b, c] = parts;

  // yyyy/mm/dd already
  if (a.length === 4) {
    const date = new Date(
      `${a}-${b.padStart(2, '0')}-${c.padStart(2, '0')}`,
    );

    return Number.isNaN(date.getTime())
      ? undefined
      : date.toISOString();
  }

  // dd/mm/yyyy (the common convention on regional documents)
  if (c.length === 2) {
    c = `20${c}`;
  }

  const date = new Date(
    `${c}-${b.padStart(2, '0')}-${a.padStart(2, '0')}`,
  );

  return Number.isNaN(date.getTime())
    ? undefined
    : date.toISOString();
}

export type ExtractedQuotationLineItem = {
  description: string;
  unit?: string;
  quantity?: number;
  unitPrice?: number;
  totalPrice?: number;
};

export type ExtractedQuotationDraft = {
  quotationNumber?: string;
  quotationDate?: string;
  validUntil?: string;
  deliveryDays?: number;
  supplierNameGuess?: string;
  matchedSupplierId?: string;
  lineItems: ExtractedQuotationLineItem[];
  textPreview: string;
};

export async function extractQuotationDraft(
  fileBuffer: Buffer,
  existingSuppliers: {
    id: string;
    name: string;
  }[],
): Promise<ExtractedQuotationDraft> {
  const parser = new PDFParse({
    data: fileBuffer,
  });

  let text: string;

  try {
    const result = await parser.getText();
    text = result.text ?? '';
  } finally {
    await parser.destroy();
  }

  const lines = text
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  // ---- Header fields ----

  const numberMatch = text.match(
    /(?:quotation|quote|offer)\s*(?:no\.?|number|#)?\s*[:\-]?\s*([A-Za-z0-9\-\/]{3,})/i,
  );

  const arabicNumberMatch = text.match(
    /(?:رقم\s*(?:العرض|عرض\s*السعر))\s*[:\-]?\s*([A-Za-z0-9\-\/٠-٩]{2,})/,
  );

  const quotationNumber =
    numberMatch?.[1] ??
    arabicNumberMatch?.[1] ??
    undefined;

  const quotationDate = findDateNear(
    lines,
    /date|تاريخ/i,
  );

  const validUntil = findDateNear(
    lines,
    /valid|expiry|صالح|سريان/i,
  );

  const deliveryMatch = text.match(
    /(?:delivery|lead\s*time|تسليم)[^\d]{0,15}(\d{1,3})\s*(?:day|days|يوم)/i,
  );

  const deliveryDays = deliveryMatch
    ? Number(deliveryMatch[1])
    : undefined;

  // Supplier name guess: the first line that isn't a label/date/
  // number line and isn't tiny — quotation letterheads almost
  // always put the company name in the first few lines.
  const supplierLabelMatch = text.match(
    /(?:supplier|vendor|company|from|المورد|الشركة)\s*[:\-]\s*(.+)/i,
  );

  let supplierNameGuess =
    supplierLabelMatch?.[1]?.trim();

  if (!supplierNameGuess) {
    supplierNameGuess = lines
      .slice(0, 5)
      .find(
        (l) =>
          l.length >= 4 &&
          l.length <= 80 &&
          !DATE_PATTERN.test(l) &&
          !/quotation|quote|offer|عرض/i.test(
            l,
          ),
      );
  }

  let matchedSupplierId: string | undefined;

  if (supplierNameGuess) {
    const needle = supplierNameGuess
      .toLowerCase()
      .trim();

    const match = existingSuppliers.find(
      (s) =>
        needle.includes(
          s.name.toLowerCase().trim(),
        ) ||
        s.name
          .toLowerCase()
          .trim()
          .includes(needle),
    );

    matchedSupplierId = match?.id;
  }

  // ---- Line items ----
  // pdf-parse's text extraction does not reliably preserve wide
  // column gaps as multiple spaces (real-world tables often come
  // back single-space-separated, the same as running text), so
  // every line is tokenized uniformly on whitespace and the numeric
  // columns are recovered from the right: the rightmost numeric
  // run is trimmed off first (line total, then unit price working
  // right to left), then the token just before it is checked for a
  // unit (TON, BAG, م3...), and the token before *that* is
  // recovered as quantity if it's numeric — the conventional
  // Description → Qty → Unit → Unit Price → Total column order.

  const lineItems: ExtractedQuotationLineItem[] =
    [];

  for (const line of lines) {
    if (SUMMARY_LINE_START.test(line)) {
      continue;
    }

    const tokens = line
      .split(/\s+/)
      .map((t) => t.trim())
      .filter((t) => t.length > 0);

    if (tokens.length < 2) {
      continue;
    }

    const numericTail: number[] = [];
    let cursor = tokens.length - 1;

    while (
      cursor >= 0 &&
      looksNumeric(tokens[cursor]) &&
      numericTail.length < 3
    ) {
      const parsed = parseNumberToken(
        tokens[cursor],
      );

      if (parsed === undefined) {
        break;
      }

      numericTail.unshift(parsed);
      cursor -= 1;
    }

    if (numericTail.length === 0) {
      continue;
    }

    let unit: string | undefined;

    // A unit column, if present, sits right before the numeric run.
    if (
      cursor >= 0 &&
      looksLikeUnit(tokens[cursor])
    ) {
      unit = tokens[cursor];
      cursor -= 1;
    }

    // With at most a total + unit price already captured, a bare
    // numeric token right before the unit/prices is the quantity
    // that got separated from them by the unit column.
    if (
      numericTail.length < 3 &&
      cursor >= 0 &&
      looksNumeric(tokens[cursor])
    ) {
      const parsed = parseNumberToken(
        tokens[cursor],
      );

      if (parsed !== undefined) {
        numericTail.unshift(parsed);
        cursor -= 1;
      }
    }

    const description = tokens
      .slice(0, cursor + 1)
      .join(' ')
      .trim();

    if (description.length < 3) {
      continue;
    }

    let quantity: number | undefined;
    let unitPrice: number | undefined;
    let totalPrice: number | undefined;

    if (numericTail.length === 1) {
      totalPrice = numericTail[0];
    } else if (numericTail.length === 2) {
      [unitPrice, totalPrice] = numericTail;
    } else {
      [quantity, unitPrice, totalPrice] =
        numericTail;
    }

    lineItems.push({
      description,
      unit,
      quantity,
      unitPrice,
      totalPrice,
    });

    // A quotation PDF is rarely more than a couple hundred priced
    // rows — this just bounds pathological input.
    if (lineItems.length >= 200) {
      break;
    }
  }

  return {
    quotationNumber,
    quotationDate,
    validUntil,
    deliveryDays,
    supplierNameGuess,
    matchedSupplierId,
    lineItems,
    textPreview: text.slice(0, 2000),
  };
}
