import { CronJob } from 'cron';
import { AppDataSource } from '../config/database';
import { User } from '../entities/User';
import { MessageLog } from '../entities/MessageLog';
import { birthdayQueue } from '../queues/queue';
import { LessThanOrEqual } from 'typeorm';

const scheduleMessages = async () => {
  const userRepository = AppDataSource.getRepository(User);
  const messageLogRepository = AppDataSource.getRepository(MessageLog);

  const users = await userRepository.find({
    where: {
      isActive: true,
      nextMessageScheduledAt: LessThanOrEqual(new Date()),
    },
  });

  for (const user of users) {
    if (user.nextMessageScheduledAt) {
      const existingLog = await messageLogRepository.findOneBy({
        user: { id: user.id },
        scheduledSendTimeUtc: user.nextMessageScheduledAt,
      });

      if (!existingLog) {
        const messageLog = messageLogRepository.create({
          user: user,
          fullName: `${user.firstName} ${user.lastName}`,
          scheduledSendTimeUtc: user.nextMessageScheduledAt,
        });
        await messageLogRepository.save(messageLog);

        await birthdayQueue.add('send-birthday-email', { userId: user.id });
      }
    }
  }
};

export const scheduler = new CronJob(
  '0 * * * *', // Runs every hour
  scheduleMessages,
  null,
  true,
  'UTC'
);

export const runOnStartup = () => {
  scheduleMessages();
};
