namespace _330_Group_Proj_1.DTOs
{
    public class SellSubmissionDto
    {
        public int SubmissionId { get; set; }
        public int UserId { get; set; }
        public string UserEmail { get; set; } = string.Empty;
        public string Title { get; set; } = string.Empty;
        public string Author { get; set; } = string.Empty;
        public string ISBN { get; set; } = string.Empty;
        public string Edition { get; set; } = string.Empty;
        public string Condition { get; set; } = string.Empty;
        public string? Course { get; set; }
        public string? Major { get; set; }
        public decimal AskingPrice { get; set; }
        public string Status { get; set; } = string.Empty;
        public DateTime CreatedAt { get; set; }
        public DateTime UpdatedAt { get; set; }
    }

    public class ApproveRejectRequest
    {
        public string Action { get; set; } = string.Empty; // "approve" or "reject"
        public decimal? AcquisitionCost { get; set; } // Required if approving
        public decimal? SellingPrice { get; set; } // Required if approving
    }
}


