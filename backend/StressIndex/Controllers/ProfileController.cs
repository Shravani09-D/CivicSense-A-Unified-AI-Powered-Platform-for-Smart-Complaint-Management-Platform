using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using StressIndex.Data;
using StressIndex.DTOs;
using System.Security.Claims;

[Route("api/[controller]")]
[ApiController]
[Authorize]
public class ProfileController : ControllerBase
{
    private readonly ApplicationDBContext _context;

    public ProfileController(ApplicationDBContext context)
    {
        _context = context;
    }

    [HttpGet("me")]
    public async Task<IActionResult> GetMyProfile()
    {
        var email = User.FindFirst(ClaimTypes.Email)?.Value
                    ?? User.FindFirst("email")?.Value;

        if (string.IsNullOrEmpty(email))
            return Unauthorized("User email not found in token.");

        var user = await _context.Users.FirstOrDefaultAsync(u => u.Email == email);

        if (user == null)
            return NotFound("User not found.");

        var totalReports = await _context.Complaints
            .CountAsync(c => c.UserId == user.UserId);

        var pendingReports = await _context.Complaints
            .CountAsync(c => c.UserId == user.UserId && c.Status == "Pending");

        var resolvedReports = await _context.Complaints
            .CountAsync(c => c.UserId == user.UserId && c.Status == "Resolved");

        var inProgressReports = await _context.Complaints
            .CountAsync(c => c.UserId == user.UserId && c.Status == "In Progress");

        var profile = new ProfileDto
        {
            Name = user.Name,
            Email = user.Email,
            Role = user.Role,
            PhoneNumber = user.PhoneNumber,
            TotalReports = totalReports,
            Pending = pendingReports,
            Resolved = resolvedReports,
            InProgress = inProgressReports
        };

        return Ok(profile);
    }
    [HttpDelete("delete")]
    public async Task<IActionResult> DeleteMyAccount()
    {
        var email = User.FindFirst(ClaimTypes.Email)?.Value
                    ?? User.FindFirst("email")?.Value;

        if (string.IsNullOrEmpty(email))
            return Unauthorized("User email not found in token.");

        var user = await _context.Users.FirstOrDefaultAsync(u => u.Email == email);

        if (user == null)
            return NotFound("User not found.");

        var complaints = await _context.Complaints
            .Where(c => c.UserId == user.UserId)
            .ToListAsync();

        _context.Complaints.RemoveRange(complaints);
        _context.Users.Remove(user);

        await _context.SaveChangesAsync();

        return Ok(new { message = "Account deleted successfully" });
    }
}