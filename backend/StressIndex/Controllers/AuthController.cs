using Microsoft.AspNetCore.Mvc;
using StressIndex.Data;
using StressIndex.Models;
using StressIndex.DTOs;
using StressIndex.Services;
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;

[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{
    private readonly ApplicationDBContext _context;
    private readonly IConfiguration _config;
    private readonly IEmailService _emailService;
    private readonly SmsService _smsService;

    public AuthController(ApplicationDBContext context, IConfiguration config, IEmailService emailService, SmsService smsService)
    {
        _context = context;
        _config = config;
        _emailService = emailService;
        _smsService = smsService;
    }

    [HttpPost("register")]
    public async Task<IActionResult> Register(RegisterDto dto)
    {
        if (!ModelState.IsValid)
        {
            return BadRequest(ModelState);
        }

        if (_context.Users.Any(u => u.Email == dto.Email))
            return BadRequest("User already exists");

        var user = new User
        {
            Name = dto.FullName,
            Email = dto.Email,
            PasswordHash = BCrypt.Net.BCrypt.HashPassword(dto.Password),
            Role = dto.Role,
            PhoneNumber = dto.PhoneNumber
        };

        _context.Users.Add(user);
        _context.SaveChanges();

        await _emailService.SendRegistrationSuccessEmailAsync(user.Name, user.Email);

        //try
        //{
        //    var smsResult = await _smsService.SendSmsAsync(
        //        user.PhoneNumber,
        //        $"Hello {user.Name}, your registration was successful."
        //    );

        //    return Ok(new
        //    {
        //        message = "Registered successfully",
        //        sms = smsResult
        //    });
        //}
        //catch (Exception ex)
        //{
        //    return Ok(new
        //    {
        //        message = "Registered successfully, but SMS failed",
        //        smsError = ex.Message
        //    });
        //}

        return Ok(new { message = "Registered successfully" });
    }

    [HttpPost("login")]
    public IActionResult Login(LoginDto dto)
    {
        if (!ModelState.IsValid)
            return BadRequest(ModelState);

        var user = _context.Users.FirstOrDefault(u => u.Email == dto.Email);

        if (user == null || !BCrypt.Net.BCrypt.Verify(dto.Password, user.PasswordHash))
            return Unauthorized("Invalid credentials");

        var token = GenerateToken(user);
        return Ok(new { token, role = user.Role });
    }

    private string GenerateToken(User user)
    {
        var claims = new[]
        {
            new Claim("name", user.Name),
            new Claim("email", user.Email),
            new Claim("role", user.Role),
            new Claim("userId", user.UserId.ToString())
        };

        var key = new SymmetricSecurityKey(
            Encoding.UTF8.GetBytes(_config["Jwt:Key"])
        );

        var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

        var token = new JwtSecurityToken(
            issuer: _config["Jwt:Issuer"],
            audience: _config["Jwt:Audience"],
            claims: claims,
            expires: DateTime.Now.AddHours(1),
            signingCredentials: creds
        );

        return new JwtSecurityTokenHandler().WriteToken(token);
    }
    [HttpPost("forgot-password")]
    public async Task<IActionResult> ForgotPassword(ForgotPasswordDto dto)
    {
        if (!ModelState.IsValid)
            return BadRequest(ModelState);

        var user = _context.Users.FirstOrDefault(u => u.Email == dto.Email);

        // For security, do not reveal whether email exists or not
        if (user == null)
        {
            return Ok(new { message = "If the email exists, a reset link has been sent." });
        }

        var resetToken = Guid.NewGuid().ToString();

        user.ResetPasswordToken = resetToken;
        user.ResetPasswordTokenExpiry = DateTime.UtcNow.AddMinutes(15);

        _context.Users.Update(user);
        _context.SaveChanges();

        // Frontend reset page URL
        var frontendBaseUrl = _config["AppSettings:FrontendBaseUrl"];
        var resetLink = $"{frontendBaseUrl}/reset-password?token={resetToken}";

        await _emailService.SendPasswordResetEmailAsync(user.Name, user.Email, resetLink);

        return Ok(new { message = "If the email exists, a reset link has been sent." });
    }

    [HttpPost("reset-password")]
    public IActionResult ResetPassword(ResetPasswordDto dto)
    {
        if (!ModelState.IsValid)
            return BadRequest(ModelState);

        var user = _context.Users.FirstOrDefault(u =>
            u.ResetPasswordToken == dto.Token &&
            u.ResetPasswordTokenExpiry > DateTime.UtcNow);

        if (user == null)
            return BadRequest(new { message = "Invalid or expired reset token." });

        user.PasswordHash = BCrypt.Net.BCrypt.HashPassword(dto.NewPassword);
        user.ResetPasswordToken = null;
        user.ResetPasswordTokenExpiry = null;

        _context.Users.Update(user);
        _context.SaveChanges();

        return Ok(new { message = "Password has been reset successfully." });
    }
}