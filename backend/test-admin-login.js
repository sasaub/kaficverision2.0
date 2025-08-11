const axios = require('axios');

async function testAdminLogin() {
    const baseURL = 'http://localhost:3003';
    
    try {
        console.log('🔐 Testiram admin login...');
        
        const response = await axios.post(`${baseURL}/api/login`, {
            username: 'admin',
            password: 'test1234'
        }, {
            withCredentials: true
        });

        console.log('✅ Admin login uspešan!');
        console.log('👤 Korisnik:', response.data.user);
        
        // Testiraj admin endpoint
        console.log('\n🔍 Testiram admin endpoint...');
        
        const adminResponse = await axios.get(`${baseURL}/api/statistics`, {
            withCredentials: true,
            headers: {
                Cookie: `token=${response.data.token || 'test'}`
            }
        });

        console.log('✅ Admin endpoint radi!');
        console.log('📊 Statistike:', adminResponse.data);

    } catch (error) {
        console.error('❌ Greška:', error.response?.data || error.message);
        
        if (error.response?.status === 401) {
            console.log('💡 Problem sa autentifikacijom. Proveri:');
            console.log('1. Da li je lozinka ispravna');
            console.log('2. Da li admin korisnik ima role: "admin"');
        }
    }
}

testAdminLogin(); 