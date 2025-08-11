const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');

async function checkAdminPassword() {
    const connection = await mysql.createConnection({
        host: process.env.DB_HOST || 'localhost',
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || '',
        database: process.env.DB_NAME || 'cafe_ordering'
    });

    try {
        console.log('🔍 Proveravam admin lozinku...');
        
        const [rows] = await connection.execute(`
            SELECT id, username, password, name, role 
            FROM waiters 
            WHERE username = 'admin'
        `);

        if (rows.length === 0) {
            console.log('❌ Admin korisnik ne postoji!');
            return;
        }

        const admin = rows[0];
        console.log('👤 Admin korisnik:', {
            id: admin.id,
            username: admin.username,
            name: admin.name,
            role: admin.role,
            passwordHash: admin.password.substring(0, 20) + '...'
        });

        // Testiraj različite lozinke
        const testPasswords = ['admin123', 'test1234', 'admin', 'password'];
        
        console.log('\n🔐 Testiram lozinke:');
        for (const password of testPasswords) {
            const isValid = bcrypt.compareSync(password, admin.password);
            console.log(`${password}: ${isValid ? '✅' : '❌'}`);
        }

        // Kreiraj novu lozinku ako je potrebno
        console.log('\n💡 Ako nijedna lozinka ne radi, kreiraj novu:');
        const newPassword = 'admin123';
        const newHash = bcrypt.hashSync(newPassword, 10);
        console.log(`UPDATE waiters SET password = '${newHash}' WHERE username = 'admin';`);

    } catch (error) {
        console.error('❌ Greška:', error.message);
    } finally {
        await connection.end();
    }
}

checkAdminPassword(); 