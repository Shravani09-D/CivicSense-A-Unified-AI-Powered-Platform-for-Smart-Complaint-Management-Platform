using System;
using System.Net;
using System.Net.Mail;
using System.Text;
using System.Threading.Tasks;
using Microsoft.Extensions.Options;
using StressIndex.Models;

namespace StressIndex.Services
{
    public class EmailService : IEmailService
    {
        private readonly EmailSettings _emailSettings;

        public EmailService(IOptions<EmailSettings> emailSettings)
        {
            _emailSettings = emailSettings.Value;
        }

        public async Task SendEmailAsync(string toEmail, string subject, string body)
        {
            using var message = new MailMessage
            {
                From = new MailAddress(_emailSettings.SenderEmail, _emailSettings.SenderName),
                Subject = subject,
                Body = body,
                IsBodyHtml = true
            };

            message.To.Add(toEmail);

            using var smtpClient = new SmtpClient(_emailSettings.SmtpServer, _emailSettings.Port)
            {
                Credentials = new NetworkCredential(_emailSettings.Username, _emailSettings.Password),
                EnableSsl = _emailSettings.EnableSsl
            };

            await smtpClient.SendMailAsync(message);
        }

        public async Task SendRegistrationSuccessEmailAsync(string userName, string toEmail)
        {
            string subject = "Registration Confirmation – Citizen Complaint Portal";
            string body = BuildRegistrationEmailTemplate(userName);

            await SendEmailAsync(toEmail, subject, body);
        }

        public async Task SendComplaintRegisteredEmailAsync(
            string userName,
            string toEmail,
            int complaintId,
            string category,
            string area,
            DateTime createdDate)
        {
            string subject = "Acknowledgement of Complaint Registration";
            string body = BuildComplaintRegisteredTemplate(userName, complaintId, category, area, createdDate);

            await SendEmailAsync(toEmail, subject, body);
        }

        public async Task SendComplaintInProgressEmailAsync(string userName, string toEmail, string complaintType, string area)
        {
            string subject = "Update on Your Complaint Status";
            string body = BuildComplaintInProgressTemplate(userName, complaintType, area);

            await SendEmailAsync(toEmail, subject, body);
        }

        public async Task SendComplaintResolvedEmailAsync(string userName, string toEmail, string complaintType, string area)
        {
            string subject = "Complaint Resolution Notification";
            string body = BuildComplaintResolvedTemplate(userName, complaintType, area);

            await SendEmailAsync(toEmail, subject, body);
        }

        private string BuildRegistrationEmailTemplate(string userName)
        {
            return $@"
            <html>
            <body style='font-family: Arial, sans-serif; color:#222; line-height:1.6;'>
                <div style='max-width:700px; margin:auto; border:1px solid #dcdcdc; padding:30px;'>
                    <h2 style='text-align:center; color:#0b3d91;'>Citizen Complaint Management Portal</h2>
                    <hr />
                    <p>Dear {userName},</p>

                    <p>
                        This is to inform you that your registration on the <b>Citizen Complaint Management Portal</b>
                        has been completed successfully.
                    </p>

                    <p>
                        You may now log in to the portal and submit complaints or track the status of your
                        existing complaints using your registered credentials.
                    </p>

                    <p>Please keep your login details secure and do not share them with anyone.</p>

                    <p>If you face any issues while using the portal, please contact the support team.</p>

                    <br />
                    <p>Regards,</p>
                    <p>
                        <b>Citizen Grievance Cell</b><br />
                        Municipal Administration Department<br />
                        Government Complaint Management System
                    </p>

                    <hr />
                    <p style='font-size:12px; color:gray;'>
                        This is an auto-generated email. Please do not reply to this message.
                    </p>
                </div>
            </body>
            </html>";
        }

        private string BuildComplaintRegisteredTemplate(string userName, int complaintId, string category, string area, DateTime createdDate)
        {
            return $@"
            <html>
            <body style='font-family: Arial, sans-serif; color:#222; line-height:1.6;'>
                <div style='max-width:700px; margin:auto; border:1px solid #dcdcdc; padding:30px;'>
                    <h2 style='text-align:center; color:#0b3d91;'>Citizen Complaint Management Portal</h2>
                    <hr />
                    <p>Dear {userName},</p>

                    <p>
                        This is to acknowledge that your complaint has been successfully registered on the
                        <b>Citizen Complaint Management Portal</b>.
                    </p>

                    <table style='width:100%; border-collapse:collapse; margin-top:20px;'>
                        <tr>
                            <td style='border:1px solid #ccc; padding:10px;'><b>Complaint Reference Number</b></td>
                            <td style='border:1px solid #ccc; padding:10px;'>{complaintId}</td>
                        </tr>
                        <tr>
                            <td style='border:1px solid #ccc; padding:10px;'><b>Category</b></td>
                            <td style='border:1px solid #ccc; padding:10px;'>{category}</td>
                        </tr>
                        <tr>
                            <td style='border:1px solid #ccc; padding:10px;'><b>Location / Area</b></td>
                            <td style='border:1px solid #ccc; padding:10px;'>{area}</td>
                        </tr>
                        <tr>
                            <td style='border:1px solid #ccc; padding:10px;'><b>Date of Registration</b></td>
                            <td style='border:1px solid #ccc; padding:10px;'>{createdDate:dd-MM-yyyy hh:mm tt}</td>
                        </tr>
                    </table>

                    <p style='margin-top:20px;'>
                        Your complaint has been forwarded to the concerned department for necessary action.
                    </p>

                    <p>
                        You may track the status of your complaint by logging into the portal using your
                        registered credentials.
                    </p>

                    <br />
                    <p>Regards,</p>
                    <p>
                        <b>Citizen Grievance Cell</b><br />
                        Municipal Administration Department<br />
                        Government Complaint Management System
                    </p>

                    <hr />
                    <p style='font-size:12px; color:gray;'>
                        This is an auto-generated email. Please do not reply to this message.
                    </p>
                </div>
            </body>
            </html>";
        }

