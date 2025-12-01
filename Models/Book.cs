namespace _330_Group_Proj_1.Models
{
    public class Book
    {
        public int BookId { get; set; }
        public string ISBN { get; set; } = string.Empty;
        public string Title { get; set; } = string.Empty;
        public string Author { get; set; } = string.Empty;
        public string Edition { get; set; } = string.Empty;
        public string Condition { get; set; } = string.Empty; // "new", "good", "fair"
        public decimal SellingPrice { get; set; }
        public decimal AcquisitionCost { get; set; }
        public int StockQuantity { get; set; }
        public string? Course { get; set; }
        public string? Major { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime UpdatedAt { get; set; }
    }
}


