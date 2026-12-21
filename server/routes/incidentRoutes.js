
import { Router } from 'express';

import {
  listIncidents,
  createIncident,
  updateIncident,
  deleteIncident,
  addEvent
} from '../controllers/incidentController.js';

import { protect } from '../middleware/auth.js';
import { requireAdmin } from '../middleware/authorize.js';

const router = Router();

router.use(protect);

router.get('/', listIncidents);
router.post('/', createIncident);
router.post('/:id/events', addEvent);
router.put('/:id', updateIncident);
router.delete('/:id', requireAdmin, deleteIncident);

export default router;
