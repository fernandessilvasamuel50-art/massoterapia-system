import { Injectable, Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { AppointmentStatus, RiskLevel } from "@prisma/client";
import { renderBaseEmail } from "./templates/base-email.template";

type MailRecipient = {
  email: string;
  name?: string | null;
};

type SendEmailInput = {
  to: MailRecipient[];
  subject: string;
  htmlContent: string;
};

type ClientMailUser = {
  id?: string;
  name: string;
  email: string;
  phone?: string | null;
};

type AppointmentMailData = {
  id?: string;
  scheduledDate: Date | string;
  scheduledTime: string;
  status?: AppointmentStatus;
  notes?: string | null;
  user?: ClientMailUser;
};

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);
  private readonly brevoUrl = "https://api.brevo.com/v3/smtp/email";

  constructor(private readonly configService: ConfigService) {}

  async sendEmail(input: SendEmailInput) {
    const apiKey = this.configService.get<string>("BREVO_API_KEY");
    const fromEmail = this.configService.get<string>("MAIL_FROM");
    const fromName = this.configService.get<string>("MAIL_FROM_NAME", "Massoterapia Care");

    if (!apiKey || !fromEmail) {
      this.logger.warn("Brevo nao configurado. E-mail nao enviado.");
      return;
    }

    try {
      const response = await fetch(this.brevoUrl, {
        method: "POST",
        headers: {
          accept: "application/json",
          "api-key": apiKey,
          "content-type": "application/json"
        },
        body: JSON.stringify({
          sender: { email: fromEmail, name: fromName },
          to: input.to.map((recipient) => ({
            email: recipient.email,
            name: recipient.name ?? undefined
          })),
          subject: input.subject,
          htmlContent: input.htmlContent
        })
      });

      const text = await response.text();
      if (!response.ok) {
        this.logger.error(`Brevo retornou erro ${response.status}: ${text}`);
        return;
      }

      this.logger.log(`E-mail enviado via Brevo: ${input.subject}`);
    } catch (error) {
      this.logger.error("Falha ao enviar e-mail via Brevo.", error instanceof Error ? error.stack : undefined);
    }
  }

  sendWelcomeEmail(user: ClientMailUser) {
    return this.sendEmail({
      to: [{ email: user.email, name: user.name }],
      subject: "Bem-vinda(o) ao Massoterapia Care",
      htmlContent: renderBaseEmail({
        preview: "Sua conta foi criada com sucesso.",
        title: "Cadastro realizado com sucesso",
        body: `Ola, <strong>${this.escape(user.name)}</strong>. Sua conta foi criada e agora voce ja pode preencher sua ficha de anamnese digital para solicitar atendimentos com mais seguranca.`,
        actionLabel: "Acessar minha ficha",
        actionUrl: this.frontendUrl("/minha-ficha/editar"),
        footerNote: "Guarde seus dados de acesso e mantenha sua ficha sempre atualizada."
      })
    });
  }

  sendAnamnesisSubmittedEmail(user: ClientMailUser, riskLevel: RiskLevel) {
    return this.sendEmail({
      to: [{ email: user.email, name: user.name }],
      subject: "Ficha de anamnese recebida",
      htmlContent: renderBaseEmail({
        preview: "Sua ficha foi salva no sistema.",
        title: "Ficha de anamnese recebida",
        body: "Recebemos sua ficha de anamnese. A massoterapeuta ira analisar as informacoes antes de confirmar qualquer atendimento.",
        summaryItems: [
          { label: "Cliente", value: user.name },
          { label: "Nivel de atencao", value: this.riskLabel(riskLevel) }
        ],
        actionLabel: "Ver minha ficha",
        actionUrl: this.frontendUrl("/minha-ficha")
      })
    });
  }

  sendAppointmentRequestedEmail(user: ClientMailUser, appointment: AppointmentMailData) {
    return this.sendEmail({
      to: [{ email: user.email, name: user.name }],
      subject: "Solicitacao de agendamento enviada",
      htmlContent: renderBaseEmail({
        preview: "Sua solicitacao sera analisada antes da confirmacao.",
        title: "Solicitacao enviada",
        body: "Sua solicitacao foi enviada com sucesso. A massoterapeuta ira analisar sua ficha de anamnese antes de confirmar o atendimento. Voce recebera atualizacoes pelo sistema e podera ser contatado pelo WhatsApp informado no cadastro.",
        summaryItems: this.appointmentSummary(appointment),
        actionLabel: "Acompanhar agendamento",
        actionUrl: this.frontendUrl("/meus-agendamentos")
      })
    });
  }

  sendAppointmentConfirmedEmail(user: ClientMailUser, appointment: AppointmentMailData) {
    return this.sendEmail({
      to: [{ email: user.email, name: user.name }],
      subject: "Agendamento confirmado",
      htmlContent: renderBaseEmail({
        preview: "Seu atendimento foi confirmado.",
        title: "Agendamento confirmado",
        body: "Seu atendimento foi confirmado. A massoterapeuta utilizara o endereco informado no cadastro para o deslocamento.",
        summaryItems: this.appointmentSummary(appointment),
        actionLabel: "Ver agendamento",
        actionUrl: this.frontendUrl("/meus-agendamentos")
      })
    });
  }

  sendAppointmentCancelledEmail(user: ClientMailUser, appointment: AppointmentMailData) {
    return this.sendEmail({
      to: [{ email: user.email, name: user.name }],
      subject: "Agendamento cancelado",
      htmlContent: renderBaseEmail({
        preview: "Seu agendamento foi cancelado.",
        title: "Agendamento cancelado",
        body: "Seu agendamento foi cancelado. Caso precise de uma nova data, solicite outro horario pelo sistema ou aguarde contato da massoterapeuta.",
        summaryItems: this.appointmentSummary(appointment),
        actionLabel: "Solicitar novo horario",
        actionUrl: this.frontendUrl("/agendar")
      })
    });
  }

  sendAdminNewAppointmentEmail(appointment: AppointmentMailData) {
    const adminEmail = this.configService.get<string>("ADMIN_NOTIFICATION_EMAIL");
    if (!adminEmail) {
      this.logger.warn("ADMIN_NOTIFICATION_EMAIL nao configurado. Notificacao administrativa ignorada.");
      return Promise.resolve();
    }

    return this.sendEmail({
      to: [{ email: adminEmail, name: "Administracao" }],
      subject: "Novo agendamento aguardando analise",
      htmlContent: renderBaseEmail({
        preview: "Uma nova solicitacao de atendimento foi criada.",
        title: "Novo agendamento para analisar",
        body: "Uma nova solicitacao de atendimento foi registrada. Revise a ficha de anamnese do cliente antes de confirmar o atendimento residencial.",
        summaryItems: [
          { label: "Cliente", value: appointment.user?.name },
          { label: "Telefone", value: appointment.user?.phone },
          ...this.appointmentSummary(appointment)
        ],
        actionLabel: "Abrir painel admin",
        actionUrl: this.frontendUrl("/admin/agendamentos")
      })
    });
  }

  private frontendUrl(path: string) {
    const baseUrl = this.configService.get<string>("FRONTEND_URL", "http://localhost:3000").replace(/\/$/, "");
    return `${baseUrl}${path}`;
  }

  private appointmentSummary(appointment: AppointmentMailData) {
    return [
      { label: "Data", value: this.formatDate(appointment.scheduledDate) },
      { label: "Horario", value: appointment.scheduledTime },
      { label: "Status", value: appointment.status ? this.statusLabel(appointment.status) : "Em analise" },
      { label: "Observacoes", value: appointment.notes }
    ];
  }

  private formatDate(value: Date | string) {
    return new Intl.DateTimeFormat("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      timeZone: "UTC"
    }).format(new Date(value));
  }

  private statusLabel(status: AppointmentStatus) {
    const labels: Record<AppointmentStatus, string> = {
      PENDING_ANALYSIS: "Em analise",
      CONFIRMED: "Confirmado",
      COMPLETED: "Concluido",
      CANCELLED: "Cancelado",
      NO_SHOW: "Nao compareceu",
      RESCHEDULE_REQUESTED: "Reagendamento solicitado"
    };

    return labels[status];
  }

  private riskLabel(riskLevel: RiskLevel) {
    const labels: Record<RiskLevel, string> = {
      LOW: "Baixo",
      MEDIUM: "Medio",
      HIGH: "Alto"
    };

    return labels[riskLevel];
  }

  private escape(value: string) {
    return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }
}
