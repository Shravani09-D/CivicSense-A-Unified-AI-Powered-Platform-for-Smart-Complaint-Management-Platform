using StressIndex.Models;

namespace StressIndex.Services
{
    public interface IChatbotService
    {
        ChatbotResponse GetResponse(string userMessage);
    }
}