using System.Text.Json.Serialization;

public class StressPredictionRequest
{
    [JsonPropertyName("area")]
    public string Area { get; set; } = string.Empty;

    [JsonPropertyName("totalComplaints")]
    public int TotalComplaints { get; set; }

    [JsonPropertyName("avgSeverity")]
    public float AvgSeverity { get; set; }

    [JsonPropertyName("highSeverityCount")]
    public int HighSeverityCount { get; set; }

    [JsonPropertyName("pendingCount")]
    public int PendingCount { get; set; }

    [JsonPropertyName("resolvedCount")]
    public int ResolvedCount { get; set; }

    [JsonPropertyName("recentCount")]
    public int RecentCount { get; set; }
}