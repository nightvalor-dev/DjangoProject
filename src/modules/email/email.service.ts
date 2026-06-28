import { Injectable, InternalServerErrorException, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';

@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name);
  private readonly transporter: nodemailer.Transporter;

  constructor(private readonly configService: ConfigService) {
    const port = this.configService.get<number>('EMAIL_PORT', 587);
    this.transporter = nodemailer.createTransport({
      host: this.configService.getOrThrow<string>('EMAIL_HOST'),
      port,
      secure: port === 465,
      auth: {
        user: this.configService.getOrThrow<string>('EMAIL_USER'),
        pass: this.configService.getOrThrow<string>('EMAIL_PASS'),
      },
    });
  }

  async sendEmail(to: string, subject: string, html: string): Promise<void> {
    try {
      await this.transporter.sendMail({
        from: `"Blog Service" <${this.configService.getOrThrow<string>('EMAIL_FROM')}>`,
        to,
        subject,
        html,
      });
    } catch (error) {
      this.logger.error(`Failed to send email to ${to}: ${error instanceof Error ? error.message : String(error)}`);
      throw new InternalServerErrorException('Email transmission failed');
    }
  }

  async sendWelcomeEmail(to: string, username: string): Promise<void> {
    await this.sendEmail(
      to,
      'Welcome to Blog Service!',
      `<h1>Welcome, ${username}!</h1><p>Your account is now active. Please log in to get started.</p>`,
    );
  }

  async sendPasswordResetEmail(to: string, resetToken: string): Promise<void> {
    await this.sendEmail(
      to,
      'Password Reset Request',
      `<p>Your password reset token is:</p><code>${resetToken}</code><p>It expires in 1 hour.</p>`,
    );
  }
}
