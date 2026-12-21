
import { Router } from 'express';
import {
  listServices,
  createService,
  updateService,
  deleteService,
  simulateChecks
} from '../controllers/serviceController.js';

import { protect } from '../middleware/auth.js';
import { requireAdmin } from '../middleware/authorize.js';

const router = Router();

router.use(protect);

router.get('/', listServices);
router.post('/', createService);
router.post('/simulate', simulateChecks);
router.put('/:id', updateService);
router.delete('/:id', requireAdmin, deleteService);

export default router;
