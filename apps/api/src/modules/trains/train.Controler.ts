import type { Request, Response } from 'express';
import trainServer from './train.server';

const controlAlltrain =  async (req: Request, res:Response) => {
    const traindata = await trainServer.loadallTrain()
  res.send({ data: traindata});
}

export default {
    controlAlltrain
} 

    