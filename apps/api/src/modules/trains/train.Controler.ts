import type { Request, Response } from 'express';
import { createTrainSchema } from '@railway/contracts';
import trainServer from './train.server';

const controlAlltrain = async (req: Request, res: Response) => {
  const traindata = await trainServer.loadallTrain();
  res.send({ data: traindata });
};

/**
 * POST /trains — admin-only create (docs/04 §6.3). Validates against the
 * shared contracts schema; a ZodError reaches the central error handler as
 * a 422 with per-field details.
 */
const controlCreateTrain = async (req: Request, res: Response) => {
  const parsed = createTrainSchema.safeParse(req.body);
  if (!parsed.success) throw parsed.error;

  const train = await trainServer.createTrain(parsed.data);
  res.status(201).json({ data: train });
};

export default {
  controlAlltrain,
  controlCreateTrain,
};
