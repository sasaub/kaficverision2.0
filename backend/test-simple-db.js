const { PrismaClient } = require('./generated/prisma');

async function testConnection() {
    const prisma = new PrismaClient();
    
    try {
        console.log('Testing database connection...');
        
        // Test basic connection
        const result = await prisma.$queryRaw`SELECT 1 as test`;
        console.log('Database connection successful:', result);
        
        // Test if tables exist
        const tables = await prisma.$queryRaw`
            SELECT TABLE_NAME 
            FROM INFORMATION_SCHEMA.TABLES 
            WHERE TABLE_SCHEMA = 'cafe_ordering'
        `;
        console.log('Tables found:', tables);
        
        // Test waiters table
        const waiters = await prisma.waiters.findMany();
        console.log('Waiters found:', waiters.length);
        
        if (waiters.length > 0) {
            console.log('First waiter:', waiters[0]);
        }
        
    } catch (error) {
        console.error('Database error:', error);
    } finally {
        await prisma.$disconnect();
    }
}

testConnection(); 