import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { Prisma } from '@prisma/client';

import * as XLSX from 'xlsx';

import { PrismaService } from '../../../prisma/prisma.service';

import { CreateProcurementRequestDto } from '../dto/create-procurement-request.dto';

import { UpdateProcurementRequestDto } from '../dto/update-procurement-request.dto';

import { UpdateProcurementRequestStatusDto } from '../dto/update-procurement-request-status.dto';

import { CreateRfqDto } from '../dto/create-rfq.dto';

import { UpdateRfqStatusDto } from '../dto/update-rfq-status.dto';

import { UpdateQuotationDto } from '../dto/update-quotation.dto';

import { CreateQuotationDto } from '../dto/create-quotation.dto';

import { QuotationLineItemInputDto } from '../dto/quotation-line-item-input.dto';

import { SelectQuotationDto } from '../dto/select-quotation.dto';

import { CreatePurchaseOrderDto } from '../dto/create-purchase-order.dto';

import { UpdatePurchaseOrderDto } from '../dto/update-purchase-order.dto';

import { UpdatePurchaseOrderStatusDto } from '../dto/update-purchase-order-status.dto';

import { extractQuotationDraft } from './quotation-pdf-extractor';

import { generateRfqPdf } from './rfq-pdf-generator';

const SAFE_USER_SELECT = {
  id: true,
  fullName: true,
  jobTitle: true,
} satisfies Prisma.UserSelect;

const CLOSED_PO_STATUSES = [
  'ISSUED',
  'DELIVERED',
  'CLOSED',
];

@Injectable()
export class ProcurementService {
  constructor(
    private readonly prisma: PrismaService,
  ) {}

  // =========================================================
  // Procurement Requests
  // =========================================================

  async createRequest(
    projectId: string,
    userId: string,
    dto: CreateProcurementRequestDto,
  ) {
    const count =
      await this.prisma.procurementRequest.count(
        { where: { projectId } },
      );

    return this.prisma.procurementRequest.create({
      data: {
        projectId,

        requestNumber: `PR-${String(count + 1).padStart(3, '0')}`,

        title: dto.title,

        description: dto.description,

        category: dto.category,

        quantity: dto.quantity,

        unit: dto.unit,

        estimatedValue: dto.estimatedValue,

        neededByDate: dto.neededByDate
          ? new Date(dto.neededByDate)
          : undefined,

        requestedById: userId,
      },

      include: {
        requestedBy: {
          select: SAFE_USER_SELECT,
        },
      },
    });
  }

  async getRequests(projectId: string) {
    return this.prisma.procurementRequest.findMany(
      {
        where: { projectId },

        include: {
          requestedBy: {
            select: SAFE_USER_SELECT,
          },

          rfqs: {
            select: { id: true },
          },

          purchaseOrders: {
            select: {
              id: true,
              poNumber: true,
              status: true,
            },
          },
        },

        orderBy: { createdAt: 'desc' },
      },
    );
  }

  async getRequestDetail(id: string) {
    const request =
      await this.prisma.procurementRequest.findUnique(
        {
          where: { id },

          include: {
            requestedBy: {
              select: SAFE_USER_SELECT,
            },

            rfqs: {
              include: {
                sentBy: {
                  select: SAFE_USER_SELECT,
                },

                quotations: {
                  include: { supplier: true, lineItems: true },

                  orderBy: {
                    totalPrice: 'asc',
                  },
                },
              },

              orderBy: { createdAt: 'desc' },
            },

            purchaseOrders: {
              include: {
                supplier: true,

                budgetLine: true,
              },

              orderBy: { createdAt: 'desc' },
            },
          },
        },
      );

    if (!request) {
      throw new NotFoundException(
        'Procurement request not found',
      );
    }

    return request;
  }

