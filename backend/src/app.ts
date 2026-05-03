import express, { Request, Response, NextFunction } from "express";
const app = express();
import { ApiError } from "./lib/utils/apiError";
import authRouter from "./features/user/routes/auth.route";
import cookieParser from "cookie-parser";
import rateLimit from "express-rate-limit";
import helmet from "helmet";
import cors from "cors"
import { globalErrorHandler } from "./lib/utils/globallError";

app.disable("x-powered-by");

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    message: "Too many requests, please try again later",
  },
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    message: "Too many auth attempts, please try again later",
  },
});

app.use(helmet());


app.use(cors({ origin: 'http://localhost:5173',
              credentials: true,
           }));

//allowlist
// *
// app.use(
//   cors({
//     origin(origin, callback) {
//       if (!origin) {
//         return callback(null, true);
//       }

//       if (process.env.CORS_ALLOWED_ORIGINS?.includes(origin)) {
//         return callback(null, true);
//       }
//     },
//     credentials: true,
//   }),
// );

app.use(express.json());
app.use(cookieParser());


app.use("/api/v1/auth", authRouter);

// --------------------
// Default Route (404)
// --------------------
app.use((req: Request, res: Response, next: NextFunction) => {
  next(
    new ApiError(
      `Cannot find the resource '${req.originalUrl}'`,
      404
    )
  );
});

app.use(globalErrorHandler);

export default app;


