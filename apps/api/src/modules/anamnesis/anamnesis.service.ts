import { BadRequestException, ConflictException, Injectable, NotFoundException } from "@nestjs/common";
import { Prisma, RiskLevel } from "@prisma/client";
import { PrismaService } from "../../prisma/prisma.service";
import { MailService } from "../mail/mail.service";
import { UpsertAnamnesisDto } from "./dto/upsert-anamnesis.dto";

const anamnesisIncludeUser = {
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
      addressReference: true,
      birthDate: true
    }
  }
} satisfies Prisma.AnamnesisInclude;

@Injectable()
export class AnamnesisService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly mailService: MailService
  ) {}

  getMine(userId: string) {
    return this.prisma.anamnesis.findUnique({
      where: { userId }
    });
  }

  async create(userId: string, dto: UpsertAnamnesisDto) {
    const existing = await this.prisma.anamnesis.findUnique({ where: { userId } });
    if (existing) {
      throw new ConflictException("Este cliente já possui uma ficha ativa. Use a edição para atualizar.");
    }

    const anamnesis = await this.prisma.anamnesis.create({
      data: this.toCreateData(userId, dto)
    });

    void this.notifyAnamnesisSubmitted(userId, anamnesis.riskLevel);

    return anamnesis;
  }

  async updateMine(userId: string, dto: UpsertAnamnesisDto) {
    const existing = await this.prisma.anamnesis.findUnique({ where: { userId } });
    if (!existing) {
      throw new NotFoundException("Ficha de anamnese ainda não preenchida.");
    }

    const anamnesis = await this.prisma.anamnesis.update({
      where: { userId },
      data: {
        ...this.toUpdateData(dto),
        version: { increment: 1 }
      }
    });

    void this.notifyAnamnesisSubmitted(userId, anamnesis.riskLevel);

    return anamnesis;
  }

  async getByUserForAdmin(userId: string) {
    const anamnesis = await this.prisma.anamnesis.findUnique({
      where: { userId },
      include: anamnesisIncludeUser
    });

    if (!anamnesis) {
      throw new NotFoundException("Ficha de anamnese não encontrada para este cliente.");
    }

    return anamnesis;
  }

  calculateRiskLevel(dto: UpsertAnamnesisDto): RiskLevel {
    const highRisk =
      dto.isPregnant ||
      dto.hasPacemaker ||
      dto.hadSurgery ||
      dto.hasRecentFracture ||
      (dto.familyCancer && Boolean(dto.familyCancerWho?.trim())) ||
      dto.hasHypertensionOrHypotension ||
      dto.isUnderTreatment ||
      dto.hasBoneOrMuscleDegeneration;

    if (highRisk) {
      return RiskLevel.HIGH;
    }

    const mediumRisk =
      dto.usesMedication ||
      dto.hasHernia ||
      dto.usesIUD ||
      dto.hasMyoma ||
      dto.hasOvarianCyst ||
      dto.hasCutsOrInjuries ||
      dto.heavyMenstruation;

    return mediumRisk ? RiskLevel.MEDIUM : RiskLevel.LOW;
  }

  private toCreateData(userId: string, dto: UpsertAnamnesisDto): Prisma.AnamnesisCreateInput {
    this.validateComplementaryFields(dto);

    return {
      ...this.toData(dto),
      user: { connect: { id: userId } }
    };
  }

  private toUpdateData(dto: UpsertAnamnesisDto): Prisma.AnamnesisUpdateInput {
    this.validateComplementaryFields(dto);
    return this.toData(dto);
  }

  private toData(dto: UpsertAnamnesisDto) {
    return {
      massageTypes: dto.massageTypes,
      isPregnant: dto.isPregnant,
      pregnancyMonths: dto.isPregnant ? dto.pregnancyMonths ?? null : null,
      familyCancer: dto.familyCancer,
      familyCancerWho: dto.familyCancer ? this.cleanText(dto.familyCancerWho) : null,
      hasImplants: dto.hasImplants,
      implantsDetails: dto.hasImplants ? this.cleanText(dto.implantsDetails) : null,
      hadSurgery: dto.hadSurgery,
      surgeryDetails: dto.hadSurgery ? this.cleanText(dto.surgeryDetails) : null,
      hasHypertensionOrHypotension: dto.hasHypertensionOrHypotension,
      bloodPressure: dto.hasHypertensionOrHypotension ? this.cleanText(dto.bloodPressure) : null,
      heavyMenstruation: dto.heavyMenstruation,
      heavyMenstruationDetails: dto.heavyMenstruation ? this.cleanText(dto.heavyMenstruationDetails) : null,
      hasMyoma: dto.hasMyoma,
      usesIUD: dto.usesIUD,
      hasOvarianCyst: dto.hasOvarianCyst,
      ovarianCystDetails: dto.hasOvarianCyst ? this.cleanText(dto.ovarianCystDetails) : null,
      hasHernia: dto.hasHernia,
      herniaDetails: dto.hasHernia ? this.cleanText(dto.herniaDetails) : null,
      hasPacemaker: dto.hasPacemaker,
      hasRecentFracture: dto.hasRecentFracture,
      recentFractureDetails: dto.hasRecentFracture ? this.cleanText(dto.recentFractureDetails) : null,
      hasCutsOrInjuries: dto.hasCutsOrInjuries,
      cutsOrInjuriesDetails: dto.hasCutsOrInjuries ? this.cleanText(dto.cutsOrInjuriesDetails) : null,
      hasBoneOrMuscleDegeneration: dto.hasBoneOrMuscleDegeneration,
      degenerationDetails: dto.hasBoneOrMuscleDegeneration ? this.cleanText(dto.degenerationDetails) : null,
      usesMedication: dto.usesMedication,
      medicationDetails: dto.usesMedication ? this.cleanText(dto.medicationDetails) : null,
      isUnderTreatment: dto.isUnderTreatment,
      treatmentDetails: dto.isUnderTreatment ? this.cleanText(dto.treatmentDetails) : null,
      smokes: dto.smokes,
      drinksAlcohol: dto.drinksAlcohol,
      drinksWaterDaily: dto.drinksWaterDaily,
      waterCupsAverage: dto.drinksWaterDaily ? dto.waterCupsAverage ?? null : null,
      exercises: dto.exercises,
      exerciseFrequency: dto.exercises ? this.cleanText(dto.exerciseFrequency) : null,
      works: dto.works,
      workDescription: dto.works ? this.cleanText(dto.workDescription) : null,
      studies: dto.studies,
      studyDescription: dto.studies ? this.cleanText(dto.studyDescription) : null,
      additionalInfo: this.cleanText(dto.additionalInfo),
      clientSignature: dto.clientSignature.trim(),
      acceptedTerms: dto.acceptedTerms,
      riskLevel: this.calculateRiskLevel(dto)
    };
  }

  private validateComplementaryFields(dto: UpsertAnamnesisDto) {
    if (dto.isPregnant && !dto.pregnancyMonths) {
      throw new BadRequestException("Informe o tempo de gestação em meses.");
    }

    if (!dto.clientSignature.trim()) {
      throw new BadRequestException("A assinatura digitada é obrigatória.");
    }
  }

  private cleanText(value?: string | null) {
    const cleaned = value?.trim();
    return cleaned ? cleaned : null;
  }

  private async notifyAnamnesisSubmitted(userId: string, riskLevel: RiskLevel) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, name: true, email: true, phone: true }
    });

    if (user) {
      await this.mailService.sendAnamnesisSubmittedEmail(user, riskLevel);
    }
  }
}
