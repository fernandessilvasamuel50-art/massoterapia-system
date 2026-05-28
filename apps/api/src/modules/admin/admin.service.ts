import { Injectable, NotFoundException } from "@nestjs/common";
import { AppointmentStatus, RiskLevel, Role } from "@prisma/client";
import { PrismaService } from "../../prisma/prisma.service";
import { ClientsService } from "../clients/clients.service";
import { CreateAdminNoteDto } from "./dto/create-admin-note.dto";

@Injectable()
export class AdminService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly clientsService: ClientsService
  ) {}

  async dashboard() {
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const todayEnd = new Date(todayStart);
    todayEnd.setDate(todayEnd.getDate() + 1);

    const [
      totalClients,
      totalAnamneses,
      pendingAppointments,
      todayAppointments,
      highRiskAnamneses,
      mediumRiskAnamneses
    ] = await Promise.all([
      this.prisma.user.count({ where: { role: Role.CLIENT, deletedAt: null } }),
      this.prisma.anamnesis.count(),
      this.prisma.appointment.count({ where: { status: AppointmentStatus.PENDING_ANALYSIS } }),
      this.prisma.appointment.count({
        where: {
          scheduledDate: {
            gte: todayStart,
            lt: todayEnd
          }
        }
      }),
      this.prisma.anamnesis.count({ where: { riskLevel: RiskLevel.HIGH } }),
      this.prisma.anamnesis.count({ where: { riskLevel: RiskLevel.MEDIUM } })
    ]);

    return {
      totalClients,
      totalAnamneses,
      pendingAppointments,
      todayAppointments,
      highRiskAnamneses,
      mediumRiskAnamneses
    };
  }

  clients(search?: string) {
    return this.clientsService.list(search);
  }

  clientDetail(id: string) {
    return this.clientsService.getDetail(id);
  }

  async createClientNote(clientId: string, adminId: string, dto: CreateAdminNoteDto) {
    await this.ensureClient(clientId);

    return this.prisma.adminNote.create({
      data: {
        userId: clientId,
        adminId,
        note: dto.note.trim()
      },
      include: {
        admin: {
          select: {
            id: true,
            name: true,
            email: true
          }
        }
      }
    });
  }

  async getClientNotes(clientId: string) {
    await this.ensureClient(clientId);

    return this.prisma.adminNote.findMany({
      where: { userId: clientId },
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
    });
  }

  private async ensureClient(clientId: string) {
    const client = await this.prisma.user.findFirst({
      where: { id: clientId, role: Role.CLIENT, deletedAt: null },
      select: { id: true }
    });

    if (!client) {
      throw new NotFoundException("Cliente não encontrado.");
    }
  }
}
