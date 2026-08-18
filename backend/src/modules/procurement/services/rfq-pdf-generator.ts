import { existsSync } from 'fs';

import { join } from 'path';

// None of these publish (or correctly declare) an ESM default
// export — each is `module.exports = fn`/`= class` with no interop
// shim — so a typed default import silently resolves to the wrong
// thing at runtime. Plain `require` sidesteps that.
// eslint-disable-next-line @typescript-eslint/no-var-requires
const PDFDocument = require('pdfkit');

// eslint-disable-next-line @typescript-eslint/no-var-requires
const arabicReshaper = require('arabic-reshaper');

// `process.cwd()` rather than a `__dirname` climb — the app is
// always started from the `backend/` project root (see the same
// convention for `uploads/` in main.ts), and a `__dirname`-relative
// path would need a different number of `../` depending on whether
// this runs from `src/` (ts-node) or `dist/src/` (compiled).
const ASSETS_DIR = join(process.cwd(), 'assets');

const ARABIC_FONT_PATH = join(
  ASSETS_DIR,
  'fonts/Amiri-Regular.ttf',
);

// Drop a file at one of these paths (any image pdfkit can decode —
// PNG or JPEG) to have it appear on every generated RFQ automatically,
// no code change needed.
function findAsset(
  baseNames: string[],
): string | undefined {
  for (const name of baseNames) {
    const full = join(ASSETS_DIR, name);

    if (existsSync(full)) {
      return full;
    }
  }

  return undefined;
}

const findLogoPath = () =>
  findAsset([
    'company-logo.png',
    'company-logo.jpg',
    'company-logo.jpeg',
  ]);

const findStampPath = () =>
  findAsset([
    'company-stamp.png',
    'company-stamp.jpg',
    'company-stamp.jpeg',
  ]);

const findSignaturePath = () =>
  findAsset([
    'company-signature.png',
    'company-signature.jpg',
    'company-signature.jpeg',
  ]);

// The sending company's registration details, shown on the
// letterhead and footer of every generated document. Sourced from
// the company's own National Address, VAT and Commercial
// Registration certificates — update here if any of them change.
const COMPANY_NAME = 'Elite Grid Company';
const COMPANY_CR_NUMBER = '7053389230';
const COMPANY_VAT_NUMBER = '314566348300003';
const COMPANY_ADDRESS =
  'Abu Obaidah Aamir Ibn Al Jarrah St., Building 3285, As Suways 1 Dist., Jazan 82617, Kingdom of Saudi Arabia';

const ARABIC_PATTERN = /[؀-ۿ]/;

// pdfkit has no script-shaping of its own — Arabic run through it
// unmodified comes out as disconnected letters. This re-shapes a
// run into its joined presentation-form glyphs, which Amiri then
// renders correctly. Unlike a typical "shape then reverse for
// visual order" pipeline, pdfkit/fontkit already lays out the
// resulting presentation-form glyphs correctly right-to-left on
// its own — adding a manual bidi reversal on top of that actually
// double-reverses it and comes out backwards. Reshape only; leave
// ordering to pdfkit and an `align: 'right'` box.
function shapeForPdf(text: string): string {
  if (!ARABIC_PATTERN.test(text)) {
    return text;
  }

  return arabicReshaper.convertArabic(text);
}

function isArabic(text: string): boolean {
  return ARABIC_PATTERN.test(text);
}

type RfqPdfSupplier = {
  name: string;
  contactPerson?: string | null;
};

type RfqPdfLineItem = {
  itemNumber?: string | null;
  description: string;
  unit?: string | null;
  quantity?: number | null;
};

export type RfqPdfData = {
  // The procurement request's own reference number (e.g. "PR-001")
  // — this document is generated straight off the base request, not
  // a specific RFQ, so it isn't necessarily an "RFQ-…" number.
  documentNumber: string;
  createdAt: Date;
  dueDate?: Date | null;
  notes?: string | null;
  projectName: string;
  projectCode: string;
  suppliers: RfqPdfSupplier[];
  lineItems: RfqPdfLineItem[];
  // Fallback single item, used only when the request has no
  // imported line items of its own — keeps the PDF useful for the
  // simple, single-material requests that predate the Excel-import
  // flow.
  fallbackItem?: {
    description: string;
    quantity?: number | null;
    unit?: string | null;
  } | null;
};

