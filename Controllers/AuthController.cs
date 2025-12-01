using Microsoft.AspNetCore.Mvc;
using _330_Group_Proj_1.Auth;
using _330_Group_Proj_1.DTOs;

namespace _330_Group_Proj_1.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AuthController : ControllerBase
    {
        private readonly AuthService _authService;

        public AuthController(AuthService authService)
        {
            _authService = authService;
        }

        [HttpPost("login")]
        public async Task<ActionResult<LoginResponse>> Login([FromBody] LoginRequest request)
        {
            var user = await _authService.AuthenticateUserAsync(request.Email, request.Password);
            
            if (user == null)
            {
                return Ok(new LoginResponse
                {
                    Success = false,
                    Message = "Invalid email or password"
                });
            }

            var token = _authService.GenerateToken(user);

            return Ok(new LoginResponse
            {
                Success = true,
                Token = token,
                UserId = user.UserId,
                UserType = user.UserType,
                Message = "Login successful"
            });
        }

        [HttpPost("register")]
        public async Task<ActionResult<RegisterResponse>> Register([FromBody] RegisterRequest request)
        {
            try
            {
                if (string.IsNullOrWhiteSpace(request.Email) || string.IsNullOrWhiteSpace(request.Password))
                {
                    return BadRequest(new RegisterResponse
                    {
                        Success = false,
                        Message = "Email and password are required"
                    });
                }

                var userType = string.IsNullOrWhiteSpace(request.UserType) ? "Customer" : request.UserType;
                
                // Validate userType
                if (userType != "Customer" && userType != "Admin")
                {
                    return BadRequest(new RegisterResponse
                    {
                        Success = false,
                        Message = "UserType must be 'Customer' or 'Admin'"
                    });
                }

                var user = await _authService.RegisterUserAsync(request.Email, request.Password, userType);

                if (user == null)
                {
                    return Conflict(new RegisterResponse
                    {
                        Success = false,
                        Message = "Email already exists"
                    });
                }

                return Ok(new RegisterResponse
                {
                    Success = true,
                    Message = "User registered successfully",
                    UserId = user.UserId,
                    UserType = user.UserType
                });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new RegisterResponse
                {
                    Success = false,
                    Message = $"Registration failed: {ex.Message}"
                });
            }
        }
    }
}


