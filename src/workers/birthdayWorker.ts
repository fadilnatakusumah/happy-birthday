import { Worker, Job } from 'bullmq';
import { AppDataSource } from '../config/database';
import { MessageLog, MessageStatus } from '../entities/MessageLog';
import { sendEmail } from '../services/emailService';

const processBirthdayJob = async (job: Job) => {
  const { messageLogId } = job.data;
  if (!messageLogId) {
    console.error('Job is missing messageLogId.', job.data);
    return;
  }

  const messageLogRepository = AppDataSource.getRepository(MessageLog);
  // Fetch the log and its related user in one go.
  const messageLog = await messageLogRepository.findOne({
    where: { id: messageLogId },
    relations: ['user'],
  });

  if (!messageLog) {
    console.error(`MessageLog with ID ${messageLogId} not found.`);
    // Acknowledge the job so it doesn't retry, as the log is missing.
    return;
  }

  // Idempotency check: If the job is being re-processed, but the message is already sent, do nothing.
  if (messageLog.status === MessageStatus.SENT) {
    console.log(`Message ${messageLogId} has already been sent. Skipping.`);
    return;
  }

  const user = messageLog.user;
  if (!user) {
    console.error(`User associated with MessageLog ${messageLogId} not found.`);
    return;
  }

  console.log(`Processing birthday email for ${user.email} (Job ID: ${job.id})`);

  try {
    const message = `Hey, ${user.firstName} ${user.lastName} it's your birthday`;
    await sendEmail(user.email, message);

    // On success, update the log.
    messageLog.status = MessageStatus.SENT;
    messageLog.actualSendTimeUtc = new Date();
    messageLog.emailServiceResponse = 'Successfully sent.';
    await messageLogRepository.save(messageLog);

    console.log(`Successfully sent birthday email to ${user.email}.`);
  } catch (error: any) {
    // On failure, update the log and re-throw the error to trigger a retry.
    console.error(`Failed to send email for MessageLog ${messageLogId}.`, error);

    messageLog.status = MessageStatus.FAILED;
    messageLog.retriesAttempted = job.attemptsMade;
    // Safely store the error message
    messageLog.emailServiceResponse =
      error.response?.data?.message || error.message || 'An unknown error occurred.';
    await messageLogRepository.save(messageLog);

    // CRITICAL: Re-throw the error to let BullMQ know the job failed and should be retried.
    throw error;
  }
};

const worker = new Worker('birthday-messages', processBirthdayJob, {
  connection: {
    host: process.env.REDIS_HOST || 'localhost',
    port: Number(process.env.REDIS_PORT) || 6379,
  },
});

worker.on('failed', (job, err) => {
  if (job) {
    console.error(
      `Job ${job.id} failed after ${job.attemptsMade} attempts with error: ${err.message}`,
    );
  }
});

export default worker;