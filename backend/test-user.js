const { PrismaClient } = require('./generated/prisma');
const prisma = new PrismaClient();

async function testUser() {
    try {
        const user = await prisma.waiters.findUnique({
            where: { username: 'damjan00' },
            include: { cafe: true }
        });
        console.log('User found:', user);
    } catch (error) {
        console.error('Error:', error);
    } finally {
        await prisma.$disconnect();
    }
}

testUser(); 