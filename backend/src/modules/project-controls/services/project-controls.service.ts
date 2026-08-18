import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import * as XLSX from 'xlsx';

import {
  CostClassification,
  DocumentCategory,
  HeadOfficeCostCategory,
  IndirectCostCategory,
  Prisma,
} from '@prisma/client';

import { PrismaService } from '../../../prisma/prisma.service';

import { CreateMilestoneDto } from '../dto/create-milestone.dto';

import { UpdateMilestoneStatusDto } from '../dto/update-milestone-status.dto';

import { CreateBudgetLineDto } from '../dto/create-budget-line.dto';

import { UpdateBudgetLineDto } from '../dto/update-budget-line.dto';

import { CreateBoqItemDto } from '../dto/create-boq-item.dto';

import { UpdateBoqItemDto } from '../dto/update-boq-item.dto';

const SAFE_USER_SELECT = {
  id: true,
  fullName: true,
  jobTitle: true,
} satisfies Prisma.UserSelect;

@Injectable()
export class ProjectControlsService {
  constructor(
    private readonly prisma: PrismaService,
  ) {}

  // ---- Planning: Milestones ----

  async createMilestone(
    projectId: string,
    userId: string,
    dto: CreateMilestoneDto,
  ) {
    return this.prisma.milestone.create({
      data: {
        projectId,

        title: dto.title,

        description: dto.description,

        plannedDate: new Date(
          dto.plannedDate,
        ),

        createdById: userId,
      },
    });
  }

  async getMilestones(projectId: string) {
    return this.prisma.milestone.findMany({
      where: { projectId },

      orderBy: { plannedDate: 'asc' },
    });
  }

  async updateMilestoneStatus(
    id: string,
    dto: UpdateMilestoneStatusDto,
  ) {
    const milestone =
      await this.prisma.milestone.findUnique(
        { where: { id } },
      );

    if (!milestone) {
      throw new NotFoundException(
        'Milestone not found',
      );
    }

    return this.prisma.milestone.update({
      where: { id },

      data: {
        status: dto.status,

        actualDate: dto.actualDate
          ? new Date(dto.actualDate)
          : undefined,
      },
    });
  }

  async removeMilestone(id: string) {
    const milestone =
      await this.prisma.milestone.findUnique(
        { where: { id } },
      );

    if (!milestone) {
      throw new NotFoundException(
        'Milestone not found',
      );
    }

    await this.prisma.milestone.delete({
      where: { id },
    });

    return { message: 'Milestone deleted' };
  }

  // ---- Cost Control: Budget Lines ----

  private assertClassificationIsConsistent(dto: {
    costClassification: string;
    boqItemId?: string;
    indirectCategory?: string;
    headOfficeCategory?: string;
  }) {
    if (
      dto.costClassification === 'DIRECT' &&
      !dto.boqItemId
    ) {
      throw new BadRequestException(
        'A BOQ item is required for direct costs',
      );
    }

    if (
      dto.costClassification === 'INDIRECT' &&
      !dto.indirectCategory
    ) {
      throw new BadRequestException(
        'An indirect cost category is required for indirect costs',
      );
    }

    if (
      dto.costClassification ===
        'HEAD_OFFICE' &&
      !dto.headOfficeCategory
    ) {
      throw new BadRequestException(
        'A head office cost category is required for head office costs',
      );
    }
  }

  async createBudgetLine(
    projectId: string,
    userId: string,
    dto: CreateBudgetLineDto,
  ) {
    this.assertClassificationIsConsistent(dto);

    return this.prisma.budgetLine.create({
      data: {
        projectId,

        costClassification:
          dto.costClassification,

        boqItemId:
          dto.costClassification === 'DIRECT'
            ? dto.boqItemId
            : undefined,

        indirectCategory:
          dto.costClassification ===
          'INDIRECT'
            ? dto.indirectCategory
            : undefined,

        headOfficeCategory:
          dto.costClassification ===
          'HEAD_OFFICE'
            ? dto.headOfficeCategory
            : undefined,

        description: dto.description,

        budgetedAmount: dto.budgetedAmount,

        actualAmount:
          dto.actualAmount ?? 0,

        createdById: userId,
      },

      include: { boqItem: true },
    });
  }

  async getBudgetLines(projectId: string) {
    const lines =
      await this.prisma.budgetLine.findMany({
        where: { projectId },

        include: { boqItem: true },

        orderBy: { createdAt: 'desc' },
      });

    const emptyBucket = () => ({
      budgeted: 0,
      actual: 0,
    });

    const totals = {
      budgeted: 0,
      actual: 0,
      direct: emptyBucket(),
      indirect: emptyBucket(),
      headOffice: emptyBucket(),
    };

    // Breaks Indirect and Head Office down by their own category
    // (salaries, site purchases, penalties...) — the top-level
    // three-way split is too coarse for an end-of-month cost
    // review, where "how much did we spend on labour vs. site
    // purchases" is the actual question being asked.
    const byIndirectCategoryMap = new Map<
      string,
      { category: string; budgeted: number; actual: number }
    >();

    const byHeadOfficeCategoryMap = new Map<
      string,
      { category: string; budgeted: number; actual: number }
    >();

    for (const line of lines) {
      totals.budgeted += line.budgetedAmount;
      totals.actual += line.actualAmount;

      const bucket =
        line.costClassification === 'DIRECT'
          ? totals.direct
          : line.costClassification ===
              'INDIRECT'
            ? totals.indirect
            : totals.headOffice;

      bucket.budgeted += line.budgetedAmount;
      bucket.actual += line.actualAmount;

      if (
        line.costClassification ===
          'INDIRECT' &&
        line.indirectCategory
      ) {
        const key = line.indirectCategory;

        const catBucket =
          byIndirectCategoryMap.get(
            key,
          ) ?? {
            category: key,
            budgeted: 0,
            actual: 0,
          };

        catBucket.budgeted +=
          line.budgetedAmount;
        catBucket.actual +=
          line.actualAmount;

        byIndirectCategoryMap.set(
          key,
          catBucket,
        );
      }

      if (
        line.costClassification ===
          'HEAD_OFFICE' &&
        line.headOfficeCategory
      ) {
        const key = line.headOfficeCategory;

        const catBucket =
          byHeadOfficeCategoryMap.get(
            key,
          ) ?? {
            category: key,
            budgeted: 0,
            actual: 0,
          };

        catBucket.budgeted +=
          line.budgetedAmount;
        catBucket.actual +=
          line.actualAmount;

        byHeadOfficeCategoryMap.set(
          key,
          catBucket,
        );
      }
    }

    const sortByActualDesc = (
      a: { actual: number },
      b: { actual: number },
    ) => b.actual - a.actual;

    return {
      lines,
      totals,
      byIndirectCategory: Array.from(
        byIndirectCategoryMap.values(),
      ).sort(sortByActualDesc),
      byHeadOfficeCategory: Array.from(
        byHeadOfficeCategoryMap.values(),
      ).sort(sortByActualDesc),
    };
  }

