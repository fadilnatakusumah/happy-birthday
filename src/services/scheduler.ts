import { CronJob } from 'cron';
import { AppDataSource } from '../config/database';
import { User } from '../entities/User';
import { MessageLog, MessageStatus } from '../entities/MessageLog';
import { birthdayQueue } from '../queues/queue';
import { calculateNextBirthday9amUTC } from '../utils/date';
import { IsNull } from 'typeorm';

/**
 * Scans all active users, calculates their next birthday, and schedules a message
 * if one is not already scheduled for that specific date.
 */
const scheduleMessages = async () => {
  console.log('Running scheduler to check for upcoming birthdays...');
  const userRepository = AppDataSource.getRepository(User);
  const messageLogRepository = AppDataSource.getRepository(MessageLog);

  // We get all active users. A more optimized approach for millions of users
  // might involve more specific querying, but this is robust for most cases.
  const users = await userRepository.find({
    where: { isActive: true },
  });

  for (const user of users) {
    // 1. Calculate the user's next birthday at 9 AM in their timezone, converted to UTC.
    const nextBirthdayUTC = calculateNextBirthday9amUTC(
      new Date(user.birthdayDate), // Convert string to Date
      user.timezoneId,
    );

    // 2. Check if a message log already exists for this user and this specific upcoming birthday.
    // This prevents creating duplicate jobs.
    const existingLog = await messageLogRepository.findOne({
      where: {
        user: { id: user.id },
        scheduledSendTimeUtc: nextBirthdayUTC,
      },
    });

    // 3. If no log exists for this birthday, create one.
    if (!existingLog) {
      console.log(
        `Scheduling birthday message for ${user.firstName} ${user.lastName} on ${nextBirthdayUTC}`,
      );

      // Create and save the log entry
      const messageLog = messageLogRepository.create({
        user: user,
        fullName: `${user.firstName} ${user.lastName}`,
        scheduledSendTimeUtc: nextBirthdayUTC,
        status: MessageStatus.PENDING,
      });
      await messageLogRepository.save(messageLog);

      // Update the user's next scheduled message time
      user.nextMessageScheduledAt = nextBirthdayUTC;
      await userRepository.save(user);

      // Add a job to the queue to be processed by the worker.
      // We'll schedule it to be processed exactly when the message should be sent.
      const delay = nextBirthdayUTC.getTime() - new Date().getTime();
      if (delay > 0) {
        await birthdayQueue.add(
          'send-birthday-email',
          { messageLogId: messageLog.id },
          {
            delay: delay,
            attempts: 3, // Attempt a job 3 times
            backoff: {
              type: 'exponential',
              delay: 5000, // Start with a 5-second delay for the first retry
            },
          },
        );
      }
    }
  }
};

// This cron job runs every hour.
export const scheduler = new CronJob(
  '0 * * * *', // Runs at the start of every hour
  scheduleMessages,
  null,
  true,
  'UTC',
);

// We also run the scheduler on startup to catch any users immediately.
export const runOnStartup = () => {
  scheduleMessages();
};