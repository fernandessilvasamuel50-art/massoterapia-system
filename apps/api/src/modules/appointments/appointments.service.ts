import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { AppointmentStatus, Prisma } from "@prisma/client";
import { PrismaService } from "../../prisma/prisma.service";
import { CreateAppointmentDto } from "./dto/create-appointment.dto";
import { UpdateAppointmentStatusDto } from "./dto/update-appointment-status.dto";
import { UpdateInternalNotesDto } from "./dto/update-internal-notes.dto";

const appointmentIncludeUser = {
  user: {
    select: {
      id: true,
      name: true,
      email: true,
      phone: true
    }
  }
} satisfies Prisma.AppointmentInclude;

@Injectable()
export class AppointmentsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: string, dto: CreateAppointmentDto) {
    const anamnesis = await this.prisma.anamnesis.findUnique({ where: { userId } });
    if (!anamnesis) {
      throw new BadRequestException("Preencha a ficha de anamnese antes de agendar uma sessão.");
    }

    if (!dto.anamnesisConfirmed) {
      throw new BadRequestException("Confirme que as informações da ficha continuam atualizadas.");
    }

    const scheduledDate = this.parseDateOnly(dto.scheduledDate);

    return this.prisma.appointment.create({
      data: {
        userId,
        scheduledDate,
        scheduledTime: dto.scheduledTime,
        notes: this.cleanText(dto.notes),
        status: AppointmentStatus.PENDING
      }
    });
  }

  getMine(userId: string) {
    return this.prisma.appointment.findMany({
      where: { userId },
      orderBy: [{ scheduledDate: "desc" }, { scheduledTime: "desc" }]
    });
  }

  getAdminAppointments(filters: { status?: AppointmentStatus; date?: string }) {
    const where: Prisma.AppointmentWhereInput = {};

    if (filters.status) {
      where.status = filters.status;
    }

    if (filters.date) {
      const date = this.parseDateOnly(filters.date);
      const nextDate = new Date(date);
      nextDate.setUTCDate(nextDate.getUTCDate() + 1);
      where.scheduledDate = { gte: date, lt: nextDate };
    }

    return this.prisma.appointment.findMany({
      where,
      include: appointmentIncludeUser,
      orderBy: [{ scheduledDate: "asc" }, { scheduledTime: "asc" }]
    });
  }

  async updateStatus(id: string, dto: UpdateAppointmentStatusDto) {
    await this.ensureAppointmentExists(id);

    return this.prisma.appointment.update({
      where: { id },
      data: { status: dto.status },
      include: appointmentIncludeUser
    });
  }

  async updateInternalNotes(id: string, dto: UpdateInternalNotesDto) {
    await this.ensureAppointmentExists(id);

    return this.prisma.appointment.update({
      where: { id },
      data: { internalNotes: dto.internalNotes.trim() },
      include: appointmentIncludeUser
    });
  }

  private async ensureAppointmentExists(id: string) {
    const appointment = await this.prisma.appointment.findUnique({ where: { id } });
    if (!appointment) {
      throw new NotFoundException("Agendamento não encontrado.");
    }
  }

  private parseDateOnly(value: string) {
    const date = new Date(`${value.slice(0, 10)}T00:00:00.000Z`);
    if (Number.isNaN(date.getTime())) {
      throw new BadRequestException("Data de agendamento inválida.");
    }
    return date;
  }

  private cleanText(value?: string | null) {
    const cleaned = value?.trim();
    return cleaned ? cleaned : null;
  }
}
