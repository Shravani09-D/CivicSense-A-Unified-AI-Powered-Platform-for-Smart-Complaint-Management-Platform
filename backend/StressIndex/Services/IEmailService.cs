using System.Threading.Tasks;

namespace StressIndex.Services
{
    public interface IEmailService
    {
        Task SendEmailAsync(string toEmail, string subject, string body);
        Task SendRegistrationSuccessEmailAsync(string userName, string toEmail);
        Task SendComplaintRegisteredEmailAsync(string userName, string toEmail, int complaintId, string category, string area, DateTime createdDate);
        Task SendComplaintInProgressEmailAsync(string userName, string toEmail, string complaintType, string area);
        Task SendComplaintResolvedEmailAsync(string userName, string toEmail, string complaintType, string area);
        Task SendPasswordResetEmailAsync(string userName, string email, string resetLink);
    }
}