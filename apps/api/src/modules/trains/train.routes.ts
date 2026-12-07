import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate';
import { requireRole } from '../../middleware/authorize';
import Alltrain from './train.Controler';

export const trainrouter = Router();

trainrouter.get('/', Alltrain.controlAlltrain);
// Create is admin-only: session resolved first, then the role gate (docs/06).
trainrouter.post('/', authenticate, requireRole('admin'), Alltrain.controlCreateTrain);
