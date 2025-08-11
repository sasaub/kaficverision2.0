require('dotenv').config();

// Set DATABASE_URL if not found
if (!process.env.DATABASE_URL) {
    process.env.DATABASE_URL = "mysql://root:@localhost:3306/cafe_ordering";
}

const express = require('express');
const cors = require('cors');
const http = require('http');
const socketIo = require('socket.io');
const cookieParser = require('cookie-parser');
const {PrismaClient} = require('./generated/prisma');
const {initializeSocket} = require("./sockets/sockets");
const routes = require("./routes/routes");

const prisma = new PrismaClient();
const app = express();
const server = http.createServer(app);

// CORS configuration for production
const allowedOrigins = [
    process.env.FRONTEND_URL,
    'http://localhost:3000',
    'https://your-frontend-domain.onrender.com', // Replace with your actual frontend URL
    'https://your-domain.com'
].filter(Boolean);

const io = socketIo(server, {
  cors: {
        origin: function (origin, callback) {
            if (!origin || allowedOrigins.includes(origin)) {
                callback(null, true);
            } else {
                callback(new Error('Not allowed by CORS'));
            }
        },
        credentials: true,
    },
});

/* ---------- middleware ---------- */
app.use(cors({
    origin: function (origin, callback) {
        if (!origin || allowedOrigins.includes(origin)) {
            callback(null, true);
        } else {
            callback(new Error('Not allowed by CORS'));
        }
    },
    credentials: true
}));
app.use(express.json());
app.use(cookieParser());
app.set('trust proxy', true);

/* ---------- REST routes ---------- */
app.use('/api', routes(io));

/* ---------- Socket.IO initialization ---------- */
initializeSocket(io);

/* ---------- central error handler ---------- */
app.use((err, _req, res, _next) => {
    console.error(err);
    res.status(500).json({error: 'Internal server error'});
});

/* ---------- boot strap ---------- */
async function start() {
    console.log('Syncing database schema with Prisma...');
    const port = process.env.PORT || 3003;
    server.listen(port, () => console.log(`🚀 API + WS on ${port}`));
}

if (require.main === module) start();

// Graceful shutdown for Prisma
process.on('SIGTERM', async () => {
    console.log('Shutting down server...');
    await prisma.$disconnect();
    server.close(() => {
        console.log('Server closed');
        process.exit(0);
    });
});

module.exports = {app, io, prisma};