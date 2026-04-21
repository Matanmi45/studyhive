
import { UserSession } from "@/features/user/models/usersession.model";
import type { Request } from "express";
import * as UAParser from "ua-parser-js";

export const getDeviceInfo = (ua?: string) => {
  const parser = new UAParser.UAParser(ua);

  const browser = parser.getBrowser();
  const os = parser.getOS();
  const device = parser.getDevice();

  return {
    browser: `${browser.name || "Unknown"} ${browser.version || ""}`,
    os: `${os.name || "Unknown"} ${os.version || ""}`,
    deviceType: device.type || "desktop",
  };
};

export const isSuspiciousLogin = async (
  userId: string,
  ip: string,
  device: { browser?: string }
) => {
  const sessions = await UserSession.find({ user: userId });

  if (sessions.length === 0) return false;

  const knownIps = sessions.map((s) => s.ip);
  const knownBrowsers = sessions.map((s) => s.device?.browser);

  const isNewIp = !knownIps.includes(ip);
  const isNewDevice = !knownBrowsers.includes(device.browser);

  return isNewIp || isNewDevice;
};

export const getClientIp = (req: Request) => {
  const forwarded = req.headers["x-forwarded-for"];
  const ip = Array.isArray(forwarded)
  ? forwarded[0]
  : forwarded?.split(",")[0] || req.socket.remoteAddress || "";
  return (ip
    

    // req.headers["x-forwarded-for"]?.toString().split(",")[0] ||
    // req.socket.remoteAddress ||
    // ""
  );
};

