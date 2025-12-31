import 'reflect-metadata';
import express from 'express';
import { AppDataSource } from './config/database';
import userRoutes from './routes/UserRoutes';
import { scheduler, runOnStartup } from './services/scheduler';

const app = express();
const port = process.env.PORT || 3000;

app.use(express.json());

app.use('/api', userRoutes);

AppDataSource.initialize()
  .then(() => {
    console.log('Data Source has been initialized!');
    scheduler.start();
    runOnStartup();
  })
  .catch((err) => {
    console.error('Error during Data Source initialization:', err);
  });

app.listen(port, () => {
  console.log(`Server is running on port ${port}`, `http://localhost:3000`);
});

export default app;
