using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using StressIndex.Data;
using System.Security.Claims;

namespace StressIndex.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class DashboardController : ControllerBase
    {
        private readonly ApplicationDBContext _context;

        public DashboardController(ApplicationDBContext context)
        {
            _context = context;
        }

        // =========================
        // ADMIN DASHBOARD - ALL DATA
        // =========================
        [Authorize(Roles = "Admin")]
        [HttpGet("stats")]
        public async Task<IActionResult> GetDashboardStats()
        {
            var totalReports = await _context.Complaints.CountAsync();

            var pendingReports = await _context.Complaints
                .CountAsync(c => c.Status == "Pending");

            var resolvedReports = await _context.Complaints
                .CountAsync(c => c.Status == "Resolved");

            var progressReports = await _context.Complaints
                .CountAsync(c => c.Status == "In Progress");

            var totalUsers = await _context.Users.CountAsync();

            var highPriority = await _context.Complaints
                .CountAsync(c => c.Severity == 3);

            // =========================
            // RECENT COMPLAINTS
            // =========================
            var recentComplaints = await _context.Complaints
                .Include(c => c.User)
                .OrderByDescending(c => c.ComplaintDate)
                .Take(10)
                .Select(c => new
                {
                    id = c.ComplaintId,
                    user = c.User != null ? c.User.Name : "Unknown",
                    category = c.ComplaintType,
                    area = c.Area,
                    priority = c.Severity == 3 ? "High"
                             : c.Severity == 2 ? "Medium"
                             : "Low",
                    status = c.Status,
                    date = c.ComplaintDate.ToString("yyyy-MM-dd")
                })
                .ToListAsync();

            // =========================
            // AREA WISE COMPLAINTS
            // =========================
            var wardData = await _context.Complaints
                .GroupBy(c => c.Area)
                .Select(g => new
                {
                    area = g.Key,
                    count = g.Count()
                })
                .OrderByDescending(x => x.count)
                .ToListAsync();

            // =========================
            // WEEKLY TREND DATA
            // =========================
            var today = DateTime.Today;
            var last7Days = Enumerable.Range(0, 7)
                .Select(i => today.AddDays(-6 + i))
                .ToList();

            var complaintTrendRaw = await _context.Complaints
                .Where(c => c.ComplaintDate.Date >= today.AddDays(-6) && c.ComplaintDate.Date <= today)
                .GroupBy(c => c.ComplaintDate.Date)
                .Select(g => new
                {
                    date = g.Key,
                    count = g.Count()
                })
                .ToListAsync();

            var trendData = last7Days
                .Select(day => new
                {
                    day = day.ToString("ddd"),
                    count = complaintTrendRaw
                        .FirstOrDefault(x => x.date == day)?.count ?? 0
                })
                .ToList();

            return Ok(new
            {
                totalReports,
                pendingReports,
                resolvedReports,
                progressReports,
                totalUsers,
                highPriority,
                recentComplaints,
                wardData,
                trendData
            });
        }

        // =========================
        // USER DASHBOARD - ONLY LOGGED IN USER DATA
        // =========================
        [Authorize]
        [HttpGet("user-stats")]
        public async Task<IActionResult> GetUserDashboardStats()
        {
            var email = User.FindFirst(ClaimTypes.Email)?.Value;

            if (string.IsNullOrEmpty(email))
                return Unauthorized("Invalid token");

            var user = await _context.Users
                .FirstOrDefaultAsync(u => u.Email == email);

            if (user == null)
                return NotFound("User not found");

            var userComplaints = await _context.Complaints
                .Where(c => c.UserId == user.UserId)
                .OrderByDescending(c => c.ComplaintDate)
                .Select(c => new
                {
                    complaintId = c.ComplaintId,
                    complaintType = c.ComplaintType,
                    status = c.Status,
                    area = c.Area,
                    severity = c.Severity,
                    complaintDate = c.ComplaintDate
                })
                .ToListAsync();

            var totalReports = userComplaints.Count;
            var pendingReports = userComplaints.Count(c => c.status == "Pending");
            var resolvedReports = userComplaints.Count(c => c.status == "Resolved");
            var progressReports = userComplaints.Count(c => c.status == "In Progress");

            return Ok(new
            {
                totalReports,
                pendingReports,
                resolvedReports,
                progressReports,
                reports = userComplaints
            });
        }
    }
}