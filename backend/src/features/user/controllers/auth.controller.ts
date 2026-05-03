import type { Request, Response, NextFunction, CookieOptions } from "express";
import { authService } from '../services/auth.service';
import { ApiResponse } from "@/lib/utils/apiResponse";
import { ApiError } from "@/lib/utils/apiError";
import { env } from "@/lib/env";
import { UserSession } from "../models/usersession.model";

function createJWTCookieOptions(maxAge: number): CookieOptions {
  return {
    httpOnly: true,
    secure: env.COOKIE_SECURE === "true",
    sameSite: env.COOKIE_SAME_SITE,
    path: "/",
    maxAge,
  };
}

function createCsrfCookieOptions(maxAge: number): CookieOptions {
  return {
    httpOnly: false,
    secure: env.COOKIE_SECURE === "true",
    sameSite: env.COOKIE_SAME_SITE,
    path: "/",
    maxAge,
  };
}

const clearOptions: CookieOptions = {
    secure: env.COOKIE_SECURE === "true",
    sameSite: env.COOKIE_SAME_SITE,
    path: "/",
  };


 const accessMaxAge = 15 * 60 * 1000;
 const refreshMaxAge = 7 * 24 * 60 * 60 * 1000;
 


class AuthController {

    public async register(req: Request, res: Response) {

        const createdUser = await authService.registerHandler(req.body);

        if (!createdUser) {
            throw new ApiError("Something went wrong while registering a user", 500);
        }

        console.log("Created user:", createdUser);

        return res
            .status(201)
            .json(
            new ApiResponse(
                200,
                createdUser,
                "User registered successfully and verification email has been sent on your email",
            ),
            );

    
    }

    public async verifyEmail(req: Request, res: Response){
        console.log("calling controller with body:", req.body);
        await authService.verifyEmailHandler(req.body)
        console.log("verify Email controller called with body:", req.body);

        return res.status(200).json(
        new ApiResponse( 200,{ isEmailVerified: true,},"Email is verified",),
        );
    }

    public async login(req: Request, res: Response) {
        console.log("Login controller called with body:", req.body);
        const {accessToken, refreshToken, loggedInUser, csrfToken} = await authService.loginHandler(req, req.body);
        const isMobile = req.headers["x-client-type"] === "mobile";


        if (isMobile) {
        return res.status(200).json(
                new ApiResponse(
                200,
                { user: loggedInUser, accessToken, refreshToken, csrfToken },
                "User logged in successfully",
                ),
            );
        }

        return res.status(200)
                .cookie("accessToken", accessToken, createJWTCookieOptions(accessMaxAge))
                .cookie("refreshToken", refreshToken, createJWTCookieOptions(refreshMaxAge))
                .cookie("csrfToken", csrfToken, createCsrfCookieOptions(refreshMaxAge))
                .json({
                    user: loggedInUser,
                });        
    
    }

    public async logout(req: Request, res: Response){
        await authService.logoutHandler(req);

                 return res
                        .status(200)
                        .clearCookie("accessToken", clearOptions)
                        .clearCookie("refreshToken", clearOptions)
                        .clearCookie("csrfToken", clearOptions)
                        .json(new ApiResponse(200, {}, "User logged out"));         
    }

    public async resendEmailVerification(req: Request, res: Response){
        await authService.resendEmailVerificationHandler(req.body);

         return res
                .status(200)
                .json(new ApiResponse(200, {}, "Mail has been sent to your email ID"));
    }

    public async refreshToken(req: Request, res: Response){

        const {accessToken, newRefreshToken} = await authService.refreshTokenHandler(req);


         const isMobile = req.headers["x-client-type"] === "mobile";


        if (isMobile) {
        return res.status(200).json(
                new ApiResponse(
                200,
                { user: accessToken, newRefreshToken},
                "User logged in successfully",
                ),
            );
        }

        return res.status(200)
                .cookie("accessToken", accessToken, createJWTCookieOptions(accessMaxAge))
                .cookie("refreshToken", newRefreshToken, createJWTCookieOptions(refreshMaxAge))
                .json(new ApiResponse(
                    200,
                    { },
                    "Access token refreshed",
                    ),); 

    

    }

    public async forgetPassword(req: Request, res: Response){
        await authService.forgotPasswordHandler(req.body)
        
        return res
            .status(200)
            .json(
            new ApiResponse(
                200,
                {},
                "Password reset mail has been sent on your mail id",
            ),
            );
    }

    public async resetPassword(req: Request, res: Response) {
        await authService.resetPasswordHandler(req.body)

        return res
                .status(200)
                .json(new ApiResponse(200, {}, "Password reset successfully"));
    }

    public getSessions = async (req: Request, res: Response) => {
     const sessions = await UserSession.find({ user: req.user?.userId });

    res.json({ sessions });
    };

    public revokeSession = async (req: Request, res: Response) => {
    await UserSession.deleteOne({
        user: req.user?.userId,
        sessionId: req.params.sessionId,
    });

    res.json({ message: "Session removed" });
    };
}

export const authController: AuthController = new AuthController();