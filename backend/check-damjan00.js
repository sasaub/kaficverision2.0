const { PrismaClient } = require('./generated/prisma');
const prisma = new PrismaClient();

async function checkUser() {
    try {
        console.log('Checking damjan00 user...');
        
        const user = await prisma.waiters.findUnique({
            where: { username: 'damjan00' },
            include: { cafe: true }
        });
        
        if (user) {
            console.log('User found:', {
                id: user.id,
                username: user.username,
                name: user.name,
                role: user.role,
                cafe_id: user.cafe_id,
                cafe: user.cafe ? {
                    id: user.cafe.id,
                    name: user.cafe.name
                } : null
            });
        } else {
            console.log('User damjan00 not found');
        }
        
        // Check all waiters
        const allWaiters = await prisma.waiters.findMany({
            include: { cafe: true }
        });
        
        console.log('\nAll waiters:');
        allWaiters.forEach(waiter => {
            console.log(`- ${waiter.username} (${waiter.name}) - cafe_id: ${waiter.cafe_id}, cafe: ${waiter.cafe?.name || 'none'}`);
        });
        
    } catch (error) {
        console.error('Error:', error);
    } finally {
        await prisma.$disconnect();
    }
}

checkUser(); 