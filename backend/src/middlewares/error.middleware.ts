import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import { AppError } from '../utils/custom-error';

export const errorHandler = (
  err: any,
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  let statusCode = 500;
  let message = 'Internal Server Error';
  let details: any[] = [];

  if (process.env.NODE_ENV !== 'production') {
    console.error('Error Logs:', err);
  }

  if (err instanceof AppError) {
    statusCode = err.statusCode;
    message = err.message;
  } else if (err instanceof ZodError) {
    statusCode = 400;
    message = 'Validation Error';
    details = err.issues.map((e: any) => ({
      field: e.path.slice(1).join('.'), // omit the 'body'/'query' root
      message: e.message,
    }));
  } else if (err.code === 'P2002') {
    statusCode = 409;
    const target = (err.meta?.target as string[]) || [];
    message = `Unique constraint failed on field(s): ${target.join(', ')}. Value already exists.`;
  } else if (err.name === 'JsonWebTokenError') {
    statusCode = 401;
    message = 'Invalid token. Please authenticate.';
  } else if (err.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Token expired. Please log in again.';
  } else if (err.message && err.message.includes('Prisma')) {
    statusCode = 400;
    message = 'Database operation failed.';
  }

  res.status(statusCode).json({
    success: false,
    error: {
      message,
      ...(details.length > 0 && { details }),
    },
  });
};
