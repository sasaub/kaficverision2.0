require('dotenv').config();

// Set environment variable directly if not found
if (!process.env.DATABASE_URL) {
    process.env.DATABASE_URL = 'mysql://root:@localhost:3306/cafe_ordering';
}

const { PrismaClient } = require('./generated/prisma');

const prisma = new PrismaClient();

async function createTestCafe() {
    try {
        console.log('🔍 Kreiranje test kafića...');
        
        // Kreiraj test kafić
        const cafe = await prisma.cafes.create({
            data: {
                name: 'Test Kafić',
                description: 'Test kafić za multi-tenant funkcionalnost',
                address: 'Test Adresa 123',
                phone: '+381 11 123 456',
                email: 'test@kafic.com',
                is_active: true
            }
        });
        
        console.log('✅ Test kafić kreiran:', cafe);
        
        // Kreiraj test korisnika za taj kafić
        const bcrypt = require('bcrypt');
        const hashedPassword = await bcrypt.hash('test1234', 10);
        
        const waiter = await prisma.waiters.create({
            data: {
                username: 'testwaiter',
                password: hashedPassword,
                name: 'Test Konobar',
                role: 'waiter',
                email: 'test@waiter.com',
                phone: '+381 60 123 456',
                cafe_id: cafe.id,
                is_active: true
            }
        });
        
        console.log('✅ Test korisnik kreiran:', waiter);
        
        // Kreiraj test stolove
        const tables = await Promise.all([
            prisma.tables.create({
                data: {
                    cafe_id: cafe.id,
                    table_number: 1,
                    qr_code: `cafe_${cafe.id}_table_1`,
                    location: 'indoor',
                    x_position: 100,
                    y_position: 100
                }
            }),
            prisma.tables.create({
                data: {
                    cafe_id: cafe.id,
                    table_number: 2,
                    qr_code: `cafe_${cafe.id}_table_2`,
                    location: 'outdoor',
                    x_position: 200,
                    y_position: 200
                }
            })
        ]);
        
        console.log('✅ Test stolovi kreirani:', tables.length);
        
        // Kreiraj test meni stavke
        const menuItems = await Promise.all([
            prisma.menu_items.create({
                data: {
                    cafe_id: cafe.id,
                    name: 'Espresso',
                    category: 'Kafa',
                    price: 120.00,
                    description: 'Klasičan espresso',
                    stock: 100,
                    available: true
                }
            }),
            prisma.menu_items.create({
                data: {
                    cafe_id: cafe.id,
                    name: 'Cappuccino',
                    category: 'Kafa',
                    price: 150.00,
                    description: 'Cappuccino sa mlekom',
                    stock: 80,
                    available: true
                }
            }),
            prisma.menu_items.create({
                data: {
                    cafe_id: cafe.id,
                    name: 'Pica Margherita',
                    category: 'Hrana',
                    price: 450.00,
                    description: 'Klasična pica sa sirom',
                    stock: 20,
                    available: true
                }
            })
        ]);
        
        console.log('✅ Test meni stavke kreirane:', menuItems.length);
        
        console.log('🎉 Svi test podaci su uspešno kreirani!');
        console.log('📊 Statistike:');
        console.log(`   - Kafić ID: ${cafe.id}`);
        console.log(`   - Korisnik: ${waiter.username} (${waiter.role})`);
        console.log(`   - Stolovi: ${tables.length}`);
        console.log(`   - Meni stavke: ${menuItems.length}`);
        
    } catch (error) {
        console.error('❌ Greška pri kreiranju test podataka:', error);
    } finally {
        await prisma.$disconnect();
    }
}

createTestCafe(); 