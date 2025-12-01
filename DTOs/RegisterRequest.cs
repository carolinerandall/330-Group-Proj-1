namespace _330_Group_Proj_1.DTOs
{
    public class RegisterRequest
    {
        public string Email { get; set; } = string.Empty;
        public string Password { get; set; } = string.Empty;
        public string? UserType { get; set; } // Optional: "Customer" or "Admin", defaults to "Customer"
    }
}

