const mysql = require('mysql2/promise');
require('dotenv').config();

async function checkGlobalStats() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'cafe_ordering'
  });

  try {
    console.log('=== Checking Global Statistics ===');
    
    // Check if admin_global_statistics table exists
    const [tables] = await connection.execute(`
      SHOW TABLES LIKE 'admin_global_statistics'
    `);
    
    if (tables.length === 0) {
      console.log('❌ admin_global_statistics table does not exist');
      return;
    }
    
    console.log('✅ admin_global_statistics table exists');
    
    // Check global statistics data
    const [globalStats] = await connection.execute(`
      SELECT * FROM admin_global_statistics ORDER BY created_at DESC LIMIT 5
    `);
    
    console.log(`Found ${globalStats.length} global statistics records:`);
    globalStats.forEach((stat, index) => {
      console.log(`${index + 1}. ID: ${stat.id}, Waiter ID: ${stat.waiter_id}, Orders: ${stat.orders_handled}, Revenue: ${stat.total_revenue}, Items: ${stat.items_sold}, Created: ${stat.created_at}`);
    });
    
    // Check waiter_statistics table
    const [waiterStats] = await connection.execute(`
      SELECT * FROM waiter_statistics ORDER BY created_at DESC LIMIT 5
    `);
    
    console.log(`\nFound ${waiterStats.length} waiter statistics records:`);
    waiterStats.forEach((stat, index) => {
      console.log(`${index + 1}. ID: ${stat.id}, Waiter ID: ${stat.waiter_id}, Orders: ${stat.orders_handled}, Revenue: ${stat.total_revenue}, Items: ${stat.items_sold}, Created: ${stat.created_at}`);
    });
    
    // Check if there are any waiters
    const [waiters] = await connection.execute(`
      SELECT id, username, name, role FROM waiters
    `);
    
    console.log(`\nFound ${waiters.length} waiters:`);
    waiters.forEach(waiter => {
      console.log(`- ID: ${waiter.id}, Username: ${waiter.username}, Name: ${waiter.name}, Role: ${waiter.role}`);
    });
    
  } catch (error) {
    console.error('Error checking global stats:', error);
  } finally {
    await connection.end();
  }
}

checkGlobalStats(); 