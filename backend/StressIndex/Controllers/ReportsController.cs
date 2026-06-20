using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using StressIndex.Data;

namespace StressIndex.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class ReportsController : ControllerBase
    {
        private readonly ApplicationDBContext _context;

        public ReportsController(ApplicationDBContext context)
        {
            _context = context;
        }

        [HttpGet]
        public IActionResult GetReports()
        {
            var complaints = _context.Complaints
                .Include(c => c.User)
                .OrderByDescending(c => c.ComplaintDate)
                .ToList();

            var result = new
            {
                totalComplaints = complaints.Count,
                resolvedComplaints = complaints.Count(c => c.Status == "Resolved"),
                pendingComplaints = complaints.Count(c => c.Status == "Pending"),
                records = complaints.Select(c => new
                {
                    complaintId = c.ComplaintId,
                    area = c.Area,
                    complaintType = c.ComplaintType,
                    severity = c.Severity,
                    status = c.Status,
                    complaintDate = c.ComplaintDate,
                    userId = c.UserId,
                    userName = c.User != null ? c.User.Name : null
                }).ToList()
            };

            return Ok(result);
        }
    }
}