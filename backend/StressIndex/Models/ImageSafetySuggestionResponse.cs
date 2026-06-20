namespace StressIndex.Models
{
    public class ImageSafetySuggestionResponse
    {
        public string? IssueType { get; set; }

        public string? RiskLevel { get; set; }

        public List<string>? SecurityMeasures { get; set; }

        public string? AdminNote { get; set; }
    }
}