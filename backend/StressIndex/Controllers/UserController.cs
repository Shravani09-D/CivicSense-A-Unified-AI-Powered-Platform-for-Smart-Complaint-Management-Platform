using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using StressIndex.Data;

namespace StressIndex.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class UserController : ControllerBase
    {
        private readonly ApplicationDBContext _context;

        public UserController(ApplicationDBContext context)
        {
            _context = context;
        }
        [HttpGet]
        public async Task<IActionResult> GetAllUsers()
        {
            var users = await _context.Users
                .Select(u => new
                {
                    u.UserId,
                    u.Name,
                    u.Email,
                    Complaints = _context.Complaints.Count(c => c.UserId == u.UserId),
                    Status = u.IsActive ? "Active" : "Inactive"
                })
                .ToListAsync();

            return Ok(users);
        }
        [HttpPut("block/{id}")]
        public async Task<IActionResult> BlockUser(int id)
        {
            var user = await _context.Users.FindAsync(id);

            if (user == null)
                return NotFound("User not found");

            user.IsActive = false;

            await _context.SaveChangesAsync();

            return Ok(new { message = "User blocked successfully" });
        }

        [HttpPut("unblock/{id}")]
        public async Task<IActionResult> UnblockUser(int id)
        {
            var user = await _context.Users.FindAsync(id);

            if (user == null)
                return NotFound();

            user.IsActive = true;

            await _context.SaveChangesAsync();

            return Ok();
        }
    }
}