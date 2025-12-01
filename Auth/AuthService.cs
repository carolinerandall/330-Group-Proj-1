using System.Security.Cryptography;
using System.Text;
using _330_Group_Proj_1.Models;
using _330_Group_Proj_1.Services;
using MySqlConnector;

namespace _330_Group_Proj_1.Auth
{
    public class AuthService
    {
        private readonly Database _database;

        public AuthService(Database database)
        {
            _database = database;
        }

        public string HashPassword(string password)
        {
            using var sha256 = SHA256.Create();
            var hashedBytes = sha256.ComputeHash(Encoding.UTF8.GetBytes(password));
            return Convert.ToBase64String(hashedBytes);
        }

        public bool VerifyPassword(string password, string hash)
        {
            var passwordHash = HashPassword(password);
            return passwordHash == hash;
        }

        public async Task<User?> AuthenticateUserAsync(string email, string password)
        {
            using var connection = _database.GetConnection();
            await connection.OpenAsync();

            var query = @"
                SELECT UserId, Email, PasswordHash, UserType, CreatedAt, UpdatedAt
                FROM Users
                WHERE Email = @Email";

            using var command = new MySqlCommand(query, connection);
            command.Parameters.AddWithValue("@Email", email);

            using var reader = await command.ExecuteReaderAsync();
            if (await reader.ReadAsync())
            {
                var storedHash = reader.GetString("PasswordHash");
                if (VerifyPassword(password, storedHash))
                {
                    return new User
                    {
                        UserId = reader.GetInt32("UserId"),
                        Email = reader.GetString("Email"),
                        PasswordHash = storedHash,
                        UserType = reader.GetString("UserType"),
                        CreatedAt = reader.GetDateTime("CreatedAt"),
                        UpdatedAt = reader.GetDateTime("UpdatedAt")
                    };
                }
            }

            return null;
        }

        public string GenerateToken(User user)
        {
            // Simple token generation - in production, use JWT
            var tokenData = $"{user.UserId}:{user.Email}:{user.UserType}:{DateTime.UtcNow.Ticks}";
            return Convert.ToBase64String(Encoding.UTF8.GetBytes(tokenData));
        }

        public bool ValidateToken(string token, out int userId, out string userType)
        {
            userId = 0;
            userType = string.Empty;

            try
            {
                var tokenData = Encoding.UTF8.GetString(Convert.FromBase64String(token));
                var parts = tokenData.Split(':');
                if (parts.Length >= 3)
                {
                    userId = int.Parse(parts[0]);
                    userType = parts[2];
                    return true;
                }
            }
            catch { }

            return false;
        }

        public async Task<User?> RegisterUserAsync(string email, string password, string userType = "Customer")
        {
            using var connection = _database.GetConnection();
            await connection.OpenAsync();

            // Check if email already exists
            var checkQuery = "SELECT UserId FROM Users WHERE Email = @Email";
            using var checkCommand = new MySqlCommand(checkQuery, connection);
            checkCommand.Parameters.AddWithValue("@Email", email);

            var emailExists = false;
            using (var checkReader = await checkCommand.ExecuteReaderAsync())
            {
                emailExists = await checkReader.ReadAsync();
            }
            
            if (emailExists)
            {
                return null; // Email already exists
            }

            // Validate userType
            if (userType != "Customer" && userType != "Admin")
            {
                userType = "Customer";
            }

            // Hash password and insert user
            var passwordHash = HashPassword(password);
            var insertQuery = @"
                INSERT INTO Users (Email, PasswordHash, UserType, CreatedAt, UpdatedAt)
                VALUES (@Email, @PasswordHash, @UserType, NOW(), NOW());
                SELECT LAST_INSERT_ID();";

            using var insertCommand = new MySqlCommand(insertQuery, connection);
            insertCommand.Parameters.AddWithValue("@Email", email);
            insertCommand.Parameters.AddWithValue("@PasswordHash", passwordHash);
            insertCommand.Parameters.AddWithValue("@UserType", userType);

            var userId = Convert.ToInt32(await insertCommand.ExecuteScalarAsync());

            // Return the created user
            return new User
            {
                UserId = userId,
                Email = email,
                PasswordHash = passwordHash,
                UserType = userType,
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            };
        }
    }
}


