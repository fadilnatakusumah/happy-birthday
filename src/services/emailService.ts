import axios from 'axios';

const EMAIL_SERVICE_URL =
  'https://email-service.digitalenvision.com.au/send-email';

export async function sendEmail(
  email: string,
  message: string
): Promise<void> {
  try {
    await axios.post(EMAIL_SERVICE_URL, {
      email,
      message,
    });
  } catch (error) {
    console.error('Error sending email:', error);
    throw error;
  }
}
