using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using StressIndex.Data;
using StressIndex.DTOs;
using StressIndex.Models;
using StressIndex.Services;
using System.Security.Claims;

namespace StressIndex.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class ComplaintController : ControllerBase
    {
        private readonly ApplicationDBContext _context;
        private readonly AIService _aiService;
        private readonly IEmailService _emailService;
        private readonly SmsService _smsService;
        private readonly IWebHostEnvironment _environment;

        public ComplaintController(
            ApplicationDBContext context,
            AIService aiService,
            IEmailService emailService,
            SmsService smsService,
            IWebHostEnvironment environment)
        {
            _context = context;
            _aiService = aiService;
            _emailService = emailService;
            _smsService = smsService;
            _environment = environment;
        }

        // ============================================
        // CREATE COMPLAINT (LINKED TO LOGGED IN USER)
        // ============================================
        [Authorize]
        [HttpPost("add")]
        public async Task<IActionResult> AddComplaint([FromForm] CreateComplaintDto dto)
        {
            var userEmail = User.FindFirst("email")?.Value
                            ?? User.FindFirst(ClaimTypes.Email)?.Value;

            if (string.IsNullOrEmpty(userEmail))
                return Unauthorized("User email not found in token.");

            var user = await _context.Users
                .FirstOrDefaultAsync(u => u.Email == userEmail);

            if (user == null)
                return Unauthorized("User not found.");

            var complaint = new Complaint
            {
                ComplaintType = dto.ComplaintType,
                Area = dto.Area,
                Severity = dto.Severity,
                Status = "Pending",
                ComplaintDate = DateTime.Now,
                UserId = user.UserId
            };

            _context.Complaints.Add(complaint);
            await _context.SaveChangesAsync();

            string? firstImagePath = null;

            // ============================================
            // SAVE FILES
            // ============================================

            if (dto.Files != null && dto.Files.Count > 0)
            {
                string uploadsFolder = Path.Combine(
                    _environment.WebRootPath ??
                    Path.Combine(Directory.GetCurrentDirectory(), "wwwroot"),
                    "uploads"
                );

                if (!Directory.Exists(uploadsFolder))
                    Directory.CreateDirectory(uploadsFolder);

                foreach (var file in dto.Files)
                {
                    if (file.Length > 0)
                    {
                        string uniqueFileName =
                            Guid.NewGuid().ToString() +
                            Path.GetExtension(file.FileName);

                        string filePath =
                            Path.Combine(uploadsFolder, uniqueFileName);

                        using (var stream =
                            new FileStream(filePath, FileMode.Create))
                        {
                            await file.CopyToAsync(stream);
                        }

                        if (firstImagePath == null &&
                            file.ContentType.StartsWith("image/"))
                        {
                            firstImagePath = filePath;
                        }

                        var complaintFile = new ComplaintFile
                        {
                            ComplaintId = complaint.ComplaintId,
                            FileName = file.FileName,
                            FilePath = "/uploads/" + uniqueFileName,
                            FileType = file.ContentType
                        };

                        _context.ComplaintFiles.Add(complaintFile);
                    }
                }

                await _context.SaveChangesAsync();
            }

            // ============================================
            // RUN GEMINI AI
            // ============================================

            ImageSafetySuggestionResponse? aiSuggestion = null;

            if (!string.IsNullOrEmpty(firstImagePath))
            {
                try
                {
                    aiSuggestion =
                        await _aiService
                        .AnalyzeComplaintImageAsync(firstImagePath);

                    Console.WriteLine(
                        "AI RESULT: " +
                        System.Text.Json.JsonSerializer.Serialize(aiSuggestion)
                    );

                    if (aiSuggestion != null)
                    {
                        complaint.IssueType =
                            aiSuggestion.IssueType;

                        complaint.RiskLevel =
                            aiSuggestion.RiskLevel;

                        complaint.AISuggestions =
                            aiSuggestion.SecurityMeasures != null
                            ? string.Join(
                                " | ",
                                aiSuggestion.SecurityMeasures
                            )
                            : "";

                        complaint.AdminNote =
                            aiSuggestion.AdminNote;

                        await _context.SaveChangesAsync();
                    }
                }
                catch (Exception ex)
                {
                    Console.WriteLine(
                        "AI ERROR: " + ex.Message
                    );
                }
            }

            // ============================================
            // RETURN RESPONSE
            // ============================================

            return Ok(new
            {
                message = "Complaint submitted successfully",
                complaintId = complaint.ComplaintId,
                aiSuggestion = aiSuggestion
            });
        }

        // ============================================
        // GET ALL COMPLAINTS (ADMIN PURPOSE)
        // ============================================
        [HttpGet]
        public async Task<IActionResult> GetAllComplaints()
        {
            var complaints = await _context.Complaints
                .Select(c => new
                {
                    c.ComplaintId,
                    c.ComplaintType,
                    c.Area,
                    c.Severity,
                    c.Status,
                    c.ComplaintDate,
                    c.IssueType,
                    c.RiskLevel,
                    c.AISuggestions,
                    c.AdminNote,
                    UserName = c.User.Name
                })
                .ToListAsync();

            return Ok(complaints);
        }

        // ============================================
        // GET COMPLAINTS BY AREA
        // ============================================
        [HttpGet("area/{area}")]
        public async Task<IActionResult> GetComplaintsByArea(string area)
        {
            var complaints = await _context.Complaints
                .Where(c => c.Area.Trim().ToLower() == area.Trim().ToLower())
                .ToListAsync();

            if (!complaints.Any())
                return NotFound($"No complaints found for area: {area}");

            return Ok(complaints);
        }

        // ============================================
        // GET LOGGED IN USER COMPLAINTS (MY REPORTS)
        // ============================================
        [Authorize]
        [HttpGet("my")]
        public IActionResult GetMyComplaints()
        {
            var userId = User.FindFirst("userId")?.Value;

            if (userId == null)
                return Unauthorized();

            var complaints = _context.Complaints
                .Where(c => c.UserId == int.Parse(userId))
                .ToList();

            return Ok(complaints);
        }

        // ============================================
        // UPDATE COMPLAINT
        // ============================================
        [HttpPut("update/{id}")]
        public async Task<IActionResult> UpdateComplaint(int id, [FromBody] Complaint updatedComplaint)
        {
            var complaint = await _context.Complaints
                .FirstOrDefaultAsync(c => c.ComplaintId == id);

            if (complaint == null)
                return NotFound($"Complaint with ID {id} not found.");

            complaint.Status = updatedComplaint.Status ?? complaint.Status;
            complaint.Severity = updatedComplaint.Severity != 0
                ? updatedComplaint.Severity
                : complaint.Severity;

            complaint.ComplaintType = updatedComplaint.ComplaintType ?? complaint.ComplaintType;
            complaint.Area = updatedComplaint.Area ?? complaint.Area;

            await _context.SaveChangesAsync();

            var user = await _context.Users.FirstOrDefaultAsync(u => u.UserId == complaint.UserId);

            if (user != null)
            {
                if (complaint.Status.Equals("In Progress", StringComparison.OrdinalIgnoreCase))
                {
                    await _emailService.SendComplaintInProgressEmailAsync(
                        user.Name,
                        user.Email,
                        complaint.ComplaintType,
                        complaint.Area
                    );
                }
                else if (complaint.Status.Equals("Resolved", StringComparison.OrdinalIgnoreCase))
                {
                    await _emailService.SendComplaintResolvedEmailAsync(
                        user.Name,
                        user.Email,
                        complaint.ComplaintType,
                        complaint.Area
                    );
                }
            }

            return Ok(complaint);
        }

        // ============================================
        // DELETE COMPLAINT
        // ============================================
        [HttpDelete("delete/{id}")]
        public async Task<IActionResult> DeleteComplaint(int id)
        {
            var complaint = await _context.Complaints
                .FirstOrDefaultAsync(c => c.ComplaintId == id);

            if (complaint == null)
                return NotFound($"Complaint with ID {id} not found.");

            _context.Complaints.Remove(complaint);
            await _context.SaveChangesAsync();

            return Ok($"Complaint with ID {id} deleted successfully.");
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetComplaintById(int id)
        {
            var complaint = await _context.Complaints
                .Include(c => c.User)
                .Include(c => c.ComplaintFiles)
                .FirstOrDefaultAsync(c => c.ComplaintId == id);

            if (complaint == null)
                return NotFound($"Complaint with ID {id} not found.");

            var result = new
            {
                complaint.ComplaintId,
                complaint.ComplaintType,
                complaint.Area,
                complaint.Severity,
                complaint.Status,
                complaint.ComplaintDate,
                complaint.IssueType,
                complaint.RiskLevel,
                complaint.AISuggestions,
                complaint.AdminNote,
                UserName = complaint.User?.Name,
                Files = complaint.ComplaintFiles == null
                    ? new List<ComplaintFileDto>()
                    : complaint.ComplaintFiles.Select(f => new ComplaintFileDto
                    {
                        Id = f.Id,
                        FileName = f.FileName,
                        FilePath = $"{Request.Scheme}://{Request.Host}{f.FilePath}",
                        FileType = f.FileType
                    }).ToList()
            };

            return Ok(result);
        }

        [HttpPut("status/{id}")]
        public async Task<IActionResult> UpdateComplaintStatus(int id, [FromBody] UpdateComplaintStatusDto dto)
        {
            var complaint = await _context.Complaints
                .FirstOrDefaultAsync(c => c.ComplaintId == id);

            if (complaint == null)
                return NotFound("Complaint not found");

            complaint.Status = dto.Status;
            await _context.SaveChangesAsync();

            var user = await _context.Users.FirstOrDefaultAsync(u => u.UserId == complaint.UserId);

            if (user != null)
            {
                if (dto.Status.Equals("In Progress", StringComparison.OrdinalIgnoreCase))
                {
                    await _emailService.SendComplaintInProgressEmailAsync(
                        user.Name,
                        user.Email,
                        complaint.ComplaintType,
                        complaint.Area
                    );
                }
                else if (dto.Status.Equals("Resolved", StringComparison.OrdinalIgnoreCase))
                {
                    await _emailService.SendComplaintResolvedEmailAsync(
                        user.Name,
                        user.Email,
                        complaint.ComplaintType,
                        complaint.Area
                    );
                }
            }

            return Ok(new { message = "Status updated successfully" });
        }

        [HttpGet("test-gemini")]
        public async Task<IActionResult> TestGemini()
        {
            var result = await _aiService.TestGeminiAsync();
            return Ok(result);
        }
    }
}