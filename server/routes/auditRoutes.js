
import { Router } from 'express';
import { listAuditLogs } from '../controllers/auditController.js';
import { protect } from '../middleware/auth.js';

const router = Router();

router.use(protect);
router.get('/', listAuditLogs);

export default router;
