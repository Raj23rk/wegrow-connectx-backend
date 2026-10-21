import { User } from '../models/User.js';
import { Activity } from '../models/Activity.js';
import { sendEmailNotification } from './resendService.js';

/**
 * Detect mentions in a message and notify mentioned users via:
 * 1. In-app Activity notification
 * 2. Real-time Socket.io event
 * 3. Resend email notification
 */
export const processMentionsAndNotify = async ({
  text,
  sender,
  contextType, // 'teams' | 'chat'
  contextName, // e.g. '#announcements' or 'Direct Chat'
  contextId,
  messageId,
  io
}) => {
  if (!text || !sender) return;

  try {
    const allUsers = await User.find({}).select('_id name email title department branch');
    const senderId = sender._id?.toString() || sender.toString();
    const otherUsers = allUsers.filter(u => u._id.toString() !== senderId);

    const lowerText = text.toLowerCase();
    const isBroadcastMention = lowerText.includes('@all') || lowerText.includes('@everyone') || lowerText.includes('@team') || lowerText.includes('@channel');

    const mentionedUsers = new Set();

    if (isBroadcastMention) {
      // Mention everyone
      otherUsers.forEach(u => mentionedUsers.add(u));
    } else {
      // Find matching users by name or handle
      for (const u of otherUsers) {
        if (!u.name) continue;

        const fullName = u.name.toLowerCase();
        const firstName = u.name.split(' ')[0].toLowerCase();
        const emailPrefix = u.email ? u.email.split('@')[0].toLowerCase() : '';

        // Match patterns: @FullName, @FirstName, @emailPrefix
        if (
          lowerText.includes(`@${fullName}`) ||
          (firstName.length >= 3 && lowerText.includes(`@${firstName}`)) ||
          (emailPrefix && lowerText.includes(`@${emailPrefix}`))
        ) {
          mentionedUsers.add(u);
        }
      }
    }

    if (mentionedUsers.size === 0) return;

    const frontendUrl = process.env.FRONTEND_URL || process.env.CLIENT_URL || 'http://localhost:5173';
    const senderName = sender.name || 'A team member';
    const senderRole = sender.title || sender.department || 'WeGrow Team';

    console.log(`[Mentions] Found ${mentionedUsers.size} mentioned user(s) in message:`, Array.from(mentionedUsers).map(u => u.name));

    for (const targetUser of mentionedUsers) {
      // 1. Create in-app Activity notification in MongoDB
      try {
        const activity = await Activity.create({
          userId: targetUser._id,
          actor: sender._id,
          type: 'mention',
          title: `${senderName} mentioned you in ${contextName}`,
          body: text.length > 150 ? text.substring(0, 147) + '...' : text,
          link: {
            app: contextType === 'chat' ? 'chat' : 'teams',
            targetId: contextId ? contextId.toString() : '',
            subId: messageId ? messageId.toString() : ''
          }
        });

        // 2. Broadcast via Socket.io
        if (io) {
          const populatedActivity = await Activity.findById(activity._id)
            .populate('actor', 'name email title department avatar color');
          io.to(`user:${targetUser._id}`).emit('activity:new', populatedActivity || activity);
        }
      } catch (actErr) {
        console.warn(`[Mentions] Failed to create in-app activity for ${targetUser.name}:`, actErr.message);
      }

      // 3. Send email via Resend
      if (targetUser.email) {
        const emailSubject = `🔔 [WeGrow ConnectX] ${senderName} mentioned you in ${contextName}`;
        const emailHtml = `
          <!DOCTYPE html>
          <html>
          <head>
            <meta charset="utf-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>${emailSubject}</title>
          </head>
          <body style="margin: 0; padding: 24px; background-color: #F4F6F9; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
            <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width: 580px; margin: 0 auto; background-color: #ffffff; border-radius: 18px; overflow: hidden; box-shadow: 0 10px 30px rgba(0,0,0,0.06); border: 1px solid #E5E7EB;">
              <!-- Header -->
              <tr>
                <td style="background: linear-gradient(135deg, #0A2A8C 0%, #5B5FC7 100%); padding: 26px 32px; color: #ffffff;">
                  <table width="100%" cellspacing="0" cellpadding="0">
                    <tr>
                      <td>
                        <span style="font-size: 20px; font-weight: 900; letter-spacing: -0.5px; color: #ffffff;">WeGrow <span style="color: #FF6A13;">ConnectX</span></span>
                      </td>
                      <td align="right">
                        <span style="background-color: rgba(255,255,255,0.18); border-radius: 20px; padding: 4px 12px; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px;">Mention</span>
                      </td>
                    </tr>
                  </table>
                  <p style="margin: 10px 0 0 0; font-size: 13px; color: rgba(255,255,255,0.9);">You have a new mention in your workspace</p>
                </td>
              </tr>

              <!-- Body -->
              <tr>
                <td style="padding: 32px 32px 24px 32px;">
                  <p style="margin: 0 0 14px 0; font-size: 15px; color: #111827;">
                    Hello <strong>${targetUser.name}</strong>,
                  </p>
                  <p style="margin: 0 0 20px 0; font-size: 14px; color: #4B5563; line-height: 1.5;">
                    <strong style="color: #111827;">${senderName}</strong> (${senderRole}) mentioned you in <strong>${contextName}</strong>:
                  </p>

                  <!-- Message Quote Box -->
                  <div style="background-color: #F8FAFC; border-left: 4px solid #5B5FC7; border-radius: 10px; padding: 18px 20px; margin: 20px 0; font-size: 14px; color: #1E293B; line-height: 1.6; font-style: italic;">
                    "${text}"
                  </div>

                  <!-- CTA Button -->
                  <div style="margin: 32px 0 16px 0; text-align: center;">
                    <a href="${frontendUrl}" style="background-color: #5B5FC7; color: #ffffff; padding: 13px 32px; text-decoration: none; font-weight: 700; font-size: 14px; border-radius: 12px; display: inline-block; box-shadow: 0 4px 14px rgba(91,95,199,0.35);">
                      Open in WeGrow ConnectX
                    </a>
                  </div>
                </td>
              </tr>

              <!-- Footer -->
              <tr>
                <td style="background-color: #F9FAFB; padding: 20px 32px; border-top: 1px solid #E5E7EB; text-align: center; font-size: 12px; color: #6B7280; line-height: 1.5;">
                  WeGrow SkillCampus & BSchool • Enterprise Collaboration Hub<br />
                  Sent via <strong>Resend</strong> automated notification delivery.
                </td>
              </tr>
            </table>
          </body>
          </html>
        `;

        sendEmailNotification({
          to: targetUser.email,
          subject: emailSubject,
          html: emailHtml,
          text: `${senderName} mentioned you in ${contextName}: "${text}"\nOpen: ${frontendUrl}`
        }).catch(err => {
          console.warn(`[Mentions] Resend email error for ${targetUser.email}:`, err.message);
        });
      }
    }
  } catch (error) {
    console.error('[Mentions] processMentionsAndNotify error:', error.message);
  }
};
