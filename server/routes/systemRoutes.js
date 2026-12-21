
import { Router } from 'express';
import { systemHealth } from '../controllers/systemController.js';
import { protect } from '../middleware/auth.js';

const router = Router();

router.use(protect);
router.get('/health', systemHealth);

export default router;