const PAGE_MARGIN = 50;
const ACCENT = '#0a1f33';
const COLS = [
  { key: 'no', enLabel: '#', width: 25 },
  {
    key: 'description',
    enLabel: 'Description',
    width: 170,
  },
  { key: 'unit', enLabel: 'Unit', width: 42 },
  { key: 'qty', enLabel: 'Qty', width: 42 },
  {
    key: 'unitPrice',
    enLabel: 'Unit Price',
    width: 65,
  },
  { key: 'total', enLabel: 'Total', width: 65 },
  {
    key: 'remarks',
    enLabel: 'Remarks',
    width: 86,
  },
] as const;

const TABLE_WIDTH = COLS.reduce(
  (sum, c) => sum + c.width,
  0,
);

function formatDate(date?: Date | null): string {
  if (!date) {
    return '—';
  }

  return date.toISOString().slice(0, 10);
}

export function generateRfqPdf(
  data: RfqPdfData,
): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({
      size: 'A4',
      margin: PAGE_MARGIN,
      bufferPages: true,
    });

    const chunks: Buffer[] = [];

    doc.on('data', (chunk: Buffer) =>
      chunks.push(chunk),
    );

    doc.on('end', () =>
      resolve(Buffer.concat(chunks)),
    );

    doc.on('error', reject);

    doc.registerFont(
      'Arabic',
      ARABIC_FONT_PATH,
    );

    drawDocument(doc, data);

    doc.end();
  });
}

function drawBilingualCell(
  doc: PDFKit.PDFDocument,
  text: string,
  x: number,
  y: number,
  width: number,
  opts: {
    fontSize?: number;
    bold?: boolean;
    color?: string;
    align?: 'left' | 'right' | 'center';
  } = {},
): number {
  const arabic = isArabic(text);
  const fontSize = opts.fontSize ?? 9;

  doc
    .font(
      arabic
        ? 'Arabic'
        : opts.bold
          ? 'Helvetica-Bold'
          : 'Helvetica',
    )
    .fontSize(fontSize)
    .fillColor(opts.color ?? '#000000');

  const display = shapeForPdf(text);

  const align =
    opts.align ??
    (arabic ? 'right' : 'left');

  doc.text(display, x, y, {
    width,
    align,
  });

  return doc.heightOfString(display, {
    width,
  });
}

