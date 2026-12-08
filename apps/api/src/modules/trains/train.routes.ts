import { Router } from 'express';
import { trainIdParamSchema } from '@railway/contracts';
import { authenticate } from '../../middleware/authenticate';
import { requireRole } from '../../middleware/authorize';
import { validate } from '../../middleware/validate';
import Alltrain from './train.Controler';

export const trainrouter = Router();

trainrouter.get('/', Alltrain.controlAlltrain);
// Public passenger search — declared before '/' so /search never falls
// through to the list handler.
trainrouter.get('/search', Alltrain.controlSearchTrains);
// Create is admin-only: session resolved first, then the role gate (docs/06).
trainrouter.post('/', authenticate, requireRole('admin'), Alltrain.controlCreateTrain);
// Detail route last: it would otherwise shadow the literal paths above.
trainrouter.get('/:id', validate({ params: trainIdParamSchema }), Alltrain.controlGetTrain);
