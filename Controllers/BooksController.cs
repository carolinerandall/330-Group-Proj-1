using Microsoft.AspNetCore.Mvc;
using _330_Group_Proj_1.DTOs;
using _330_Group_Proj_1.Models;
using _330_Group_Proj_1.Services;
using MySqlConnector;

namespace _330_Group_Proj_1.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class BooksController : ControllerBase
    {
        private readonly Database _database;

        public BooksController(Database database)
        {
            _database = database;
        }

        [HttpGet]
        public async Task<ActionResult<List<BookDto>>> GetAllBooks()
        {
            using var connection = _database.GetConnection();
            await connection.OpenAsync();

            var query = @"
                SELECT BookId, ISBN, Title, Author, Edition, Condition, 
                       SellingPrice, AcquisitionCost, StockQuantity, Course, Major,
                       CreatedAt, UpdatedAt
                FROM Books
                ORDER BY CreatedAt DESC";

            var books = new List<BookDto>();

            using var command = new MySqlCommand(query, connection);
            using var reader = await command.ExecuteReaderAsync();

            while (await reader.ReadAsync())
            {
                books.Add(new BookDto
                {
                    BookId = reader.GetInt32("BookId"),
                    ISBN = reader.GetString("ISBN"),
                    Title = reader.GetString("Title"),
                    Author = reader.GetString("Author"),
                    Edition = reader.GetString("Edition"),
                    Condition = reader.GetString("Condition"),
                    SellingPrice = reader.GetDecimal("SellingPrice"),
                    AcquisitionCost = reader.GetDecimal("AcquisitionCost"),
                    StockQuantity = reader.GetInt32("StockQuantity"),
                    Course = reader.IsDBNull(reader.GetOrdinal("Course")) ? null : reader.GetString("Course"),
                    Major = reader.IsDBNull(reader.GetOrdinal("Major")) ? null : reader.GetString("Major"),
                    CreatedAt = reader.GetDateTime("CreatedAt"),
                    UpdatedAt = reader.GetDateTime("UpdatedAt")
                });
            }

            return Ok(books);
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<BookDto>> GetBook(int id)
        {
            using var connection = _database.GetConnection();
            await connection.OpenAsync();

            var query = @"
                SELECT BookId, ISBN, Title, Author, Edition, Condition, 
                       SellingPrice, AcquisitionCost, StockQuantity, Course, Major,
                       CreatedAt, UpdatedAt
                FROM Books
                WHERE BookId = @BookId";

            using var command = new MySqlCommand(query, connection);
            command.Parameters.AddWithValue("@BookId", id);

            using var reader = await command.ExecuteReaderAsync();
            if (await reader.ReadAsync())
            {
                return Ok(new BookDto
                {
                    BookId = reader.GetInt32("BookId"),
                    ISBN = reader.GetString("ISBN"),
                    Title = reader.GetString("Title"),
                    Author = reader.GetString("Author"),
                    Edition = reader.GetString("Edition"),
                    Condition = reader.GetString("Condition"),
                    SellingPrice = reader.GetDecimal("SellingPrice"),
                    AcquisitionCost = reader.GetDecimal("AcquisitionCost"),
                    StockQuantity = reader.GetInt32("StockQuantity"),
                    Course = reader.IsDBNull(reader.GetOrdinal("Course")) ? null : reader.GetString("Course"),
                    Major = reader.IsDBNull(reader.GetOrdinal("Major")) ? null : reader.GetString("Major"),
                    CreatedAt = reader.GetDateTime("CreatedAt"),
                    UpdatedAt = reader.GetDateTime("UpdatedAt")
                });
            }

            return NotFound();
        }

        [HttpPost]
        public async Task<ActionResult<BookDto>> CreateBook([FromBody] CreateBookRequest request)
        {
            if (request.SellingPrice <= request.AcquisitionCost)
            {
                return BadRequest("SellingPrice must be greater than AcquisitionCost");
            }

            using var connection = _database.GetConnection();
            await connection.OpenAsync();

            var query = @"
                INSERT INTO Books (ISBN, Title, Author, Edition, Condition, 
                                  SellingPrice, AcquisitionCost, StockQuantity, Course, Major,
                                  CreatedAt, UpdatedAt)
                VALUES (@ISBN, @Title, @Author, @Edition, @Condition,
                        @SellingPrice, @AcquisitionCost, @StockQuantity, @Course, @Major,
                        NOW(), NOW());
                SELECT LAST_INSERT_ID();";

            using var command = new MySqlCommand(query, connection);
            command.Parameters.AddWithValue("@ISBN", request.ISBN);
            command.Parameters.AddWithValue("@Title", request.Title);
            command.Parameters.AddWithValue("@Author", request.Author);
            command.Parameters.AddWithValue("@Edition", request.Edition);
            command.Parameters.AddWithValue("@Condition", request.Condition);
            command.Parameters.AddWithValue("@SellingPrice", request.SellingPrice);
            command.Parameters.AddWithValue("@AcquisitionCost", request.AcquisitionCost);
            command.Parameters.AddWithValue("@StockQuantity", request.StockQuantity);
            command.Parameters.AddWithValue("@Course", request.Course ?? (object)DBNull.Value);
            command.Parameters.AddWithValue("@Major", request.Major ?? (object)DBNull.Value);

            var bookId = Convert.ToInt32(await command.ExecuteScalarAsync());

            // Get the created book
            var getQuery = @"
                SELECT BookId, ISBN, Title, Author, Edition, Condition, 
                       SellingPrice, AcquisitionCost, StockQuantity, Course, Major,
                       CreatedAt, UpdatedAt
                FROM Books
                WHERE BookId = @BookId";

            using var getCommand = new MySqlCommand(getQuery, connection);
            getCommand.Parameters.AddWithValue("@BookId", bookId);

            using var getReader = await getCommand.ExecuteReaderAsync();
            if (await getReader.ReadAsync())
            {
                var book = new BookDto
                {
                    BookId = getReader.GetInt32("BookId"),
                    ISBN = getReader.GetString("ISBN"),
                    Title = getReader.GetString("Title"),
                    Author = getReader.GetString("Author"),
                    Edition = getReader.GetString("Edition"),
                    Condition = getReader.GetString("Condition"),
                    SellingPrice = getReader.GetDecimal("SellingPrice"),
                    AcquisitionCost = getReader.GetDecimal("AcquisitionCost"),
                    StockQuantity = getReader.GetInt32("StockQuantity"),
                    Course = getReader.IsDBNull(getReader.GetOrdinal("Course")) ? null : getReader.GetString("Course"),
                    Major = getReader.IsDBNull(getReader.GetOrdinal("Major")) ? null : getReader.GetString("Major"),
                    CreatedAt = getReader.GetDateTime("CreatedAt"),
                    UpdatedAt = getReader.GetDateTime("UpdatedAt")
                };
                return CreatedAtAction(nameof(GetBook), new { id = bookId }, book);
            }

            return BadRequest("Failed to retrieve created book");
        }

        [HttpPut("{id}")]
        public async Task<ActionResult<BookDto>> UpdateBook(int id, [FromBody] UpdateBookRequest request)
        {
            using var connection = _database.GetConnection();
            await connection.OpenAsync();

            // Get existing book to validate
            var getQuery = "SELECT SellingPrice, AcquisitionCost FROM Books WHERE BookId = @BookId";
            using var getCommand = new MySqlCommand(getQuery, connection);
            getCommand.Parameters.AddWithValue("@BookId", id);
            
            decimal? existingSellingPrice = null;
            decimal? existingAcquisitionCost = null;

            using (var reader = await getCommand.ExecuteReaderAsync())
            {
                if (!await reader.ReadAsync())
                {
                    return NotFound();
                }
                existingSellingPrice = reader.GetDecimal("SellingPrice");
                existingAcquisitionCost = reader.GetDecimal("AcquisitionCost");
            }

            var sellingPrice = request.SellingPrice ?? existingSellingPrice;
            var acquisitionCost = request.AcquisitionCost ?? existingAcquisitionCost;

            if (sellingPrice <= acquisitionCost)
            {
                return BadRequest("SellingPrice must be greater than AcquisitionCost");
            }

            var updates = new List<string>();
            var parameters = new List<MySqlParameter> { new("@BookId", id) };

            if (request.ISBN != null) { updates.Add("ISBN = @ISBN"); parameters.Add(new("@ISBN", request.ISBN)); }
            if (request.Title != null) { updates.Add("Title = @Title"); parameters.Add(new("@Title", request.Title)); }
            if (request.Author != null) { updates.Add("Author = @Author"); parameters.Add(new("@Author", request.Author)); }
            if (request.Edition != null) { updates.Add("Edition = @Edition"); parameters.Add(new("@Edition", request.Edition)); }
            if (request.Condition != null) { updates.Add("Condition = @Condition"); parameters.Add(new("@Condition", request.Condition)); }
            if (request.SellingPrice != null) { updates.Add("SellingPrice = @SellingPrice"); parameters.Add(new("@SellingPrice", request.SellingPrice)); }
            if (request.AcquisitionCost != null) { updates.Add("AcquisitionCost = @AcquisitionCost"); parameters.Add(new("@AcquisitionCost", request.AcquisitionCost)); }
            if (request.StockQuantity != null) { updates.Add("StockQuantity = @StockQuantity"); parameters.Add(new("@StockQuantity", request.StockQuantity)); }
            if (request.Course != null) { updates.Add("Course = @Course"); parameters.Add(new("@Course", request.Course)); }
            if (request.Major != null) { updates.Add("Major = @Major"); parameters.Add(new("@Major", request.Major)); }

            if (updates.Count == 0)
            {
                return BadRequest("No fields to update");
            }

            updates.Add("UpdatedAt = NOW()");

            var updateQuery = $"UPDATE Books SET {string.Join(", ", updates)} WHERE BookId = @BookId";
            using var updateCommand = new MySqlCommand(updateQuery, connection);
            updateCommand.Parameters.AddRange(parameters.ToArray());

            await updateCommand.ExecuteNonQueryAsync();

            // Get updated book
            var getUpdatedQuery = @"
                SELECT BookId, ISBN, Title, Author, Edition, Condition, 
                       SellingPrice, AcquisitionCost, StockQuantity, Course, Major,
                       CreatedAt, UpdatedAt
                FROM Books
                WHERE BookId = @BookId";

            using var getUpdatedCommand = new MySqlCommand(getUpdatedQuery, connection);
            getUpdatedCommand.Parameters.AddWithValue("@BookId", id);

            using var getReader = await getUpdatedCommand.ExecuteReaderAsync();
            if (await getReader.ReadAsync())
            {
                return Ok(new BookDto
                {
                    BookId = getReader.GetInt32("BookId"),
                    ISBN = getReader.GetString("ISBN"),
                    Title = getReader.GetString("Title"),
                    Author = getReader.GetString("Author"),
                    Edition = getReader.GetString("Edition"),
                    Condition = getReader.GetString("Condition"),
                    SellingPrice = getReader.GetDecimal("SellingPrice"),
                    AcquisitionCost = getReader.GetDecimal("AcquisitionCost"),
                    StockQuantity = getReader.GetInt32("StockQuantity"),
                    Course = getReader.IsDBNull(getReader.GetOrdinal("Course")) ? null : getReader.GetString("Course"),
                    Major = getReader.IsDBNull(getReader.GetOrdinal("Major")) ? null : getReader.GetString("Major"),
                    CreatedAt = getReader.GetDateTime("CreatedAt"),
                    UpdatedAt = getReader.GetDateTime("UpdatedAt")
                });
            }

            return NotFound();
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteBook(int id)
        {
            using var connection = _database.GetConnection();
            await connection.OpenAsync();

            var query = "DELETE FROM Books WHERE BookId = @BookId";
            using var command = new MySqlCommand(query, connection);
            command.Parameters.AddWithValue("@BookId", id);

            var rowsAffected = await command.ExecuteNonQueryAsync();
            if (rowsAffected == 0)
            {
                return NotFound();
            }

            return NoContent();
        }
    }
}

