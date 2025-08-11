const { PrismaClient } = require('../generated/prisma');
const prisma = new PrismaClient();

class Cafe {
    // Get all cafes
    static async getAllCafes() {
        try {
            return await prisma.cafes.findMany({
                where: { is_active: true },
                orderBy: { name: 'asc' }
            });
        } catch (error) {
            throw new Error(`Error fetching cafes: ${error.message}`);
        }
    }

    // Get cafe by ID
    static async getCafeById(id) {
        try {
            return await prisma.cafes.findUnique({
                where: { id: parseInt(id) }
            });
        } catch (error) {
            throw new Error(`Error fetching cafe: ${error.message}`);
        }
    }

    // Create new cafe
    static async createCafe(cafeData) {
        try {
            return await prisma.cafes.create({
                data: {
                    name: cafeData.name,
                    description: cafeData.description,
                    address: cafeData.address,
                    phone: cafeData.phone,
                    email: cafeData.email,
                    is_active: true
                }
            });
        } catch (error) {
            throw new Error(`Error creating cafe: ${error.message}`);
        }
    }

    // Update cafe
    static async updateCafe(id, cafeData) {
        try {
            return await prisma.cafes.update({
                where: { id: parseInt(id) },
                data: {
                    name: cafeData.name,
                    description: cafeData.description,
                    address: cafeData.address,
                    phone: cafeData.phone,
                    email: cafeData.email,
                    updated_at: new Date()
                }
            });
        } catch (error) {
            throw new Error(`Error updating cafe: ${error.message}`);
        }
    }

    // Soft delete cafe
    static async deleteCafe(id) {
        try {
            return await prisma.cafes.update({
                where: { id: parseInt(id) },
                data: { is_active: false }
            });
        } catch (error) {
            throw new Error(`Error deleting cafe: ${error.message}`);
        }
    }

    // Get cafe statistics
    static async getCafeStats(cafeId) {
        try {
            const [menuItems, orders, tables, waiters] = await Promise.all([
                prisma.menu_items.count({ where: { cafe_id: parseInt(cafeId) } }),
                prisma.orders.count({ where: { cafe_id: parseInt(cafeId) } }),
                prisma.tables.count({ where: { cafe_id: parseInt(cafeId) } }),
                prisma.waiters.count({ where: { cafe_id: parseInt(cafeId) } })
            ]);

            return {
                menuItems,
                orders,
                tables,
                waiters
            };
        } catch (error) {
            throw new Error(`Error fetching cafe stats: ${error.message}`);
        }
    }

    // Get cafes with statistics
    static async getCafesWithStats() {
        try {
            const cafes = await prisma.cafes.findMany({
                where: { is_active: true },
                orderBy: { name: 'asc' }
            });

            const cafesWithStats = await Promise.all(
                cafes.map(async (cafe) => {
                    const stats = await this.getCafeStats(cafe.id);
                    return {
                        ...cafe,
                        stats
                    };
                })
            );

            return cafesWithStats;
        } catch (error) {
            throw new Error(`Error fetching cafes with stats: ${error.message}`);
        }
    }
}

module.exports = Cafe; 