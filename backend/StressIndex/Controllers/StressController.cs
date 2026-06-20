using Microsoft.AspNetCore.Mvc;
using StressIndex.Models;
using StressIndex.Services;

[ApiController]
[Route("api/[controller]")]
public class StressController : ControllerBase
{
    private readonly AIService _aiService;

    public StressController(AIService aiService)
    {
        _aiService = aiService;
    }

    [HttpPost("predict")]
    public async Task<IActionResult> Predict([FromBody] StressPredictionRequest request)
    {
        var result = await _aiService.PredictStressAsync(request);

        if (result == null)
            return StatusCode(500, "AI prediction failed");

        return Ok(result);
    }
}