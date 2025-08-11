const axios = require('axios');

async function testSimpleEndpoint() {
    const baseURL = 'http://localhost:3003';
    
    try {
        console.log('🔍 Testiram osnovni endpoint...');
        
        // Testiraj health check
        const healthResponse = await axios.get(`${baseURL}/api/health`);
        console.log('✅ Health endpoint radi:', healthResponse.data);

    } catch (error) {
        console.error('❌ Health endpoint greška:', error.response?.data || error.message);
    }

    try {
        console.log('\n🔍 Testiram login endpoint...');
        
        const response = await axios.post(`${baseURL}/api/login`, {
            username: 'konobar1',
            password: 'test1234'
        }, {
            withCredentials: true
        });

        console.log('✅ Login endpoint radi!');
        console.log('👤 Korisnik:', response.data.user);

    } catch (error) {
        console.error('❌ Login endpoint greška:', error.response?.data || error.message);
    }
}

testSimpleEndpoint(); 