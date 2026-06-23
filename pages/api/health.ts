import { NextApiRequest, NextApiResponse } from "next";
import prisma from "../../lib/prisma";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== "GET") {
    return res.status(405).json({ msg: "Method not allowed" });
  }

  const healthcheck = {
    uptime: process.uptime(),
    status: "ok",
    timestamp: new Date().toISOString(),
    database: "unknown",
  };

  try {
    // Check database connectivity
    await prisma.$queryRaw`SELECT 1`;
    healthcheck.database = "connected";

    return res.status(200).json(healthcheck);
  } catch (err) {
    console.error("Health check failed:", err);
    healthcheck.status = "error";
    healthcheck.database = "disconnected";

    return res.status(503).json(healthcheck);
  }
}
