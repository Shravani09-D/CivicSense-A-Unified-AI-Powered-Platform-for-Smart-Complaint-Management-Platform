namespace StressIndex.Models
{
    public class StressPredictionResponse
    {
        public string area { get; set; }
        public double stress_Score { get; set; }
        public string predicted_Stress_Level { get; set; }
    }
}
