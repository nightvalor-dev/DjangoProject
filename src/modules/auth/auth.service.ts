import {Injectable, ConflictException, UnauthorizedException, BadRequestException, Logger} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { createHash, randomBytes } from 'crypto';
import { User } from '../user/entities/user.entity';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { ForgotPasswordDto } from './dto/forgot-passwd.dto';
import { ResetPasswordDto } from './dto/reset-passwd.dto';
import { EmailService } from '../email/email.service';

const BCRYPT_ROUNDS = 12;
const RESET_TOKEN_BYTES = 32;
const RESET_TOKEN_TTL_MS = 60 * 60 * 1000;

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
}

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly emailService: EmailService,
  ) {}

  async register(dto: RegisterDto): Promise<{ message: string }> {
    const conflict = await this.userRepo
      .createQueryBuilder('u')
      .select(['u.id', 'u.email', 'u.username'])
      .where('u.email = :email OR u.username = :username', {
        email: dto.email.toLowerCase(),
        username: dto.username,
      })
      .getOne();

    if (conflict) {
      const field = conflict.email === dto.email.toLowerCase() ? 'Email' : 'Username';
      throw new ConflictException(`${field} is already taken`);
    }

    const password = await bcrypt.hash(dto.password, BCRYPT_ROUNDS);
    const saved = await this.userRepo.save(
      this.userRepo.create({ ...dto, email: dto.email.toLowerCase(), password }),
    );

    this.emailService
      .sendWelcomeEmail(saved.email, saved.username)
      .catch((err) => this.logger.error(`Welcome email failed for ${saved.email}: ${err.message}`));

    return { message: 'Registration successful. Please log in.' };
  }

  async login(dto: LoginDto): Promise<TokenPair> {
    const user = await this.userRepo
      .createQueryBuilder('u')
      .addSelect('u.password')
      .where('u.email = :email', { email: dto.email.toLowerCase() })
      .getOne();

    const passwordValid =
      user && (await bcrypt.compare(dto.password, user.password));

    if (!passwordValid || !user.isActive) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const tokens = await this.issueTokenPair(user.id, user.email);
    await this.persistRefreshToken(user.id, tokens.refreshToken);
    return tokens;
  }

  async refresh(userId: string, rawToken: string): Promise<TokenPair> {
    const user = await this.userRepo
      .createQueryBuilder('u')
      .addSelect('u.refreshToken')
      .where('u.id = :id', { id: userId })
      .getOne();

    const valid =
      user?.refreshToken &&
      (await bcrypt.compare(rawToken, user.refreshToken));

    if (!valid) throw new UnauthorizedException('Refresh token is invalid');

    const tokens = await this.issueTokenPair(user!.id, user!.email);
    await this.persistRefreshToken(user!.id, tokens.refreshToken);
    return tokens;
  }

  async forgotPassword(dto: ForgotPasswordDto) {
    const user = await this.userRepo.findOne({
      where: { email: dto.email.toLowerCase() },
    });

    // Always return the same shape to prevent email enumeration
    const SAFE_RESPONSE = {
      message: 'If that email is registered, a reset token has been sent.',
    };

    if (!user) return SAFE_RESPONSE;

    const rawToken = randomBytes(RESET_TOKEN_BYTES).toString('hex');
    const tokenHash = createHash('sha256').update(rawToken).digest('hex');

    await this.userRepo.update(user.id, {
      resetPasswordToken: tokenHash,
      resetPasswordExpiry: new Date(Date.now() + RESET_TOKEN_TTL_MS),
    });

    this.emailService
      .sendPasswordResetEmail(user.email, rawToken)
      .catch((err) => this.logger.error(`Reset email failed for ${user.email}: ${err.message}`));

    return SAFE_RESPONSE;
  }

  async resetPassword(dto: ResetPasswordDto) {
    // SHA-256 the provided token and do an O(log n) indexed DB lookup
    const tokenHash = createHash('sha256').update(dto.token).digest('hex');

    const user = await this.userRepo
      .createQueryBuilder('u')
      .addSelect(['u.resetPasswordToken', 'u.resetPasswordExpiry'])
      .where('u.resetPasswordToken = :hash', { hash: tokenHash })
      .andWhere('u.resetPasswordExpiry > :now', { now: new Date() })
      .getOne();

    if (!user) throw new BadRequestException('Reset token is invalid or has expired');

    const password = await bcrypt.hash(dto.newPassword, BCRYPT_ROUNDS);
    await this.userRepo.update(user.id, {
      password,
      resetPasswordToken: null,
      resetPasswordExpiry: null,
      refreshToken: null,
    });

    return { message: 'Password updated successfully' };
  }

  async logout(userId: string) {
    await this.userRepo.update(userId, { refreshToken: null });
    return { message: 'Logged out' };
  }

  // ─── private helpers ─────────────────────────────────────────────────────────

  private async issueTokenPair(userId: string, email: string): Promise<TokenPair> {
    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(
        { sub: userId, email },
        {
          secret: this.configService.getOrThrow<string>('JWT_SECRET'),
          expiresIn: '15d',  // only for development, in production use 15m
        },
      ),
      this.jwtService.signAsync(
        { sub: userId },
        {
          secret: this.configService.getOrThrow<string>('JWT_REFRESH_SECRET'),
          expiresIn: '70d', // only for development, in production use 7d
        },
      ),
    ]);
    return { accessToken, refreshToken };
  }

  private async persistRefreshToken(userId: string, rawToken: string) {
    const hashed = await bcrypt.hash(rawToken, BCRYPT_ROUNDS);
    await this.userRepo.update(userId, { refreshToken: hashed });
  }
}
