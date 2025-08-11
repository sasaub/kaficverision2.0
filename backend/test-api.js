const axios = require('axios');

async function testAPI() {
    const baseURL = 'http://localhost:3003';
    
    try {
        console.log('🔍 Testiram /api/menu endpoint...');
        const menuResponse = await axios.get(`${baseURL}/api/menu`);
        console.log('✅ Menu endpoint radi:', menuResponse.data);
        
    } catch (error) {
        console.error('❌ Menu endpoint greška:', error.response?.data || error.message);
    }

    try {
        console.log('\n🔍 Testiram /api/login endpoint...');
        const loginResponse = await axios.post(`${baseURL}/api/login`, {
            username: 'admin',
            password: 'test1234'
        });
        console.log('✅ Login endpoint radi:', loginResponse.data);
        
    } catch (error) {
        console.error('❌ Login endpoint greška:', error.response?.data || error.message);
    }

    try {
        console.log('\n🔍 Testiram /api/statistics endpoint (bez auth)...');
        const statsResponse = await axios.get(`${baseURL}/api/statistics`);
        console.log('✅ Statistics endpoint radi:', statsResponse.data);
        
    } catch (error) {
        console.error('❌ Statistics endpoint greška:', error.response?.data || error.message);
    }
}

testAPI(); 