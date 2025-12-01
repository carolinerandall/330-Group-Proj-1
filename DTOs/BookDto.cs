namespace _330_Group_Proj_1.DTOs
{
    public class BookDto
    {
        public int BookId { get; set; }
        public string ISBN { get; set; } = string.Empty;
        public string Title { get; set; } = string.Empty;
        public string Author { get; set; } = string.Empty;
        public string Edition { get; set; } = string.Empty;
        public string Condition { get; set; } = string.Empty;
        public decimal SellingPrice { get; set; }
        public decimal AcquisitionCost { get; set; }
        public int StockQuantity { get; set; }
        public string? Course { get; set; }
        public string? Major { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime UpdatedAt { get; set; }
    }

    public class CreateBookRequest
    {
        public string ISBN { get; set; } = string.Empty;
        public string Title { get; set; } = string.Empty;
        public string Author { get; set; } = string.Empty;
        public string Edition { get; set; } = string.Empty;
        public string Condition { get; set; } = string.Empty;
        public decimal SellingPrice { get; set; }
        public decimal AcquisitionCost { get; set; }
        public int StockQuantity { get; set; }
        public string? Course { get; set; }
        public string? Major { get; set; }
    }

    public class UpdateBookRequest
    {
        public string? ISBN { get; set; }
        public string? Title { get; set; }
        public string? Author { get; set; }
        public string? Edition { get; set; }
        public string? Condition { get; set; }
        public decimal? SellingPrice { get; set; }
        public decimal? AcquisitionCost { get; set; }
        public int? StockQuantity { get; set; }
        public string? Course { get; set; }
        public string? Major { get; set; }
    }
}


