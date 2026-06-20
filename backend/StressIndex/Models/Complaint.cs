using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace StressIndex.Models
{
    public class Complaint
    {
        [Key]
        public int ComplaintId { get; set; }

        [Required]
        public string ComplaintType { get; set; } = string.Empty;

        [Required]
        public string Area { get; set; } = string.Empty;

        [Required]
        public int Severity { get; set; }

        [Required]
        public string Status { get; set; } = "Pending";

        public DateTime ComplaintDate { get; set; } = DateTime.Now;

        [ForeignKey("User")]
        public int UserId { get; set; }

        public User? User { get; set; }

        public ICollection<ComplaintFile>? ComplaintFiles { get; set; }

        // AI fields
        public string? IssueType { get; set; }
        public string? RiskLevel { get; set; }
        public string? AISuggestions { get; set; }
        public string? AdminNote { get; set; }
    }
}