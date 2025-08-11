require('dotenv').config();

// Debug: proveri environment varijable
console.log('🔍 Environment varijable:');
console.log('DATABASE_URL:', process.env.DATABASE_URL);
console.log('NODE_ENV:', process.env.NODE_ENV);
console.log('JWT_SECRET:', process.env.JWT_SECRET);

const {PrismaClient} = require('./generated/prisma');

async function testDatabaseConnection() {
    const prisma = new PrismaClient();
    
    try {
        console.log('🔍 Testiram database konekciju...');
        
        // Testiraj konekciju
        await prisma.$connect();
        console.log('✅ Database konekcija uspešna!');
        
        // Testiraj waiter query
        const waiters = await prisma.waiters.findMany();
        console.log('✅ Waiter query radi! Broj waiter-a:', waiters.length);
        
        // Testiraj admin korisnika
        const admin = await prisma.waiters.findFirst({
            where: { username: 'admin' }
        });
        
        if (admin) {
            console.log('✅ Admin korisnik pronađen:', {
                id: admin.id,
                username: admin.username,
                name: admin.name,
                role: admin.role
            });
        } else {
            console.log('❌ Admin korisnik nije pronađen!');
        }
        
    } catch (error) {
        console.error('❌ Database greška:', error.message);
    } finally {
        await prisma.$disconnect();
    }
}

testDatabaseConnection(); 