  async updateRequest(
    id: string,
    dto: UpdateProcurementRequestDto,
  ) {
    await this.findRequestOrThrow(id);

    return this.prisma.procurementRequest.update({
      where: { id },

      data: {
        title: dto.title,

        description: dto.description,

        category: dto.category,

        quantity: dto.quantity,

        unit: dto.unit,

        estimatedValue: dto.estimatedValue,

        neededByDate: dto.neededByDate
          ? new Date(dto.neededByDate)
          : undefined,
      },

      include: {
        requestedBy: {
          select: SAFE_USER_SELECT,
        },
      },
    });
  }

  async updateRequestStatus(
    id: string,
    dto: UpdateProcurementRequestStatusDto,
  ) {
    await this.findRequestOrThrow(id);

    return this.prisma.procurementRequest.update({
      where: { id },

      data: { status: dto.status },

      include: {
        requestedBy: {
          select: SAFE_USER_SELECT,
        },
      },
    });
  }

  async removeRequest(id: string) {
    const request =
      await this.findRequestOrThrow(id);

    const rfqCount =
      await this.prisma.rFQ.count({
        where: { procurementRequestId: id },
      });

    const poCount =
      await this.prisma.purchaseOrder.count({
        where: { procurementRequestId: id },
      });

    if (rfqCount > 0 || poCount > 0) {
      throw new BadRequestException(
        'Cannot delete a procurement request that already has RFQs or purchase orders',
      );
    }

    await this.prisma.procurementRequest.delete({
      where: { id: request.id },
    });

    return {
      message: 'Procurement request deleted',
    };
  }

  private async findRequestOrThrow(id: string) {
    const request =
      await this.prisma.procurementRequest.findUnique(
        { where: { id } },
      );

    if (!request) {
      throw new NotFoundException(
        'Procurement request not found',
      );
    }

    return request;
  }

  // =========================================================
  // RFQs & Quotations
  // =========================================================

  async createRfq(
    procurementRequestId: string,
    userId: string,
    dto: CreateRfqDto,
  ) {
    const request = await this.findRequestOrThrow(
      procurementRequestId,
    );

    const count = await this.prisma.rFQ.count({
      where: {
        procurementRequest: {
          projectId: request.projectId,
        },
      },
    });

    const rfq = await this.prisma.rFQ.create({
      data: {
        procurementRequestId,

        rfqNumber: `RFQ-${String(count + 1).padStart(3, '0')}`,

        dueDate: dto.dueDate
          ? new Date(dto.dueDate)
          : undefined,

        notes: dto.notes,

        status: 'SENT',

        sentById: userId,

        quotations: {
          create: dto.supplierIds.map(
            (supplierId) => ({
              projectId: request.projectId,
              supplierId,
              status: 'PENDING' as const,
            }),
          ),
        },
      },

      include: {
        sentBy: { select: SAFE_USER_SELECT },

        quotations: {
          include: { supplier: true, lineItems: true },
        },
      },
    });

    await this.prisma.procurementRequest.update({
      where: { id: procurementRequestId },

      data: { status: 'RFQ_IN_PROGRESS' },
    });

    return rfq;
  }

  async getRfqsForRequest(
    procurementRequestId: string,
  ) {
    return this.prisma.rFQ.findMany({
      where: { procurementRequestId },

      include: {
        sentBy: { select: SAFE_USER_SELECT },

        quotations: {
          include: { supplier: true, lineItems: true },

          orderBy: { totalPrice: 'asc' },
        },
      },

      orderBy: { createdAt: 'desc' },
    });
  }

  async updateRfqStatus(
    id: string,
    dto: UpdateRfqStatusDto,
  ) {
    const rfq =
      await this.prisma.rFQ.findUnique({
        where: { id },
      });

    if (!rfq) {
      throw new NotFoundException(
        'RFQ not found',
      );
    }

    return this.prisma.rFQ.update({
      where: { id },

      data: { status: dto.status },

      include: {
        sentBy: { select: SAFE_USER_SELECT },

        quotations: {
          include: { supplier: true, lineItems: true },
        },
      },
    });
  }

  // ---- Procurement request items (Excel import) + professional
  // PDF — lives on the base request itself, so the full material
  // list and a ready-to-send PDF exist before any specific
  // RFQ/supplier is even chosen. ----

