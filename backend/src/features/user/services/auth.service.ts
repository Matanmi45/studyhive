import type { loginType, otpType, registerType, forgetPasswordType, resetPasswordType, resendEmailVerificationType  } from "../schemas/user.schema";
import { User } from "@/features/user/models/user.model";
import { env } from "@/lib/env";
import { createCsrfToken, generateAccessAndRefreshTokens, generateCapitalAlphanumericOTP, hashOtp, isAccLocked, registerFailedLoginAttemp } from "@/lib/helpers";
import { MailService } from "@/lib/mail/mail.service";
import { ApiError } from "@/lib/utils/apiError";
import { JwtAccessPayload, JwtRefreshPayload } from "@/types/express";
import type { Request} from "express";
import jwt from "jsonwebtoken"
import crypto from "crypto";
import { getClientIp, getDeviceInfo, isSuspiciousLogin } from "@/lib/utils/jwt";
import { UserSession } from "../models/usersession.model";


class AuthService {

    async registerHandler (requestBody: registerType) {
        const { username, email, password } = requestBody;
        // Check if user already exists
        const existingUser = await User.findOne({ email: email.toLowerCase() });
        if (existingUser) {
            throw new ApiError("User already exists with this email", 400);
        }

        const user = await User.create({
        username,
        email: email.toLowerCase(),
        password,
        role: "instructor",
        isEmailVerified: false,
     });

    
        const otp: string = generateCapitalAlphanumericOTP(6);
        const hashed = hashOtp(otp);
        const expiresInMinutes = 60;
        const tokenExpiry = new Date(Date.now() + expiresInMinutes * 60 * 1000);

        user.emailVerificationOtp = hashed;
        user.emailVerificationExpiry = tokenExpiry;

        await user.save({ validateBeforeSave: false });

        const mailService = MailService.getInstance();

        mailService.sendOtpEmail({
                to:  user.email,
                subject: "Your Sign Up OTP Code",
                username: user.username,
                otp: otp,
                expiresIn: expiresInMinutes
            }).catch(err => {
            console.error("Email failed:", err);
            });

       const createdUser = {
            userId: user._id,
            isEmailVerified: user.isEmailVerified,
            }

        return createdUser;
  
        
    };

    async loginHandler(req: Request, requestBody: loginType){
       const {email, password, username} = requestBody;
       console.log("email " + email)
       console.log("password " + password)
       const user = await User.findOne({
                            $or: [
                                { username},
                                { email }
                            ]
                            });
        console.log("User found for login:", user);                     
       if (!user) {
            throw new ApiError("Invalid Credentials", 400);
        } 

        if (isAccLocked(user)) {
            throw new ApiError("Too many login attempts. Please try again later", 429);
      
        }
        
        const isPasswordValid = user.comparePassword(password);

        if (!isPasswordValid) {
            await registerFailedLoginAttemp(user);
             if (isAccLocked(user)) {
            throw new ApiError("Too many login attempts. Please try again later", 429);
      
        }
            throw new ApiError("Invalid Credentials", 400);
        }

        const sessionId = crypto.randomUUID();

        const userAgent = req.headers["user-agent"] || "";
        const device = getDeviceInfo(userAgent);
        const ip = getClientIp(req);

        const suspicious = await isSuspiciousLogin(
            user._id.toString(),
            ip,
            device
  );

        const { accessToken, refreshToken } = await generateAccessAndRefreshTokens(
                                                    sessionId, user._id, User
                                                );

        await UserSession.create({
            user: user._id,
            sessionId,
            refreshTokenHash: hashOtp(refreshToken),
            device,
            ip,
            isSuspicious: suspicious,
            expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        });

        // optional alert
        if (suspicious) {
            console.warn("⚠️ Suspicious login:", { ip, device });
        }                                        

        const csrfToken = createCsrfToken();
        const loggedInUser = await User.findById(user._id).select(
                 "-password -refreshToken -emailVerificationToken -emailVerificationExpiry",
                                    );

        return {accessToken, refreshToken, loggedInUser, csrfToken};                            
    }

    async verifyEmailHandler(requestBody: otpType){
        console.log("calling service with body:", requestBody);
       const { otp } = requestBody;

       console.log("backend otp hashed:", otp);

         if (!otp) {
            throw new ApiError("Email verification token is missing", 400);
        };
         //console.log("backend otp hashed:", verificationOTP);

        const hashedOTP = hashOtp(otp);

       // console.log("backend otp hashed:", hashedOTP);

        const user = await User.findOne({
            emailVerificationOtp: hashedOTP,
            emailVerificationExpiry: { $gt: Date.now() },
        });

        if (!user) {
            throw new ApiError("OTP is invalid or expired", 400);
        }
        console.log("backend email verified for user:", user._id);

        user.emailVerificationOtp = undefined;
        user.emailVerificationExpiry = undefined;

        user.isEmailVerified = true;
        await user.save({ validateBeforeSave: false });
        console.log("backend email verified for user:", user._id);
                                        
    }

