import { Router } from 'express';
import { getStats } from '../controllers/admin.controller';
import { authenticateJWT } from '../middlewares/auth.middleware';
import { requireRole } from '../middlewares/role.middleware';

const router = Router();

router.get('/stats', authenticateJWT, requireRole(['ADMIN']), getStats);

export default router;
