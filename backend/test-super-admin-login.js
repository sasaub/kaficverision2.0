const axios = require('axios');

async function testSuperAdminLogin() {
    try {
        console.log('🧪 Testing Super Admin Login...');
        
        const response = await axios.post('http://localhost:3003/api/admin/login', {
            username: 'superadmin',
            password: 'superadmin123'
        }, {
            withCredentials: true
        });
        
        console.log('✅ Login successful!');
        console.log('Response:', response.data);
        
        // Test if we can access protected route
        const cookies = response.headers['set-cookie'];
        if (cookies) {
            console.log('🍪 Cookies set:', cookies);
            
            // Test protected route
            const protectedResponse = await axios.get('http://localhost:3003/api/admin/cafes', {
                headers: {
                    'Cookie': cookies.join('; ')
                }
            });
            
            console.log('✅ Protected route accessible!');
            console.log('Cafes:', protectedResponse.data);
        }
        
    } catch (error) {
        console.error('❌ Login failed:');
        console.error('Status:', error.response?.status);
        console.error('Data:', error.response?.data);
        console.error('Error:', error.message);
    }
}

testSuperAdminLogin(); 