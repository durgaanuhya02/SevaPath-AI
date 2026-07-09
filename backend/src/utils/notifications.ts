import nodemailer from 'nodemailer';
import twilio from 'twilio';
import { query } from '../config/database';
import { logger } from './logger';

// Email configuration
const emailTransporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: parseInt(process.env.SMTP_PORT || '587'),
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

// SMS configuration
const twilioClient = process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN
  ? twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN)
  : null;

interface NotificationData {
  userId: string;
  grievanceId?: string;
  title: string;
  message: string;
  type?: 'info' | 'warning' | 'success' | 'error';
  channels?: ('email' | 'sms' | 'in_app')[];
}

export const sendNotification = async (data: NotificationData): Promise<void> => {
  const { userId, grievanceId, title, message, type = 'info', channels = ['in_app'] } = data;

  try {
    // Get user details
    const userResult = await query(
      'SELECT email, phone, full_name FROM users WHERE id = $1',
      [userId]
    );

    if (userResult.rows.length === 0) {
      throw new Error('User not found');
    }

    const user = userResult.rows[0];

    // Create in-app notification
    if (channels.includes('in_app')) {
      await query(`
        INSERT INTO notifications (
          user_id, grievance_id, title, message, type, sent_via, is_read
        ) VALUES ($1, $2, $3, $4, $5, 'in_app', false)
      `, [userId, grievanceId, title, message, type]);
    }

    // Send email notification
    if (channels.includes('email') && user.email && process.env.SMTP_USER) {
      try {
        await emailTransporter.sendMail({
          from: `"SevaPath" <${process.env.SMTP_USER}>`,
          to: user.email,
          subject: title,
          html: generateEmailTemplate(user.full_name, title, message, grievanceId),
        });

        // Log email notification
        await query(`
          INSERT INTO notifications (
            user_id, grievance_id, title, message, type, sent_via, is_read
          ) VALUES ($1, $2, $3, $4, $5, 'email', true)
        `, [userId, grievanceId, title, message, type]);

        logger.info(`Email notification sent to ${user.email}`);
      } catch (error) {
        logger.error('Email notification failed:', error);
      }
    }

    // Send SMS notification
    if (channels.includes('sms') && user.phone && twilioClient) {
      try {
        await twilioClient.messages.create({
          body: `${title}\n\n${message}\n\nSevaPath - Government of India`,
          from: process.env.TWILIO_PHONE_NUMBER,
          to: `+91${user.phone}`,
        });

        // Log SMS notification
        await query(`
          INSERT INTO notifications (
            user_id, grievance_id, title, message, type, sent_via, is_read
          ) VALUES ($1, $2, $3, $4, $5, 'sms', true)
        `, [userId, grievanceId, title, message, type]);

        logger.info(`SMS notification sent to ${user.phone}`);
      } catch (error) {
        logger.error('SMS notification failed:', error);
      }
    }
  } catch (error) {
    logger.error('Notification service error:', error);
    throw error;
  }
};

const generateEmailTemplate = (
  userName: string,
  title: string,
  message: string,
  grievanceId?: string
): string => {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>${title}</title>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #1e40af; color: white; padding: 20px; text-align: center; }
        .content { padding: 20px; background: #f9fafb; }
        .footer { padding: 20px; text-align: center; font-size: 12px; color: #666; }
        .button { display: inline-block; padding: 12px 24px; background: #1e40af; color: white; text-decoration: none; border-radius: 4px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>SevaPath</h1>
          <p>Government of India - Citizen Grievance Portal</p>
        </div>
        
        <div class="content">
          <h2>Dear ${userName},</h2>
          <h3>${title}</h3>
          <p>${message}</p>
          
          ${grievanceId ? `
            <p>
              <a href="${process.env.FRONTEND_URL}/grievance/${grievanceId}" class="button">
                View Grievance Details
              </a>
            </p>
          ` : ''}
          
          <p>Thank you for using SevaPath.</p>
        </div>
        
        <div class="footer">
          <p>This is an automated message from SevaPath - Government of India</p>
          <p>Please do not reply to this email. For support, visit our help center.</p>
        </div>
      </div>
    </body>
    </html>
  `;
};

// Notification templates for common scenarios
export const NotificationTemplates = {
  grievanceSubmitted: (complaintNumber: string) => ({
    title: 'Grievance Submitted Successfully',
    message: `Your grievance has been submitted with complaint number ${complaintNumber}. You will receive updates as your complaint is processed.`,
    type: 'success' as const,
  }),

  statusUpdated: (complaintNumber: string, newStatus: string) => ({
    title: 'Grievance Status Updated',
    message: `Your grievance ${complaintNumber} status has been updated to: ${newStatus}`,
    type: 'info' as const,
  }),

  grievanceResolved: (complaintNumber: string) => ({
    title: 'Grievance Resolved',
    message: `Your grievance ${complaintNumber} has been resolved. Please provide your feedback on the resolution.`,
    type: 'success' as const,
  }),

  slaBreached: (complaintNumber: string) => ({
    title: 'SLA Deadline Approaching',
    message: `Grievance ${complaintNumber} is approaching its SLA deadline. Please take necessary action.`,
    type: 'warning' as const,
  }),

  assignmentNotification: (complaintNumber: string, departmentName: string) => ({
    title: 'New Grievance Assigned',
    message: `Grievance ${complaintNumber} has been assigned to ${departmentName} for resolution.`,
    type: 'info' as const,
  }),
};

// Bulk notification for department officers
export const notifyDepartmentOfficers = async (
  departmentId: string,
  notification: Omit<NotificationData, 'userId'>
): Promise<void> => {
  try {
    const officersResult = await query(`
      SELECT u.id
      FROM users u
      JOIN departments d ON u.id = d.head_officer_id
      WHERE d.id = $1 AND u.is_active = true
      UNION
      SELECT u.id
      FROM users u
      WHERE u.role = 'officer' AND u.is_active = true
    `, [departmentId]);

    const notifications = officersResult.rows.map(officer => ({
      ...notification,
      userId: officer.id,
    }));

    await Promise.all(notifications.map(sendNotification));
  } catch (error) {
    logger.error('Bulk notification error:', error);
  }
};