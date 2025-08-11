require('dotenv').config();
const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');

const app = express();

// CORS
app.use(cors({
    origin: ['http://localhost:3000', 'https://your-domain.com'],
    credentials: true
}));

app.use(express.json());
app.use(cookieParser());

// Test endpoint
app.get('/api/test', (req, res) => {
    res.json({ message: 'Server radi!', timestamp: new Date().toISOString() });
});

// Simple login endpoint
app.post('/api/login', (req, res) => {
    const { username, password } = req.body;
    
    console.log('Login attempt:', { username, password });
    
    if (username === 'admin' && password === 'test1234') {
        res.json({
            user: {
                id: 4,
                username: 'admin',
                name: 'Admin',
                role: 'admin'
            }
        });
    } else {
        res.status(401).json({ error: 'Invalid credentials' });
    }
});

const port = 3003;
app.listen(port, () => {
    console.log(`🚀 Test server running on port ${port}`);
}); 