import { ObjectId, type ClientSession, type Filter } from 'mongodb';
import type { CreateTrainInput, SearchTrainsQuery } from '@railway/contracts';
import { trainCollection, type Train } from './train.model';

/** Duration from 24h HH:MM pairs; overnight journeys roll past midnight. */
export function computeDuration(departureTime: string, arrivalTime: string): string {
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

/** Escape user input before it goes into a $regex. */
function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Passenger search (public): active trains whose `from`/`to` contain the
 * requested stations (case-insensitive), ordered by departure time.
 * Both params optional — omit one to browse a whole direction, omit both
 * for the full active timetable.
 */
const searchTrains = async (query: SearchTrainsQuery): Promise<Train[]> => {
  const from = query.from?.trim();
  const to = query.to?.trim();

  const filter: Filter<Train> = { status: 'Active' };
  if (from) filter.from = { $regex: escapeRegExp(from), $options: 'i' };
  if (to) filter.to = { $regex: escapeRegExp(to), $options: 'i' };

  return trainCollection.find(filter).sort({ departureTime: 1, trainNumber: 1 }).toArray();
};

/**
 * Id lookup filter. The driver stores `_id` as an ObjectId while the model
 * documents it as a string (converted to a hex string on output), so the two
 * types are bridged here instead of leaking `ObjectId` into the module API.
 */
const byId = (trainId: string): Filter<Train> =>
  ({ _id: new ObjectId(trainId) }) as unknown as Filter<Train>;

/**
 * Single train by id, or null. Accepts an optional session so the booking
 * service can read inside its own transaction.
 */
const getTrainById = async (trainId: string, session?: ClientSession): Promise<Train | null> => {
  return trainCollection.findOne(byId(trainId), { session });
};

/**
 * Atomically hold `seats` on a train — the overbooking guard from docs/05 §1
 * (counter check). The `availableSeats >= seats` predicate means a losing
 * racer matches nothing instead of going negative. Returns the updated train,
 * or null when the train is missing, cancelled, or sold out.
 */
const reserveSeats = async (
  trainId: string,
  seats: number,
  session?: ClientSession,
): Promise<Train | null> => {
  const filter = {
    ...byId(trainId),
    status: 'Active',
    availableSeats: { $gte: seats },
  } as unknown as Filter<Train>;

  return trainCollection.findOneAndUpdate(
    filter,
    { $inc: { availableSeats: -seats } },
    { returnDocument: 'after', session },
  );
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
  searchTrains,
  getTrainById,
  reserveSeats,
  createTrain,
};
