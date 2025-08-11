const {PrismaClient} = require('../generated/prisma');
const prisma = new PrismaClient();

class MenuItem {
    static async findAvailable(cafeId = null) {
        const where = {
            available: true,
        };
        
        if (cafeId) {
            where.cafe_id = parseInt(cafeId);
        }
        
        return prisma.menu_items.findMany({
            where,
            orderBy: [{category: 'asc'}, {name: 'asc'}],
        });
    }

    // Get all menu items
    static async getMenuItems(cafeId = null) {
        const where = {
            available: true,
        };
        
        if (cafeId) {
            where.cafe_id = parseInt(cafeId);
        }
        
        return prisma.menu_items.findMany({
            where,
            orderBy: [{category: 'asc'}, {name: 'asc'}],
        });
    }

    // Add new menu item
    static async addMenuItem(itemData) {
        const stock = itemData.initialStock || 0;
        try {
            return prisma.menu_items.create({
                data: {
                    cafe_id: parseInt(itemData.cafe_id),
                    name: itemData.name,
                    category: itemData.category,
                    price: itemData.price,
                    description: itemData.description,
                    stock,
                },
            });
        } catch (error) {
            console.log(error);
            return {success: false};
        }
    }

    // Get inventory (menu items with stock)
    static async getInventory(cafeId = null) {
        const where = {};
        
        if (cafeId) {
            where.cafe_id = parseInt(cafeId);
        }
        
        return prisma.menu_items.findMany({
            where,
            select: {
                id: true, name: true, category: true, price: true, description: true, stock: true,
            }, 
            orderBy: [{category: 'asc'}, {name: 'asc'}],
        });
    }

    // Update inventory stock
    static async updateInventoryStock(itemId, newStock) {
        await prisma.menu_items.update({
            where: {id: parseInt(itemId)}, data: {stock: newStock},
        });
        return {success: true};
    }

    // Decrease inventory when order is approved
    static async decreaseInventory(orderItems) {
        for (const item of orderItems) {
            if (!item.item_id) {
                continue;
            }
            await prisma.menu_items.update({
                where: {id: item.item_id}, data: {
                    stock: {
                        decrement: item.quantity,
                    },
                },
            });
        }
        return {success: true};
    }
}

module.exports = MenuItem;