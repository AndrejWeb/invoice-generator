import { Router } from 'express';
import { DashboardController } from '../controllers/index.js';
import { auth } from '../middleware/index.js';

const router = Router();

router.use(auth);

router.get('/stats', DashboardController.getStats);

export default router;
