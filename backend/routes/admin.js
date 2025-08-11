const express = require('express');
const router = express.Router();
const Cafe = require('../models/Cafe');
const Auth = require('../models/Auth');
const Waiter = require('../models/Waiter');

// Middleware za super admin autentifikaciju
const requireSuperAdmin = async (req, res, next) => {
    try {
        if (req.user.role !== 'superadmin') {
            return res.status(403).json({ error: 'Super admin access required' });
        }
        next();
    } catch (error) {
        res.status(500).json({ error: 'Authentication error' });
    }
};

// Super admin login
router.post('/login', async (req, res) => {
    try {
        const { username, password } = req.body;
        
        // Hardcoded super admin credentials (za test)
        if (username === 'superadmin' && password === 'superadmin123') {
            const token = Auth.generateToken({ 
                id: 999, 
                username: 'superadmin', 
                role: 'superadmin' 
            });
            
            res.cookie('token', token, {
                httpOnly: true,
                secure: process.env.NODE_ENV === 'production',
                sameSite: process.env.NODE_ENV === 'production' ? 'None' : 'Lax',
                maxAge: 24 * 60 * 60 * 1000,
                path: '/',
            });
            
            res.json({ 
                success: true, 
                user: { username: 'superadmin', role: 'superadmin' } 
            });
        } else {
            res.status(401).json({ error: 'Invalid credentials' });
        }
    } catch (error) {
        res.status(500).json({ error: 'Server error' });
    }
});

// Get all cafes
router.get('/cafes', Auth.authenticate(), requireSuperAdmin, async (req, res) => {
    try {
        const cafes = await Cafe.getCafesWithStats();
        res.json(cafes);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Create new cafe
router.post('/cafes', Auth.authenticate(), requireSuperAdmin, async (req, res) => {
    try {
        const cafeData = req.body;
        const cafe = await Cafe.createCafe(cafeData);
        res.status(201).json(cafe);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get cafe by ID
router.get('/cafes/:id', Auth.authenticate(), requireSuperAdmin, async (req, res) => {
    try {
        const cafe = await Cafe.getCafeById(req.params.id);
        if (!cafe) {
            return res.status(404).json({ error: 'Cafe not found' });
        }
        res.json(cafe);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Update cafe
router.put('/cafes/:id', Auth.authenticate(), requireSuperAdmin, async (req, res) => {
    try {
        const cafe = await Cafe.updateCafe(req.params.id, req.body);
        res.json(cafe);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Delete cafe (soft delete)
router.delete('/cafes/:id', Auth.authenticate(), requireSuperAdmin, async (req, res) => {
    try {
        await Cafe.deleteCafe(req.params.id);
        res.json({ message: 'Cafe deleted successfully' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get cafe statistics
router.get('/cafes/:id/stats', Auth.authenticate(), requireSuperAdmin, async (req, res) => {
    try {
        const stats = await Cafe.getCafeStats(req.params.id);
        res.json(stats);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ========== USER MANAGEMENT ==========

// Get all users
router.get('/users', Auth.authenticate(), requireSuperAdmin, async (req, res) => {
    try {
        const users = await Waiter.getAllWaiters();
        res.json(users);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Create new user
router.post('/users', Auth.authenticate(), requireSuperAdmin, async (req, res) => {
    try {
        const userData = req.body;
        const user = await Waiter.createWaiter(userData);
        res.status(201).json(user);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get user by ID
router.get('/users/:id', Auth.authenticate(), requireSuperAdmin, async (req, res) => {
    try {
        const user = await Waiter.getWaiterById(req.params.id);
        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }
        res.json(user);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Update user
router.put('/users/:id', Auth.authenticate(), requireSuperAdmin, async (req, res) => {
    try {
        const user = await Waiter.updateWaiter(req.params.id, req.body);
        res.json(user);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Delete user (soft delete)
router.delete('/users/:id', Auth.authenticate(), requireSuperAdmin, async (req, res) => {
    try {
        await Waiter.deleteWaiter(req.params.id);
        res.json({ message: 'User deleted successfully' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router; 