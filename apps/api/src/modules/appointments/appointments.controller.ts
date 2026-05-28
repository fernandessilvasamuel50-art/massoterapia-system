import { BadRequestException, Body, Controller, Get, Param, ParseUUIDPipe, Patch, Post, Query, UseGuards } from "@nestjs/common";
import { AppointmentStatus, Role } from "@prisma/client";
import { CurrentUser } from "../../common/decorators/current-user.decorator";
import { Roles } from "../../common/decorators/roles.decorator";
import { JwtAuthGuard } from "../../common/guards/jwt-auth.guard";
import { RolesGuard } from "../../common/guards/roles.guard";
import { AuthenticatedUser } from "../../common/types/authenticated-user";
import { AppointmentsService } from "./appointments.service";
import { CreateAppointmentDto } from "./dto/create-appointment.dto";
import { UpdateAppointmentStatusDto } from "./dto/update-appointment-status.dto";
import { UpdateInternalNotesDto } from "./dto/update-internal-notes.dto";

@Controller("appointments")
@UseGuards(JwtAuthGuard, RolesGuard)
export class AppointmentsController {
  constructor(private readonly appointmentsService: AppointmentsService) {}

  @Post()
  @Roles(Role.CLIENT)
  create(@CurrentUser() user: AuthenticatedUser, @Body() dto: CreateAppointmentDto) {
    return this.appointmentsService.create(user.id, dto);
  }

  @Get("me")
  @Roles(Role.CLIENT)
  getMine(@CurrentUser() user: AuthenticatedUser) {
    return this.appointmentsService.getMine(user.id);
  }

  @Get("admin")
  @Roles(Role.ADMIN)
  getAdmin(@Query("status") status?: string, @Query("date") date?: string) {
    if (status && !Object.values(AppointmentStatus).includes(status as AppointmentStatus)) {
      throw new BadRequestException("Status de agendamento inválido.");
    }

    return this.appointmentsService.getAdminAppointments({
      status: status as AppointmentStatus | undefined,
      date
    });
  }

  @Patch(":id/status")
  @Roles(Role.ADMIN)
  updateStatus(@Param("id", new ParseUUIDPipe()) id: string, @Body() dto: UpdateAppointmentStatusDto) {
    return this.appointmentsService.updateStatus(id, dto);
  }

  @Patch(":id/internal-notes")
  @Roles(Role.ADMIN)
  updateInternalNotes(@Param("id", new ParseUUIDPipe()) id: string, @Body() dto: UpdateInternalNotesDto) {
    return this.appointmentsService.updateInternalNotes(id, dto);
  }
}