function drawDocument(
  doc: PDFKit.PDFDocument,
  data: RfqPdfData,
) {
  const contentWidth =
    doc.page.width - PAGE_MARGIN * 2;

  let y = PAGE_MARGIN;

  // ---- Letterhead ----
  const logoPath = findLogoPath();
  let headerLeftX = PAGE_MARGIN;

  if (logoPath) {
    doc.image(logoPath, PAGE_MARGIN, y, {
      fit: [50, 50],
    });

    headerLeftX = PAGE_MARGIN + 60;
  }

  doc
    .font('Helvetica-Bold')
    .fontSize(15)
    .fillColor('#0a0a0a')
    .text(
      COMPANY_NAME,
      headerLeftX,
      y + (logoPath ? 4 : 0),
      { width: contentWidth / 2 },
    );

  doc
    .font('Helvetica')
    .fontSize(7.5)
    .fillColor('#888888')
    .text(
      `C.R. ${COMPANY_CR_NUMBER}   |   VAT ${COMPANY_VAT_NUMBER}`,
      headerLeftX,
      y + (logoPath ? 22 : 18),
      { width: contentWidth / 2 },
    );

  drawBilingualCell(
    doc,
    'طلب عرض أسعار',
    PAGE_MARGIN + contentWidth / 2,
    y,
    contentWidth / 2,
    { fontSize: 17, bold: true, align: 'right' },
  );

  doc
    .font('Helvetica-Bold')
    .fontSize(9)
    .fillColor('#64748b')
    .text(
      'REQUEST FOR QUOTATION',
      PAGE_MARGIN + contentWidth / 2,
      y + 30,
      {
        width: contentWidth / 2,
        align: 'right',
        characterSpacing: 0.6,
      },
    );

  y += 62;

  doc
    .rect(PAGE_MARGIN, y, contentWidth, 3)
    .fillColor(ACCENT)
    .fill();

  doc.fillColor('#000000');

  y += 14;

  doc
    .font('Helvetica')
    .fontSize(9)
    .fillColor('#444444')
    .text(
      `Project: ${data.projectName} (${data.projectCode})`,
      PAGE_MARGIN,
      y,
      { width: contentWidth },
    );

  y +=
    doc.heightOfString(
      `Project: ${data.projectName} (${data.projectCode})`,
      { width: contentWidth },
    ) + 14;

  // ---- Meta info grid ----
  const metaCols = [
    ['Ref. No.', data.documentNumber],
    ['Date', formatDate(data.createdAt)],
    [
      'Due Date',
      formatDate(data.dueDate ?? undefined),
    ],
  ];

  const metaColWidth = contentWidth / 3;

  metaCols.forEach(([label, value], i) => {
    const cx =
      PAGE_MARGIN + i * metaColWidth;

    doc
      .font('Helvetica')
      .fontSize(8)
      .fillColor('#888888')
      .text(
        label.toUpperCase(),
        cx,
        y,
        { width: metaColWidth - 8 },
      );

    doc
      .font('Helvetica-Bold')
      .fontSize(10)
      .fillColor('#111111')
      .text(value, cx, y + 11, {
        width: metaColWidth - 8,
      });
  });

  y += 40;

  // ---- Addressee block — every RFQ names who it's actually going
  // to, even before a supplier has formally been invited yet. ----
  doc
    .rect(
      PAGE_MARGIN,
      y,
      contentWidth,
      supplierBlockHeight(data.suppliers),
    )
    .fillColor('#f8fafc')
    .fill();

  doc.fillColor('#000000');

  y = drawAddresseeBlock(
    doc,
    data.suppliers,
    y,
    contentWidth,
  );

  y += 14;

  if (data.notes) {
    const noteArabic = isArabic(data.notes);

    doc
      .font(
        noteArabic ? 'Arabic' : 'Helvetica',
      )
      .fontSize(9)
      .fillColor('#444444');

    const display = shapeForPdf(data.notes);

    doc.text(display, PAGE_MARGIN, y, {
      width: contentWidth,
      align: noteArabic ? 'right' : 'left',
    });

    y +=
      doc.heightOfString(display, {
        width: contentWidth,
      }) + 12;
  }

  y += 4;

  // ---- Table ----
  const items: RfqPdfLineItem[] =
    data.lineItems.length
      ? data.lineItems
      : data.fallbackItem
        ? [
            {
              description:
                data.fallbackItem
                  .description,
              quantity:
                data.fallbackItem.quantity,
              unit: data.fallbackItem.unit,
            },
          ]
        : [];

  y = drawTableHeader(doc, y, contentWidth);

  items.forEach((item, index) => {
    const cellValues = [
      String(
        item.itemNumber ?? index + 1,
      ),
      item.description,
      item.unit ?? '—',
      item.quantity != null
        ? String(item.quantity)
        : '—',
      '', // Unit Price — left blank for the supplier to fill in
      '', // Total — left blank for the supplier to fill in
      '', // Remarks — left blank for the supplier to fill in
    ];

    const rowHeight = measureRowHeight(
      doc,
      cellValues,
    );

    if (
      y + rowHeight >
      doc.page.height - PAGE_MARGIN - 110
    ) {
      doc.addPage();
      y = PAGE_MARGIN;
      y = drawTableHeader(
        doc,
        y,
        contentWidth,
      );
    }

    drawTableRow(
      doc,
      y,
      cellValues,
      rowHeight,
      index % 2 === 1,
    );

    y += rowHeight;
  });

  if (!items.length) {
    doc
      .font('Helvetica')
      .fontSize(9)
      .fillColor('#888888')
      .text(
        'No items were added to this request.',
        PAGE_MARGIN,
        y + 10,
      );

    y += 30;
  }

  // ---- Footer instructions ----
  y += 22;

  if (
    y >
    doc.page.height - PAGE_MARGIN - 110
  ) {
    doc.addPage();
    y = PAGE_MARGIN;
  }

  doc
    .font('Helvetica')
    .fontSize(8.5)
    .fillColor('#555555')
    .text(
      'Please quote against every item above (Unit Price, Total, Remarks), sign & stamp, and return before the due date shown above.',
      PAGE_MARGIN,
      y,
      { width: contentWidth },
    );

  y += 18;

  drawBilingualCell(
    doc,
    'يرجى تسعير جميع البنود أعلاه، والتوقيع والختم، وإعادة الملف قبل تاريخ الاستحقاق أعلاه.',
    PAGE_MARGIN,
    y,
    contentWidth,
    { fontSize: 8.5, color: '#555555' },
  );

  // ---- Signature block ----
  y += 40;

  const signatureAreaHeight = 62;

  // The image area (62) plus the signature line, its label, the
  // company name and the department line below it all need to fit
  // — reserve for that whole block, not just the image area, or a
  // few points of overflow silently spills a near-empty page.
  if (
    y + signatureAreaHeight >
    doc.page.height - PAGE_MARGIN - 75
  ) {
    doc.addPage();
    y = PAGE_MARGIN;
  }

  const signColWidth = contentWidth / 2 - 10;
  const stampColX =
    PAGE_MARGIN + contentWidth / 2 + 10;

  const signaturePath = findSignaturePath();
  const stampPath = findStampPath();

  if (signaturePath) {
    doc.image(
      signaturePath,
      PAGE_MARGIN + 8,
      y,
      { fit: [130, 52] },
    );
  }

  if (stampPath) {
    doc.image(stampPath, stampColX + 10, y - 4, {
      fit: [62, 62],
    });
  }

  const lineY = y + signatureAreaHeight;

  [
    ['Authorized Signature', PAGE_MARGIN],
    ['Company Stamp', stampColX],
  ].forEach(([label, x]) => {
    doc
      .moveTo(x as number, lineY)
      .lineTo(
        (x as number) + signColWidth,
        lineY,
      )
      .strokeColor('#cbd5e1')
      .lineWidth(0.8)
      .stroke();

    doc
      .font('Helvetica')
      .fontSize(8)
      .fillColor('#888888')
      .text(
        label as string,
        x as number,
        lineY + 4,
        { width: signColWidth },
      );
  });

  y = lineY + 30;

  doc
    .font('Helvetica-Bold')
    .fontSize(9.5)
    .fillColor('#111111')
    .text(COMPANY_NAME, PAGE_MARGIN, y);

  doc
    .font('Helvetica')
    .fontSize(8.5)
    .fillColor('#666666')
    .text(
      'Procurement Department',
      PAGE_MARGIN,
      y + 13,
    );

  // ---- Page footer: registered address, repeated at the very
  // bottom of every page so the document is complete wherever it's
  // printed or scrolled to. ----
  drawPageFooters(doc, contentWidth);
}

