import type { Request, Response, NextFunction } from "express";

const AUTH_USER = process.env.AUTH_USER;
const AUTH_PASS = process.env.AUTH_PASS;

export const basicAuthMiddleWare = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const auth = req.headers.authorization ?? "";

  if (!auth || !auth.startsWith("Basic ")) {
    return res
      .status(401)
      .set("WWW-Authenticate", "Basic realm='Squid Game Admin'")
      .json({ error: "Authentication required" });
  }

  const credentials = Buffer.from(auth.slice(6), "base64").toString();
  const [user, pass] = credentials.split(":");

  if (user !== AUTH_USER || pass !== AUTH_PASS) {
    return res
      .status(401)
      .set("WWW-Authenticate", "Basic realm='Squid Game Admin'")
      .json({ error: "Invalid credentials" });
  }

  next();
};
