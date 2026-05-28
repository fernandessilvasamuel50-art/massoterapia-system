import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { AppointmentStatus, Prisma } from "@prisma/client";
import { PrismaService } from "../../prisma/prisma.service";
import { MailService } from "../mail/mail.service";
import { CreateAppointmentDto } from "./dto/create-appointment.dto";
import { UpdateAppointmentStatusDto } from "./dto/update-appointment-status.dto";
import { UpdateInternalNotesDto } from "./dto/update-internal-notes.dto";

const appointmentIncludeUser = {
  user: {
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
      addressReference: true
    }
  }
} satisfies Prisma.AppointmentInclude;

@Injectable()
export class AppointmentsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly mailService: MailService
  ) {}

  async create(userId: string, dto: CreateAppointmentDto) {
    const anamnesis = await this.prisma.anamnesis.findUnique({ where: { userId } });
    if (!anamnesis) {
      throw new BadRequestException("Preencha a ficha de anamnese antes de agendar uma sessao.");
    }

    if (!dto.anamnesisConfirmed) {
      throw new BadRequestException("Confirme que as informacoes da ficha continuam atualizadas.");
    }

    const scheduledDate = this.parseDateOnly(dto.scheduledDate);

    const appointment = await this.prisma.appointment.create({
      data: {
        userId,
        scheduledDate,
        scheduledTime: dto.scheduledTime,
        notes: this.cleanText(dto.notes),
        status: AppointmentStatus.PENDING_ANALYSIS
      },
      include: appointmentIncludeUser
    });

    void this.mailService.sendAppointmentRequestedEmail(appointment.user, appointment);
    void this.mailService.sendAdminNewAppointmentEmail(appointment);

    return appointment;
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
    const current = await this.ensureAppointmentExists(id);

    const appointment = await this.prisma.appointment.update({
      where: { id },
      data: { status: dto.status },
      include: appointmentIncludeUser
    });

    if (current.status !== dto.status && dto.status === AppointmentStatus.CONFIRMED) {
      void this.mailService.sendAppointmentConfirmedEmail(appointment.user, appointment);
    }

    if (current.status !== dto.status && dto.status === AppointmentStatus.CANCELLED) {
      void this.mailService.sendAppointmentCancelledEmail(appointment.user, appointment);
    }

    return appointment;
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
      throw new NotFoundException("Agendamento nao encontrado.");
    }

    return appointment;
  }

  private parseDateOnly(value: string) {
    const date = new Date(`${value.slice(0, 10)}T00:00:00.000Z`);
    if (Number.isNaN(date.getTime())) {
      throw new BadRequestException("Data de agendamento invalida.");
    }
    return date;
  }

  private cleanText(value?: string | null) {
    const cleaned = value?.trim();
    return cleaned ? cleaned : null;
  }
}
