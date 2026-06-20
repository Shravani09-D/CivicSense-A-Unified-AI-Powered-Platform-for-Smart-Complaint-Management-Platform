namespace StressIndex.Models
{
    public class ChatbotResponse
    {
        public string UserMessage { get; set; } = string.Empty;
        public string BotReply { get; set; } = string.Empty;
        public DateTime Timestamp { get; set; } = DateTime.Now;
    }
}