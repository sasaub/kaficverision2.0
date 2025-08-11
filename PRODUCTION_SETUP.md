# 🚀 PRODUCTION SETUP & MULTI-TENANT ARCHITECTURE

## 📋 **PROBLEMI ZA PRODUKCIJU**

### **1. Environment Variables**
```bash
# Nedostaju .env fajlovi
# Treba kreirati:
backend/.env
frontend/.env
```

**Backend .env:**
```env
DATABASE_URL="mysql://user:password@host:port/database"
JWT_SECRET="your-super-secret-key"
NODE_ENV="production"
FRONTEND_URL="https://your-domain.com"
PORT=3003
```

**Frontend .env:**
```env
REACT_APP_API_URL="https://your-domain.com:3003"
```

### **2. Cookie Security Problem**
```javascript
// backend/models/Auth.js - linija 58
res.cookie('token', token, {
    httpOnly: true,
    secure: true,  // ← Problem u produkciji bez HTTPS
    sameSite: 'None',
    maxAge: 24 * 60 * 60 * 1000,
    path: '/',
});
```

**Ispravka:**
```javascript
res.cookie('token', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production', // Dinamički
    sameSite: process.env.NODE_ENV === 'production' ? 'None' : 'Lax',
    maxAge: 24 * 60 * 60 * 1000,
    path: '/',
});
```

### **3. CORS Configuration**
```javascript
// backend/server.js - linija 21
app.use(cors({origin: process.env.FRONTEND_URL || 'http://localhost:3000', credentials: true}));
```

**Ispravka:**
```javascript
const allowedOrigins = [
    process.env.FRONTEND_URL,
    'http://localhost:3000',
    'https://your-domain.com'
].filter(Boolean);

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
```

### **4. Database Schema Issues**
```prisma
// backend/prisma/schema.prisma - linija 15
createdAt   DateTime?     @default(now()) @map("created_at") @db.Timestamptz(6)
```

**Problem:** `@db.Timestamptz(6)` nije podržan u MySQL-u.

**Ispravka:**
```prisma
createdAt   DateTime?     @default(now()) @map("created_at")
```

---

## 🏗️ **MULTI-TENANT ARHITEKTURA**

### **1. Database Schema za Multi-Tenant**

```prisma
// Dodaj u schema.prisma
model cafes {
  id          Int       @id @default(autoincrement())
  name        String    @db.VarChar(100)
  description String?
  address     String?
  phone       String?
  email       String?
  is_active   Boolean   @default(true)
  created_at  DateTime  @default(now())
  updated_at  DateTime  @updatedAt
  
  // Relations
  menu_items  menu_items[]
  orders      orders[]
  tables      tables[]
  waiters     waiters[]
  
  @@map("cafes")
}

// Modifikuj postojeće tabele
model menu_items {
  id          Int       @id @default(autoincrement())
  cafe_id     Int       // Dodaj
  name        String    @db.VarChar(100)
  category    String    @db.VarChar(50)
  price       Decimal   @db.Decimal(10, 2)
  description String?
  stock       Int?      @default(0)
  available   Boolean?  @default(true)
  created_at  DateTime  @default(now())
  updated_at  DateTime  @updatedAt
  
  // Relations
  cafe        cafes     @relation(fields: [cafe_id], references: [id])
  order_items order_items[]
  
  @@unique([cafe_id, name]) // Unique per cafe
  @@map("menu_items")
}

model orders {
  id           Int           @id @default(autoincrement())
  cafe_id      Int           // Dodaj
  table_id     Int
  order_number Int
  total_price  Decimal       @db.Decimal(10, 2)
  status       String?       @default("pending")
  waiter_id    Int?
  created_at   DateTime      @default(now())
  updated_at   DateTime      @updatedAt
  
  // Relations
  cafe         cafes         @relation(fields: [cafe_id], references: [id])
  table        tables        @relation(fields: [table_id], references: [id])
  waiter       waiters?      @relation(fields: [waiter_id], references: [id])
  order_items  order_items[]
  
  @@unique([cafe_id, order_number]) // Unique per cafe
}

model tables {
  id                  Int       @id @default(autoincrement())
  cafe_id             Int       // Dodaj
  table_number        Int
  qr_code             String    @unique @db.VarChar(100)
  location            String?   @default("indoor")
  x_position          Int?      @default(0)
  y_position          Int?      @default(0)
  current_order_count Int?      @default(0)
  created_at          DateTime  @default(now())
  
  // Relations
  cafe                cafes     @relation(fields: [cafe_id], references: [id])
  orders              orders[]
  
  @@unique([cafe_id, table_number]) // Unique per cafe
}

model waiters {
  id               Int                 @id @default(autoincrement())
  cafe_id          Int                 // Dodaj
  username         String              @unique @db.VarChar(50)
  password         String              @db.VarChar(255)
  name             String              @db.VarChar(100)
  role             String?             @default("waiter")
  email            String?
  phone            String?
  is_active        Boolean             @default(true)
  created_at       DateTime            @default(now())
  
  // Relations
  cafe             cafes               @relation(fields: [cafe_id], references: [id])
  orders           orders[]
  waiter_statistics waiter_statistics[]
  
  @@unique([cafe_id, username]) // Unique per cafe
}
```

