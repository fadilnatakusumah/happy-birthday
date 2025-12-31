import { Worker } from 'bullmq';
import { AppDataSource } from '../config/database';
import { MessageLog, MessageStatus } from '../entities/MessageLog';
import { User } from '../entities/User';
import { sendEmail } from '../services/emailService';

const worker = new Worker(
  'birthday-messages',
  async (job) => {
    const { userId } = job.data;
    const messageLogRepository = AppDataSource.getRepository(MessageLog);
    const userRepository = AppDataSource.getRepository(User);

    const user = await userRepository.findOneBy({ id: userId });
    if (!user) {
      console.log(`User ${userId} not found.`);
      return;
    }

    const message = `Hey, ${user.firstName} ${user.lastName} it's your birthday`;

    try {
      await sendEmail(user.email, message);
      const messageLog = await messageLogRepository.findOneBy({
        user: { id: userId },
        status: MessageStatus.PENDING,
      });
      if (messageLog) {
        messageLog.status = MessageStatus.SENT;
        messageLog.actualSendTimeUtc = new Date();
        await messageLogRepository.save(messageLog);
      }
    } catch (error) {
      console.error(`Failed to send email to ${user.email}`, error);
      const messageLog = await messageLogRepository.findOneBy({
        user: { id: userId },
        status: MessageStatus.PENDING,
      });
      if (messageLog) {
        messageLog.status = MessageStatus.FAILED;
        messageLog.retriesAttempted += 1;
        await messageLogRepository.save(messageLog);
        // Implement retry logic here if needed
      }
    }
  },
  {
    connection: {
      host: process.env.REDIS_HOST || 'localhost',
      port: Number(process.env.REDIS_PORT) || 6379,
    },
  }
);

export default worker;
