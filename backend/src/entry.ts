import express, { type Request, type Response } from 'express';
import { connectDB } from './lib/db';
import app from './app';
import { env } from "@/lib/env";

// app.get('/', (req: Request, res: Response) => {
//   res.send('Hello from TypeScript Express!');
// });

const port = env.PORT

connectDB()
  .then(() => {
    app.listen(port, () => {
      console.log(`Example app listening on port http://localhost:${port}`);
    });
  })
  .catch((err) => {
    console.error("MongoDB connection error", err);
    process.exit(1);
  });
