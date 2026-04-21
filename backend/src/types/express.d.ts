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

interface UserPayload {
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

export {};