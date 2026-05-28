import { ConflictException, Injectable, UnauthorizedException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { JwtService, JwtSignOptions } from "@nestjs/jwt";
import * as bcrypt from "bcrypt";
import { publicUserSelect, UsersService } from "../users/users.service";
import { PrismaService } from "../../prisma/prisma.service";
import { LoginDto } from "./dto/login.dto";
import { RegisterDto } from "./dto/register.dto";

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService
  ) {}

  async register(dto: RegisterDto) {
    const existingUser = await this.usersService.findByEmail(dto.email);
    if (existingUser) {
      throw new ConflictException("Já existe uma conta cadastrada com este e-mail.");
    }

    const passwordHash = await bcrypt.hash(dto.password, 12);
    const user = await this.usersService.createClient({
      name: dto.name.trim(),
      email: dto.email.trim().toLowerCase(),
      phone: dto.phone.trim(),
      passwordHash,
      birthDate: dto.birthDate
    });

    return this.buildAuthResponse(user);
  }

  async login(dto: LoginDto) {
    const userWithPassword = await this.usersService.findByEmail(dto.email.trim().toLowerCase());
    if (!userWithPassword) {
      throw new UnauthorizedException("E-mail ou senha inválidos.");
    }

    const passwordMatches = await bcrypt.compare(dto.password, userWithPassword.passwordHash);
    if (!passwordMatches) {
      throw new UnauthorizedException("E-mail ou senha inválidos.");
    }

    const user = await this.prisma.user.findUniqueOrThrow({
      where: { id: userWithPassword.id },
      select: publicUserSelect
    });

    return this.buildAuthResponse(user);
  }

  async me(userId: string) {
    const user = await this.usersService.findPublicById(userId);
    if (!user) {
      throw new UnauthorizedException("Usuário não encontrado.");
    }

    return user;
  }

  private async buildAuthResponse(user: Awaited<ReturnType<UsersService["createClient"]>>) {
    const expiresIn = this.configService.get<string>("JWT_EXPIRES_IN", "7d") as JwtSignOptions["expiresIn"];

    const accessToken = await this.jwtService.signAsync(
      {
        sub: user.id,
        email: user.email,
        role: user.role
      },
      {
        secret: this.configService.getOrThrow<string>("JWT_SECRET"),
        expiresIn
      }
    );

    return { accessToken, user };
  }
}
