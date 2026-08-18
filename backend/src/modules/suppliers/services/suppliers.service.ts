import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { PrismaService } from '../../../prisma/prisma.service';

import { CreateSupplierDto } from '../dto/create-supplier.dto';

import { UpdateSupplierDto } from '../dto/update-supplier.dto';

@Injectable()
export class SuppliersService {
  constructor(
    private readonly prisma: PrismaService,
  ) {}

  async create(dto: CreateSupplierDto) {
    return this.prisma.supplier.create({
      data: {
        name: dto.name,

        contactPerson: dto.contactPerson,

        email: dto.email,

        phone: dto.phone,

        category: dto.category,

        supplierType: dto.supplierType,

        specialization: dto.specialization,

        address: dto.address,

        commercialRegistrationNumber:
          dto.commercialRegistrationNumber,

        vatNumber: dto.vatNumber,

        nationalAddress: dto.nationalAddress,

        iban: dto.iban,

        notes: dto.notes,
      },
    });
  }

  async findAll(includeInactive: boolean) {
    return this.prisma.supplier.findMany({
      where: includeInactive
        ? undefined
        : { isActive: true },

      orderBy: { name: 'asc' },
    });
  }

  async findOne(id: string) {
    const supplier =
      await this.prisma.supplier.findUnique({
        where: { id },
      });

    if (!supplier) {
      throw new NotFoundException(
        'Supplier not found',
      );
    }

    return supplier;
  }

  async update(
    id: string,
    dto: UpdateSupplierDto,
  ) {
    await this.findOne(id);

    return this.prisma.supplier.update({
      where: { id },

      data: {
        name: dto.name,

        contactPerson: dto.contactPerson,

        email: dto.email,

        phone: dto.phone,

        category: dto.category,

        supplierType: dto.supplierType,

        specialization: dto.specialization,

        address: dto.address,

        commercialRegistrationNumber:
          dto.commercialRegistrationNumber,

        vatNumber: dto.vatNumber,

        nationalAddress: dto.nationalAddress,

        iban: dto.iban,

        notes: dto.notes,

        isActive: dto.isActive,
      },
    });
  }
}
