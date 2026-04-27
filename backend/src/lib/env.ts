import { z } from "zod";

type JwtExpiry = `${number}${"s" | "m" | "h" | "d"}`;

const envSchema = z.object({
  NODE_ENV: z
    .enum(["development", "production", "test"])
    .default("development"),

  PORT: z.coerce.number().int().positive().default(3000),

  DB_STRING: z
    .string()
    .min(1, "MongoDB connection string is required"),

  JWT_SECRET_KEY: z
    .string()
    .min(32, "JWT secret should be at least 32 characters"),

  REFRESH_TOKEN_EXPIRY: z
    .string()
    .regex(/^\d+[smhd]$/, "Must be like '30d', '12h', '15m'"),

  // ACCESS_TOKEN_EXPIRY: z
  //   .string()
  //   .regex(/^\d+[smhd]$/, "Must be like '30d', '12h', '15m'"),  
  ACCESS_TOKEN_EXPIRY: z.custom<JwtExpiry>(),
  
  SMTP_HOST: z.string().min(1, "SMTP host is required"),

  SMTP_PORT: z.coerce.number().int().positive(),

  SMTP_USER: z.string().min(1, "SMTP user is required"),

  SMTP_PASSWORD: z.string().min(1, "SMTP password is required"),

  COOKIE_SECURE: z.string().default("false").refine(
    (val) => val === "true" || val === "false",
    { message: "COOKIE_SECURE must be 'true' or 'false'" }
  ),
  COOKIE_SAME_SITE: z.string().default("lax").refine(
    (val) => val === "strict" || val === "lax" || val === "none",
    { message: "COOKIE_SAME_SITE must be 'strict', 'lax', or 'none'" }
  ),
  CLOUD_API_NAME: z.string().min(1, "Cloud API name is required"),
  CLOUD_API_KEY: z.string().min(1, "Cloud API key is required"),
  CLOUD_API_SECRET: z.string().min(1, "Cloud API secret is required"),

});

// Validate
const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error("❌ Invalid environment variables:");
  console.error(parsed.error.format());
  process.exit(1);
}

// Freeze to prevent mutation
export const env = Object.freeze(parsed.data);