    async logoutHandler(req: Request) {
        await UserSession.deleteMany({ user: req.user?.userId });

        await User.findByIdAndUpdate(req.user?.userId, {
           $inc: { tokenVersion: 1 }, // 🔥 magic line
      });    
            
    }

    async resendEmailVerificationHandler(requestBody: resendEmailVerificationType) {

        const user = await User.findById(requestBody.id);

        if (!user) {
            throw new ApiError("User does not exist", 400);
        }
        if (user.isEmailVerified) {
            throw new ApiError("Email is already verified", 409);
        }

        const otp: string = generateCapitalAlphanumericOTP(6);
        const hashed = hashOtp(otp);
        const expiresInMinutes = 10;
        const tokenExpiry = new Date(Date.now() + expiresInMinutes * 60 * 1000);

        user.emailVerificationOtp = hashed;
        user.emailVerificationExpiry = tokenExpiry;

        await user.save({ validateBeforeSave: false });

        const mailService = MailService.getInstance();

        mailService.sendOtpEmail({
                to: "user@example.com",
                subject: "Your Sign Up OTP Code",
                username: user.username,
                otp: otp,
                expiresIn: expiresInMinutes
            }).catch(err => {
            console.error("Email failed:", err);
            });

     } 
     
    async refreshTokenHandler(req: Request){
        const incomingRefreshToken =
        req.cookies.refreshToken || req.body.refreshToken;

        if (!incomingRefreshToken) {
            throw new ApiError("Unauthorized access", 401);
        }
        
        try {
            const decodedToken = jwt.verify(
            incomingRefreshToken,
            env.JWT_SECRET_KEY,
        ) as JwtRefreshPayload;

        
       if (decodedToken.type !== "refresh") {
          throw new ApiError("Invalid refresh token", 401);
        }

        const user = await User.findById(decodedToken?.userId) ;
        if (!user || user.tokenVersion !== decodedToken.tokenVersion) {
        throw new ApiError("Invalid refresh token", 401);
        }

         const session = await UserSession.findOne({
                sessionId: decodedToken.sessionId,
            });

        if (!session) {
                throw new ApiError("Session not found", 401);
            }

            // 🚨 reuse detection
        if (session.refreshTokenHash !== hashOtp(incomingRefreshToken)) {
                await UserSession.deleteMany({ user: user._id });
                throw new ApiError("Security breach detected. All sessions invalidated.", 401);
                //return res.status(401).json({ message: "Security breach detected" });
            }


        const { accessToken, refreshToken: newRefreshToken } =
        await generateAccessAndRefreshTokens( session.sessionId, user._id, User);

        // user.refreshToken = newRefreshToken;
        // await user.save();

        return {accessToken, newRefreshToken}; 
        }catch (error) {
                throw new ApiError("Invalid refresh token", 401);
            }
        

    } 
    
    async forgotPasswordHandler(requestBody: forgetPasswordType){

        const { email } = requestBody;

        const user = await User.findOne({ email });

        if (!user) {
            throw new ApiError("User does not exists", 404);
        }

        const otp: string = generateCapitalAlphanumericOTP(8);
        const hashed = hashOtp(otp);
        const expiresInMinutes = 60;
        const tokenExpiry = new Date(Date.now() + expiresInMinutes * 60 * 1000);

        user.resetPasswordOtp = hashed;
        user.resetPasswordExpiry= tokenExpiry;

        await user.save({ validateBeforeSave: false });

        const mailService = MailService.getInstance();

        mailService.sendOtpEmail({
                to: user.email,
                subject: "Your Password Reset OTP Code",
                username: user.username,
                otp: otp,
                expiresIn: expiresInMinutes
            }).catch(err => {
            console.error("Email failed:", err);
            });
                
    }

    async resetPasswordHandler(requestBody: resetPasswordType){
        const { newPassword, resetOtp  } = requestBody;

        if (!resetOtp  || !newPassword ) {
            throw new ApiError("Provide both OTP and New Password", 400);
        };

        const hashedOTP = hashOtp(resetOtp);

        const user = await User.findOne({
            resetPasswordOtp: hashedOTP,
            resetPasswordExpiry: { $gt: Date.now() },
        });

        if (!user) {
            throw new ApiError("OTP is invalid or expired, If it's expired please try again", 400);
        }

        user.resetPasswordOtp = undefined;
        user.resetPasswordExpiry = undefined;

        //user.isEmailVerified = true;
        user.password = newPassword;
        await user.save({ validateBeforeSave: false });
    }
     
     

    }


export const authService: AuthService = new AuthService();