import { db } from '../../config/db';

export interface Train {
  _id: string;
  trainName: string;
  trainNumber: string;
  trainType: 'Intercity' | 'Mail' | 'Express';
  from: string;
  to: string;
  departureTime: string;
  arrivalTime: string;
  journeyDuration: string;
  totalSeats: number;
  availableSeats: number;
  ticketPrice: number;
  status: 'Active' | 'Cancelled';
}

export const trainCollection = db.collection<Train>('traindata');
