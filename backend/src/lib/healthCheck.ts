import type { Request, Response } from "express";
import { connectDB } from "./db.js";

// --------------------
// Types
// --------------------

interface DBStatus {
  isConnected: boolean;
  readyState: number;
  [key: string]: unknown; // allow extra fields from your db util
}

type ServiceStatus = "healthy" | "unhealthy";

interface HealthStatus {
  status: "OK" | "ERROR";
  timestamp: string;
  services: {
    database: {
      status: ServiceStatus;
      details: DBStatus & {
        readyStateText: string;
      };
    };
    server: {
      status: "healthy";
      uptime: number;
      memoryUsage: NodeJS.MemoryUsage;
    };
  };
}

// --------------------
// Controller
// --------------------

export const checkHealth = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const dbStatus = connectDB as unknown as DBStatus;

    const healthStatus: HealthStatus = {
      status: "OK",
      timestamp: new Date().toISOString(),
      services: {
        database: {
          status: dbStatus.isConnected ? "healthy" : "unhealthy",
          details: {
            ...dbStatus,
            readyStateText: getReadyStateText(dbStatus.readyState),
          },
        },
        server: {
          status: "healthy",
          uptime: process.uptime(),
          memoryUsage: process.memoryUsage(),
        },
      },
    };

    const httpStatus =
      healthStatus.services.database.status === "healthy" ? 200 : 503;

    res.status(httpStatus).json(healthStatus);
  } catch (error: unknown) {
    console.error("Health check failed:", error);

    res.status(500).json({
      status: "ERROR",
      timestamp: new Date().toISOString(),
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
};

// --------------------
// Helper
// --------------------

function getReadyStateText(state: number): string {
  switch (state) {
    case 0:
      return "disconnected";
    case 1:
      return "connected";
    case 2:
      return "connecting";
    case 3:
      return "disconnecting";
    default:
      return "unknown";
  }
}