function drawPageFooters(
  doc: PDFKit.PDFDocument,
  contentWidth: number,
) {
  const range = doc.bufferedPageRange();

  // The footer is drawn inside the page's own bottom margin, on
  // purpose — but pdfkit's `.text()` always checks the configured
  // bottom margin for auto-pagination, even when given explicit
  // coordinates, so anything drawn past it silently starts a new
  // page. Shrinking the margin to fit the footer during this loop
  // (and restoring it after) is the standard workaround.
  const originalBottomMargin =
    doc.page.margins.bottom;

  for (
    let i = range.start;
    i < range.start + range.count;
    i++
  ) {
    doc.switchToPage(i);

    doc.page.margins.bottom = 4;

    const footerY =
      doc.page.height - PAGE_MARGIN + 10;

    doc
      .moveTo(PAGE_MARGIN, footerY)
      .lineTo(
        PAGE_MARGIN + contentWidth,
        footerY,
      )
      .strokeColor('#e2e8f0')
      .lineWidth(0.5)
      .stroke();

    doc
      .font('Helvetica')
      .fontSize(7)
      .fillColor('#94a3b8')
      .text(
        `${COMPANY_NAME}  —  ${COMPANY_ADDRESS}`,
        PAGE_MARGIN,
        footerY + 5,
        {
          width: contentWidth,
          align: 'center',
        },
      );

    doc.page.margins.bottom =
      originalBottomMargin;
  }
}

// ---- Addressee block ----

function supplierBlockHeight(
  suppliers: RfqPdfSupplier[],
): number {
  return suppliers.length
    ? 20 + suppliers.length * 15 + 10
    : 42;
}

