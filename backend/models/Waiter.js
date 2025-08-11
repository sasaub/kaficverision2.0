const {PrismaClient} = require('../generated/prisma');
const bcrypt = require('bcrypt');

const prisma = new PrismaClient();

class Waiter {
    // Get all waiters
    static async getWaiters() {
        return prisma.waiters.findMany();
    }

    // Get all waiters (alias for compatibility)
    static async getAllWaiters() {
        return prisma.waiters.findMany({
            include: {
                cafe: true
            }
        });
    }

    // Get waiters by cafe
    static async getWaitersByCafe(cafeId) {
        return prisma.waiters.findMany({
            where: { cafe_id: parseInt(cafeId) },
            include: {
                cafe: true
            }
        });
    }

    // Get waiter by username
    static async getWaiterByUsername(username) {
        return prisma.waiters.findUnique({
            where: {username},
            include: {
                cafe: true
            }
        });
    }

    // Get waiter by ID
    static async getWaiterById(id) {
        return prisma.waiters.findUnique({
            where: {id: parseInt(id)},
            include: {
                cafe: true
            }
        });
    }

    // Create waiter
    static async createWaiter(waiterData) {
        const hashedPassword = await bcrypt.hash(waiterData.password || 'test1234', 10);
        
        return prisma.waiters.create({
            data: {
                username: waiterData.username,
                password: hashedPassword,
                name: waiterData.name,
                role: waiterData.role || 'waiter',
                email: waiterData.email,
                phone: waiterData.phone,
                cafe_id: parseInt(waiterData.cafe_id),
                is_active: true
            },
            include: {
                cafe: true
            }
        });
    }

    // Update waiter
    static async updateWaiter(id, waiterData) {
        const updateData = { ...waiterData };
        
        // Hash password if provided
        if (waiterData.password) {
            updateData.password = await bcrypt.hash(waiterData.password, 10);
        }
        
        // Convert cafe_id to integer if provided
        if (waiterData.cafe_id) {
            updateData.cafe_id = parseInt(waiterData.cafe_id);
        }

        return prisma.waiters.update({
            where: { id: parseInt(id) },
            data: updateData,
            include: {
                cafe: true
            }
        });
    }

    // Delete waiter (soft delete)
    static async deleteWaiter(id) {
        return prisma.waiters.update({
            where: { id: parseInt(id) },
            data: { is_active: false }
        });
    }
}

module.exports = Waiter;