### **2. Authentication Middleware za Multi-Tenant**

```javascript
// backend/middleware/cafeAuth.js
const cafeAuth = (req, res, next) => {
    const cafeId = req.headers['x-cafe-id'] || req.query.cafeId;
    
    if (!cafeId) {
        return res.status(400).json({error: 'Cafe ID required'});
    }
    
    req.cafeId = parseInt(cafeId);
    next();
};

// Kombinuj sa postojećim Auth.authenticate()
const authenticateWithCafe = [Auth.authenticate(), cafeAuth];
```

### **3. API Routes za Multi-Tenant**

```javascript
// backend/routes/cafeRoutes.js
const express = require('express');
const router = express.Router();

// Cafe management
router.get('/cafes', Auth.authenticate(), async (req, res) => {
    // Lista svih kafića (za super admin)
});

router.post('/cafes', Auth.authenticate(), async (req, res) => {
    // Kreiranje novog kafića
});

router.get('/cafes/:id', Auth.authenticate(), async (req, res) => {
    // Detalji kafića
});

// Cafe-specific routes
router.get('/cafes/:cafeId/menu', async (req, res) => {
    // Meni za određeni kafić
});

router.get('/cafes/:cafeId/tables', async (req, res) => {
    // Stolovi za određeni kafić
});
```

### **4. Frontend Multi-Tenant Structure**

```javascript
// frontend/src/context/CafeContext.js
import React, {createContext, useContext, useState} from 'react';

const CafeContext = createContext();

export const useCafe = () => {
    const context = useContext(CafeContext);
    if (!context) {
        throw new Error('useCafe must be used within a CafeProvider');
    }
    return context;
};

export const CafeProvider = ({children}) => {
    const [currentCafe, setCurrentCafe] = useState(null);
    const [cafes, setCafes] = useState([]);

    const switchCafe = (cafeId) => {
        setCurrentCafe(cafes.find(cafe => cafe.id === cafeId));
    };

    const value = {
        currentCafe,
        cafes,
        switchCafe,
        setCafes
    };

    return (
        <CafeContext.Provider value={value}>
            {children}
        </CafeContext.Provider>
    );
};
```

---

## 🔧 **PRODUKCIJA CHECKLIST**

### **1. Environment Setup**
```bash
# Backend
cd backend
cp .env.example .env
# Popuni .env sa produkcijskim vrednostima

# Frontend  
cd frontend
cp .env.example .env
# Popuni .env sa produkcijskim vrednostima
```

### **2. Database Migration**
```bash
cd backend
npx prisma generate
npx prisma migrate deploy
npx prisma db seed
```

### **3. Build Process**
```bash
# Frontend
cd frontend
npm run build

# Backend
cd backend
npm install --production
```

### **4. PM2 Configuration**
```javascript
// ecosystem.config.js
module.exports = {
  apps: [{
    name: 'cafe-backend',
    script: 'server.js',
    cwd: './backend',
    env: {
      NODE_ENV: 'production',
      PORT: 3003
    }
  }, {
    name: 'cafe-frontend',
    script: 'serve',
    cwd: './frontend/build',
    env: {
      PORT: 3000
    }
  }]
};
```

---

## 🔒 **SECURITY IMPROVEMENTS**

