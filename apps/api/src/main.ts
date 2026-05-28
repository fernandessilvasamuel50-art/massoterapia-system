import { ValidationPipe } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import { AppModule } from "./app.module";
import { PrismaExceptionFilter } from "./common/filters/prisma-exception.filter";
import { PrismaService } from "./prisma/prisma.service";

function buildCorsOrigins(): string[] {
  const frontendUrl = process.env.FRONTEND_URL;
  const extraOrigins = process.env.CORS_ORIGINS;

  const origins = [
    frontendUrl,
    "http://localhost:3000",
    "http://127.0.0.1:3000",
    "https://massoterapia-system-dzf60qcl8.vercel.app",
  ];

  if (extraOrigins) {
    origins.push(
      ...extraOrigins
        .split(",")
        .map((origin) => origin.trim())
        .filter(Boolean)
    );
  }

  return Array.from(new Set(origins.filter(Boolean))) as string[];
}

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.enableCors({
    origin: buildCorsOrigins(),
    credentials: true,
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
    })
  );

  app.useGlobalFilters(new PrismaExceptionFilter());

  const prismaService = app.get(PrismaService);
  await prismaService.enableShutdownHooks(app);

  const port = Number(process.env.PORT ?? 3001);

  await app.listen(port);

  console.log(`🚀 API rodando na porta ${port}`);
}

void bootstrap();