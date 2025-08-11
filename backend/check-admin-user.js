const mysql = require('mysql2/promise');

async function checkAdminUser() {
    const connection = await mysql.createConnection({
        host: process.env.DB_HOST || 'localhost',
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || '',
        database: process.env.DB_NAME || 'cafe_ordering'
    });

    try {
        console.log('🔍 Proveravam admin korisnike...');
        
        const [rows] = await connection.execute(`
            SELECT id, username, name, role, created_at 
            FROM waiters 
            WHERE role = 'admin' OR username = 'admin'
        `);

        console.log('📋 Admin korisnici u bazi:');
        console.table(rows);

        if (rows.length === 0) {
            console.log('❌ Nema admin korisnika!');
            console.log('💡 Kreiraj admin korisnika:');
            console.log('INSERT INTO waiters (username, password, name, role) VALUES ("admin", "$2a$10$...", "Admin", "admin");');
        } else {
            console.log('✅ Admin korisnici pronađeni!');
        }

        // Proveri sve korisnike
        const [allUsers] = await connection.execute(`
            SELECT id, username, name, role, created_at 
            FROM waiters 
            ORDER BY role DESC, username
        `);

        console.log('\n📋 Svi korisnici u bazi:');
        console.table(allUsers);

    } catch (error) {
        console.error('❌ Greška:', error.message);
    } finally {
        await connection.end();
    }
}

checkAdminUser(); 