  async importRequestItemsFromExcel(
    requestId: string,
    fileBuffer: Buffer,
  ) {
    await this.findRequestOrThrow(requestId);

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
      'material',
      'material description',
      'وصف البند',
      'الوصف',
      'وصف',
      'البيان',
      'بيان',
      'المادة',
      'اسم المادة',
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
      'required quantity',
      'الكمية',
      'الكميه',
      'الكمية المطلوبة',
      'كمية',
    ];

    const NOTES_KEYS = [
      'notes',
      'remarks',
      'specification',
      'specs',
      'ملاحظات',
      'المواصفات',
      'مواصفات',
    ];

    const ALL_CANDIDATE_KEYS = [
      ...ITEM_NUMBER_KEYS,
      ...DESCRIPTION_KEYS,
      ...UNIT_KEYS,
      ...QUANTITY_KEYS,
      ...NOTES_KEYS,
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

    if (bestScore < 1) {
      throw new BadRequestException(
        `Couldn't find a recognizable header row in this file. The columns we detected were: ${headerRow
          .filter(Boolean)
          .join(', ') || '(none)'}. ` +
          'Make sure the file has one row with column titles like Description, Unit and Quantity (Arabic equivalents are also supported) before the data starts.',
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

    const findValue = (
      row: Record<string, unknown>,
      candidates: string[],
    ) => {
      const keys = Object.keys(row);

      for (const candidate of candidates) {
        const key = keys.find(
          (k) => normalize(k) === candidate,
        );

        if (
          key &&
          row[key] !== null &&
          row[key] !== undefined &&
          String(row[key]).trim() !== ''
        ) {
          return row[key];
        }
      }

      return undefined;
    };

    const ARABIC_INDIC_DIGITS =
      '٠١٢٣٤٥٦٧٨٩';

    const parseNumber = (
      raw: unknown,
    ): number | undefined => {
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
        .replace(/,/g, '')
        .replace(/[^0-9.\-]/g, '');

      if (!westernized) {
        return undefined;
      }

      const value = Number(westernized);

      return Number.isFinite(value)
        ? value
        : undefined;
    };

    const itemsToCreate: Prisma.ProcurementRequestLineItemCreateManyInput[] =
      [];

    let skipped = 0;
    const skipReasons: string[] = [];

    rows.forEach((row, index) => {
      const description = findValue(
        row,
        DESCRIPTION_KEYS,
      );

      if (!description) {
        skipped += 1;

        skipReasons.push(
          `Row ${index + headerRowIndex + 2}: no description found`,
        );

        return;
      }

      itemsToCreate.push({
        procurementRequestId: requestId,

        itemNumber: findValue(
          row,
          ITEM_NUMBER_KEYS,
        )
          ? String(
              findValue(
                row,
                ITEM_NUMBER_KEYS,
              ),
            ).trim()
          : null,

        description: String(
          description,
        ).trim(),

        unit: findValue(row, UNIT_KEYS)
          ? String(
              findValue(row, UNIT_KEYS),
            ).trim()
          : null,

        quantity: parseNumber(
          findValue(row, QUANTITY_KEYS),
        ),

        notes: findValue(row, NOTES_KEYS)
          ? String(
              findValue(row, NOTES_KEYS),
            ).trim()
          : null,

        sortOrder: index,
      });
    });

    if (!itemsToCreate.length) {
      throw new BadRequestException(
        'No usable rows were found — every row needs at least a description.',
      );
    }

    // Re-importing replaces the request's full item list rather
    // than appending — the sheet is the single source of truth for
    // what's being requested.
    await this.prisma.$transaction([
      this.prisma.procurementRequestLineItem.deleteMany(
        {
          where: {
            procurementRequestId: requestId,
          },
        },
      ),

      this.prisma.procurementRequestLineItem.createMany(
        {
          data: itemsToCreate,
        },
      ),
    ]);

    return {
      imported: itemsToCreate.length,
      skipped,
      detectedColumns: headerRow.filter(
        Boolean,
      ),
      skipReasons,
    };
  }

  async getRequestPdf(requestId: string) {
    const request =
      await this.prisma.procurementRequest.findUnique(
        {
          where: { id: requestId },

          include: {
            project: true,

            lineItems: {
              orderBy: { sortOrder: 'asc' },
            },

            // Suppliers invited so far (if any RFQ has already
            // been sent) — listed on the PDF's addressee block so
            // it stays accurate even before or after that step.
            rfqs: {
              include: {
                quotations: {
                  include: { supplier: true },
                },
              },
            },
          },
        },
      );

    if (!request) {
      throw new NotFoundException(
        'Procurement request not found',
      );
    }

    const supplierMap = new Map<
      string,
      {
        name: string;
        contactPerson?: string | null;
      }
    >();

    for (const rfq of request.rfqs) {
      for (const quotation of rfq.quotations) {
        supplierMap.set(
          quotation.supplier.id,
          {
            name: quotation.supplier.name,
            contactPerson:
              quotation.supplier
                .contactPerson,
          },
        );
      }
    }

    const buffer = await generateRfqPdf({
      documentNumber: request.requestNumber,
      createdAt: request.createdAt,
      dueDate: request.neededByDate,
      notes: request.description,
      projectName: request.project.name,
      projectCode: request.project.code,
      suppliers: Array.from(
        supplierMap.values(),
      ),
      lineItems: request.lineItems.map(
        (item) => ({
          itemNumber: item.itemNumber,
          description: item.description,
          unit: item.unit,
          quantity: item.quantity,
        }),
      ),
      fallbackItem: {
        description: request.title,
        quantity: request.quantity,
        unit: request.unit,
      },
    });

    return {
      buffer,
      filename: `${request.requestNumber}.pdf`,
    };
  }

  // ---- Quotations database (multi-item, RFQ-optional) ----

  // A quotation's own `totalPrice` is kept authoritative for the
  // purchase-order flow (award / PO creation reads it directly) —
  // whenever it has real line items, this recomputes it as their
  // sum so the two never drift apart.
  private async recomputeQuotationTotal(
    quotationId: string,
  ) {
    const items =
      await this.prisma.quotationLineItem.findMany(
        {
          where: { quotationId },

          select: { totalPrice: true },
        },
      );

    if (items.length === 0) {
      return;
    }

    const total = items.reduce(
      (sum, item) =>
        sum + (item.totalPrice ?? 0),
      0,
    );

    await this.prisma.quotation.update({
      where: { id: quotationId },

      data: { totalPrice: total },
    });
  }

  private lineItemCreateData(
    item: QuotationLineItemInputDto,
  ) {
    const totalPrice =
      item.totalPrice ??
      (item.quantity !== undefined &&
      item.unitPrice !== undefined
        ? item.quantity * item.unitPrice
        : undefined);

    return {
      description: item.description,
      unit: item.unit,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
      totalPrice,
      category: item.category,
      notes: item.notes,
    };
  }

  async createQuotation(
    projectId: string,
    dto: CreateQuotationDto,
  ) {
    if (dto.rfqId) {
      const rfq =
        await this.prisma.rFQ.findUnique({
          where: { id: dto.rfqId },

          include: { procurementRequest: true },
        });

      if (
        !rfq ||
        rfq.procurementRequest.projectId !==
          projectId
      ) {
        throw new BadRequestException(
          'RFQ not found on this project',
        );
      }
    }

    const lineItemsData = (
      dto.lineItems ?? []
    ).map((item) =>
      this.lineItemCreateData(item),
    );

    const totalFromItems = lineItemsData.length
      ? lineItemsData.reduce(
          (sum, item) =>
            sum + (item.totalPrice ?? 0),
          0,
        )
      : undefined;

    const quotation =
      await this.prisma.quotation.create({
        data: {
          projectId,

          rfqId: dto.rfqId,

          supplierId: dto.supplierId,

          quotationNumber:
            dto.quotationNumber,

          quotationDate: dto.quotationDate
            ? new Date(dto.quotationDate)
            : undefined,

          unitPrice: dto.unitPrice,

          totalPrice:
            totalFromItems ?? dto.totalPrice,

          deliveryDays: dto.deliveryDays,

          validUntil: dto.validUntil
            ? new Date(dto.validUntil)
            : undefined,

          notes: dto.notes,

          status:
            totalFromItems !== undefined ||
            dto.totalPrice !== undefined
              ? 'RECEIVED'
              : 'PENDING',

          lineItems: {
            create: lineItemsData,
          },
        },

        include: {
          supplier: true,

          lineItems: true,

          rfq: {
            select: { id: true, rfqNumber: true },
          },
        },
      });

    return quotation;
  }

  async getQuotations(projectId: string) {
    return this.prisma.quotation.findMany({
      where: { projectId },

      include: {
        supplier: true,

        lineItems: true,

        rfq: {
          select: { id: true, rfqNumber: true },
        },
      },

      orderBy: { createdAt: 'desc' },
    });
  }

  async updateQuotation(
    id: string,
    dto: UpdateQuotationDto,
  ) {
    const quotation =
      await this.prisma.quotation.findUnique({
        where: { id },
      });

    if (!quotation) {
      throw new NotFoundException(
        'Quotation not found',
      );
    }

    const autoStatus =
      !dto.status &&
      (dto.unitPrice !== undefined ||
        dto.totalPrice !== undefined ||
        dto.lineItems !== undefined)
        ? ('RECEIVED' as const)
        : undefined;

    const lineItemsData = dto.lineItems?.map(
      (item) => this.lineItemCreateData(item),
    );

    const totalFromItems =
      lineItemsData && lineItemsData.length > 0
        ? lineItemsData.reduce(
            (sum, item) =>
              sum + (item.totalPrice ?? 0),
            0,
          )
        : undefined;

    const updated =
      await this.prisma.quotation.update({
        where: { id },

        data: {
          supplierId: dto.supplierId,

          quotationNumber:
            dto.quotationNumber,

          quotationDate: dto.quotationDate
            ? new Date(dto.quotationDate)
            : undefined,

          unitPrice: dto.unitPrice,

          totalPrice:
            totalFromItems ?? dto.totalPrice,

          deliveryDays: dto.deliveryDays,

          validUntil: dto.validUntil
            ? new Date(dto.validUntil)
            : undefined,

          notes: dto.notes,

          status: dto.status ?? autoStatus,

          // Replaces the entire line-item set in the same call
          // when `lineItems` was included in the request at all
          // (an empty array clears them; omitting the field
          // entirely leaves the existing items untouched).
          ...(lineItemsData
            ? {
                lineItems: {
                  deleteMany: {},
                  create: lineItemsData,
                },
              }
            : {}),
        },

        include: {
          supplier: true,

          lineItems: true,

          rfq: {
            select: { id: true, rfqNumber: true },
          },
        },
      });

    return updated;
  }

  async extractQuotationPdf(
    fileBuffer: Buffer,
  ) {
    const suppliers =
      await this.prisma.supplier.findMany({
        where: { isActive: true },

        select: { id: true, name: true },
      });

    return extractQuotationDraft(
      fileBuffer,
      suppliers,
    );
  }

  // =========================================================
  // Purchase Orders
  // =========================================================

  async selectQuotation(
    quotationId: string,
    userId: string,
    dto: SelectQuotationDto,
  ) {
    const quotation =
      await this.prisma.quotation.findUnique({
        where: { id: quotationId },

        include: {
          rfq: {
            include: {
              procurementRequest: true,
            },
          },
        },
      });

    if (!quotation) {
      throw new NotFoundException(
        'Quotation not found',
      );
    }

    if (quotation.totalPrice == null) {
      throw new BadRequestException(
        'Quotation must have a total price recorded before it can be selected',
      );
    }

    // Every quotation carries its own projectId directly now, so
    // this works whether it came from a formal RFQ or was logged
    // standalone into the quotations database.
    const projectId = quotation.projectId;

    const poCount =
      await this.prisma.purchaseOrder.count({
        where: { projectId },
      });

    const po =
      await this.prisma.purchaseOrder.create({
        data: {
          projectId,

          procurementRequestId:
            quotation.rfq
              ?.procurementRequestId,

          quotationId: quotation.id,

          poNumber: `PO-${String(poCount + 1).padStart(3, '0')}`,

          supplierId: quotation.supplierId,

          totalAmount: quotation.totalPrice,

          expectedDeliveryDate:
            dto.expectedDeliveryDate
              ? new Date(
                  dto.expectedDeliveryDate,
                )
              : undefined,

          budgetLineId: dto.budgetLineId,

          notes: dto.notes,

          createdById: userId,

          status: 'DRAFT',
        },

        include: {
          supplier: true,

          budgetLine: true,

          createdBy: {
            select: SAFE_USER_SELECT,
          },
        },
      });

    await this.prisma.quotation.update({
      where: { id: quotationId },

      data: { status: 'SELECTED' },
    });

    // A standalone quotation (no rfqId) has no sibling quotations to
    // reject and no procurement request to advance — only run this
    // when it actually came from a formal RFQ.
    if (quotation.rfqId) {
      await this.prisma.quotation.updateMany({
        where: {
          rfqId: quotation.rfqId,

          id: { not: quotationId },
        },

        data: { status: 'REJECTED' },
      });
    }

    if (quotation.rfq) {
      await this.prisma.procurementRequest.update(
        {
          where: {
            id: quotation.rfq
              .procurementRequestId,
          },

          data: { status: 'ORDERED' },
        },
      );
    }

    return po;
  }

  async createPurchaseOrder(
    projectId: string,
    userId: string,
    dto: CreatePurchaseOrderDto,
  ) {
    const count =
      await this.prisma.purchaseOrder.count({
        where: { projectId },
      });

    return this.prisma.purchaseOrder.create({
      data: {
        projectId,

        procurementRequestId:
          dto.procurementRequestId,

        poNumber: `PO-${String(count + 1).padStart(3, '0')}`,

        supplierId: dto.supplierId,

        totalAmount: dto.totalAmount,

        expectedDeliveryDate:
          dto.expectedDeliveryDate
            ? new Date(dto.expectedDeliveryDate)
            : undefined,

        budgetLineId: dto.budgetLineId,

        notes: dto.notes,

        createdById: userId,

        status: 'DRAFT',
      },

      include: {
        supplier: true,

        budgetLine: true,

        createdBy: {
          select: SAFE_USER_SELECT,
        },
      },
    });
  }

  async getPurchaseOrders(projectId: string) {
    return this.prisma.purchaseOrder.findMany({
      where: { projectId },

      include: {
        supplier: true,

        budgetLine: true,

        createdBy: {
          select: SAFE_USER_SELECT,
        },

        procurementRequest: {
          select: {
            id: true,
            requestNumber: true,
            title: true,
          },
        },
      },

      orderBy: { createdAt: 'desc' },
    });
  }

  async getPurchaseOrderDetail(id: string) {
    const po =
      await this.prisma.purchaseOrder.findUnique(
        {
          where: { id },

          include: {
            supplier: true,

            budgetLine: true,

            createdBy: {
              select: SAFE_USER_SELECT,
            },

            procurementRequest: true,

            quotation: true,
          },
        },
      );

    if (!po) {
      throw new NotFoundException(
        'Purchase order not found',
      );
    }

    return po;
  }

  async updatePurchaseOrder(
    id: string,
    dto: UpdatePurchaseOrderDto,
  ) {
    const po = await this.findPoOrThrow(id);

    if (
      CLOSED_PO_STATUSES.includes(po.status) &&
      (dto.totalAmount !== undefined ||
        dto.budgetLineId !== undefined)
    ) {
      throw new BadRequestException(
        'The order amount and budget line cannot be changed once the order has been issued',
      );
    }

    return this.prisma.purchaseOrder.update({
      where: { id },

      data: {
        totalAmount: dto.totalAmount,

        budgetLineId: dto.budgetLineId,

        expectedDeliveryDate:
          dto.expectedDeliveryDate
            ? new Date(dto.expectedDeliveryDate)
            : undefined,

        notes: dto.notes,
      },

      include: {
        supplier: true,

        budgetLine: true,
      },
    });
  }

  async updatePurchaseOrderStatus(
    id: string,
    dto: UpdatePurchaseOrderStatusDto,
  ) {
    const po = await this.findPoOrThrow(id);

    const data: Prisma.PurchaseOrderUpdateInput =
      {
        status: dto.status,
      };

    if (dto.status === 'ISSUED' && !po.issueDate) {
      data.issueDate = new Date();
    }

    if (dto.actualDeliveryDate) {
      data.actualDeliveryDate = new Date(
        dto.actualDeliveryDate,
      );
    } else if (
      dto.status === 'DELIVERED' &&
      !po.actualDeliveryDate
    ) {
      data.actualDeliveryDate = new Date();
    }

    // ---- Cost Control linkage ----
    // The first time a PO with a linked budget line moves into
    // ISSUED, commit its amount to that budget line's actual cost.
    const alreadyCommitted =
      CLOSED_PO_STATUSES.includes(po.status);

    const shouldCommitToBudget =
      dto.status === 'ISSUED' &&
      !alreadyCommitted &&
      !!po.budgetLineId;

    const [updated] = await this.prisma.$transaction(
      [
        this.prisma.purchaseOrder.update({
          where: { id },

          data,

          include: {
            supplier: true,

            budgetLine: true,

            createdBy: {
              select: SAFE_USER_SELECT,
            },
          },
        }),

        ...(shouldCommitToBudget
          ? [
              this.prisma.budgetLine.update({
                where: { id: po.budgetLineId! },

                data: {
                  actualAmount: {
                    increment: po.totalAmount,
                  },
                },
              }),
            ]
          : []),
      ],
    );

    if (dto.status === 'CLOSED' && po.procurementRequestId) {
      await this.prisma.procurementRequest
        .update({
          where: { id: po.procurementRequestId },

          data: { status: 'CLOSED' },
        })
        .catch(() => undefined);
    }

    return updated;
  }

  private async findPoOrThrow(id: string) {
    const po =
      await this.prisma.purchaseOrder.findUnique(
        { where: { id } },
      );

    if (!po) {
      throw new NotFoundException(
        'Purchase order not found',
      );
    }

    return po;
  }

  // =========================================================
  // Procurement Register
  // =========================================================

  async getProcurementRegister(
    projectId: string,
  ) {
    const [requests, purchaseOrders] =
      await Promise.all([
        this.prisma.procurementRequest.findMany({
          where: { projectId },

          include: {
            requestedBy: {
              select: SAFE_USER_SELECT,
            },
          },
        }),

        this.prisma.purchaseOrder.findMany({
          where: { projectId },

          include: {
            supplier: true,

            createdBy: {
              select: SAFE_USER_SELECT,
            },
          },
        }),
      ]);

    const register = [
      ...requests.map((item) => ({
        id: item.id,
        type: 'PROCUREMENT_REQUEST' as const,
        number: item.requestNumber,
        title: item.title,
        status: item.status as string,
        party: item.requestedBy.fullName,
        amount: item.estimatedValue ?? null,
        createdAt: item.createdAt,
      })),

      ...purchaseOrders.map((item) => ({
        id: item.id,
        type: 'PURCHASE_ORDER' as const,
        number: item.poNumber,
        title: item.supplier.name,
        status: item.status as string,
        party: item.createdBy.fullName,
        amount: item.totalAmount,
        createdAt: item.createdAt,
      })),
    ];

    return register.sort(
      (a, b) =>
        b.createdAt.getTime() -
        a.createdAt.getTime(),
    );
  }
}
