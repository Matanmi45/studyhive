export interface JwtAccessPayload {
  userId: string;
  role: "student" | "instructor" | "admin";
  tokenVersion: number;
  type: "access" | "refresh"
}

export interface JwtRefreshPayload {
  userId: string;
  sessionId: string;
  tokenVersion: number;
  type: "access" | "refresh"
}

export interface UserPayload {
  userId: string;
  role: "student" | "instructor" | "admin";
}

declare global {
  namespace Express {
    interface Request {
      user?: UserPayload;
    }
  }
}

export interface createBook extends Request {
  body: {
    coverphoto?: Express.Multer.File[];
    pdffile?: Express.Multer.File[];
  };
}

export {};