### **1. Rate Limiting**
```javascript
// backend/middleware/rateLimit.js
const rateLimit = require('express-rate-limit');

const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // limit each IP to 100 requests per windowMs
    message: 'Too many requests from this IP'
});

app.use('/api/', limiter);
```

### **2. Helmet Security**
```javascript
// backend/server.js
const helmet = require('helmet');
app.use(helmet());
```

### **3. Input Validation**
```javascript
// backend/middleware/validation.js
const {body, validationResult} = require('express-validator');

const validateOrder = [
    body('table_id').isInt().withMessage('Table ID must be a number'),
    body('items').isArray().withMessage('Items must be an array'),
    body('total_price').isFloat().withMessage('Total price must be a number')
];
```

---

## 📊 **MONITORING & LOGGING**

### **1. Winston Logger**
```javascript
// backend/utils/logger.js
const winston = require('winston');

const logger = winston.createLogger({
    level: 'info',
    format: winston.format.json(),
    transports: [
        new winston.transports.File({filename: 'error.log', level: 'error'}),
        new winston.transports.File({filename: 'combined.log'})
    ]
});
```

### **2. Health Check Endpoint**
```javascript
// backend/routes/health.js
router.get('/health', (req, res) => {
    res.json({
        status: 'OK',
        timestamp: new Date().toISOString(),
        uptime: process.uptime()
    });
});
```

---

## 🐳 **DEPLOYMENT STRATEGY**

### **1. Docker Setup**
```dockerfile
# backend/Dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
EXPOSE 3003
CMD ["npm", "start"]
```

### **2. Nginx Configuration**
```nginx
# /etc/nginx/sites-available/cafe-ordering
server {
    listen 80;
    server_name your-domain.com;
    
    location / {
        proxy_pass http://localhost:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
    
    location /api {
        proxy_pass http://localhost:3003;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
    
    location /socket.io {
        proxy_pass http://localhost:3003;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
    }
}
```

---

## 🏢 **MULTI-TENANT DEPLOYMENT OPTIONS**

### **1. Single Application, Multiple Databases**
```javascript
// backend/config/database.js
const getDatabaseUrl = (cafeId) => {
    return `mysql://user:password@host:port/cafe_${cafeId}`;
};
```

### **2. Single Database, Cafe Filtering**
```javascript
// backend/models/BaseModel.js
class BaseModel {
    static async findByCafe(cafeId, options = {}) {
        return await this.findMany({
            where: { cafe_id: cafeId, ...options.where },
            ...options
        });
    }
}
```

### **3. Subdomain Approach**
```javascript
// backend/middleware/subdomain.js
const getCafeFromSubdomain = (req) => {
    const subdomain = req.headers.host.split('.')[0];
    return subdomain; // cafe1.yourdomain.com -> cafe1
};
```

---

## 📝 **IMPLEMENTATION STEPS**

### **Phase 1: Fix Production Issues**
1. ✅ Kreiraj `.env` fajlove
2. ✅ Ispravi cookie security
3. ✅ Konfiguriši CORS
4. ✅ Ispravi database schema
5. ✅ Testiraj admin panel

### **Phase 2: Multi-Tenant Foundation**
1. ✅ Dodaj `cafes` tabelu
2. ✅ Dodaj `cafe_id` u sve tabele
3. ✅ Kreiraj cafe middleware
4. ✅ Modifikuj API routes

### **Phase 3: Advanced Features**
1. ✅ Implementiraj super admin
2. ✅ Dodaj cafe management
3. ✅ Kreiraj user management
4. ✅ Implementiraj analytics

### **Phase 4: Production Deployment**
1. ✅ Setup monitoring
2. ✅ Konfiguriši security
3. ✅ Deploy sa Docker
4. ✅ Setup CI/CD

---

## 🎯 **RECOMMENDED APPROACH**

**Za najbolji multi-tenant setup, preporučujem:**

1. **Single Database + Cafe Filtering** - Najlakše za održavanje
2. **Subdomain Approach** - Najbolje za UX (cafe1.domain.com)
3. **Super Admin Dashboard** - Za upravljanje svim kafićima
4. **Cafe-Specific QR Codes** - Svaki kafić ima svoje QR kodove

**Ovo je kompletan plan za produkciju i multi-tenant arhitekturu. Počni sa environment varijablama i cookie security, pa postepeno implementiraj ostale funkcionalnosti.** 