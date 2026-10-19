import { Resend } from 'resend';
import dotenv from 'dotenv';
dotenv.config();

const getResendClient = () => {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.warn('[Resend] RESEND_API_KEY is not defined in environment variables.');
    return null;
  }
  return new Resend(apiKey);
};

export const sendEmailNotification = async ({ to, subject, html, text }) => {
  const resend = getResendClient();
  if (!resend) {
    return { success: false, message: 'Resend API client not initialized' };
  }

  const from = process.env.MAIL_FROM || 'WeGrow B School <noreply@wegrowbschool.in>';

  try {
    const data = await resend.emails.send({
      from,
      to: Array.isArray(to) ? to : [to],
      subject,
      html: html || `<div style="font-family:sans-serif;color:#333;line-height:1.6;"><p>${text}</p></div>`,
      text: text || ''
    });
    console.log('[Resend] Notification email sent successfully:', data);
    return { success: true, data };
  } catch (error) {
    console.error('[Resend Error]', error);
    return { success: false, error: error.message };
  }
};
