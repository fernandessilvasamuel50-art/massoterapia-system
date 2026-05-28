import { Injectable, NotFoundException } from "@nestjs/common";
import { Prisma, Role } from "@prisma/client";
import { PrismaService } from "../../prisma/prisma.service";

@Injectable()
export class ClientsService {
  constructor(private readonly prisma: PrismaService) {}

  list(search?: string) {
    const where: Prisma.UserWhereInput = {
      role: Role.CLIENT,
      deletedAt: null
    };

    const term = search?.trim();
    if (term) {
      where.OR = [
        { name: { contains: term, mode: "insensitive" } },
        { email: { contains: term, mode: "insensitive" } },
        { phone: { contains: term, mode: "insensitive" } },
        { addressNeighborhood: { contains: term, mode: "insensitive" } },
        { addressCity: { contains: term, mode: "insensitive" } }
      ];
    }

    return this.prisma.user.findMany({
      where,
      select: {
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
        birthDate: true,
        createdAt: true,
        updatedAt: true,
        anamnesis: {
          select: {
            id: true,
            riskLevel: true,
            updatedAt: true
          }
        },
        appointments: {
          orderBy: [{ scheduledDate: "desc" }, { scheduledTime: "desc" }],
          take: 1,
          select: {
            id: true,
            scheduledDate: true,
            scheduledTime: true,
            status: true
          }
        }
      },
      orderBy: { name: "asc" }
    });
  }

  async getDetail(id: string) {
    const client = await this.prisma.user.findFirst({
      where: {
        id,
        role: Role.CLIENT,
        deletedAt: null
      },
      select: {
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
        birthDate: true,
        createdAt: true,
        updatedAt: true,
        anamnesis: true,
        appointments: {
          orderBy: [{ scheduledDate: "desc" }, { scheduledTime: "desc" }]
        },
        adminNotes: {
          orderBy: { createdAt: "desc" },
          include: {
            admin: {
              select: {
                id: true,
                name: true,
                email: true
              }
            }
          }
        }
      }
    });

    if (!client) {
      throw new NotFoundException("Cliente não encontrado.");
    }

    return client;
  }
}
