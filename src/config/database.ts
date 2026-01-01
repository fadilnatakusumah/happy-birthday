import { DataSource } from 'typeorm';
import * as dotenv from 'dotenv';
import { User } from '../entities/User';
import { MessageLog } from '../entities/MessageLog';

dotenv.config();

export const AppDataSource = new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT),
  username: process.env.DB_USERNAME,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  synchronize: false, // Shouldn't be used in production
  logging: false,
  entities: [User, MessageLog],
  migrations: ['src/migrations/*.ts'],
  subscribers: [],
});
