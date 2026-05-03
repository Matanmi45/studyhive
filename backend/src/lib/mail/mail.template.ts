import Mailgen from "mailgen";

// --------------------
// Types
// --------------------

export interface OtpTemplateInput {
  username: string;
  otp: string;
  expiresIn: string;
}

export type MailgenContent = Parameters<Mailgen["generate"]>[0];

// --------------------
// OTP Template Builder
// --------------------

export const buildOtpTemplate = ({
  username,
  otp,
  expiresIn,
}: OtpTemplateInput): MailgenContent => {
  return {
    body: {
      greeting: 'Dear',
      signature: 'Sincerely',  
      name: username,
      intro: "Use the OTP below to complete your Sign Up:",
      table: {
        data: [
          {
            "OTP Code": otp,
            "Expires In": expiresIn + " minutes",
          },
        ],
      },
      outro:
        "This code is confidential. Please do not share with anyone and keep it secure.",
    },
  };
};