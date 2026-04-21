import express from 'express';
import {authController} from "@/features/user/controllers/auth.controller"
import { validateBody } from '@/lib/middlewares/validator.middleware';
import { forgetPasswordSchema, loginSchema, registerSchema, verrificationSchema } from '../schemas/user.schema';


const authRouter = express.Router();

authRouter.post("/signup", validateBody(registerSchema), authController.register);
authRouter.post("/verify-email", validateBody(verrificationSchema), authController.verifyEmail);
authRouter.post("/resend-emailverification",  authController.resendEmailVerification);

authRouter.post("/signin", validateBody(loginSchema), authController.login);
authRouter.post("/refreshtoken", authController.refreshToken)

authRouter.post("/logout", authController.logout);

authRouter.post("/forget-password", validateBody(forgetPasswordSchema), authController.forgetPassword);
authRouter.post("/reset-password", authController.resetPassword)


export default authRouter;