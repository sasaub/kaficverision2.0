const axios = require('axios');

async function testSimpleRequest() {
    try {
        console.log('🔍 Testiram jednostavan endpoint...');
        
        const response = await axios.get('http://localhost:3003/api/test');
        console.log('✅ Test endpoint radi:', response.data);
        
    } catch (error) {
        console.error('❌ Greška:', error.message);
        if (error.response) {
            console.error('Status:', error.response.status);
            console.error('Data:', error.response.data);
        }
    }
}

testSimpleRequest(); 