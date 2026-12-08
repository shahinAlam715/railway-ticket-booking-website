import type { Request, Response } from 'express';
import { createTrainSchema, searchTrainsQuerySchema } from '@railway/contracts';
import { NotFoundError } from '../../errors';
import trainServer from './train.server';

const controlAlltrain = async (req: Request, res: Response) => {
  const traindata = await trainServer.loadallTrain();
  res.send({ data: traindata });
};

/** GET /trains/:id — single train for the details/booking pages (404 when gone). */
const controlGetTrain = async (req: Request, res: Response) => {
  // `validate({ params: trainIdParamSchema })` ran first and guarantees a
  // well-formed ObjectId string.
  const { id } = req.params as { id: string };
  const train = await trainServer.getTrainById(id);
  if (!train) throw new NotFoundError('Train not found');
  res.json({ data: train });
};

/**
 * GET /trains/search?from=&to=&date= — public passenger search (docs/04 §6.1).
 * Query validated against the shared contracts schema; a ZodError reaches the
 * central error handler as a 422 with per-field details.
 */
const controlSearchTrains = async (req: Request, res: Response) => {
  const parsed = searchTrainsQuerySchema.safeParse(req.query);
  if (!parsed.success) throw parsed.error;

  const trains = await trainServer.searchTrains(parsed.data);
  res.json({
    data: trains,
    meta: {
      count: trains.length,
      from: parsed.data.from ?? null,
      to: parsed.data.to ?? null,
      date: parsed.data.date ?? null,
    },
  });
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
  controlSearchTrains,
  controlGetTrain,
  controlCreateTrain,
};
