namespace StressIndex.Models
{
    public class StressResult
    {
        public int StressResultId { get; set; }

        public string Area { get; set; }

        public double Score { get; set; }

        public string Level { get; set; }

        public DateTime CreatedAt { get; set; }
    }
}
