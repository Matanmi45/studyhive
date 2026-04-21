import { ApiError } from "../utils/apiError";
import { User } from "@/features/user/models/user.model";
import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { env } from "../env";
import { JwtAccessPayload } from "@/types/express";


export const verifyJWT = async (req: Request, res: Response, next: NextFunction) => {
  const token =
    req.cookies?.accessToken ||
    req.header("Authorization")?.replace("Bearer ", "");

  if (!token) {
    throw new ApiError("Unauthorized request", 401);
  }

  try {
    const decodedToken = jwt.verify(token, env.JWT_SECRET_KEY) as JwtAccessPayload;
    const user = await User.findById(decodedToken?.userId).select(
      "-password -refreshToken -emailVerificationToken -emailVerificationExpiry"
    );

    if (!user) {
      throw new ApiError("Invalid access token", 401);
    }

      // 🔥 CRITICAL CHECK
    if (user.tokenVersion !== decodedToken.tokenVersion) {
      return res.status(401).json({ message: "Token invalidated" });
    }

    req.user = {
      userId: user._id.toString(), // ✅ fix here
      role: user.role,
    };
    next();
  } catch (error) {
    throw new ApiError("Invalid access token", 401);
  }
};