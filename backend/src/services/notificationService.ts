import nodemailer from 'nodemailer';
import twilio from 'twilio';
import { query } from '../config/database';
import { logger } from '../utils/logger';
import { getCache, setCache } from '../config/redis';

interface NotificationTemplate {
  id: string;
  name: string;
  subject: string;
  emailTemplate: string;
  smsTemplate: string;
  variables: string[];
}

interface NotificationData {
  userId: string;
  grievanceId?: string;
  templateId: string;
  variables: Record<string, string>;
  channels: ('email' | 'sms' | 'push' | 'in_app')[];
  priority: 'low' | 'medium' | 'high' | 'critical';
  scheduledAt?: Date;
}

class NotificationService {
  private emailTransporter: nodemailer.Transporter;
  private smsClient: any;
  private templates: Map<string, NotificationTemplate> = new Map();

  constructor() {
    // Initialize email transporter
    this.emailTransporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: parseInt(process.env.SMTP_PORT || '587'),
      secure: false,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });

    // Initialize SMS client
    if (process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN) {
      this.smsClient = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
    }

    this.loadTemplates();
  }

  private async loadTemplates() {
    const templates: NotificationTemplate[] = [
      {
        id: 'grievance_submitted',
        name: 'Grievance Submitted',
        subject: 'Grievance Submitted Successfully - {{complaintNumber}}',
        emailTemplate: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 20px; text-align: center;">
              <h1 style="color: white; margin: 0;">SevaPath - Grievance Submitted</h1>
            </div>
            <div style="padding: 20px; background: #f8f9fa;">
              <p>Dear {{citizenName}},</p>
              <p>Your grievance has been successfully submitted to the SevaPath system.</p>
              
              <div style="background: white; padding: 15px; border-radius: 5px; margin: 20px 0;">
                <h3>Complaint Details:</h3>
                <p><strong>Complaint Number:</strong> {{complaintNumber}}</p>
                <p><strong>Category:</strong> {{category}}</p>
                <p><strong>Priority:</strong> {{priority}}</p>
                <p><strong>Submitted On:</strong> {{submittedDate}}</p>
              </div>
              
              <p>You can track your complaint status using the complaint number at: <a href="{{trackingUrl}}">{{trackingUrl}}</a></p>
              
              <div style="background: #e3f2fd; padding: 15px; border-radius: 5px; margin: 20px 0;">
                <h4>What happens next?</h4>
                <ul>
                  <li>Your complaint will be reviewed by our AI system</li>
                  <li>It will be assigned to the appropriate department</li>
                  <li>You will receive updates via SMS and email</li>
                  <li>Expected resolution time: {{expectedResolution}} hours</li>
                </ul>
              </div>
              
              <p>For any queries, contact our helpline: <strong>1800-XXX-XXXX</strong></p>
              
              <hr style="margin: 30px 0;">
              <p style="font-size: 12px; color: #666;">
                This is an automated message from SevaPath - Government of India Digital Initiative.
                Please do not reply to this email.
              </p>
            </div>
          </div>
        `,
        smsTemplate: 'SevaPath: Your complaint {{complaintNumber}} has been submitted successfully. Track at {{shortUrl}}. Expected resolution: {{expectedResolution}}hrs. Helpline: 1800-XXX-XXXX',
        variables: ['citizenName', 'complaintNumber', 'category', 'priority', 'submittedDate', 'trackingUrl', 'expectedResolution', 'shortUrl']
      },
      {
        id: 'status_updated',
        name: 'Status Updated',
        subject: 'Status Update - {{complaintNumber}}',
        emailTemplate: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 20px; text-align: center;">
              <h1 style="color: white; margin: 0;">SevaPath - Status Update</h1>
            </div>
            <div style="padding: 20px; background: #f8f9fa;">
              <p>Dear {{citizenName}},</p>
              <p>There has been an update on your grievance:</p>
              
              <div style="background: white; padding: 15px; border-radius: 5px; margin: 20px 0;">
                <h3>Update Details:</h3>
                <p><strong>Complaint Number:</strong> {{complaintNumber}}</p>
                <p><strong>New Status:</strong> <span style="color: {{statusColor}}; font-weight: bold;">{{newStatus}}</span></p>
                <p><strong>Updated By:</strong> {{updatedBy}}</p>
                <p><strong>Update Time:</strong> {{updateTime}}</p>
                {{#if comment}}
                <div style="background: #f0f8ff; padding: 10px; border-left: 4px solid #2196f3; margin: 10px 0;">
                  <strong>Comment:</strong> {{comment}}
                </div>
                {{/if}}
              </div>
              
              <p>Track your complaint: <a href="{{trackingUrl}}">{{trackingUrl}}</a></p>
              
              <hr style="margin: 30px 0;">
              <p style="font-size: 12px; color: #666;">
                This is an automated message from SevaPath. Please do not reply to this email.
              </p>
            </div>
          </div>
        `,
        smsTemplate: 'SevaPath Update: {{complaintNumber}} status changed to {{newStatus}}. {{#if comment}}Comment: {{comment}}{{/if}} Track: {{shortUrl}}',
        variables: ['citizenName', 'complaintNumber', 'newStatus', 'statusColor', 'updatedBy', 'updateTime', 'comment', 'trackingUrl', 'shortUrl']
      },
      {
        id: 'grievance_resolved',
        name: 'Grievance Resolved',
        subject: 'Grievance Resolved - {{complaintNumber}}',
        emailTemplate: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <div style="background: linear-gradient(135deg, #4caf50 0%, #45a049 100%); padding: 20px; text-align: center;">
              <h1 style="color: white; margin: 0;">🎉 Grievance Resolved!</h1>
            </div>
            <div style="padding: 20px; background: #f8f9fa;">
              <p>Dear {{citizenName}},</p>
              <p>Great news! Your grievance has been successfully resolved.</p>
              
              <div style="background: white; padding: 15px; border-radius: 5px; margin: 20px 0;">
                <h3>Resolution Details:</h3>
                <p><strong>Complaint Number:</strong> {{complaintNumber}}</p>
                <p><strong>Resolved By:</strong> {{resolvedBy}}</p>
                <p><strong>Resolution Date:</strong> {{resolutionDate}}</p>
                <p><strong>Resolution Time:</strong> {{resolutionTime}} hours</p>
                
                {{#if resolutionComment}}
                <div style="background: #e8f5e8; padding: 10px; border-left: 4px solid #4caf50; margin: 10px 0;">
                  <strong>Resolution Details:</strong> {{resolutionComment}}
                </div>
                {{/if}}
              </div>
              
              <div style="background: #fff3cd; padding: 15px; border-radius: 5px; margin: 20px 0; border: 1px solid #ffeaa7;">
                <h4>📝 Please provide your feedback</h4>
                <p>Help us improve our services by rating your experience:</p>
                <p><a href="{{feedbackUrl}}" style="background: #007bff; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">Rate Your Experience</a></p>
              </div>
              
              <p>Thank you for using SevaPath. We're committed to serving you better.</p>
              
              <hr style="margin: 30px 0;">
              <p style="font-size: 12px; color: #666;">
                This is an automated message from SevaPath - Government of India.
              </p>
            </div>
          </div>
        `,
        smsTemplate: 'SevaPath: Your complaint {{complaintNumber}} has been RESOLVED! Resolution time: {{resolutionTime}}hrs. Please rate your experience: {{feedbackUrl}}',
        variables: ['citizenName', 'complaintNumber', 'resolvedBy', 'resolutionDate', 'resolutionTime', 'resolutionComment', 'feedbackUrl']
      },
      {
        id: 'sla_breach_alert',
        name: 'SLA Breach Alert',
        subject: 'URGENT: SLA Breach Alert - {{complaintNumber}}',
        emailTemplate: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <div style="background: #dc3545; padding: 20px; text-align: center;">
              <h1 style="color: white; margin: 0;">⚠️ SLA BREACH ALERT</h1>
            </div>
            <div style="padding: 20px; background: #f8f9fa;">
              <p><strong>URGENT ACTION REQUIRED</strong></p>
              <p>The following grievance has breached its SLA deadline:</p>
              
              <div style="background: #fff5f5; padding: 15px; border-radius: 5px; margin: 20px 0; border: 2px solid #dc3545;">
                <h3>Breach Details:</h3>
                <p><strong>Complaint Number:</strong> {{complaintNumber}}</p>
                <p><strong>Category:</strong> {{category}}</p>
                <p><strong>Priority:</strong> {{priority}}</p>
                <p><strong>Assigned To:</strong> {{assignedTo}}</p>
                <p><strong>SLA Deadline:</strong> {{slaDeadline}}</p>
                <p><strong>Breach Duration:</strong> {{breachDuration}} hours</p>
              </div>
              
              <p><strong>Immediate action is required to resolve this grievance.</strong></p>
              
              <p><a href="{{grievanceUrl}}" style="background: #dc3545; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">View Grievance</a></p>
            </div>
          </div>
        `,
        smsTemplate: 'URGENT: SLA BREACH for {{complaintNumber}}. Breach: {{breachDuration}}hrs. Immediate action required. View: {{shortUrl}}',
        variables: ['complaintNumber', 'category', 'priority', 'assignedTo', 'slaDeadline', 'breachDuration', 'grievanceUrl', 'shortUrl']
      }
    ];

    templates.forEach(template => {
      this.templates.set(template.id, template);
    });
  }

  async sendNotification(data: NotificationData): Promise<void> {
    try {
      const template = this.templates.get(data.templateId);
      if (!template) {
        throw new Error(`Template not found: ${data.templateId}`);
      }

      // Get user details
      const userResult = await query('SELECT * FROM users WHERE id = $1', [data.userId]);
      if (userResult.rows.length === 0) {
        throw new Error(`User not found: ${data.userId}`);
      }

      const user = userResult.rows[0];
      const processedData = { ...data.variables, userEmail: user.email, userPhone: user.phone };

      // Send notifications based on channels
      const promises = data.channels.map(channel => {
        switch (channel) {
          case 'email':
            return this.sendEmail(user.email, template, processedData);
          case 'sms':
            return this.sendSMS(user.phone, template, processedData);
          case 'in_app':
            return this.createInAppNotification(data.userId, data.grievanceId, template, processedData);
          default:
            return Promise.resolve();
        }
      });

      await Promise.all(promises);
      
      // Log notification
      await this.logNotification(data, 'sent');
      
    } catch (error) {
      logger.error('Notification sending failed:', error);
      await this.logNotification(data, 'failed', error.message);
      throw error;
    }
  }

  private async sendEmail(email: string, template: NotificationTemplate, data: any): Promise<void> {
    const subject = this.processTemplate(template.subject, data);
    const html = this.processTemplate(template.emailTemplate, data);

    await this.emailTransporter.sendMail({
      from: `"SevaPath Support" <${process.env.SMTP_USER}>`,
      to: email,
      subject,
      html,
    });

    logger.info(`Email sent to ${email}`);
  }

  private async sendSMS(phone: string, template: NotificationTemplate, data: any): Promise<void> {
    if (!this.smsClient || !phone) return;

    const message = this.processTemplate(template.smsTemplate, data);

    await this.smsClient.messages.create({
      body: message,
      from: process.env.TWILIO_PHONE_NUMBER,
      to: phone,
    });

    logger.info(`SMS sent to ${phone}`);
  }

  private async createInAppNotification(userId: string, grievanceId: string | undefined, template: NotificationTemplate, data: any): Promise<void> {
    const title = this.processTemplate(template.subject, data);
    const message = this.processTemplate(template.smsTemplate, data); // Use SMS template for in-app

    await query(`
      INSERT INTO notifications (user_id, grievance_id, title, message, type, is_read, sent_via)
      VALUES ($1, $2, $3, $4, 'info', false, 'in_app')
    `, [userId, grievanceId, title, message]);

    logger.info(`In-app notification created for user ${userId}`);
  }

  private processTemplate(template: string, data: any): string {
    let processed = template;
    
    // Simple template processing (replace {{variable}} with data)
    Object.keys(data).forEach(key => {
      const regex = new RegExp(`{{${key}}}`, 'g');
      processed = processed.replace(regex, data[key] || '');
    });

    // Handle conditional blocks {{#if variable}}...{{/if}}
    processed = processed.replace(/{{#if\s+(\w+)}}(.*?){{\/if}}/gs, (match, variable, content) => {
      return data[variable] ? content : '';
    });

    return processed;
  }

  private async logNotification(data: NotificationData, status: 'sent' | 'failed', error?: string): Promise<void> {
    await query(`
      INSERT INTO notification_logs (user_id, grievance_id, template_id, channels, status, error_message, created_at)
      VALUES ($1, $2, $3, $4, $5, $6, CURRENT_TIMESTAMP)
    `, [data.userId, data.grievanceId, data.templateId, JSON.stringify(data.channels), status, error]);
  }

  // Bulk notification methods
  async sendBulkNotifications(notifications: NotificationData[]): Promise<void> {
    const batchSize = 50;
    
    for (let i = 0; i < notifications.length; i += batchSize) {
      const batch = notifications.slice(i, i + batchSize);
      const promises = batch.map(notification => 
        this.sendNotification(notification).catch(error => {
          logger.error(`Bulk notification failed for user ${notification.userId}:`, error);
        })
      );
      
      await Promise.all(promises);
      
      // Add delay between batches to avoid rate limiting
      if (i + batchSize < notifications.length) {
        await new Promise(resolve => setTimeout(resolve, 1000));
      }
    }
  }

  // Scheduled notifications
  async scheduleNotification(data: NotificationData): Promise<void> {
    await query(`
      INSERT INTO scheduled_notifications (user_id, grievance_id, template_id, variables, channels, priority, scheduled_at, created_at)
      VALUES ($1, $2, $3, $4, $5, $6, $7, CURRENT_TIMESTAMP)
    `, [
      data.userId,
      data.grievanceId,
      data.templateId,
      JSON.stringify(data.variables),
      JSON.stringify(data.channels),
      data.priority,
      data.scheduledAt
    ]);
  }

  // Process scheduled notifications
  async processScheduledNotifications(): Promise<void> {
    const result = await query(`
      SELECT * FROM scheduled_notifications 
      WHERE scheduled_at <= CURRENT_TIMESTAMP AND status = 'pending'
      ORDER BY priority DESC, scheduled_at ASC
      LIMIT 100
    `);

    for (const notification of result.rows) {
      try {
        await this.sendNotification({
          userId: notification.user_id,
          grievanceId: notification.grievance_id,
          templateId: notification.template_id,
          variables: JSON.parse(notification.variables),
          channels: JSON.parse(notification.channels),
          priority: notification.priority
        });

        await query('UPDATE scheduled_notifications SET status = $1 WHERE id = $2', ['sent', notification.id]);
      } catch (error) {
        await query('UPDATE scheduled_notifications SET status = $1, error_message = $2 WHERE id = $3', 
          ['failed', error.message, notification.id]);
      }
    }
  }
}

export const notificationService = new NotificationService();

// Helper functions for common notifications
export const sendGrievanceSubmittedNotification = async (grievanceId: string) => {
  const result = await query(`
    SELECT g.*, u.full_name, u.email, u.phone, d.name as department_name
    FROM grievances g
    JOIN users u ON g.citizen_id = u.id
    LEFT JOIN departments d ON g.assigned_department_id = d.id
    WHERE g.id = $1
  `, [grievanceId]);

  if (result.rows.length === 0) return;

  const grievance = result.rows[0];
  
  await notificationService.sendNotification({
    userId: grievance.citizen_id,
    grievanceId: grievance.id,
    templateId: 'grievance_submitted',
    variables: {
      citizenName: grievance.full_name,
      complaintNumber: grievance.complaint_number,
      category: grievance.category.replace('_', ' ').toUpperCase(),
      priority: grievance.priority.toUpperCase(),
      submittedDate: new Date(grievance.created_at).toLocaleDateString('en-IN'),
      trackingUrl: `${process.env.FRONTEND_URL}/track?complaint=${grievance.complaint_number}`,
      shortUrl: `${process.env.FRONTEND_URL}/t/${grievance.complaint_number}`,
      expectedResolution: '72'
    },
    channels: ['email', 'sms', 'in_app'],
    priority: 'medium'
  });
};

export const sendStatusUpdateNotification = async (grievanceId: string, newStatus: string, comment: string, updatedBy: string) => {
  const result = await query(`
    SELECT g.*, u.full_name, u.email, u.phone
    FROM grievances g
    JOIN users u ON g.citizen_id = u.id
    WHERE g.id = $1
  `, [grievanceId]);

  if (result.rows.length === 0) return;

  const grievance = result.rows[0];
  
  await notificationService.sendNotification({
    userId: grievance.citizen_id,
    grievanceId: grievance.id,
    templateId: 'status_updated',
    variables: {
      citizenName: grievance.full_name,
      complaintNumber: grievance.complaint_number,
      newStatus: newStatus.replace('_', ' ').toUpperCase(),
      statusColor: newStatus === 'resolved' ? '#4caf50' : newStatus === 'in_progress' ? '#ff9800' : '#2196f3',
      updatedBy,
      updateTime: new Date().toLocaleString('en-IN'),
      comment,
      trackingUrl: `${process.env.FRONTEND_URL}/track?complaint=${grievance.complaint_number}`,
      shortUrl: `${process.env.FRONTEND_URL}/t/${grievance.complaint_number}`
    },
    channels: ['email', 'sms', 'in_app'],
    priority: newStatus === 'resolved' ? 'high' : 'medium'
  });
};