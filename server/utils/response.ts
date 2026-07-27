import { Response } from "express";

export function sendSuccess(res: Response, data: any, message?: string, statusCode = 200) {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
  });
}

export function sendError(res: Response, error: string, statusCode = 400) {
  return res.status(statusCode).json({
    success: false,
    error,
  });
}
