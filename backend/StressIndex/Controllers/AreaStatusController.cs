using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using StressIndex.Data;

namespace StressIndex.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class AreaStatusController : ControllerBase
    {
        private readonly ApplicationDBContext _context;

        public AreaStatusController(ApplicationDBContext context)
        {
            _context = context;
        }

        [HttpGet]
        public IActionResult GetAreaStatus()
        {
            var data = _context.Complaints
                .Where(c => !string.IsNullOrEmpty(c.Area))
                .GroupBy(c => c.Area)
                .Select(g => new
                {
                    name = g.Key,
                    complaints = g.Count(),
                    stress = g.Count() > 25 ? "High" : g.Count() > 10 ? "Moderate" : "Low",
                    status = g.Count() > 25 ? "Critical" : g.Count() > 10 ? "Moderate" : "Stable"
                })
                .OrderBy(x => x.name)
                .ToList();

            return Ok(data);
        }

        [HttpGet("ward-stats/{area}")]
        public IActionResult GetWardStats(string area)
        {
            var complaints = _context.Complaints
                .Where(c => c.Area != null && c.Area.ToLower() == area.ToLower())
                .ToList();

            if (!complaints.Any())
            {
                return NotFound(new { message = "Area not found" });
            }

            var avgSeverity = Math.Round(complaints.Average(c => c.Severity), 1);

            var highSeverityCount = complaints.Count(c => c.Severity >= 4);

            var pendingCount = complaints.Count(c =>
                c.Status != null &&
                c.Status.ToLower() == "pending"
            );

            var resolvedCount = complaints.Count(c =>
                c.Status != null &&
                c.Status.ToLower() == "resolved"
            );

            var recentDate = DateTime.Now.AddDays(-30);

            var recentCount = complaints.Count(c => c.ComplaintDate >= recentDate);

            var result = new
            {
                area = area,
                totalComplaints = complaints.Count,
                avgSeverity = avgSeverity,
                highSeverityCount = highSeverityCount,
                pendingCount = pendingCount,
                resolvedCount = resolvedCount,
                recentCount = recentCount
            };

            return Ok(result);
        }
    }
}