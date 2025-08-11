const axios = require('axios');

async function testAPI() {
    try {
        console.log('🧪 Testing API endpoints...');
        
        // Test 1: Check if server is responding
        console.log('1. Testing server response...');
        const response = await axios.get('http://localhost:3003/api/menu');
        console.log('✅ Server is responding');
        
        // Test 2: Test super admin login
        console.log('2. Testing super admin login...');
        const loginResponse = await axios.post('http://localhost:3003/api/admin/login', {
            username: 'superadmin',
            password: 'superadmin123'
        }, {
            withCredentials: true
        });
        console.log('✅ Login successful:', loginResponse.data);
        
        // Test 3: Test getting cafes (should fail without auth)
        console.log('3. Testing cafes endpoint without auth...');
        try {
            await axios.get('http://localhost:3003/api/admin/cafes');
        } catch (error) {
            console.log('✅ Correctly blocked without auth:', error.response?.status);
        }
        
        // Test 4: Test with auth
        console.log('4. Testing cafes endpoint with auth...');
        const cookies = loginResponse.headers['set-cookie'];
        if (cookies) {
            const cafesResponse = await axios.get('http://localhost:3003/api/admin/cafes', {
                headers: {
                    'Cookie': cookies.join('; ')
                }
            });
            console.log('✅ Cafes endpoint works:', cafesResponse.data);
        }
        
    } catch (error) {
        console.error('❌ Error:');
        console.error('Status:', error.response?.status);
        console.error('Data:', error.response?.data);
        console.error('Error:', error.message);
    }
}

testAPI(); 