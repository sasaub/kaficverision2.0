const mysql = require('mysql2/promise');
require('dotenv').config();

async function checkWaiterStats() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'cafe_ordering',
    port: process.env.DB_PORT || 3306
  });

  try {
    console.log('=== Checking Waiter Statistics ===');
    
    // Check waiter_statistics table
    const [waiterStats] = await connection.execute(`
      SELECT * FROM waiter_statistics ORDER BY date DESC, waiter_id
    `);
    
    console.log(`Found ${waiterStats.length} waiter statistics records:`);
    waiterStats.forEach((stat, index) => {
      console.log(`${index + 1}. Waiter ID: ${stat.waiter_id}, Date: ${stat.date}, Orders: ${stat.total_orders}, Revenue: ${stat.total_revenue}, Items: ${stat.total_items || 'N/A'}`);
    });
    
    // Check orders table
    const [orders] = await connection.execute(`
      SELECT waiter_id, status, COUNT(*) as count, SUM(total_price) as total_revenue
      FROM orders 
      WHERE waiter_id IS NOT NULL
      GROUP BY waiter_id, status
      ORDER BY waiter_id, status
    `);
    
    console.log(`\nFound ${orders.length} order summaries:`);
    orders.forEach((order, index) => {
      console.log(`${index + 1}. Waiter ID: ${order.waiter_id}, Status: ${order.status}, Count: ${order.count}, Revenue: ${order.total_revenue}`);
    });
    
    // Check admin_global_statistics table
    const [globalStats] = await connection.execute(`
      SELECT * FROM admin_global_statistics ORDER BY waiter_id
    `);
    
    console.log(`\nFound ${globalStats.length} global statistics records:`);
    globalStats.forEach((stat, index) => {
      console.log(`${index + 1}. Waiter ID: ${stat.waiter_id}, Name: ${stat.waiter_name}, Orders: ${stat.total_orders}, Revenue: ${stat.total_revenue}, Items: ${stat.total_items}`);
    });
    
    // Check waiters
    const [waiters] = await connection.execute(`
      SELECT id, username, name, role FROM waiters WHERE role = 'waiter'
    `);
    
    console.log(`\nFound ${waiters.length} waiters:`);
    waiters.forEach(waiter => {
      console.log(`- ID: ${waiter.id}, Username: ${waiter.username}, Name: ${waiter.name}`);
    });
    
  } catch (error) {
    console.error('Error checking waiter stats:', error);
  } finally {
    await connection.end();
  }
}

checkWaiterStats(); 