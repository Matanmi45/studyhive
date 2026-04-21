import { HydratedDocument, Model, Schema, model } from "mongoose";
import bcrypt from "bcrypt";
import jwt, { SignOptions } from "jsonwebtoken";
import { env } from "@/lib/env";
import { IUser, IUserMethods } from "../interfaces/user.interface";

export type UserDocument = HydratedDocument<IUser, IUserMethods>;

type UserModel = Model<IUser, {}, IUserMethods>;


export const userSchema = new Schema(
  {
    username: {
      type: String,
      unique:true,
      required: [true, "username is required"],
      trim: true,
      maxLength: [50, "username cannot exceed 50 characters"],
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      trim: true,
      lowercase: true,
      match: [
        /^[\w-\.]+@([\w-]+\.)+[\w-]{2,4}$/,
        "Please provide a valid email",
      ],
    },
    password: {
      type: String,
      required: [true, "Password is required"],
      minLength: [8, "Password must be at least 8 characters"],
      select: false,
    },
    role: {
      type: String,
      enum: {
        values: ["student", "instructor", "admin"],
        message: "Please select a valid role",
      },
      default: "student",
    },
    isAdmin: {
      type: Boolean,
      default: false,
    },
     loginAttempts: {
      type: Number,
      default: 0,
    },
    lockUntil: {
      type: Date,
      default: null,
    },
    isEmailVerified: {
      type: Boolean,
      default: false,
    },
    tokenVersion: {
      type: Number,
      default: 0,
    },
    resetPasswordOtp: {
      type: String,
      default: undefined,
    },
    resetPasswordExpiry: {
      type: Date,
      default: undefined,
    },
    emailVerificationOtp: {
      type: String,
      select: false
    },
    emailVerificationExpiry: {
      type: Date,
    },
    lastActive: {
      type: Date,
      default: Date.now,
    },
  },
  {
     methods: {
     
  async comparePassword(candidatePassword: string): Promise<boolean> {
    return bcrypt.compare(candidatePassword, this.password);
  },

    updateLastActive  () {
    this.lastActive = new Date();
    return this.save({ validateBeforeSave: false });
},

  generateAccessToken() {
  return jwt.sign({
      userId: this._id.toString(),
      role: this.role,
      tokenVersion: this.tokenVersion,
      type: "access",
    },

    env.JWT_SECRET_KEY,
    {
      expiresIn: env.ACCESS_TOKEN_EXPIRY as SignOptions["expiresIn"],
    }
  );
},

 generateRefreshToken(sessionId: string) {
  return jwt.sign(
    {
      _userId: this._id.toString(),
      sessionId,
      tokenVersion: this.tokenVersion,
      type: "access",
      
    },
    env.JWT_SECRET_KEY,
    {
      expiresIn: env.ACCESS_TOKEN_EXPIRY as SignOptions["expiresIn"],
    }
  );
},

},
    timestamps: true,
  }
);

userSchema.pre("save", async function () {
  if (!this.isModified("password")) return;

  const saltRounds = 10;
  this.password = await bcrypt.hash(this.password, saltRounds);
});

export const User = model<IUser, UserModel>("User", userSchema);
//export const User = model("User", userSchema);
//export const User = model<IUser, {}, IUserMethods>("User", userSchema);

