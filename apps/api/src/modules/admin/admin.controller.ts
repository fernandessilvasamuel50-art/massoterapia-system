import { Body, Controller, Get, Param, ParseUUIDPipe, Post, Query, UseGuards } from "@nestjs/common";
import { Role } from "@prisma/client";
import { CurrentUser } from "../../common/decorators/current-user.decorator";
import { Roles } from "../../common/decorators/roles.decorator";
import { JwtAuthGuard } from "../../common/guards/jwt-auth.guard";
import { RolesGuard } from "../../common/guards/roles.guard";
import { AuthenticatedUser } from "../../common/types/authenticated-user";
import { AdminService } from "./admin.service";
import { CreateAdminNoteDto } from "./dto/create-admin-note.dto";

@Controller("admin")
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.ADMIN)
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Get("dashboard")
  dashboard() {
    return this.adminService.dashboard();
  }

  @Get("clients")
  clients(@Query("search") search?: string) {
    return this.adminService.clients(search);
  }

  @Get("clients/:id")
  clientDetail(@Param("id", new ParseUUIDPipe()) id: string) {
    return this.adminService.clientDetail(id);
  }

  @Post("clients/:id/notes")
  createClientNote(
    @Param("id", new ParseUUIDPipe()) id: string,
    @CurrentUser() admin: AuthenticatedUser,
    @Body() dto: CreateAdminNoteDto
  ) {
    return this.adminService.createClientNote(id, admin.id, dto);
  }

  @Get("clients/:id/notes")
  getClientNotes(@Param("id", new ParseUUIDPipe()) id: string) {
    return this.adminService.getClientNotes(id);
  }
}
