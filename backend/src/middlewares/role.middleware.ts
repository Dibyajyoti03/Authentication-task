import { Request, Response, NextFunction } from 'express';
import { AppError } from '../utils/custom-error';

export const requireRole = (allowedRoles: string[]) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      return next(new AppError('Authentication required.', 401));
    }

    if (!allowedRoles.includes(req.user.role)) {
      return next(new AppError('Forbidden. Access denied.', 403));
    }

    next();
  };
};
