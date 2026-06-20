using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using StressIndex.Data;
using StressIndex.DTOs;
using StressIndex.Models;
using System.Security.Claims;

[Route("api/[controller]")]
[ApiController]
[Authorize]
public class SecurityController : ControllerBase
{
    private readonly ApplicationDBContext _context;
    private readonly PasswordHasher<User> _passwordHasher;

    public SecurityController(ApplicationDBContext context)
    {
        _context = context;
        _passwordHasher = new PasswordHasher<User>();
    }

    [HttpPost("change-password")]
    public IActionResult ChangePassword(ChangePasswordDto model)
    {
        // Read custom claim "userId"
        var userIdClaim = User.FindFirst("userId");

        if (userIdClaim == null)
            return Unauthorized("Invalid token");

        var userId = int.Parse(userIdClaim.Value);

        var user = _context.Users.FirstOrDefault(u => u.UserId == userId);

        if (user == null)
            return NotFound("User not found");

        // Verify old password using BCrypt (IMPORTANT ⚠)
        if (!BCrypt.Net.BCrypt.Verify(model.OldPassword, user.PasswordHash))
            return BadRequest("Old password is incorrect");

        // Hash new password using BCrypt
        user.PasswordHash = BCrypt.Net.BCrypt.HashPassword(model.NewPassword);

        _context.SaveChanges();

        return Ok(new
        {
            success = true,
            message = "Password changed successfully"
        });
    }
}