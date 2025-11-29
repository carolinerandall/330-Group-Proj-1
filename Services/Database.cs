using MySqlConnector;

namespace _330_Group_Proj_1.Services
{
    public class Database
    {
        private readonly string _connectionString;

        public Database(IConfiguration configuration)
        {
            _connectionString = configuration.GetConnectionString("DefaultConnection") 
                ?? throw new ArgumentNullException(nameof(configuration), "Connection string not found in configuration");
        }

        /// <summary>
        /// Gets a MySQL connection using the configured connection string
        /// </summary>
        public MySqlConnection GetConnection()
        {
            return new MySqlConnection(_connectionString);
        }

        /// <summary>
        /// Gets the connection string (for debugging/logging purposes)
        /// </summary>
        public string GetConnectionString()
        {
            return _connectionString;
        }
    }
}

