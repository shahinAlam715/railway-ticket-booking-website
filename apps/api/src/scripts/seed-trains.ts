/**
 * Demo timetable seeder for the `traindata` collection.
 *
 *   npm run seed:trains --workspace @railway/api
 *
 * Idempotent: every document is upserted on `trainNumber`, so re-running
 * refreshes fares/times and never duplicates. Routes mirror the corridors
 * shown on the landing page (Dhaka-centric intercity network, ৳ fares).
 *
 * Note: journeyDuration is recomputed from the clock times on every run —
 * keep `computeDuration` in sync with the train service if you hand-edit a
 * duration here.
 */
import { disconnectFromMongoDB, connectToMongoDB } from '../config/db';
import { logger } from '../lib/logger';
import { trainCollection, type Train } from '../modules/trains/train.model';
import { computeDuration } from '../modules/trains/train.server';

/** Seed row — everything except the server-managed fields. */
type SeedTrain = {
  trainName: string;
  trainNumber: string;
  trainType: Train['trainType'];
  from: string;
  to: string;
  departureTime: string;
  arrivalTime: string;
  totalSeats: number;
  ticketPrice: number;
  /** Defaults to totalSeats (a freshly added train is fully available). */
  availableSeats?: number;
  status?: Train['status'];
};

const trains: SeedTrain[] = [
  // ── Dhaka ⇄ Chattogram ────────────────────────────────────────────────
  {
    trainName: 'Subarna Express',
    trainNumber: '701',
    trainType: 'Intercity',
    from: 'Dhaka',
    to: 'Chattogram',
    departureTime: '07:00',
    arrivalTime: '12:45',
    totalSeats: 800,
    ticketPrice: 750,
    availableSeats: 214,
  },
  {
    trainName: 'Subarna Express',
    trainNumber: '702',
    trainType: 'Intercity',
    from: 'Chattogram',
    to: 'Dhaka',
    departureTime: '16:00',
    arrivalTime: '21:45',
    totalSeats: 800,
    ticketPrice: 750,
    availableSeats: 96,
  },
  {
    trainName: 'Turna Nishitha',
    trainNumber: '741',
    trainType: 'Intercity',
    from: 'Dhaka',
    to: 'Chattogram',
    departureTime: '23:30',
    arrivalTime: '05:00',
    totalSeats: 700,
    ticketPrice: 750,
    availableSeats: 312,
  },
  {
    trainName: 'Turna Nishitha',
    trainNumber: '742',
    trainType: 'Intercity',
    from: 'Chattogram',
    to: 'Dhaka',
    departureTime: '23:15',
    arrivalTime: '04:45',
    totalSeats: 700,
    ticketPrice: 750,
    availableSeats: 700,
  },
  {
    trainName: 'Mohanagar Express',
    trainNumber: '721',
    trainType: 'Mail',
    from: 'Dhaka',
    to: 'Chattogram',
    departureTime: '20:00',
    arrivalTime: '05:30',
    totalSeats: 800,
    ticketPrice: 700,
    availableSeats: 12,
  },
  {
    trainName: 'Mohanagar Godhuli',
    trainNumber: '722',
    trainType: 'Mail',
    from: 'Chattogram',
    to: 'Dhaka',
    departureTime: '15:00',
    arrivalTime: '00:30',
    totalSeats: 800,
    ticketPrice: 700,
    availableSeats: 245,
  },

  // ── Dhaka ⇄ Sylhet ───────────────────────────────────────────────────
  {
    trainName: 'Parabat Express',
    trainNumber: '709',
    trainType: 'Intercity',
    from: 'Dhaka',
    to: 'Sylhet',
    departureTime: '07:30',
    arrivalTime: '14:00',
    totalSeats: 800,
    ticketPrice: 700,
    availableSeats: 431,
  },
  {
    trainName: 'Parabat Express',
    trainNumber: '710',
    trainType: 'Intercity',
    from: 'Sylhet',
    to: 'Dhaka',
    departureTime: '16:30',
    arrivalTime: '23:00',
    totalSeats: 800,
    ticketPrice: 700,
    availableSeats: 188,
  },
  {
    trainName: 'Kalni Express',
    trainNumber: '773',
    trainType: 'Intercity',
    from: 'Dhaka',
    to: 'Sylhet',
    departureTime: '15:00',
    arrivalTime: '21:30',
    totalSeats: 800,
    ticketPrice: 700,
    availableSeats: 5,
  },
  {
    trainName: 'Kalni Express',
    trainNumber: '774',
    trainType: 'Intercity',
    from: 'Sylhet',
    to: 'Dhaka',
    departureTime: '05:30',
    arrivalTime: '12:00',
    totalSeats: 800,
    ticketPrice: 700,
    availableSeats: 604,
  },
  {
    trainName: 'Upaban Express',
    trainNumber: '739',
    trainType: 'Intercity',
    from: 'Dhaka',
    to: 'Sylhet',
    departureTime: '20:30',
    arrivalTime: '04:30',
    totalSeats: 800,
    ticketPrice: 650,
    availableSeats: 275,
  },
  {
    trainName: 'Upaban Express',
    trainNumber: '740',
    trainType: 'Intercity',
    from: 'Sylhet',
    to: 'Dhaka',
    departureTime: '06:45',
    arrivalTime: '14:45',
    totalSeats: 800,
    ticketPrice: 650,
    availableSeats: 0,
  },

  // ── Dhaka ⇄ Rajshahi ─────────────────────────────────────────────────
  {
    trainName: 'Banalata Express',
    trainNumber: '791',
    trainType: 'Intercity',
    from: 'Dhaka',
    to: 'Rajshahi',
    departureTime: '12:00',
    arrivalTime: '18:30',
    totalSeats: 450,
    ticketPrice: 750,
    availableSeats: 63,
  },
  {
    trainName: 'Banalata Express',
    trainNumber: '792',
    trainType: 'Intercity',
    from: 'Rajshahi',
    to: 'Dhaka',
    departureTime: '15:30',
    arrivalTime: '22:00',
    totalSeats: 450,
    ticketPrice: 750,
    availableSeats: 450,
  },
  {
    trainName: 'Silkcity Express',
    trainNumber: '753',
    trainType: 'Intercity',
    from: 'Dhaka',
    to: 'Rajshahi',
    departureTime: '14:45',
    arrivalTime: '22:15',
    totalSeats: 800,
    ticketPrice: 650,
    availableSeats: 340,
  },
  {
    trainName: 'Silkcity Express',
    trainNumber: '754',
    trainType: 'Intercity',
    from: 'Rajshahi',
    to: 'Dhaka',
    departureTime: '15:45',
    arrivalTime: '23:15',
    totalSeats: 800,
    ticketPrice: 650,
    availableSeats: 121,
  },
  {
    trainName: 'Padma Express',
    trainNumber: '759',
    trainType: 'Intercity',
    from: 'Dhaka',
    to: 'Rajshahi',
    departureTime: '23:30',
    arrivalTime: '07:15',
    totalSeats: 800,
    ticketPrice: 700,
    availableSeats: 512,
  },
  {
    trainName: 'Padma Express',
    trainNumber: '760',
    trainType: 'Intercity',
    from: 'Rajshahi',
    to: 'Dhaka',
    departureTime: '08:30',
    arrivalTime: '16:15',
    totalSeats: 800,
    ticketPrice: 700,
    availableSeats: 98,
  },

  // ── Dhaka ⇄ Khulna ───────────────────────────────────────────────────
  {
    trainName: 'Sundarban Express',
    trainNumber: '725',
    trainType: 'Intercity',
    from: 'Dhaka',
    to: 'Khulna',
    departureTime: '08:15',
    arrivalTime: '15:00',
    totalSeats: 800,
    ticketPrice: 750,
    availableSeats: 267,
  },
  {
    trainName: 'Sundarban Express',
    trainNumber: '726',
    trainType: 'Intercity',
    from: 'Khulna',
    to: 'Dhaka',
    departureTime: '15:45',
    arrivalTime: '22:30',
    totalSeats: 800,
    ticketPrice: 750,
    availableSeats: 410,
  },
  {
    trainName: 'Chitra Express',
    trainNumber: '763',
    trainType: 'Mail',
    from: 'Dhaka',
    to: 'Khulna',
    departureTime: '18:45',
    arrivalTime: '01:45',
    totalSeats: 800,
    ticketPrice: 700,
    availableSeats: 33,
  },
  {
    trainName: 'Chitra Express',
    trainNumber: '764',
    trainType: 'Mail',
    from: 'Khulna',
    to: 'Dhaka',
    departureTime: '12:00',
    arrivalTime: '19:00',
    totalSeats: 800,
    ticketPrice: 700,
    availableSeats: 588,
  },

  // ── Dhaka ⇄ northern Bangladesh ──────────────────────────────────────
  {
    trainName: 'Ekota Express',
    trainNumber: '705',
    trainType: 'Intercity',
    from: 'Dhaka',
    to: 'Panchagarh',
    departureTime: '10:45',
    arrivalTime: '20:15',
    totalSeats: 800,
    ticketPrice: 900,
    availableSeats: 174,
  },
  {
    trainName: 'Ekota Express',
    trainNumber: '706',
    trainType: 'Intercity',
    from: 'Panchagarh',
    to: 'Dhaka',
    departureTime: '09:30',
    arrivalTime: '19:00',
    totalSeats: 800,
    ticketPrice: 900,
    availableSeats: 352,
  },
  {
    trainName: 'Nilsagar Express',
    trainNumber: '765',
    trainType: 'Intercity',
    from: 'Dhaka',
    to: 'Chilahati',
    departureTime: '07:00',
    arrivalTime: '18:45',
    totalSeats: 800,
    ticketPrice: 950,
    availableSeats: 8,
  },
  {
    trainName: 'Nilsagar Express',
    trainNumber: '766',
    trainType: 'Intercity',
    from: 'Chilahati',
    to: 'Dhaka',
    departureTime: '08:30',
    arrivalTime: '20:15',
    totalSeats: 800,
    ticketPrice: 950,
    availableSeats: 466,
  },
  {
    trainName: 'Rangpur Express',
    trainNumber: '771',
    trainType: 'Intercity',
    from: 'Dhaka',
    to: 'Rangpur',
    departureTime: '18:30',
    arrivalTime: '06:00',
    totalSeats: 800,
    ticketPrice: 850,
    availableSeats: 219,
  },
  {
    trainName: 'Rangpur Express',
    trainNumber: '772',
    trainType: 'Intercity',
    from: 'Rangpur',
    to: 'Dhaka',
    departureTime: '07:30',
    arrivalTime: '19:00',
    totalSeats: 800,
    ticketPrice: 850,
    availableSeats: 741,
  },
];

async function main(): Promise<void> {
  await connectToMongoDB();

  for (const train of trains) {
    const doc = {
      ...train,
      availableSeats: train.availableSeats ?? train.totalSeats,
      status: train.status ?? 'Active',
      journeyDuration: computeDuration(train.departureTime, train.arrivalTime),
    };
    await trainCollection.updateOne(
      { trainNumber: train.trainNumber },
      { $set: doc },
      { upsert: true },
    );
  }

  const total = await trainCollection.countDocuments();
  logger.info({ seeded: trains.length, total }, 'train timetable seeded');
  await disconnectFromMongoDB();
}

main().catch((err: unknown) => {
  logger.error({ err }, 'seeding failed');
  process.exitCode = 1;
});