function drawAddresseeBlock(
  doc: PDFKit.PDFDocument,
  suppliers: RfqPdfSupplier[],
  y: number,
  contentWidth: number,
): number {
  const startY = y;

  // Two separate calls, each in its own font — a single mixed
  // Latin/Arabic string drawn with one font renders whichever
  // script that font doesn't cover as garbage glyphs (this is also
  // why `characterSpacing` is never applied to Arabic text: it
  // pries the presentation-form glyphs apart and breaks their
  // cursive connections).
  doc
    .font('Helvetica-Bold')
    .fontSize(8)
    .fillColor('#64748b')
    .text(
      'TO /',
      PAGE_MARGIN + 10,
      y + 8,
      { continued: true, characterSpacing: 0.4 },
    );

  doc
    .font('Arabic')
    .fontSize(9)
    .fillColor('#64748b')
    .text(` ${shapeForPdf('السادة')}`, {
      continued: false,
    });

  let cursorY = y + 22;

  if (!suppliers.length) {
    doc
      .font('Helvetica')
      .fontSize(9.5)
      .fillColor('#94a3b8')
      .text(
        '_______________________________________________',
        PAGE_MARGIN + 10,
        cursorY,
      );

    cursorY += 20;
  } else {
    suppliers.forEach((supplier) => {
      doc
        .font('Helvetica-Bold')
        .fontSize(9.5)
        .fillColor('#111111')
        .text(
          supplier.name,
          PAGE_MARGIN + 10,
          cursorY,
          { width: contentWidth - 20 },
        );

      if (supplier.contactPerson) {
        doc
          .font('Helvetica')
          .fontSize(8.5)
          .fillColor('#555555')
          .text(
            `Attn: ${supplier.contactPerson}`,
            PAGE_MARGIN + 10,
            cursorY,
            {
              width: contentWidth - 20,
              align: 'right',
            },
          );
      }

      cursorY += 15;
    });

    cursorY += 6;
  }

  return Math.max(
    cursorY,
    startY + supplierBlockHeight(suppliers),
  );
}

function drawTableHeader(
  doc: PDFKit.PDFDocument,
  y: number,
  contentWidth: number,
): number {
  const headerHeight = 22;

  doc
    .rect(
      PAGE_MARGIN,
      y,
      contentWidth,
      headerHeight,
    )
    .fillColor(ACCENT)
    .fill();

  let x = PAGE_MARGIN;

  COLS.forEach((col) => {
    doc
      .font('Helvetica-Bold')
      .fontSize(8)
      .fillColor('#ffffff')
      .text(
        col.enLabel,
        x + 4,
        y + 6,
        { width: col.width - 8 },
      );

    x += col.width;
  });

  doc.fillColor('#000000');

  return y + headerHeight;
}

function measureRowHeight(
  doc: PDFKit.PDFDocument,
  cellValues: string[],
): number {
  let max = 20;

  COLS.forEach((col, i) => {
    const value = cellValues[i] || '';

    const arabic = isArabic(value);

    doc.font(
      arabic ? 'Arabic' : 'Helvetica',
    ).fontSize(8.5);

    const display = arabic
      ? shapeForPdf(value)
      : value;

    const h = doc.heightOfString(display, {
      width: col.width - 8,
    });

    max = Math.max(max, h + 10);
  });

  return max;
}

function drawTableRow(
  doc: PDFKit.PDFDocument,
  y: number,
  cellValues: string[],
  rowHeight: number,
  shaded: boolean,
) {
  const contentWidth = TABLE_WIDTH;

  if (shaded) {
    doc
      .rect(
        PAGE_MARGIN,
        y,
        contentWidth,
        rowHeight,
      )
      .fillColor('#f8fafc')
      .fill();
  }

  // `fill()` leaves the shading color active as the current fill
  // color — reset it before drawing text, or a shaded row's text
  // silently renders near-white-on-near-white.
  doc.fillColor('#000000');

  let x = PAGE_MARGIN;

  COLS.forEach((col, i) => {
    const value = cellValues[i] || '';

    drawBilingualCell(
      doc,
      value,
      x + 4,
      y + 5,
      col.width - 8,
      {
        fontSize: 8.5,
        align: isArabic(value)
          ? 'right'
          : col.key === 'description'
            ? 'left'
            : 'center',
      },
    );

    x += col.width;
  });

  doc
    .rect(
      PAGE_MARGIN,
      y,
      contentWidth,
      rowHeight,
    )
    .strokeColor('#e2e8f0')
    .lineWidth(0.5)
    .stroke();

  doc.fillColor('#000000');
}
