import nodemailer from 'nodemailer';
import env from './env.js';

let transporter = null;

export const getMailTransporter = () => {
  if (transporter) return transporter;

  if (env.smtpHost && env.smtpUser && env.smtpPass) {
    transporter = nodemailer.createTransport({
      host: env.smtpHost,
      port: env.smtpPort,
      secure: env.smtpPort === 465,
      auth: {
        user: env.smtpUser,
        pass: env.smtpPass,
      },
    });
  }

  return transporter;
};

export const sendEmail = async ({ to, subject, html, text }) => {
  const mailer = getMailTransporter();
  if (!mailer) {
    // Development fallback when SMTP credentials are not configured
    console.log('\n--- [EMAIL FALLBACK (SMTP not configured)] ---');
    console.log(`To: ${to}`);
    console.log(`Subject: ${subject}`);
    console.log(`Body: ${text || html}`);
    console.log('----------------------------------------------\n');
    return { mocked: true };
  }

  return mailer.sendMail({
    from: `"TalkSync AI" <${env.smtpUser}>`,
    to,
    subject,
    text,
    html,
  });
};
