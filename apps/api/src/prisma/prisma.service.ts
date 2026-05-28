import { INestApplication, Injectable, Logger, OnModuleDestroy, OnModuleInit, ServiceUnavailableException } from "@nestjs/common";
import { PrismaClient } from "@prisma/client";

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(PrismaService.name);
  private readonly maxConnectionAttempts = 5;

  constructor() {
    super({
      errorFormat: "minimal",
      log: ["error", "warn"]
    });
  }

  async onModuleInit() {
    await this.connectWithRetry();
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }

  async enableShutdownHooks(app: INestApplication) {
    process.once("beforeExit", async () => {
      await app.close();
    });
  }

  private async connectWithRetry() {
    let lastError: unknown;

    for (let attempt = 1; attempt <= this.maxConnectionAttempts; attempt += 1) {
      try {
        await this.$connect();
        this.logger.log("Prisma conectado ao PostgreSQL.");
        return;
      } catch (error) {
        lastError = error;
        const delayMs = attempt * 1000;
        this.logger.warn(`Falha ao conectar no banco. Tentativa ${attempt}/${this.maxConnectionAttempts}.`);

        if (attempt < this.maxConnectionAttempts) {
          await new Promise((resolve) => setTimeout(resolve, delayMs));
        }
      }
    }

    this.logger.error("Nao foi possivel conectar ao PostgreSQL apos multiplas tentativas.");
    throw new ServiceUnavailableException("Banco de dados indisponivel no momento.", {
      cause: lastError
    });
  }
}
