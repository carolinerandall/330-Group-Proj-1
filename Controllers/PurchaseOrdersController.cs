using Microsoft.AspNetCore.Mvc;
using _330_Group_Proj_1.DTOs;
using _330_Group_Proj_1.Services;
using MySqlConnector;

namespace _330_Group_Proj_1.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class PurchaseOrdersController : ControllerBase
    {
        private readonly Database _database;

        public PurchaseOrdersController(Database database)
        {
            _database = database;
        }

        [HttpGet]
        public async Task<ActionResult<List<PurchaseOrderDto>>> GetAllOrders()
        {
            using var connection = _database.GetConnection();
            await connection.OpenAsync();

            var query = @"
                SELECT po.OrderId, po.UserId, u.Email as UserEmail,
                       po.Status, po.TotalAmount, po.CreatedAt, po.UpdatedAt
                FROM PurchaseOrders po
                INNER JOIN Users u ON po.UserId = u.UserId
                ORDER BY po.CreatedAt DESC";

            var orders = new List<PurchaseOrderDto>();

            using var command = new MySqlCommand(query, connection);
            using var reader = await command.ExecuteReaderAsync();

            while (await reader.ReadAsync())
            {
                var orderId = reader.GetInt32("OrderId");
                orders.Add(new PurchaseOrderDto
                {
                    OrderId = orderId,
                    UserId = reader.GetInt32("UserId"),
                    UserEmail = reader.GetString("UserEmail"),
                    Status = reader.GetString("Status"),
                    TotalAmount = reader.GetDecimal("TotalAmount"),
                    CreatedAt = reader.GetDateTime("CreatedAt"),
                    UpdatedAt = reader.GetDateTime("UpdatedAt"),
                    LineItems = new List<OrderLineItemDto>()
                });
            }

            reader.Close();

            // Get line items for each order
            foreach (var order in orders)
            {
                var lineItemsQuery = @"
                    SELECT oli.LineItemId, oli.BookId, b.Title as BookTitle, b.ISBN as BookISBN,
                           oli.Quantity, oli.Price
                    FROM OrderLineItems oli
                    INNER JOIN Books b ON oli.BookId = b.BookId
                    WHERE oli.OrderId = @OrderId";

                using var lineItemsCommand = new MySqlCommand(lineItemsQuery, connection);
                lineItemsCommand.Parameters.AddWithValue("@OrderId", order.OrderId);

                using var lineItemsReader = await lineItemsCommand.ExecuteReaderAsync();
                while (await lineItemsReader.ReadAsync())
                {
                    order.LineItems.Add(new OrderLineItemDto
                    {
                        LineItemId = lineItemsReader.GetInt32("LineItemId"),
                        BookId = lineItemsReader.GetInt32("BookId"),
                        BookTitle = lineItemsReader.GetString("BookTitle"),
                        BookISBN = lineItemsReader.GetString("BookISBN"),
                        Quantity = lineItemsReader.GetInt32("Quantity"),
                        Price = lineItemsReader.GetDecimal("Price")
                    });
                }
                lineItemsReader.Close();
            }

            return Ok(orders);
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<PurchaseOrderDto>> GetOrder(int id)
        {
            using var connection = _database.GetConnection();
            await connection.OpenAsync();

            var query = @"
                SELECT po.OrderId, po.UserId, u.Email as UserEmail,
                       po.Status, po.TotalAmount, po.CreatedAt, po.UpdatedAt
                FROM PurchaseOrders po
                INNER JOIN Users u ON po.UserId = u.UserId
                WHERE po.OrderId = @OrderId";

            using var command = new MySqlCommand(query, connection);
            command.Parameters.AddWithValue("@OrderId", id);

            using var reader = await command.ExecuteReaderAsync();
            if (!await reader.ReadAsync())
            {
                return NotFound();
            }

            var order = new PurchaseOrderDto
            {
                OrderId = reader.GetInt32("OrderId"),
                UserId = reader.GetInt32("UserId"),
                UserEmail = reader.GetString("UserEmail"),
                Status = reader.GetString("Status"),
                TotalAmount = reader.GetDecimal("TotalAmount"),
                CreatedAt = reader.GetDateTime("CreatedAt"),
                UpdatedAt = reader.GetDateTime("UpdatedAt"),
                LineItems = new List<OrderLineItemDto>()
            };

            reader.Close();

            // Get line items
            var lineItemsQuery = @"
                SELECT oli.LineItemId, oli.BookId, b.Title as BookTitle, b.ISBN as BookISBN,
                       oli.Quantity, oli.Price
                FROM OrderLineItems oli
                INNER JOIN Books b ON oli.BookId = b.BookId
                WHERE oli.OrderId = @OrderId";

            using var lineItemsCommand = new MySqlCommand(lineItemsQuery, connection);
            lineItemsCommand.Parameters.AddWithValue("@OrderId", id);

            using var lineItemsReader = await lineItemsCommand.ExecuteReaderAsync();
            while (await lineItemsReader.ReadAsync())
            {
                order.LineItems.Add(new OrderLineItemDto
                {
                    LineItemId = lineItemsReader.GetInt32("LineItemId"),
                    BookId = lineItemsReader.GetInt32("BookId"),
                    BookTitle = lineItemsReader.GetString("BookTitle"),
                    BookISBN = lineItemsReader.GetString("BookISBN"),
                    Quantity = lineItemsReader.GetInt32("Quantity"),
                    Price = lineItemsReader.GetDecimal("Price")
                });
            }

            return Ok(order);
        }

        [HttpPut("{id}/status")]
        public async Task<ActionResult<PurchaseOrderDto>> UpdateOrderStatus(int id, [FromBody] UpdateOrderStatusRequest request)
        {
            var validStatuses = new[] { "New", "Processing", "Shipped", "Fulfilled", "Complete", "Cancelled" };
            if (!validStatuses.Contains(request.Status))
            {
                return BadRequest($"Invalid status. Must be one of: {string.Join(", ", validStatuses)}");
            }

            using var connection = _database.GetConnection();
            await connection.OpenAsync();

            // Get current order
            var getQuery = "SELECT Status FROM PurchaseOrders WHERE OrderId = @OrderId";
            using var getCommand = new MySqlCommand(getQuery, connection);
            getCommand.Parameters.AddWithValue("@OrderId", id);

            using var reader = await getCommand.ExecuteReaderAsync();
            if (!await reader.ReadAsync())
            {
                return NotFound();
            }

            var currentStatus = reader.GetString("Status");
            reader.Close();

            // If cancelling, restock items
            if (request.Status == "Cancelled" && currentStatus != "Cancelled")
            {
                var restockQuery = @"
                    UPDATE Books b
                    INNER JOIN OrderLineItems oli ON b.BookId = oli.BookId
                    SET b.StockQuantity = b.StockQuantity + oli.Quantity
                    WHERE oli.OrderId = @OrderId";

                using var restockCommand = new MySqlCommand(restockQuery, connection);
                restockCommand.Parameters.AddWithValue("@OrderId", id);
                await restockCommand.ExecuteNonQueryAsync();
            }

            // Update status
            var updateQuery = "UPDATE PurchaseOrders SET Status = @Status, UpdatedAt = NOW() WHERE OrderId = @OrderId";
            using var updateCommand = new MySqlCommand(updateQuery, connection);
            updateCommand.Parameters.AddWithValue("@Status", request.Status);
            updateCommand.Parameters.AddWithValue("@OrderId", id);
            await updateCommand.ExecuteNonQueryAsync();

            return Ok(await GetOrder(id));
        }
    }
}


