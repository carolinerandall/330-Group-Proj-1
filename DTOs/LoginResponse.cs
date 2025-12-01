namespace _330_Group_Proj_1.DTOs
{
    public class LoginResponse
    {
        public bool Success { get; set; }
        public string? Token { get; set; }
        public int UserId { get; set; }
        public string UserType { get; set; } = string.Empty;
        public string? Message { get; set; }
    }
}


