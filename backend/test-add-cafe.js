// Set environment variable for Prisma
process.env.DATABASE_URL = "mysql://root:@localhost:3306/cafe_ordering";

const axios = require('axios');

async function testAddCafe() {
    try {
        console.log('🧪 Testing Add Cafe...');
        
        // First login as super admin
        const loginResponse = await axios.post('http://localhost:3003/api/admin/login', {
            username: 'superadmin',
            password: 'superadmin123'
        }, {
            withCredentials: true
        });
        
        console.log('✅ Login successful!');
        
        // Get cookies from login response
        const cookies = loginResponse.headers['set-cookie'];
        if (!cookies) {
            console.error('❌ No cookies received from login');
            return;
        }
        
        // Test adding a cafe
        const cafeData = {
            name: 'Test Cafe',
            description: 'A test cafe for testing',
            address: 'Test Address 123',
            phone: '+381123456789',
            email: 'test@cafe.com'
        };
        
        console.log('📝 Adding cafe:', cafeData);
        
        const addCafeResponse = await axios.post('http://localhost:3003/api/admin/cafes', cafeData, {
            headers: {
                'Cookie': cookies.join('; ')
            }
        });
        
        console.log('✅ Cafe added successfully!');
        console.log('Response:', addCafeResponse.data);
        
        // Test getting all cafes
        const cafesResponse = await axios.get('http://localhost:3003/api/admin/cafes', {
            headers: {
                'Cookie': cookies.join('; ')
            }
        });
        
        console.log('📋 All cafes:', cafesResponse.data);
        
    } catch (error) {
        console.error('❌ Error:');
        console.error('Status:', error.response?.status);
        console.error('Data:', error.response?.data);
        console.error('Error:', error.message);
    }
}

testAddCafe(); 