namespace _330_Group_Proj_1.Models
{
    public class PurchaseOrder
    {
        public int OrderId { get; set; }
        public int UserId { get; set; }
        public string Status { get; set; } = "New"; // "New", "Processing", "Shipped", "Fulfilled", "Complete", "Cancelled"
        public decimal TotalAmount { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime UpdatedAt { get; set; }
    }
}


