import type { CreateTrainInput } from '@railway/contracts';
import { trainCollection, type Train } from './train.model';

/** Duration from 24h HH:MM pairs; overnight journeys roll past midnight. */
function computeDuration(departureTime: string, arrivalTime: string): string {
  const [dh = 0, dm = 0] = departureTime.split(':').map(Number);
  const [ah = 0, am = 0] = arrivalTime.split(':').map(Number);
  let minutes = ah * 60 + am - (dh * 60 + dm);
  if (minutes <= 0) minutes += 24 * 60;
  const hours = Math.floor(minutes / 60);
  return `${hours}h ${String(minutes % 60).padStart(2, '0')}m`;
}

const loadallTrain = async (): Promise<Train[]> => {
  const cusor = trainCollection.find();
  return cusor.toArray();
};

/**
 * Insert a new train (admin-only, docs/04 §6.3). Server-managed defaults:
 * duration computed from the times, availableSeats starts at totalSeats.
 */
const createTrain = async (input: CreateTrainInput): Promise<Train> => {
  const doc = {
    ...input,
    journeyDuration:
      input.journeyDuration ?? computeDuration(input.departureTime, input.arrivalTime),
    availableSeats: input.availableSeats ?? input.totalSeats,
    status: input.status ?? 'Active',
  };
  const result = await trainCollection.insertOne(
    // _id is deliberately absent: the driver generates the ObjectId.
    doc as Train,
  );
  return { ...doc, _id: String(result.insertedId) };
};

export default {
  loadallTrain,
  createTrain,
};