  async updateBudgetLine(
    id: string,
    dto: UpdateBudgetLineDto,
  ) {
    const line =
      await this.prisma.budgetLine.findUnique(
        { where: { id } },
      );

    if (!line) {
      throw new NotFoundException(
        'Budget line not found',
      );
    }

    const nextClassification =
      dto.costClassification ??
      line.costClassification;

    if (dto.costClassification) {
      this.assertClassificationIsConsistent({
        costClassification:
          nextClassification,

        boqItemId:
          dto.boqItemId ??
          line.boqItemId ??
          undefined,

        indirectCategory:
          dto.indirectCategory ??
          line.indirectCategory ??
          undefined,

        headOfficeCategory:
          dto.headOfficeCategory ??
          line.headOfficeCategory ??
          undefined,
      });
    }

    return this.prisma.budgetLine.update({
      where: { id },

      data: {
        costClassification:
          dto.costClassification,

        boqItemId:
          nextClassification === 'DIRECT'
            ? (dto.boqItemId ??
              line.boqItemId)
            : dto.costClassification
              ? null
              : undefined,

        indirectCategory:
          nextClassification === 'INDIRECT'
            ? (dto.indirectCategory ??
              line.indirectCategory)
            : dto.costClassification
              ? null
              : undefined,

        headOfficeCategory:
          nextClassification ===
          'HEAD_OFFICE'
            ? (dto.headOfficeCategory ??
              line.headOfficeCategory)
            : dto.costClassification
              ? null
              : undefined,

        description: dto.description,

        actualAmount: dto.actualAmount,

        budgetedAmount: dto.budgetedAmount,
      },

      include: { boqItem: true },
    });
  }

  async removeBudgetLine(id: string) {
    const line =
      await this.prisma.budgetLine.findUnique(
        { where: { id } },
      );

    if (!line) {
      throw new NotFoundException(
        'Budget line not found',
      );
    }

    await this.prisma.budgetLine.delete({
      where: { id },
    });

    return { message: 'Budget line deleted' };
  }

  // =========================================================
  // Bill of Quantities (BOQ)
  // =========================================================

  async createBoqItem(
    projectId: string,
    userId: string,
    dto: CreateBoqItemDto,
  ) {
    const isSectionHeader = Boolean(
      dto.isSectionHeader,
    );

    // A divider row ("SECTION A: CIVIL WORKS") has nothing to
    // number — give it a unique placeholder rather than leaving the
    // required column empty, since (itemNumber, location) is what
    // the database actually enforces as unique.
    // The DTO's @ValidateIf already guarantees itemNumber,
    // contractQuantity and unitPrice are real values whenever
    // isSectionHeader is false — the assertions below just carry
    // that runtime guarantee through to the compiler.
    const itemNumber = isSectionHeader
      ? dto.itemNumber?.trim() ||
        `__section_${Date.now()}_${Math.round(Math.random() * 1e6)}`
      : dto.itemNumber!;

    const contractQuantity = isSectionHeader
      ? 0
      : dto.contractQuantity!;

    const unitPrice = isSectionHeader
      ? 0
      : dto.unitPrice!;

    // Manually-added items have no place of their own in an
    // imported sheet — append them after everything else instead
    // of defaulting to 0, which would otherwise sort them ahead of
    // the entire imported BOQ.
    const maxSortOrder =
      await this.prisma.boqItem.aggregate({
        where: { projectId },
        _max: { sortOrder: true },
      });

    const sortOrder =
      (maxSortOrder._max.sortOrder ?? 0) + 1;

    return this.prisma.boqItem.create({
      data: {
        projectId,

        itemNumber,

        location: dto.location ?? '',

        subLocation: dto.subLocation ?? '',

        description: dto.description,

        unit: isSectionHeader
          ? '-'
          : dto.unit!,

        contractQuantity,

        unitPrice,

        totalPrice:
          contractQuantity * unitPrice,

        category: dto.category,

        isSectionHeader,

        sortOrder,

        createdById: userId,
      },

      include: {
        createdBy: {
          select: SAFE_USER_SELECT,
        },
      },
    });
  }

  async getBoqItems(projectId: string) {
    const items =
      await this.prisma.boqItem.findMany({
        where: { projectId },

        // Sort by the row's original position in the source sheet
        // first — NOT by location — so a station's own title row
        // (which often has no location of its own, just the items
        // under it) stays right where it was in the file instead
        // of collecting at the top with every other station's
        // title row. Manually-added items without a sortOrder fall
        // back to alphabetical by item number.
        orderBy: [
          { sortOrder: 'asc' },
          { itemNumber: 'asc' },
        ],
      });

    // Section headers carry no cost of their own — excluded here
    // explicitly rather than relying on them always being zero.
    const costedItems = items.filter(
      (item) => !item.isSectionHeader,
    );

    const totals = costedItems.reduce(
      (acc, item) => {
        acc.contractValue +=
          item.totalPrice;

        acc.executedValue +=
          item.executedValue;

        return acc;
      },
      { contractValue: 0, executedValue: 0 },
    );

    const progressPercent =
      totals.contractValue > 0
        ? (totals.executedValue /
            totals.contractValue) *
          100
        : 0;

    // Break the same totals down per location (station/area) so a
    // project with several near-identical sites — the same CSI
    // items repeated at each one — can be compared side by side —
    // and, within each location, by discipline (civil, mechanical,
    // electrical...) so a station's cost can be read by trade too.
    const byLocationMap = new Map<
      string,
      {
        location: string;
        contractValue: number;
        executedValue: number;
        categories: Map<
          string,
          {
            category: string;
            contractValue: number;
            executedValue: number;
          }
        >;
      }
    >();

    for (const item of costedItems) {
      const key = item.location || '—';

      const bucket = byLocationMap.get(
        key,
      ) ?? {
        location: key,
        contractValue: 0,
        executedValue: 0,
        categories: new Map(),
      };

      bucket.contractValue +=
        item.totalPrice;

      bucket.executedValue +=
        item.executedValue;

      const categoryKey =
        item.category ?? 'UNCATEGORIZED';

      const categoryBucket =
        bucket.categories.get(
          categoryKey,
        ) ?? {
          category: categoryKey,
          contractValue: 0,
          executedValue: 0,
        };

      categoryBucket.contractValue +=
        item.totalPrice;

      categoryBucket.executedValue +=
        item.executedValue;

      bucket.categories.set(
        categoryKey,
        categoryBucket,
      );

      byLocationMap.set(key, bucket);
    }

    const byLocation = Array.from(
      byLocationMap.values(),
    ).map((bucket) => ({
      location: bucket.location,
      contractValue: bucket.contractValue,
      executedValue: bucket.executedValue,

      progressPercent:
        bucket.contractValue > 0
          ? (bucket.executedValue /
              bucket.contractValue) *
            100
          : 0,

      categories: Array.from(
        bucket.categories.values(),
      ).sort(
        (a, b) =>
          b.contractValue -
          a.contractValue,
      ),
    }));

    return {
      items,
      totals: {
        ...totals,
        progressPercent,
      },
      byLocation,
    };
  }

