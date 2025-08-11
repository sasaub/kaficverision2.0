const mysql = require('mysql2/promise');

const urls = [
    "mysql://root:@localhost:3306/cafe_ordering",
    "mysql://root:@127.0.0.1:3306/cafe_ordering",
    "mysql://root:password@localhost:3306/cafe_ordering",
    "mysql://root:password@127.0.0.1:3306/cafe_ordering"
];

async function testDatabaseURLs() {
    for (let i = 0; i < urls.length; i++) {
        const url = urls[i];
        console.log(`\n🧪 Testing URL ${i + 1}: ${url}`);
        
        try {
            // Parse URL
            const urlObj = new URL(url);
            const host = urlObj.hostname;
            const port = urlObj.port || 3306;
            const user = urlObj.username;
            const password = urlObj.password;
            const database = urlObj.pathname.substring(1);
            
            console.log(`Host: ${host}, Port: ${port}, User: ${user}, DB: ${database}`);
            
            const connection = await mysql.createConnection({
                host: host,
                port: port,
                user: user,
                password: password,
                database: database
            });
            
            console.log('✅ Connection successful!');
            
            // Test query
            const [rows] = await connection.execute('SELECT 1 as test');
            console.log('✅ Query successful:', rows);
            
            await connection.end();
            
        } catch (error) {
            console.log('❌ Failed:', error.message);
        }
    }
}

testDatabaseURLs(); 