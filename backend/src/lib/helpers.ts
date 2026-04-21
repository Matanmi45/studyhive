import crypto from "crypto"
import { Types, Model, HydratedDocument, } from "mongoose";
import { ApiError } from "./utils/apiError";
import { IUser, IUserMethods } from "@/features/user/interfaces/user.interface";



export async function registerFailedLoginAttemp(user: {
  loginAttempts: number;
  lockUntil?: Date | null;
  save: () => Promise<unknown>;
}) {
  const nextAttemps = user.loginAttempts + 1;
  const LOGIN_MAX = 5;
  const LOGIN_LOCK_UNTIL = 15 * 60 * 1000;

  if (nextAttemps >= LOGIN_MAX) {
    user.loginAttempts = 0;
    user.lockUntil = new Date(Date.now() + LOGIN_LOCK_UNTIL);
  } else {
    user.loginAttempts = nextAttemps;
  }

  await user.save();
}

export async function clearFailedLoginAttempts(user: {
  loginAttempts: number;
  lockUntil?: Date | null;
  save: () => Promise<unknown>;
}) {
  if (user.loginAttempts === 0 && !user.lockUntil) {
    return;
  }

  user.loginAttempts = 0;
  user.lockUntil = null;
  await user.save();
}

export function isAccLocked(user: { lockUntil?: Date | null }) {
  return Boolean(user.lockUntil && user.lockUntil.getTime() > Date.now());
}

export const cookieOptions = {
  maxAge: 7 * 24 * 60 * 60 * 1000,
  httpOnly: true,
  secure: process.env.NODE_ENV === "production"
};

/**
 * Generates a 6-character alphanumeric OTP (Capital letters + Numbers).
 * @returns A string of 6 characters (e.g., "A1B2C3")
 */

export function generateCapitalAlphanumericOTP(chracter: number): string {
    const length = chracter || 6;
    const charset = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    let otp: string = '';

    // Use cryptographically secure random values
    const randomValues = new Uint32Array(length);
    crypto.getRandomValues(randomValues);

    for (let i = 0; i < length; i++) {
        // Use modulo to select character from the charset
        otp += charset[randomValues[i] % charset.length];
    }

    return otp;
}

// Example Usage:
// console.log(generateCapitalAlphanumericOTP()); // Output: "4K8P2N"

// Hash OTP before storing
export const hashOtp = (otp: string): string => {
  return crypto.createHash("sha256").update(otp).digest("hex");
};


export const generateAccessAndRefreshTokens = async (sessionId: string, userId: Types.ObjectId, person: Model<IUser, {}, IUserMethods>) => {
  try {
    const user = await person.findById(userId);

    if (!user) {
      throw new ApiError("User not found", 404);
    }

    const accessToken: string = user.generateAccessToken() ;
    const refreshToken: string = user.generateRefreshToken(sessionId);

    // user.refreshToken = refreshToken;
    // await user.save({ validateBeforeSave: false });
    return { accessToken, refreshToken };
  } catch (error) {
    throw new ApiError(
      "Something went wrong while generating access token",
      500
    );
  }
};

export function createCsrfToken() {
  return crypto.randomBytes(32).toString("hex");
}