  async updateBoqItem(
    id: string,
    dto: UpdateBoqItemDto,
  ) {
    const item =
      await this.prisma.boqItem.findUnique({
        where: { id },
      });

    if (!item) {
      throw new NotFoundException(
        'BOQ item not found',
      );
    }

    const nextQuantity =
      dto.contractQuantity ??
      item.contractQuantity;

    const nextPrice =
      dto.unitPrice ?? item.unitPrice;

    const nextExecutedQuantity =
      dto.executedQuantity ??
      item.executedQuantity;

    return this.prisma.boqItem.update({
      where: { id },

      data: {
        itemNumber: dto.itemNumber,

        location: dto.location,

        subLocation: dto.subLocation,

        description: dto.description,

        unit: dto.unit,

        category: dto.category,

        contractQuantity:
          dto.contractQuantity,

        unitPrice: dto.unitPrice,

        totalPrice:
          nextQuantity * nextPrice,

        executedQuantity:
          dto.executedQuantity,

        executedValue:
          nextExecutedQuantity *
          nextPrice,

        isSectionHeader:
          dto.isSectionHeader,
      },
    });
  }

  // A narrower version of updateBoqItem that only ever touches the
  // executed quantity — this is what the technical office is
  // allowed to call (via its own, more permissive route) without
  // being able to edit the item's price, contract quantity or
  // description.
  async updateBoqProductivity(
    id: string,
    executedQuantity: number,
  ) {
    const item =
      await this.prisma.boqItem.findUnique({
        where: { id },
      });

    if (!item) {
      throw new NotFoundException(
        'BOQ item not found',
      );
    }

    return this.prisma.boqItem.update({
      where: { id },

      data: {
        executedQuantity,

        executedValue:
          executedQuantity * item.unitPrice,
      },
    });
  }

  async removeBoqItem(id: string) {
    const item =
      await this.prisma.boqItem.findUnique({
        where: { id },
      });

    if (!item) {
      throw new NotFoundException(
        'BOQ item not found',
      );
    }

    const linkedExpenses =
      await this.prisma.budgetLine.count({
        where: { boqItemId: id },
      });

    if (linkedExpenses > 0) {
      throw new BadRequestException(
        'Cannot delete a BOQ item that already has expenses linked to it',
      );
    }

    await this.prisma.boqItem.delete({
      where: { id },
    });

    return { message: 'BOQ item deleted' };
  }

