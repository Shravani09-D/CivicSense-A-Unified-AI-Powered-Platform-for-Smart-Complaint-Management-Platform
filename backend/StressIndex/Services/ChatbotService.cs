using StressIndex.Models;

namespace StressIndex.Services
{
    public class ChatbotService : IChatbotService
    {
        public ChatbotResponse GetResponse(string userMessage)
        {
            if (string.IsNullOrWhiteSpace(userMessage))
            {
                return new ChatbotResponse
                {
                    UserMessage = userMessage,
                    BotReply = "Please enter a message so I can help you."
                };
            }

            string input = userMessage.Trim().ToLower();

            string reply = input switch
            {
                // =========================
                // ABOUT SYSTEM
                // =========================

                var msg when msg.Contains("what is civicsense") || msg.Contains("about civicsense") =>
                    "CivicSense is a smart complaint management and stress analysis system that helps citizens submit civic complaints and helps authorities monitor and resolve public issues efficiently.",

                var msg when msg.Contains("main purpose") || msg.Contains("system purpose") =>
                    "The main purpose of CivicSense is to simplify complaint registration, complaint tracking, analytics, and resolution management.",

                var msg when msg.Contains("who can use this system") || msg.Contains("who can use") =>
                    "Citizens can register and submit complaints, while admins and authorities can monitor, manage, and resolve complaints.",

                var msg when msg.Contains("is this system online") || msg.Contains("web based system") =>
                    "Yes, CivicSense is a web-based complaint management system accessible through a browser.",

                var msg when msg.Contains("mobile support") || msg.Contains("can i use on mobile") =>
                    "Yes, the system is responsive and can be accessed on mobile devices.",

                // =========================
                // LOGIN & REGISTRATION
                // =========================

                var msg when msg.Contains("registration required") || msg.Contains("is registration required") =>
                    "Yes, registration is required so that users can securely submit complaints and track updates.",

                var msg when msg.Contains("how to register") || msg.Contains("register account") =>
                    "Open the registration page, enter your details, and create your account securely.",

                var msg when msg.Contains("how to login") || msg.Contains("login") =>
                    "Enter your registered email and password on the login page to access your account.",

                var msg when msg.Contains("forgot password") || msg.Contains("reset password") =>
                    "Use the Forgot Password option on the login page to reset your password securely.",

                var msg when msg.Contains("change password") =>
                    "You can change your password from the Settings or Profile section after logging in.",

                var msg when msg.Contains("logout") =>
                    "You can logout by clicking the Logout button from the top bar or sidebar menu.",

                // =========================
                // PROFILE & SETTINGS
                // =========================

                var msg when msg.Contains("profile") || msg.Contains("profile details") =>
                    "You can view and update your profile details from the Profile page.",

                var msg when msg.Contains("settings") || msg.Contains("change settings") =>
                    "You can update your settings from the Settings page.",

                var msg when msg.Contains("edit profile") || msg.Contains("update profile") =>
                    "Yes, you can edit your profile information from the Profile page.",

                // =========================
                // COMPLAINT SUBMISSION
                // =========================

                var msg when msg.Contains("how to register complaint") || msg.Contains("submit complaint") || msg.Contains("report issue") =>
                    "Go to the Report Issue page, fill complaint details, select category and severity, upload proof if needed, then click submit.",

                var msg when msg.Contains("required details") || msg.Contains("what details are needed") =>
                    "You need to provide complaint type, area or ward, severity, description, and optionally upload proof.",

                var msg when msg.Contains("where can i submit complaint") || msg.Contains("submit complaint page") =>
                    "You can submit complaints from the Report Issue page.",

                var msg when msg.Contains("multiple complaints") || msg.Contains("can i submit multiple complaints") =>
                    "Yes, users can submit multiple complaints for different civic issues.",

                var msg when msg.Contains("edit complaint") || msg.Contains("can i edit complaint") =>
                    "Complaints can usually be edited before they are reviewed by the admin.",

                var msg when msg.Contains("delete complaint") || msg.Contains("can i delete complaint") =>
                    "Users may request complaint deletion before processing depending on system rules.",

                // =========================
                // PROOF UPLOAD
                // =========================

                var msg when msg.Contains("upload proof") || msg.Contains("upload image") || msg.Contains("upload video") =>
                    "Yes, you can upload images or videos as proof to help admins verify complaints.",

                var msg when msg.Contains("why add proof") || msg.Contains("why should i add proof") =>
                    "Adding proof helps admins verify complaints and improves chances of faster action.",

                var msg when msg.Contains("supported file formats") || msg.Contains("file types") =>
                    "The system supports common formats such as JPG, PNG, JPEG, and MP4.",

                var msg when msg.Contains("file size limit") || msg.Contains("maximum upload size") =>
                    "Please upload files within the allowed size limit defined by the system.",

                // =========================
                // SEVERITY
                // =========================

                var msg when msg.Contains("what is severity") || msg.Contains("severity meaning") =>
                    "Severity indicates how serious the issue is and helps admins prioritize complaints.",

                var msg when msg.Contains("low severity") =>
                    "Select Low severity for minor issues that do not create immediate danger.",

                var msg when msg.Contains("medium severity") =>
                    "Select Medium severity for issues affecting daily life but not emergencies.",

                var msg when msg.Contains("high severity") =>
                    "Select High severity for urgent issues affecting public safety.",

                // =========================
                // COMPLAINT CATEGORIES
                // =========================

                var msg when msg.Contains("complaint categories") || msg.Contains("categories") =>
                    "Common complaint categories include Road Damage, Water Supply, Garbage or Sanitation, and Street Light issues.",

                var msg when msg.Contains("road damage") || msg.Contains("potholes") =>
                    "For potholes or damaged roads, select the Road Damage category.",

                var msg when msg.Contains("water issue") || msg.Contains("water leakage") =>
                    "For water-related complaints, select the Water Supply category.",

                var msg when msg.Contains("garbage") || msg.Contains("sanitation issue") =>
                    "For garbage overflow or sanitation problems, select Garbage or Sanitation.",

                var msg when msg.Contains("street lights") || msg.Contains("electricity") =>
                    "For non-working street lights or electricity issues, select Street Light or Electricity.",

                // =========================
                // COMPLAINT STATUS
                // =========================

                var msg when msg.Contains("complaint status") || msg.Contains("check complaint status") =>
                    "You can check complaint status from the My Reports section.",

                var msg when msg.Contains("pending status") || msg.Contains("what does pending mean") =>
                    "Pending means the complaint has been submitted but not yet reviewed.",

                var msg when msg.Contains("in progress status") || msg.Contains("what does in progress mean") =>
                    "In Progress means the complaint is currently being worked on.",

                var msg when msg.Contains("resolved status") || msg.Contains("what does resolved mean") =>
                    "Resolved means the complaint has been successfully addressed.",

                var msg when msg.Contains("reopen complaint") || msg.Contains("reopen resolved complaint") =>
                    "Users may request complaint reopening if the issue is not properly resolved.",

                // =========================
                // TRACKING & REPORTS
                // =========================

                var msg when msg.Contains("my reports") || msg.Contains("my complaints") =>
                    "You can view all your submitted complaints in the My Reports section.",

                var msg when msg.Contains("complaint id") || msg.Contains("unique id") =>
                    "Every complaint gets a unique complaint ID for tracking purposes.",

                var msg when msg.Contains("track complaint") || msg.Contains("tracking complaints") =>
                    "Complaints are tracked using status updates and complaint IDs.",

                var msg when msg.Contains("complaint history") =>
                    "The system stores complaint history for tracking and analytics.",

                var msg when msg.Contains("export report") || msg.Contains("export pdf") =>
                    "Admins can export complaint reports as PDF documents.",

                // =========================
                // ANALYTICS
                // =========================

                var msg when msg.Contains("analytics") || msg.Contains("reports section") =>
                    "The Reports section provides charts, statistics, and complaint analysis.",

                var msg when msg.Contains("trend analysis") || msg.Contains("complaint trends") =>
                    "Trend analysis helps identify increasing or decreasing complaint patterns.",

                var msg when msg.Contains("status distribution") =>
                    "Status distribution shows how many complaints are Pending, In Progress, or Resolved.",

                var msg when msg.Contains("category reports") || msg.Contains("category wise reports") =>
                    "Category-wise reports display complaint counts for different categories.",

                var msg when msg.Contains("area wise complaints") =>
                    "Admins can monitor area-wise complaint statistics from the dashboard.",

                // =========================
                // ADMIN
                // =========================

                var msg when msg.Contains("admin dashboard") || msg.Contains("dashboard") =>
                    "The admin dashboard provides complaint statistics, charts, and management tools.",

                var msg when msg.Contains("admin help") || msg.Contains("what does admin do") =>
                    "Admins review complaints, verify proof, update statuses, manage users, and monitor analytics.",

                var msg when msg.Contains("manage users") || msg.Contains("admin manage users") =>
                    "Admins can monitor and manage registered users.",

                var msg when msg.Contains("verify complaints") || msg.Contains("admin verifies complaints") =>
                    "Admins verify complaints using uploaded proof and complaint details.",

                var msg when msg.Contains("assign complaints") || msg.Contains("assign complaint") =>
                    "Admins can assign complaints to relevant departments or authorities.",

                var msg when msg.Contains("fake complaints") || msg.Contains("spam complaints") =>
                    "Admins can reject fake, duplicate, or invalid complaints.",

                // =========================
                // NOTIFICATIONS
                // =========================

                var msg when msg.Contains("notifications") || msg.Contains("receive updates") =>
                    "Users can receive notifications when complaint statuses change.",

                var msg when msg.Contains("live updates") || msg.Contains("real time updates") =>
                    "The system supports real-time complaint status updates.",

                // =========================
                // SECURITY
                // =========================

                var msg when msg.Contains("data security") || msg.Contains("is my data secure") =>
                    "Yes, the system securely stores user and complaint data using authentication measures.",

                // =========================
                // HELP
                // =========================

                var msg when msg.Contains("help") || msg.Contains("support") =>
                    "You can ask questions related to complaints, reports, status, analytics, admin features, and system usage.",

                var msg when msg.Contains("contact admin") || msg.Contains("contact support") =>
                    "You can contact the admin or support team through the support section if available.",

                var msg when msg.Contains("how to use civicsense") =>
                    "Register, login, submit complaints, upload proof, track status, and monitor updates from your dashboard.",

                // =========================
                // DEFAULT
                // =========================

                _ => "Sorry, I could not understand that. Please ask about complaint registration, complaint status, analytics, reports, severity, proof upload, or admin features."
            };

            return new ChatbotResponse
            {
                UserMessage = userMessage,
                BotReply = reply,
                Timestamp = DateTime.Now
            };
        }
    }
}