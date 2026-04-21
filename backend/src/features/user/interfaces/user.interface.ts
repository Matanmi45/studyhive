import { InferSchemaType , HydratedDocument, Model} from "mongoose";
import { userSchema } from "../models/user.model";
import { userSessionSchema } from "../models/usersession.model";

export type IUser = InferSchemaType<typeof userSchema>;

export type IUserSession = InferSchemaType<typeof userSessionSchema>

export interface IUserMethods {
  generateAccessToken(): string;
  generateRefreshToken(sessionId: string): string;
  updateLastActive(): void;
  comparePassword(pass: string): boolean;
}

export interface AuthUser {
  _id: string;
  email: string;
  role: "student" | "instructor" | "admin";
}


