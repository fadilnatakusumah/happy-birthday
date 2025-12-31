import { Queue } from 'bullmq';
import * as dotenv from 'dotenv';

dotenv.config();

export const birthdayQueue = new Queue('birthday-messages', {
  connection: {
    host: process.env.REDIS_HOST || 'localhost',
    port: Number(process.env.REDIS_PORT) || 6379,
  },
});
