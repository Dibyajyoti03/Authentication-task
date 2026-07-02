import { Request, Response, NextFunction } from 'express';
import prisma from '../config/db';

export const getStats = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const userCount = await prisma.user.count();
    const taskCount = await prisma.task.count();

    const pendingCount = await prisma.task.count({ where: { status: 'PENDING' } });
    const inProgressCount = await prisma.task.count({ where: { status: 'IN_PROGRESS' } });
    const completedCount = await prisma.task.count({ where: { status: 'COMPLETED' } });

    const adminCount = await prisma.user.count({ where: { role: 'ADMIN' } });
    const standardUserCount = await prisma.user.count({ where: { role: 'USER' } });

    res.status(200).json({
      success: true,
      data: {
        users: {
          total: userCount,
          admins: adminCount,
          users: standardUserCount,
        },
        tasks: {
          total: taskCount,
          pending: pendingCount,
          inProgress: inProgressCount,
          completed: completedCount,
        },
        system: {
          platform: process.platform,
          nodeVersion: process.version,
          uptime: Math.floor(process.uptime()),
        },
      },
    });
  } catch (error) {
    next(error);
  }
};