  async importBoqFromExcel(
    projectId: string,
    userId: string,
    fileBuffer: Buffer,
  ) {
    const workbook = XLSX.read(fileBuffer, {
      type: 'buffer',
    });

    const sheetName =
      workbook.SheetNames[0];

    if (!sheetName) {
      throw new BadRequestException(
        'The uploaded file has no sheets',
      );
    }

    const sheet =
      workbook.Sheets[sheetName];

    const normalize = (value: unknown) =>
      String(value ?? '')
        .trim()
        .toLowerCase();

    const ITEM_NUMBER_KEYS = [
      'item number',
      'item no',
      'item no.',
      'itemno',
      'code',
      'item code',
      'no',
      'no.',
      '#',
      'م',
      'م.',
      'رقم البند',
      'رقم',
      'البند',
      'بند',
    ];

    const DESCRIPTION_KEYS = [
      'description',
      'desc',
      'item description',
      'work description',
      'وصف البند',
      'الوصف',
      'وصف',
      'البيان',
      'بيان',
      'وصف الأعمال',
      'وصف الاعمال',
    ];

    const UNIT_KEYS = [
      'unit',
      'uom',
      'unit of measure',
      'الوحدة',
      'الوحده',
      'وحدة',
      'وحده',
    ];

    const QUANTITY_KEYS = [
      'quantity',
      'qty',
      'contract quantity',
      'contract qty',
      'الكمية التعاقدية',
      'الكميه التعاقديه',
      'الكمية',
      'الكميه',
      'كمية العقد',
    ];

    const UNIT_PRICE_KEYS = [
      'unit price',
      'rate',
      'price',
      'unit rate',
      'السعر الافرادي',
      'السعر الإفرادي',
      'سعر الوحدة',
      'سعر الوحده',
      'سعر',
      'سعر الوحدة (ريال)',
    ];

    const EXECUTED_QTY_KEYS = [
      'executed quantity',
      'executed qty',
      'الكمية المنفذة',
      'الكميه المنفذه',
      'المنفذ',
      'كمية منفذة',
    ];

    const LOCATION_KEYS = [
      'location',
      'general location',
      'main location',
      'station',
      'الموقع العام',
      'الموقع',
      'الموقع/المحطة',
      'المحطة',
      'المحطه',
    ];

    // A finer subdivision within the location above (e.g. "Valve
    // Chamber" inside "Lifting Station 26") — kept as a separate
    // column so the same item number can repeat once per
    // sub-location within a station, not just once per station.
    const SUB_LOCATION_KEYS = [
      'sub location',
      'sub-location',
      'sublocation',
      'area',
      'zone',
      'الموقع الفرعي',
      'موقع فرعي',
      'الفرعي',
      'المكان',
    ];

    const CATEGORY_KEYS = [
      'category',
      'discipline',
      'التصنيف',
      'القسم',
      'التخصص',
    ];

    // Every candidate header we recognize, used below to find which
    // row in the file is actually the header row — real BOQ
    // spreadsheets routinely have a title/logo block above the
    // table, and treating row 1 as headers in that case would mean
    // every column silently fails to match, and every data row
    // gets skipped with no clue why.
    const ALL_CANDIDATE_KEYS = [
      ...ITEM_NUMBER_KEYS,
      ...DESCRIPTION_KEYS,
      ...UNIT_KEYS,
      ...QUANTITY_KEYS,
      ...UNIT_PRICE_KEYS,
      ...EXECUTED_QTY_KEYS,
      ...LOCATION_KEYS,
      ...SUB_LOCATION_KEYS,
      ...CATEGORY_KEYS,
    ];

    // Deliberately keep blank rows in place here (no `blankrows:
    // false`) — this array's indices have to line up 1:1 with the
    // real sheet's row numbers, because headerRowIndex below gets
    // fed straight into `range` against the original sheet. Any
    // filtering here would shift the count out of sync with it.
    const rawRows: unknown[][] =
      XLSX.utils.sheet_to_json(sheet, {
        header: 1,
        defval: null,
      });

    if (!rawRows.length) {
      throw new BadRequestException(
        'The uploaded file has no rows',
      );
    }

    // Scan the first 20 rows and pick whichever one best matches
    // our known column names — that's the real header row, wherever
    // in the file it actually sits.
    let headerRowIndex = 0;
    let bestScore = -1;

    for (
      let i = 0;
      i < Math.min(rawRows.length, 20);
      i++
    ) {
      const cells = rawRows[i] ?? [];

      const score = cells.filter((cell) =>
        ALL_CANDIDATE_KEYS.includes(
          normalize(cell),
        ),
      ).length;

      if (score > bestScore) {
        bestScore = score;
        headerRowIndex = i;
      }
    }

    const headerRow = (
      rawRows[headerRowIndex] ?? []
    ).map((cell) => normalize(cell));

    if (bestScore < 2) {
      throw new BadRequestException(
        `Couldn't find a recognizable header row in this file. The columns we detected were: ${headerRow
          .filter(Boolean)
          .join(', ') || '(none)'}. ` +
          'Make sure the file has one row with column titles like Item Number, Description, Unit, Contract Quantity and Unit Price (Arabic equivalents are also supported) before the data starts.',
      );
    }

    const rows: Record<string, unknown>[] =
      XLSX.utils.sheet_to_json(sheet, {
        range: headerRowIndex,
        defval: null,
      });

    if (!rows.length) {
      throw new BadRequestException(
        'The uploaded file has no data rows below the header',
      );
    }

    const ARABIC_INDIC_DIGITS =
      '٠١٢٣٤٥٦٧٨٩';

    // Real spreadsheets store numbers however the person typing
    // them found natural: thousand-separator commas, a currency
    // symbol, stray spaces, or Arabic-Indic digits (٠-٩) instead of
    // 0-9. Plain Number() chokes on all of that — this strips it
    // down to something parseable first.
    const parseNumber = (
      raw: unknown,
    ): number => {
      if (typeof raw === 'number') {
        return raw;
      }

      const asString = String(raw ?? '');

      const westernized = asString
        .replace(
          /[٠-٩]/g,
          (digit) =>
            String(
              ARABIC_INDIC_DIGITS.indexOf(
                digit,
              ),
            ),
        )
        .replace(/[^0-9.\-]/g, '');

      return Number(westernized);
    };

    const findValue = (
      row: Record<string, unknown>,
      candidates: string[],
    ) => {
      const keys = Object.keys(row);

      for (const candidate of candidates) {
        const key = keys.find(
          (k) =>
            normalize(k) === candidate,
        );

        if (
          key &&
          row[key] !== null &&
          row[key] !== undefined &&
          row[key] !== ''
        ) {
          return row[key];
        }
      }

      return undefined;
    };

    const CATEGORY_ALIASES: Record<
      string,
      DocumentCategory
    > = {
      civil: 'CIVIL',
      مدني: 'CIVIL',
      structural: 'STRUCTURAL',
      إنشائي: 'STRUCTURAL',
      انشائي: 'STRUCTURAL',
      mechanical: 'MECHANICAL',
      ميكانيكا: 'MECHANICAL',
      ميكانيكي: 'MECHANICAL',
      electrical: 'ELECTRICAL',
      كهرباء: 'ELECTRICAL',
      كهربائي: 'ELECTRICAL',
      architectural: 'ARCHITECTURAL',
      معماري: 'ARCHITECTURAL',
      general: 'GENERAL',
      عام: 'GENERAL',
    };

    const resolveCategory = (
      raw: unknown,
    ): DocumentCategory | undefined => {
      if (!raw) return undefined;

      const key = String(raw)
        .trim()
        .toLowerCase();

      return CATEGORY_ALIASES[key];
    };

    let imported = 0;
    let skipped = 0;

    const skipReasons: string[] = [];

    for (const [
      index,
      row,
    ] of rows.entries()) {
      const itemNumber = findValue(
        row,
        ITEM_NUMBER_KEYS,
      );

      const description = findValue(
        row,
        DESCRIPTION_KEYS,
      );

      const unit = findValue(
        row,
        UNIT_KEYS,
      );

      const contractQuantity = findValue(
        row,
        QUANTITY_KEYS,
      );

      const unitPrice = findValue(
        row,
        UNIT_PRICE_KEYS,
      );

      const executedQuantity = findValue(
        row,
        EXECUTED_QTY_KEYS,
      );

      const location = findValue(
        row,
        LOCATION_KEYS,
      );

      const subLocation = findValue(
        row,
        SUB_LOCATION_KEYS,
      );

      const category = resolveCategory(
        findValue(row, CATEGORY_KEYS),
      );

      const sheetRowNumber =
        headerRowIndex + index + 2;

      // A completely blank row (no description at all) has
      // nothing worth keeping — skip it outright. Everything else
      // that has a description gets imported: as a priced line
      // item when it has a number, quantity and price, or
      // otherwise as a section/discipline divider row, since those
      // matter for reading the BOQ even without a value of their
      // own.
      if (!description) {
        skipped++;

        if (skipReasons.length < 5) {
          skipReasons.push(
            `Row ${sheetRowNumber}: empty row, nothing to import`,
          );
        }

        continue;
      }

      const parsedQty =
        contractQuantity !== undefined
          ? parseNumber(contractQuantity)
          : undefined;

      const parsedPrice =
        unitPrice !== undefined
          ? parseNumber(unitPrice)
          : undefined;

      const isSectionHeader =
        !itemNumber ||
        parsedQty === undefined ||
        parsedPrice === undefined ||
        !Number.isFinite(parsedQty) ||
        !Number.isFinite(parsedPrice);

      const qty = isSectionHeader
        ? 0
        : (parsedQty as number);

      const price = isSectionHeader
        ? 0
        : (parsedPrice as number);

      const executed =
        !isSectionHeader &&
        executedQuantity !== undefined
          ? parseNumber(executedQuantity)
          : 0;

      const locationValue = location
        ? String(location).trim()
        : '';

      const subLocationValue = subLocation
        ? String(subLocation).trim()
        : '';

      // A divider row rarely has its own item number in the source
      // file — this key just needs to stay stable if the same file
      // gets re-imported, so a re-import updates it instead of
      // piling up duplicates.
      const resolvedItemNumber = itemNumber
        ? String(itemNumber).trim()
        : `__section_row_${sheetRowNumber}`;

      await this.prisma.boqItem.upsert({
        where: {
          projectId_itemNumber_location_subLocation:
            {
              projectId,
              itemNumber:
                resolvedItemNumber,
              location: locationValue,
              subLocation:
                subLocationValue,
            },
        },

        create: {
          projectId,

          itemNumber:
            resolvedItemNumber,

          location: locationValue,

          subLocation: subLocationValue,

          description: String(
            description,
          ).trim(),

          unit: isSectionHeader
            ? '-'
            : unit
              ? String(unit).trim()
              : '-',

          contractQuantity: qty,

          unitPrice: price,

          totalPrice: qty * price,

          executedQuantity: executed,

          executedValue:
            executed * price,

          category,

          isSectionHeader,

          sortOrder: sheetRowNumber,

          createdById: userId,
        },

        update: {
          description: String(
            description,
          ).trim(),

          subLocation: subLocationValue,

          unit: isSectionHeader
            ? '-'
            : unit
              ? String(unit).trim()
              : undefined,

          contractQuantity: qty,

          unitPrice: price,

          totalPrice: qty * price,

          executedQuantity: executed,

          executedValue:
            executed * price,

          category,

          isSectionHeader,

          sortOrder: sheetRowNumber,
        },
      });

      imported++;
    }

    return {
      imported,
      skipped,
      detectedColumns: headerRow.filter(
        Boolean,
      ),
      skipReasons,
    };
  }

