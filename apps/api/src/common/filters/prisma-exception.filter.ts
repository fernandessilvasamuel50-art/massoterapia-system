import {
  ArgumentsHost,
  BadRequestException,
  Catch,
  ConflictException,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  NotFoundException,
  ServiceUnavailableException
} from "@nestjs/common";
import { Prisma } from "@prisma/client";
import { Response } from "express";

@Catch(
  Prisma.PrismaClientKnownRequestError,
  Prisma.PrismaClientInitializationError,
  Prisma.PrismaClientValidationError
)
export class PrismaExceptionFilter implements ExceptionFilter {
  catch(exception: Error, host: ArgumentsHost) {
    const response = host.switchToHttp().getResponse<Response>();
    const mappedException = this.mapPrismaError(exception);
    const status = mappedException.getStatus();
    const payload = mappedException.getResponse();

    response.status(status).json({
      statusCode: status,
      message: typeof payload === "string" ? payload : this.extractMessage(payload),
      error: HttpStatus[status] ?? "DatabaseError"
    });
  }

  private mapPrismaError(exception: Error): HttpException {
    if (exception instanceof Prisma.PrismaClientInitializationError) {
      return new ServiceUnavailableException("Nao foi possivel conectar ao banco de dados.");
    }

    if (exception instanceof Prisma.PrismaClientValidationError) {
      return new BadRequestException("Consulta invalida para o banco de dados.");
    }

    if (exception instanceof Prisma.PrismaClientKnownRequestError) {
      switch (exception.code) {
        case "P2002":
          return new ConflictException("Registro duplicado para um campo unico.");
        case "P2025":
          return new NotFoundException("Registro nao encontrado.");
        case "P1001":
        case "P1008":
        case "P1017":
          return new ServiceUnavailableException("Banco de dados indisponivel no momento.");
        default:
          return new BadRequestException("Erro ao processar operacao no banco de dados.");
      }
    }

    return new BadRequestException("Erro inesperado no banco de dados.");
  }

  private extractMessage(payload: object) {
    if ("message" in payload) {
      const message = payload.message;
      return Array.isArray(message) ? message.join(" ") : String(message);
    }

    return "Erro ao processar operacao no banco de dados.";
  }
}
