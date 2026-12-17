import type { ErrorRequestHandler } from "express";
import type { ErrorCode } from "@idlerpg/shared";
import { HttpError } from "./http/errors.js";

export const errorHandler: ErrorRequestHandler = (err, req, res, _next) => {
  if (res.headersSent) return;

  if (err instanceof HttpError) {
    const retryAfter = err.details?.retryAfter;
    if (typeof retryAfter === "number") res.set("Retry-After", String(retryAfter));

    return res.status(err.status).json({ ...err.details, error: err.code });
  }

  res.err = err instanceof Error ? err : new Error(String(err));
  const code: ErrorCode = "internal_error";
  res.status(500).json({ error: code, requestId: req.id });
};
