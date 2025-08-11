const mysql = require('mysql2/promise');

async function testDBConnection() {
    try {
        console.log('🧪 Testing database connection...');
        
        const connection = await mysql.createConnection({
            host: 'localhost',
            user: 'root',
            password: '',
            database: 'cafe_ordering'
        });
        
        console.log('✅ Database connection successful!');
        
        // Test query
        const [rows] = await connection.execute('SELECT 1 as test');
        console.log('✅ Database query successful:', rows);
        
        // Check if cafes table exists
        const [tables] = await connection.execute('SHOW TABLES LIKE "cafes"');
        console.log('✅ Cafes table exists:', tables.length > 0);
        
        await connection.end();
        
    } catch (error) {
        console.error('❌ Database connection failed:');
        console.error('Error:', error.message);
    }
}

testDBConnection(); 