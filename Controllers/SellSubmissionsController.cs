using Microsoft.AspNetCore.Mvc;
using _330_Group_Proj_1.DTOs;
using _330_Group_Proj_1.Models;
using _330_Group_Proj_1.Services;
using MySqlConnector;

namespace _330_Group_Proj_1.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class SellSubmissionsController : ControllerBase
    {
        private readonly Database _database;

        public SellSubmissionsController(Database database)
        {
            _database = database;
        }

        [HttpGet("pending")]
        public async Task<ActionResult<List<SellSubmissionDto>>> GetPendingSubmissions()
        {
            using var connection = _database.GetConnection();
            await connection.OpenAsync();

            var query = @"
                SELECT ss.SubmissionId, ss.UserId, u.Email as UserEmail,
                       ss.Title, ss.Author, ss.ISBN, ss.Edition, ss.Condition,
                       ss.Course, ss.Major, ss.AskingPrice, ss.Status,
                       ss.CreatedAt, ss.UpdatedAt
                FROM SellSubmissions ss
                INNER JOIN Users u ON ss.UserId = u.UserId
                WHERE ss.Status = 'Pending'
                ORDER BY ss.CreatedAt DESC";

            var submissions = new List<SellSubmissionDto>();

            using var command = new MySqlCommand(query, connection);
            using var reader = await command.ExecuteReaderAsync();

            while (await reader.ReadAsync())
            {
                submissions.Add(new SellSubmissionDto
                {
                    SubmissionId = reader.GetInt32("SubmissionId"),
                    UserId = reader.GetInt32("UserId"),
                    UserEmail = reader.GetString("UserEmail"),
                    Title = reader.GetString("Title"),
                    Author = reader.GetString("Author"),
                    ISBN = reader.GetString("ISBN"),
                    Edition = reader.GetString("Edition"),
                    Condition = reader.GetString("Condition"),
                    Course = reader.IsDBNull(reader.GetOrdinal("Course")) ? null : reader.GetString("Course"),
                    Major = reader.IsDBNull(reader.GetOrdinal("Major")) ? null : reader.GetString("Major"),
                    AskingPrice = reader.GetDecimal("AskingPrice"),
                    Status = reader.GetString("Status"),
                    CreatedAt = reader.GetDateTime("CreatedAt"),
                    UpdatedAt = reader.GetDateTime("UpdatedAt")
                });
            }

            return Ok(submissions);
        }

        [HttpGet]
        public async Task<ActionResult<List<SellSubmissionDto>>> GetAllSubmissions()
        {
            using var connection = _database.GetConnection();
            await connection.OpenAsync();

            var query = @"
                SELECT ss.SubmissionId, ss.UserId, u.Email as UserEmail,
                       ss.Title, ss.Author, ss.ISBN, ss.Edition, ss.Condition,
                       ss.Course, ss.Major, ss.AskingPrice, ss.Status,
                       ss.CreatedAt, ss.UpdatedAt
                FROM SellSubmissions ss
                INNER JOIN Users u ON ss.UserId = u.UserId
                ORDER BY ss.CreatedAt DESC";

            var submissions = new List<SellSubmissionDto>();

            using var command = new MySqlCommand(query, connection);
            using var reader = await command.ExecuteReaderAsync();

            while (await reader.ReadAsync())
            {
                submissions.Add(new SellSubmissionDto
                {
                    SubmissionId = reader.GetInt32("SubmissionId"),
                    UserId = reader.GetInt32("UserId"),
                    UserEmail = reader.GetString("UserEmail"),
                    Title = reader.GetString("Title"),
                    Author = reader.GetString("Author"),
                    ISBN = reader.GetString("ISBN"),
                    Edition = reader.GetString("Edition"),
                    Condition = reader.GetString("Condition"),
                    Course = reader.IsDBNull(reader.GetOrdinal("Course")) ? null : reader.GetString("Course"),
                    Major = reader.IsDBNull(reader.GetOrdinal("Major")) ? null : reader.GetString("Major"),
                    AskingPrice = reader.GetDecimal("AskingPrice"),
                    Status = reader.GetString("Status"),
                    CreatedAt = reader.GetDateTime("CreatedAt"),
                    UpdatedAt = reader.GetDateTime("UpdatedAt")
                });
            }

            return Ok(submissions);
        }

        [HttpPost("{id}/approve")]
        public async Task<ActionResult> ApproveSubmission(int id, [FromBody] ApproveRejectRequest request)
        {
            if (!request.AcquisitionCost.HasValue || !request.SellingPrice.HasValue)
            {
                return BadRequest("AcquisitionCost and SellingPrice are required when approving");
            }

            if (request.SellingPrice <= request.AcquisitionCost)
            {
                return BadRequest("SellingPrice must be greater than AcquisitionCost");
            }

            using var connection = _database.GetConnection();
            await connection.OpenAsync();

            // Get submission details
            var getQuery = @"
                SELECT UserId, Title, Author, ISBN, Edition, Condition, Course, Major
                FROM SellSubmissions
                WHERE SubmissionId = @SubmissionId AND Status = 'Pending'";

            using var getCommand = new MySqlCommand(getQuery, connection);
            getCommand.Parameters.AddWithValue("@SubmissionId", id);

            using var reader = await getCommand.ExecuteReaderAsync();
            if (!await reader.ReadAsync())
            {
                return NotFound("Submission not found or already processed");
            }

            var userId = reader.GetInt32("UserId");
            var title = reader.GetString("Title");
            var author = reader.GetString("Author");
            var isbn = reader.GetString("ISBN");
            var edition = reader.GetString("Edition");
            var condition = reader.GetString("Condition");
            var course = reader.IsDBNull(reader.GetOrdinal("Course")) ? null : reader.GetString("Course");
            var major = reader.IsDBNull(reader.GetOrdinal("Major")) ? null : reader.GetString("Major");

            reader.Close();

            // Check if book with same ISBN+Edition exists
            var checkQuery = "SELECT BookId, StockQuantity FROM Books WHERE ISBN = @ISBN AND Edition = @Edition";
            using var checkCommand = new MySqlCommand(checkQuery, connection);
            checkCommand.Parameters.AddWithValue("@ISBN", isbn);
            checkCommand.Parameters.AddWithValue("@Edition", edition);

            using var checkReader = await checkCommand.ExecuteReaderAsync();
            if (await checkReader.ReadAsync())
            {
                // Increment existing book
                var existingBookId = checkReader.GetInt32("BookId");
                var currentStock = checkReader.GetInt32("StockQuantity");
                checkReader.Close();

                var updateQuery = @"
                    UPDATE Books 
                    SET StockQuantity = StockQuantity + 1, UpdatedAt = NOW()
                    WHERE BookId = @BookId";
                using var updateCommand = new MySqlCommand(updateQuery, connection);
                updateCommand.Parameters.AddWithValue("@BookId", existingBookId);
                await updateCommand.ExecuteNonQueryAsync();
            }
            else
            {
                checkReader.Close();

                // Create new book
                var insertQuery = @"
                    INSERT INTO Books (ISBN, Title, Author, Edition, Condition,
                                      SellingPrice, AcquisitionCost, StockQuantity, Course, Major,
                                      CreatedAt, UpdatedAt)
                    VALUES (@ISBN, @Title, @Author, @Edition, @Condition,
                            @SellingPrice, @AcquisitionCost, 1, @Course, @Major,
                            NOW(), NOW())";
                using var insertCommand = new MySqlCommand(insertQuery, connection);
                insertCommand.Parameters.AddWithValue("@ISBN", isbn);
                insertCommand.Parameters.AddWithValue("@Title", title);
                insertCommand.Parameters.AddWithValue("@Author", author);
                insertCommand.Parameters.AddWithValue("@Edition", edition);
                insertCommand.Parameters.AddWithValue("@Condition", condition);
                insertCommand.Parameters.AddWithValue("@SellingPrice", request.SellingPrice);
                insertCommand.Parameters.AddWithValue("@AcquisitionCost", request.AcquisitionCost);
                insertCommand.Parameters.AddWithValue("@Course", course ?? (object)DBNull.Value);
                insertCommand.Parameters.AddWithValue("@Major", major ?? (object)DBNull.Value);
                await insertCommand.ExecuteNonQueryAsync();
            }

            // Update submission status
            var statusQuery = "UPDATE SellSubmissions SET Status = 'Approved', UpdatedAt = NOW() WHERE SubmissionId = @SubmissionId";
            using var statusCommand = new MySqlCommand(statusQuery, connection);
            statusCommand.Parameters.AddWithValue("@SubmissionId", id);
            await statusCommand.ExecuteNonQueryAsync();

            return Ok(new { message = "Submission approved and book added to inventory" });
        }

        [HttpPost("{id}/reject")]
        public async Task<ActionResult> RejectSubmission(int id)
        {
            using var connection = _database.GetConnection();
            await connection.OpenAsync();

            var query = @"
                UPDATE SellSubmissions 
                SET Status = 'Rejected', UpdatedAt = NOW()
                WHERE SubmissionId = @SubmissionId AND Status = 'Pending'";

            using var command = new MySqlCommand(query, connection);
            command.Parameters.AddWithValue("@SubmissionId", id);

            var rowsAffected = await command.ExecuteNonQueryAsync();
            if (rowsAffected == 0)
            {
                return NotFound("Submission not found or already processed");
            }

            return Ok(new { message = "Submission rejected" });
        }
    }
}


