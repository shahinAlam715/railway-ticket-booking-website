import express, { type Request, type Response } from 'express';

export const availlabilityrouter = express.Router({ caseSensitive: true, strict: true });

availlabilityrouter.get('/', (req: Request, res: Response) => {
  res.send('Allhamdulilah train is runing !');
});

// mount the router on an app
// app.use('/calendar', router);
