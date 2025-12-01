namespace _330_Group_Proj_1.Models
{
    public class SellSubmission
    {
        public int SubmissionId { get; set; }
        public int UserId { get; set; }
        public string Title { get; set; } = string.Empty;
        public string Author { get; set; } = string.Empty;
        public string ISBN { get; set; } = string.Empty;
        public string Edition { get; set; } = string.Empty;
        public string Condition { get; set; } = string.Empty; // "new", "good", "fair"
        public string? Course { get; set; }
        public string? Major { get; set; }
        public decimal AskingPrice { get; set; }
        public string Status { get; set; } = "Pending"; // "Pending", "Approved", "Rejected"
        public DateTime CreatedAt { get; set; }
        public DateTime UpdatedAt { get; set; }
    }
}


