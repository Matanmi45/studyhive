import nodemailer, { Transporter } from "nodemailer";
import Mailgen from "mailgen";
import { buildOtpTemplate, MailgenContent } from "./mail.template";
import { env } from "../env";


// --------------------
// Types
// --------------------

interface SendMailOptions {
  to: string;
  subject: string;
  content: MailgenContent;
  meta?: Record<string, unknown>; // optional JSON payload (OTP, etc.)
}

// --------------------
// Mail Service (Singleton)
// --------------------

export class MailService {
  private static instance: MailService;
  private transporter: Transporter;
  private mailGenerator: Mailgen;

  private constructor() {
    this.transporter = nodemailer.createTransport({
      host: env.SMTP_HOST,
      port: env.SMTP_PORT,
      auth: {
        user: env.SMTP_USER,
        pass: env.SMTP_PASSWORD,
      },
    });

    this.mailGenerator = new Mailgen({
      theme: "salted",
      product: {
        name: "StudyHive",
        link: "https://studyhive.app",
        copyright: `Copyright © ${new Date().getFullYear()} StudyHive. All rights reserved.`
      },
    });
  }

  public static getInstance(): MailService {
    if (!MailService.instance) {
      MailService.instance = new MailService();
    }
    return MailService.instance;
  }

  // --------------------
  // Generic Mail Sender
  // --------------------
  public async sendMail(options: SendMailOptions): Promise<void> {
    const { to, subject, content, meta } = options;

    const html = this.mailGenerator.generate(content);
    const text = this.mailGenerator.generatePlaintext(content);

    await this.transporter.sendMail({
      from: "no-reply@studyhive.com",
      to,
      subject,
      text,
      html,

      ...(meta && {
        headers: {
          "X-META": JSON.stringify(meta),
        },
      }),
    });
  }

  // --------------------
  // OTP Email (Convenience Method)
  // --------------------
  public async sendOtpEmail(params: {
    to: string;
    subject: string;
    username: string;
    otp: string;
    expiresIn?: number; // in seconds
  }): Promise<void> {
    const { to, subject, username, otp } = params;

    const content = buildOtpTemplate({
      username,
      otp,
      expiresIn: params.expiresIn?.toString() as string, // default to env value if not provided
    });

    await this.sendMail({
      to,
      subject,
      content,
      meta: {
        otp,
        expiresIn: params.expiresIn,
      },
    });
  }
}