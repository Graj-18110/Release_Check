const mysql = require('mysql2/promise');
require('dotenv').config();

const dbHost = process.env.DB_HOST || '127.0.0.1';
const dbPort = parseInt(process.env.DB_PORT || '3306', 10);
const dbUser = process.env.DB_USER || 'root';
const dbPassword = process.env.DB_PASSWORD !== undefined ? process.env.DB_PASSWORD : '';
const dbName = process.env.DB_NAME || 'release_checklist';

let pool;


const initializeDatabase = async () => {
  let connection;
  try {
    if (process.env.DATABASE_URL) {

      console.log('Connecting using DATABASE_URL. Skipping schema auto-creation.');
      return;
    }


    connection = await mysql.createConnection({
      host: dbHost,
      port: dbPort,
      user: dbUser,
      password: dbPassword,
    });


    await connection.query(`CREATE DATABASE IF NOT EXISTS \`${dbName}\``);
    await connection.query(`USE \`${dbName}\``);


    await connection.query(`
      CREATE TABLE IF NOT EXISTS releases (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        date DATETIME NOT NULL,
        additional_info TEXT NULL,
        completed_steps JSON NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    console.log('✨ MySQL Database and Schema checked and verified.');
  } catch (err) {
    console.error('⚠️ Database initialization alert:', err.message);
    console.error('Please ensure MySQL is running locally or connection settings are valid.');
  } finally {
    if (connection) {
      await connection.end();
    }
  }
};


initializeDatabase();


try {
  if (process.env.DATABASE_URL) {
    pool = mysql.createPool({
      uri: process.env.DATABASE_URL,
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0
    });
  } else {
    pool = mysql.createPool({
      host: dbHost,
      port: dbPort,
      user: dbUser,
      password: dbPassword,
      database: dbName,
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0
    });
  }
} catch (error) {
  console.error('Failed to create MySQL connection pool:', error);
}

module.exports = pool;