        private string BuildComplaintInProgressTemplate(string userName, string complaintType, string area)
        {
            return $@"
    <html>
    <body style='font-family: Arial, sans-serif; color:#222; line-height:1.6;'>
        <div style='max-width:700px; margin:auto; border:1px solid #dcdcdc; padding:30px;'>

            <h2 style='text-align:center; color:#0b3d91;'>Citizen Complaint Management Portal</h2>
            <hr />

            <p>Dear {userName},</p>

            <p>
                This is to inform you that your complaint is currently 
                <b>under process</b>.
            </p>

            <table style='width:100%; border-collapse:collapse; margin-top:20px;'>
                <tr>
                    <td style='border:1px solid #ccc; padding:10px;'><b>Complaint Type</b></td>
                    <td style='border:1px solid #ccc; padding:10px;'>{complaintType}</td>
                </tr>

                <tr>
                    <td style='border:1px solid #ccc; padding:10px;'><b>Area</b></td>
                    <td style='border:1px solid #ccc; padding:10px;'>{area}</td>
                </tr>

                <tr>
                    <td style='border:1px solid #ccc; padding:10px;'><b>Status</b></td>
                    <td style='border:1px solid #ccc; padding:10px;'>In Progress</td>
                </tr>
            </table>

            <p style='margin-top:20px;'>
                The concerned department has initiated the necessary action 
                to resolve the issue.
            </p>

            <p>
                You may continue to track the progress of your complaint 
                through the portal.
            </p>

            <br />

            <p>Regards,</p>

            <p>
                <b>Citizen Grievance Cell</b><br/>
                Municipal Administration Department<br/>
                Government Complaint Management System
            </p>

            <hr />

            <p style='font-size:12px; color:gray;'>
                This is an auto-generated email. Please do not reply.
            </p>

        </div>
    </body>
    </html>";
        }

        private string BuildComplaintResolvedTemplate(string userName, string complaintType, string area)
        {
            return $@"
    <html>
    <body style='font-family: Arial, sans-serif; color:#222; line-height:1.6;'>
        <div style='max-width:700px; margin:auto; border:1px solid #dcdcdc; padding:30px;'>

            <h2 style='text-align:center; color:#0b3d91;'>Citizen Complaint Management Portal</h2>
            <hr />

            <p>Dear {userName},</p>

            <p>Your complaint has been <b>successfully resolved</b>.</p>

            <table style='width:100%; border-collapse:collapse; margin-top:20px;'>
                <tr>
                    <td style='border:1px solid #ccc; padding:10px;'><b>Complaint Type</b></td>
                    <td style='border:1px solid #ccc; padding:10px;'>{complaintType}</td>
                </tr>

                <tr>
                    <td style='border:1px solid #ccc; padding:10px;'><b>Area</b></td>
                    <td style='border:1px solid #ccc; padding:10px;'>{area}</td>
                </tr>

                <tr>
                    <td style='border:1px solid #ccc; padding:10px;'><b>Status</b></td>
                    <td style='border:1px solid #ccc; padding:10px;'>Resolved</td>
                </tr>
            </table>

            <p style='margin-top:20px;'>
                Thank you for helping us improve public services.
            </p>

            <br/>

            <p>Regards,</p>

            <p>
                <b>Citizen Grievance Cell</b><br/>
                Municipal Administration Department<br/>
                Government Complaint Management System
            </p>

        </div>
    </body>
    </html>";
        }

        public async Task SendPasswordResetEmailAsync(string name, string email, string resetLink)
        {
            string subject = "Reset Your Password - CivicSense";

            string body = $@"
    <html>
    <body style='font-family: Arial, sans-serif; background-color:#f4f6f9; padding:20px;'>
        <div style='max-width:600px; margin:auto; background:#ffffff; border-radius:10px; padding:30px; box-shadow:0 2px 10px rgba(0,0,0,0.08);'>
            <h2 style='color:#0f172a; margin-bottom:20px;'>Password Reset Request</h2>
            <p>Hello <b>{name}</b>,</p>
            <p>We received a request to reset your password.</p>
            <p>Click the button below to set a new password:</p>

            <div style='margin:30px 0; text-align:center;'>
                <a href='{resetLink}' 
                   style='background:#2563eb; color:#ffffff; padding:12px 24px; text-decoration:none; border-radius:6px; font-weight:bold; display:inline-block;'>
                   Reset Password
                </a>
            </div>

            <p>This link will expire in <b>15 minutes</b>.</p>
            <p>If you did not request this, you can safely ignore this email.</p>

            <hr style='margin:25px 0;' />
            <p style='font-size:12px; color:#6b7280;'>© 2026 CivicSense. All rights reserved.</p>
        </div>
    </body>
    </html>";

            await SendEmailAsync(email, subject, body);
        }
    }
}