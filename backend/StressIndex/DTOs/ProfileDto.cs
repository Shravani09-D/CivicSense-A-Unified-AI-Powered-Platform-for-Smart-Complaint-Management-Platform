namespace StressIndex.DTOs
{
    public class ProfileDto
    {
        public string Name { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string Role { get; set; } = string.Empty;
        public string PhoneNumber { get; set; } = string.Empty;

        public int TotalReports { get; set; }
        public int Pending { get; set; }
        public int Resolved { get; set; }
        public int InProgress { get; set; }
    }
}
