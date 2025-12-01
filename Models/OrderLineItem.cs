namespace _330_Group_Proj_1.Models
{
    public class OrderLineItem
    {
        public int LineItemId { get; set; }
        public int OrderId { get; set; }
        public int BookId { get; set; }
        public int Quantity { get; set; }
        public decimal Price { get; set; }
    }
}


