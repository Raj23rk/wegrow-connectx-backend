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
    console.warn('[Resend] RESEND_API_KEY is not configured, skipping email.');
    return { success: false, message: 'Resend API client not initialized' };
  }

  const primaryFrom = process.env.MAIL_FROM || 'WeGrow B School <noreply@wegrowbschool.in>';
  const recipients = Array.isArray(to) ? to : [to];

  try {
    const data = await resend.emails.send({
      from: primaryFrom,
      to: recipients,
      subject,
      html: html || `<div style="font-family:sans-serif;color:#333;line-height:1.6;"><p>${text}</p></div>`,
      text: text || ''
    });
    console.log('[Resend] Notification email sent successfully with primary address:', data);
    return { success: true, data };
  } catch (error) {
    console.warn('[Resend] Primary from address failed:', error.message);
    // If domain verification failed, retry with onboarding@resend.dev
    try {
      const fallbackData = await resend.emails.send({
        from: 'WeGrow ConnectX <onboarding@resend.dev>',
        to: recipients,
        subject,
        html: html || `<div style="font-family:sans-serif;color:#333;line-height:1.6;"><p>${text}</p></div>`,
        text: text || ''
      });
      console.log('[Resend] Notification email sent via fallback onboarding address:', fallbackData);
      return { success: true, data: fallbackData };
    } catch (fallbackError) {
      console.error('[Resend Error]', fallbackError.message);
      return { success: false, error: fallbackError.message };
    }
  }
};
