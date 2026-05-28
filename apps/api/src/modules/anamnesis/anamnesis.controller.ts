import { Body, Controller, Get, Param, ParseUUIDPipe, Post, Put, UseGuards } from "@nestjs/common";
import { Role } from "@prisma/client";
import { CurrentUser } from "../../common/decorators/current-user.decorator";
import { Roles } from "../../common/decorators/roles.decorator";
import { JwtAuthGuard } from "../../common/guards/jwt-auth.guard";
import { RolesGuard } from "../../common/guards/roles.guard";
import { AuthenticatedUser } from "../../common/types/authenticated-user";
import { AnamnesisService } from "./anamnesis.service";
import { UpsertAnamnesisDto } from "./dto/upsert-anamnesis.dto";

@Controller("anamnesis")
@UseGuards(JwtAuthGuard, RolesGuard)
export class AnamnesisController {
  constructor(private readonly anamnesisService: AnamnesisService) {}

  @Get("me")
  @Roles(Role.CLIENT, Role.ADMIN)
  getMine(@CurrentUser() user: AuthenticatedUser) {
    return this.anamnesisService.getMine(user.id);
  }

  @Post()
  @Roles(Role.CLIENT)
  create(@CurrentUser() user: AuthenticatedUser, @Body() dto: UpsertAnamnesisDto) {
    return this.anamnesisService.create(user.id, dto);
  }

  @Put("me")
  @Roles(Role.CLIENT)
  updateMine(@CurrentUser() user: AuthenticatedUser, @Body() dto: UpsertAnamnesisDto) {
    return this.anamnesisService.updateMine(user.id, dto);
  }

  @Get(":userId/admin")
  @Roles(Role.ADMIN)
  getForAdmin(@Param("userId", new ParseUUIDPipe()) userId: string) {
    return this.anamnesisService.getByUserForAdmin(userId);
  }
}
