import { Injectable } from "@nestjs/common";
import { Prisma, Role } from "@prisma/client";
import { PrismaService } from "../../prisma/prisma.service";

export const publicUserSelect = {
  id: true,
  name: true,
  email: true,
  phone: true,
  addressStreet: true,
  addressNumber: true,
  addressComplement: true,
  addressNeighborhood: true,
  addressCity: true,
  addressState: true,
  addressZipCode: true,
  addressReference: true,
  role: true,
  birthDate: true,
  createdAt: true,
  updatedAt: true
} satisfies Prisma.UserSelect;

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  findByEmail(email: string) {
    return this.prisma.user.findFirst({
      where: { email: email.toLowerCase(), deletedAt: null }
    });
  }

  findPublicById(id: string) {
    return this.prisma.user.findFirst({
      where: { id, deletedAt: null },
      select: publicUserSelect
    });
  }

  createClient(input: {
    name: string;
    email: string;
    phone: string;
    addressStreet?: string;
    addressNumber?: string;
    addressComplement?: string;
    addressNeighborhood?: string;
    addressCity?: string;
    addressState?: string;
    addressZipCode?: string;
    addressReference?: string;
    passwordHash: string;
    birthDate?: string;
  }) {
    return this.prisma.user.create({
      data: {
        name: input.name,
        email: input.email.toLowerCase(),
        phone: input.phone,
        addressStreet: this.cleanText(input.addressStreet),
        addressNumber: this.cleanText(input.addressNumber),
        addressComplement: this.cleanText(input.addressComplement),
        addressNeighborhood: this.cleanText(input.addressNeighborhood),
        addressCity: this.cleanText(input.addressCity),
        addressState: this.cleanText(input.addressState),
        addressZipCode: this.cleanText(input.addressZipCode),
        addressReference: this.cleanText(input.addressReference),
        passwordHash: input.passwordHash,
        role: Role.CLIENT,
        birthDate: input.birthDate ? new Date(input.birthDate) : null
      },
      select: publicUserSelect
    });
  }

  private cleanText(value?: string) {
    const cleaned = value?.trim();
    return cleaned ? cleaned : null;
  }
}
