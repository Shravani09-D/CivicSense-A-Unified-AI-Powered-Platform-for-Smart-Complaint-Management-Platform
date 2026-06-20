using Microsoft.AspNetCore.Mvc;
using StressIndex.Models;
using StressIndex.Services;

namespace StressIndex.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class ChatbotController : ControllerBase
    {
        private readonly IChatbotService _chatbotService;

        public ChatbotController(IChatbotService chatbotService)
        {
            _chatbotService = chatbotService;
        }

        [HttpPost("ask")]
        public ActionResult<ChatbotResponse> AskBot([FromBody] ChatbotRequest request)
        {
            if (request == null || string.IsNullOrWhiteSpace(request.Message))
            {
                return BadRequest(new ChatbotResponse
                {
                    UserMessage = "",
                    BotReply = "Message cannot be empty."
                });
            }

            var response = _chatbotService.GetResponse(request.Message);
            return Ok(response);
        }
    }
}