  // Bulk expense import — same header-detection and messy-number
  // parsing approach as importBoqFromExcel, applied to Budget
  // Lines instead. Every accepted row is a fresh expense entry
  // (this doesn't upsert against anything) — an expense log is a
  // list of transactions, not a catalog like the BOQ, so
  // re-importing the same file twice will genuinely double it.
  async importBudgetLinesFromExcel(
    projectId: string,
    userId: string,
    fileBuffer: Buffer,
  ) {
    const workbook = XLSX.read(fileBuffer, {
      type: 'buffer',
    });

    const sheetName =
      workbook.SheetNames[0];

    if (!sheetName) {
      throw new BadRequestException(
        'The uploaded file has no sheets',
      );
    }

    const sheet =
      workbook.Sheets[sheetName];

    const normalize = (value: unknown) =>
      String(value ?? '')
        .trim()
        .toLowerCase();

    const CLASSIFICATION_KEYS = [
      'classification',
      'cost classification',
      'expense type',
      'type',
      'التصنيف',
      'نوع المصروف',
      'تصنيف التكلفة',
      'نوع التكلفة',
    ];

    const LOCATION_KEYS = [
      'location',
      'general location',
      'station',
      'الموقع العام',
      'الموقع',
      'المحطة',
      'المحطه',
    ];

    const DISCIPLINE_KEYS = [
      // Deliberately not "التصنيف" alone — that's claimed by
      // CLASSIFICATION_KEYS (Direct / Indirect / Head Office) in
      // this table, so the discipline column needs a more specific
      // name to stay unambiguous when both columns are present.
      'category',
      'discipline',
      'boq category',
      'trade',
      'التخصص',
      'التصنيف الفني',
      'القسم الفني',
    ];

    const SUB_LOCATION_KEYS = [
      'sub location',
      'sub-location',
      'sublocation',
      'الموقع الفرعي',
      'موقع فرعي',
      'الفرعي',
    ];

    const ITEM_NUMBER_KEYS = [
      'item number',
      'item no',
      'item no.',
      'م',
      'رقم البند',
      'البند',
    ];

    const INDIRECT_CATEGORY_KEYS = [
      'indirect category',
      'تصنيف غير مباشر',
      'تصنيف التكلفة غير المباشرة',
    ];

    const HEAD_OFFICE_CATEGORY_KEYS = [
      'head office category',
      'تصنيف الإدارة العليا',
      'تصنيف ادارة عليا',
    ];

    // Some real expense logs split the description into a short,
    // almost category-like label and a longer invoice-level detail
    // — recognized separately and joined below rather than forcing
    // everything into one "description" column.
    const SHORT_DESCRIPTION_KEYS = [
      'short description',
      'وصف مختصر',
      'الوصف المختصر',
    ];

    const DESCRIPTION_KEYS = [
      'description',
      'expense description',
      'detailed description',
      'الوصف',
      'وصف مفصل',
      'الوصف المفصل',
      'وصف المصروف',
      'وصف',
      'البيان',
    ];

    const BUDGETED_AMOUNT_KEYS = [
      'budgeted amount',
      'budget',
      'amount',
      'القيمة المخططة',
      'المبلغ',
      'القيمة',
      'قيمة المصروف',
    ];

    const ACTUAL_AMOUNT_KEYS = [
      'actual amount',
      'actual',
      'القيمة الفعلية',
      'الفعلي',
    ];

    const ALL_CANDIDATE_KEYS = [
      ...CLASSIFICATION_KEYS,
      ...LOCATION_KEYS,
      ...DISCIPLINE_KEYS,
      ...SUB_LOCATION_KEYS,
      ...ITEM_NUMBER_KEYS,
      ...INDIRECT_CATEGORY_KEYS,
      ...HEAD_OFFICE_CATEGORY_KEYS,
      ...SHORT_DESCRIPTION_KEYS,
      ...DESCRIPTION_KEYS,
      ...BUDGETED_AMOUNT_KEYS,
      ...ACTUAL_AMOUNT_KEYS,
    ];

    const rawRows: unknown[][] =
      XLSX.utils.sheet_to_json(sheet, {
        header: 1,
        defval: null,
      });

    if (!rawRows.length) {
      throw new BadRequestException(
        'The uploaded file has no rows',
      );
    }

    let headerRowIndex = 0;
    let bestScore = -1;

    for (
      let i = 0;
      i < Math.min(rawRows.length, 20);
      i++
    ) {
      const cells = rawRows[i] ?? [];

      const score = cells.filter((cell) =>
        ALL_CANDIDATE_KEYS.includes(
          normalize(cell),
        ),
      ).length;

      if (score > bestScore) {
        bestScore = score;
        headerRowIndex = i;
      }
    }

    const headerRow = (
      rawRows[headerRowIndex] ?? []
    ).map((cell) => normalize(cell));

    if (bestScore < 2) {
      throw new BadRequestException(
        `Couldn't find a recognizable header row in this file. The columns we detected were: ${headerRow
          .filter(Boolean)
          .join(', ') || '(none)'}. ` +
          'Make sure the file has one row with column titles like Classification, Description and Budgeted Amount before the data starts.',
      );
    }

    const rows: Record<string, unknown>[] =
      XLSX.utils.sheet_to_json(sheet, {
        range: headerRowIndex,
        defval: null,
      });

    if (!rows.length) {
      throw new BadRequestException(
        'The uploaded file has no data rows below the header',
      );
    }

    const ARABIC_INDIC_DIGITS =
      '٠١٢٣٤٥٦٧٨٩';

    const parseNumber = (
      raw: unknown,
    ): number => {
      if (typeof raw === 'number') {
        return raw;
      }

      const asString = String(raw ?? '');

      const westernized = asString
        .replace(
          /[٠-٩]/g,
          (digit) =>
            String(
              ARABIC_INDIC_DIGITS.indexOf(
                digit,
              ),
            ),
        )
        .replace(/[^0-9.\-]/g, '');

      return Number(westernized);
    };

    const findValue = (
      row: Record<string, unknown>,
      candidates: string[],
    ) => {
      const keys = Object.keys(row);

      for (const candidate of candidates) {
        const key = keys.find(
          (k) =>
            normalize(k) === candidate,
        );

        if (
          key &&
          row[key] !== null &&
          row[key] !== undefined &&
          row[key] !== ''
        ) {
          return row[key];
        }
      }

      return undefined;
    };

    const CLASSIFICATION_ALIASES: Record<
      string,
      CostClassification
    > = {
      direct: 'DIRECT',
      'direct cost': 'DIRECT',
      مباشر: 'DIRECT',
      'مباشرة': 'DIRECT',
      'تكلفة مباشرة': 'DIRECT',
      indirect: 'INDIRECT',
      'indirect cost': 'INDIRECT',
      'غير مباشر': 'INDIRECT',
      'غير مباشرة': 'INDIRECT',
      'تكلفة غير مباشرة': 'INDIRECT',
      'head office': 'HEAD_OFFICE',
      'head_office': 'HEAD_OFFICE',
      'g&a': 'HEAD_OFFICE',
      'إدارة عليا': 'HEAD_OFFICE',
      'ادارة عليا': 'HEAD_OFFICE',
    };

    const INDIRECT_CATEGORY_ALIASES: Record<
      string,
      IndirectCostCategory
    > = {
      'salaries & wages': 'SALARIES_WAGES',
      'salaries and wages':
        'SALARIES_WAGES',
      salaries: 'SALARIES_WAGES',
      wages: 'SALARIES_WAGES',
      'أجور': 'SALARIES_WAGES',
      'أجور العمالة': 'SALARIES_WAGES',
      رواتب: 'SALARIES_WAGES',
      accommodation: 'ACCOMMODATION',
      'إقامة': 'ACCOMMODATION',
      سكن: 'ACCOMMODATION',
      insurance: 'INSURANCE',
      'تأمين': 'INSURANCE',
      'visa & sponsorship':
        'VISA_SPONSORSHIP',
      'تأشيرات': 'VISA_SPONSORSHIP',
      'تأشيرة': 'VISA_SPONSORSHIP',
      'كفالة': 'VISA_SPONSORSHIP',
      'site purchases': 'SITE_PURCHASES',
      'مشتريات موقع': 'SITE_PURCHASES',
      'مشتريات الموقع': 'SITE_PURCHASES',
      catering: 'CATERING',
      'تموين': 'CATERING',
      'وجبات': 'CATERING',
      'fuel & vehicles': 'FUEL_VEHICLES',
      'وقود': 'FUEL_VEHICLES',
      'مركبات': 'FUEL_VEHICLES',
      'وقود ومركبات': 'FUEL_VEHICLES',
      'office rent': 'OFFICE_RENT',
      'إيجار مكتب': 'OFFICE_RENT',
      'إيجار': 'OFFICE_RENT',
      utilities: 'UTILITIES',
      'مرافق': 'UTILITIES',
      'transport & freight': 'TRANSPORT_FREIGHT',
      'نقل وشحن': 'TRANSPORT_FREIGHT',
      'نقل وشحن المواد': 'TRANSPORT_FREIGHT',
      'bank charges': 'BANK_CHARGES',
      'عمولات ومصروفات بنكية': 'BANK_CHARGES',
      'عمولات بنكية': 'BANK_CHARGES',
      'security & safety': 'SECURITY_SAFETY',
      'الأمن والسلامة': 'SECURITY_SAFETY',
      'الامن والسلامة': 'SECURITY_SAFETY',
      travel: 'TRAVEL',
      'السفر والانتقالات': 'TRAVEL',
      'السفر والانتقالات الداخلية': 'TRAVEL',
      'government fees': 'GOVERNMENT_FEES',
      'رسوم واشتراكات حكومية': 'GOVERNMENT_FEES',
      'الرسوم والاشتراكات الحكومية':
        'GOVERNMENT_FEES',
      communications: 'COMMUNICATIONS',
      اتصالات: 'COMMUNICATIONS',
      'الهاتف والانترنت': 'COMMUNICATIONS',
      'office supplies': 'OFFICE_SUPPLIES',
      'مستلزمات مكتبية': 'OFFICE_SUPPLIES',
      'أدوات ومصروفات مكتبية':
        'OFFICE_SUPPLIES',
      'testing & inspection':
        'TESTING_INSPECTION',
      'فحوصات واختبارات':
        'TESTING_INSPECTION',
      اختبارات: 'TESTING_INSPECTION',
      'office & site equipment':
        'OFFICE_SITE_EQUIPMENT',
      'تجهيزات المكتب والموقع':
        'OFFICE_SITE_EQUIPMENT',
      'تجهيزات المكتب والمواقع':
        'OFFICE_SITE_EQUIPMENT',
      other: 'OTHER',
      'أخرى': 'OTHER',
    };

    const HEAD_OFFICE_CATEGORY_ALIASES: Record<
      string,
      HeadOfficeCostCategory
    > = {
      'head office overhead':
        'HEAD_OFFICE_OVERHEAD',
      overhead: 'HEAD_OFFICE_OVERHEAD',
      'مصاريف إدارية':
        'HEAD_OFFICE_OVERHEAD',
      'مصاريف الإدارة العليا':
        'HEAD_OFFICE_OVERHEAD',
      penalties: 'PENALTIES',
      'غرامات': 'PENALTIES',
      'risk & contingency':
        'RISK_CONTINGENCY',
      risk: 'RISK_CONTINGENCY',
      'مخاطر': 'RISK_CONTINGENCY',
      'احتياطي': 'RISK_CONTINGENCY',
      'bank guarantees': 'BANK_GUARANTEES',
      'ضمانات بنكية': 'BANK_GUARANTEES',
      'financing costs': 'FINANCING_COSTS',
      'تكاليف تمويل': 'FINANCING_COSTS',
      other: 'OTHER',
      'أخرى': 'OTHER',
    };

    // BOQ items always store this as the canonical English enum
    // value (CIVIL, MECHANICAL...) regardless of what the original
    // BOQ file said — this mirrors that same alias table so an
    // expense row typed in Arabic still resolves to the right item.
    const DISCIPLINE_ALIASES: Record<
      string,
      DocumentCategory
    > = {
      civil: 'CIVIL',
      مدني: 'CIVIL',
      structural: 'STRUCTURAL',
      إنشائي: 'STRUCTURAL',
      انشائي: 'STRUCTURAL',
      mechanical: 'MECHANICAL',
      ميكانيكا: 'MECHANICAL',
      ميكانيكي: 'MECHANICAL',
      electrical: 'ELECTRICAL',
      كهرباء: 'ELECTRICAL',
      كهربائي: 'ELECTRICAL',
      architectural: 'ARCHITECTURAL',
      معماري: 'ARCHITECTURAL',
      general: 'GENERAL',
      عام: 'GENERAL',
    };

    // Every real BOQ line item, indexed by the same tuple that's
    // unique in the database, so a Direct row can be resolved to
    // its exact item without a second round trip per row.
    const boqItems =
      await this.prisma.boqItem.findMany({
        where: {
          projectId,
          isSectionHeader: false,
        },
      });

    const boqIndex = new Map<
      string,
      (typeof boqItems)[number]
    >();

    for (const item of boqItems) {
      const key = [
        item.location,
        item.category ?? '',
        item.subLocation,
        item.itemNumber,
      ]
        .map((part) => normalize(part))
        .join('|');

      boqIndex.set(key, item);
    }

    let imported = 0;
    let skipped = 0;

    const skipReasons: string[] = [];

    const pushSkipReason = (
      rowNumber: number,
      reason: string,
    ) => {
      skipped++;

      if (skipReasons.length < 8) {
        skipReasons.push(
          `Row ${rowNumber}: ${reason}`,
        );
      }
    };

    for (const [index, row] of rows.entries()) {
      const rowNumber =
        headerRowIndex + index + 2;

      const shortDescription = findValue(
        row,
        SHORT_DESCRIPTION_KEYS,
      );

      const longDescription = findValue(
        row,
        DESCRIPTION_KEYS,
      );

      // A short, category-like label and a longer invoice-level
      // detail both carry real information — combined rather than
      // picking one, so an expense logged with both columns keeps
      // all of it.
      const descriptionRaw = [
        shortDescription,
        longDescription,
      ]
        .filter(Boolean)
        .join(' — ');

      if (!descriptionRaw) {
        pushSkipReason(
          rowNumber,
          'empty row, nothing to import',
        );
        continue;
      }

      const classificationRaw = findValue(
        row,
        CLASSIFICATION_KEYS,
      );

      const classification =
        classificationRaw
          ? CLASSIFICATION_ALIASES[
              normalize(classificationRaw)
            ]
          : undefined;

      if (!classification) {
        pushSkipReason(
          rowNumber,
          `unrecognized classification "${classificationRaw ?? ''}" — use Direct, Indirect or Head Office`,
        );
        continue;
      }

      const budgetedAmountRaw = findValue(
        row,
        BUDGETED_AMOUNT_KEYS,
      );

      const actualAmountRaw = findValue(
        row,
        ACTUAL_AMOUNT_KEYS,
      );

      // A log of real, already-incurred spending routinely only
      // fills in "Actual" and leaves "Budgeted" blank — that's not
      // a broken row, it's the normal shape of that kind of sheet.
      // Whichever one is present stands in for the other; only a
      // row with neither has nothing to import.
      if (
        budgetedAmountRaw === undefined &&
        actualAmountRaw === undefined
      ) {
        pushSkipReason(
          rowNumber,
          'missing both budgeted and actual amount',
        );
        continue;
      }

      const parsedBudgeted =
        budgetedAmountRaw !== undefined
          ? parseNumber(budgetedAmountRaw)
          : undefined;

      const parsedActual =
        actualAmountRaw !== undefined
          ? parseNumber(actualAmountRaw)
          : undefined;

      if (
        (parsedBudgeted !== undefined &&
          !Number.isFinite(
            parsedBudgeted,
          )) ||
        (parsedActual !== undefined &&
          !Number.isFinite(parsedActual))
      ) {
        pushSkipReason(
          rowNumber,
          'budgeted or actual amount is not a valid number',
        );
        continue;
      }

      const budgetedAmount =
        parsedBudgeted ??
        (parsedActual as number);

      const actualAmount =
        parsedActual ?? 0;

      let boqItemId: string | undefined;
      let indirectCategory:
        | IndirectCostCategory
        | undefined;
      let headOfficeCategory:
        | HeadOfficeCostCategory
        | undefined;

      if (classification === 'DIRECT') {
        const location =
          findValue(row, LOCATION_KEYS) ??
          '';
        const disciplineRaw =
          findValue(
            row,
            DISCIPLINE_KEYS,
          ) ?? '';

        // Accept either the canonical English value (as stored on
        // the BOQ item) or a common Arabic/English alias for it —
        // whichever the alias map doesn't recognize falls through
        // to the raw text unchanged.
        const discipline =
          DISCIPLINE_ALIASES[
            normalize(disciplineRaw)
          ] ?? disciplineRaw;
        const subLocation =
          findValue(
            row,
            SUB_LOCATION_KEYS,
          ) ?? '';
        const itemNumber = findValue(
          row,
          ITEM_NUMBER_KEYS,
        );

        if (!itemNumber) {
          pushSkipReason(
            rowNumber,
            'direct cost is missing an item number',
          );
          continue;
        }

        const key = [
          location,
          discipline,
          subLocation,
          itemNumber,
        ]
          .map((part) => normalize(part))
          .join('|');

        const match = boqIndex.get(key);

        if (!match) {
          pushSkipReason(
            rowNumber,
            `no BOQ item matches location "${location}", category "${discipline}", sub-location "${subLocation}", item "${itemNumber}"`,
          );
          continue;
        }

        boqItemId = match.id;
      } else if (
        classification === 'INDIRECT'
      ) {
        const raw = findValue(
          row,
          INDIRECT_CATEGORY_KEYS,
        );

        indirectCategory = raw
          ? INDIRECT_CATEGORY_ALIASES[
              normalize(raw)
            ]
          : undefined;

        if (!indirectCategory) {
          pushSkipReason(
            rowNumber,
            `unrecognized indirect category "${raw ?? ''}"`,
          );
          continue;
        }
      } else {
        const raw = findValue(
          row,
          HEAD_OFFICE_CATEGORY_KEYS,
        );

        headOfficeCategory = raw
          ? HEAD_OFFICE_CATEGORY_ALIASES[
              normalize(raw)
            ]
          : undefined;

        if (!headOfficeCategory) {
          pushSkipReason(
            rowNumber,
            `unrecognized head office category "${raw ?? ''}"`,
          );
          continue;
        }
      }

      await this.prisma.budgetLine.create({
        data: {
          projectId,
          costClassification:
            classification,
          boqItemId,
          indirectCategory,
          headOfficeCategory,
          description: String(
            descriptionRaw,
          ).trim(),
          budgetedAmount,
          actualAmount,
          createdById: userId,
        },
      });

      imported++;
    }

    return {
      imported,
      skipped,
      detectedColumns: headerRow.filter(
        Boolean,
      ),
      skipReasons,
    };
  }

