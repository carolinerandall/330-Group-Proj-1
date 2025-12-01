using Microsoft.AspNetCore.Mvc;
using _330_Group_Proj_1.DTOs;
using _330_Group_Proj_1.Services;
using MySqlConnector;

namespace _330_Group_Proj_1.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class UsersController : ControllerBase
    {
        private readonly Database _database;

        public UsersController(Database database)
        {
            _database = database;
        }

        [HttpGet]
        public async Task<ActionResult<List<UserDto>>> GetAllUsers()
        {
            using var connection = _database.GetConnection();
            await connection.OpenAsync();

            var query = @"
                SELECT UserId, Email, UserType, CreatedAt, UpdatedAt
                FROM Users
                ORDER BY CreatedAt DESC";

            var users = new List<UserDto>();

            using var command = new MySqlCommand(query, connection);
            using var reader = await command.ExecuteReaderAsync();

            while (await reader.ReadAsync())
            {
                users.Add(new UserDto
                {
                    UserId = reader.GetInt32("UserId"),
                    Email = reader.GetString("Email"),
                    UserType = reader.GetString("UserType"),
                    CreatedAt = reader.GetDateTime("CreatedAt"),
                    UpdatedAt = reader.GetDateTime("UpdatedAt")
                });
            }

            return Ok(users);
        }
    }
}