  // =========================================================
  // Financial Report
  // =========================================================

  async getFinancialReport(
    projectId: string,
  ) {
    const [budgetSummary, boqSummary] =
      await Promise.all([
        this.getBudgetLines(projectId),
        this.getBoqItems(projectId),
      ]);

    // A BOQ item's own executedValue is physical progress
    // (executedQuantity × unit price) — a completely different
    // number from what's actually been paid out against it. This
    // is the piece a monthly review actually wants: real direct
    // spend, per item, rolled up by discipline and by station.
    const directLines =
      budgetSummary.lines.filter(
        (line) =>
          line.costClassification ===
            'DIRECT' && line.boqItemId,
      );

    const spendByItem = new Map<
      string,
      { budgeted: number; actual: number }
    >();

    for (const line of directLines) {
      const itemId = line.boqItemId as string;

      const bucket = spendByItem.get(
        itemId,
      ) ?? { budgeted: 0, actual: 0 };

      bucket.budgeted +=
        line.budgetedAmount;
      bucket.actual += line.actualAmount;

      spendByItem.set(itemId, bucket);
    }

    // Global discipline rollup (civil / mechanical / electrical...)
    // — separate from the per-station breakdown, since "how much
    // have we actually spent on civil works project-wide" is its
    // own question from "how is station 26 doing".
    const byCategoryMap = new Map<
      string,
      {
        category: string;
        contractValue: number;
        directBudgeted: number;
        directActual: number;
      }
    >();

    // Enrich the existing per-location physical breakdown with the
    // same real-spend figures.
    const spendByLocation = new Map<
      string,
      { directBudgeted: number; directActual: number }
    >();

    for (const item of boqSummary.items) {
      if (item.isSectionHeader) continue;

      const categoryKey =
        item.category ?? 'UNCATEGORIZED';

      const categoryBucket =
        byCategoryMap.get(categoryKey) ?? {
          category: categoryKey,
          contractValue: 0,
          directBudgeted: 0,
          directActual: 0,
        };

      categoryBucket.contractValue +=
        item.totalPrice;

      const spend = spendByItem.get(
        item.id,
      );

      if (spend) {
        categoryBucket.directBudgeted +=
          spend.budgeted;
        categoryBucket.directActual +=
          spend.actual;

        const locKey =
          item.location || '—';

        const locBucket =
          spendByLocation.get(locKey) ?? {
            directBudgeted: 0,
            directActual: 0,
          };

        locBucket.directBudgeted +=
          spend.budgeted;
        locBucket.directActual +=
          spend.actual;

        spendByLocation.set(
          locKey,
          locBucket,
        );
      }

      byCategoryMap.set(
        categoryKey,
        categoryBucket,
      );
    }

    const boqByCategory = Array.from(
      byCategoryMap.values(),
    )
      .filter(
        (bucket) =>
          bucket.contractValue > 0,
      )
      .sort(
        (a, b) =>
          b.contractValue -
          a.contractValue,
      );

    const boqByLocation =
      boqSummary.byLocation.map(
        (bucket) => ({
          ...bucket,

          directBudgeted:
            spendByLocation.get(
              bucket.location,
            )?.directBudgeted ?? 0,

          directActual:
            spendByLocation.get(
              bucket.location,
            )?.directActual ?? 0,
        }),
      );

    // The presentable version of "which items matter" — every item
    // with real money charged against it, not all 700+ rows of the
    // BOQ. Sorted by actual spend so the biggest real costs surface
    // first, which is what a monthly meeting actually wants to see.
    const topSpendingItems = boqSummary.items
      .filter((item) =>
        spendByItem.has(item.id),
      )
      .map((item) => {
        const spend = spendByItem.get(
          item.id,
        )!;

        return {
          id: item.id,
          itemNumber: item.itemNumber,
          description: item.description,
          location: item.location,
          category: item.category,
          contractValue: item.totalPrice,
          directBudgeted: spend.budgeted,
          directActual: spend.actual,
          variance:
            item.totalPrice -
            spend.actual,
        };
      })
      .sort(
        (a, b) =>
          b.directActual - a.directActual,
      )
      .slice(0, 10);

    return {
      generatedAt: new Date(),

      expenses: budgetSummary.totals,

      byIndirectCategory:
        budgetSummary.byIndirectCategory,

      byHeadOfficeCategory:
        budgetSummary.byHeadOfficeCategory,

      boq: boqSummary.totals,

      boqByLocation,

      boqByCategory,

      topSpendingItems,
    };
  }
}
