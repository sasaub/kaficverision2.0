const axios = require('axios');

const BASE_URL = 'http://localhost:3003';

async function testAdminGlobalStats() {
  try {
    console.log('🧪 Testing Admin Global Statistics...\n');

    // 1. Login as admin
    console.log('1. Logging in as admin...');
    const loginResponse = await axios.post(`${BASE_URL}/api/login`, {
      username: 'admin',
      password: 'test1234'
    });

    const token = loginResponse.data.user;
    console.log('✅ Admin login successful');

    // 2. Get admin global statistics
    console.log('\n2. Fetching admin global statistics...');
    const statsResponse = await axios.get(`${BASE_URL}/api/admin/global-statistics`, {
      headers: {
        'Authorization': `Bearer ${token.id}` // Using user ID as token for testing
      }
    });

    console.log('✅ Admin global statistics fetched successfully');
    console.log('📊 Statistics:', JSON.stringify(statsResponse.data, null, 2));

    // 3. Test waiter login and reset stats
    console.log('\n3. Testing waiter stats reset...');
    const waiterLoginResponse = await axios.post(`${BASE_URL}/api/login`, {
      username: 'konobar1',
      password: 'test1234'
    });

    const waiterToken = waiterLoginResponse.data.user;
    console.log('✅ Waiter login successful');

    // 4. Reset waiter stats (this should copy data to admin global stats)
    console.log('\n4. Resetting waiter statistics...');
    const resetResponse = await axios.post(`${BASE_URL}/api/waiter-reset-stats`, {}, {
      headers: {
        'Authorization': `Bearer ${waiterToken.id}`
      }
    });

    console.log('✅ Waiter stats reset successful');
    console.log('📊 Reset result:', JSON.stringify(resetResponse.data, null, 2));

    // 5. Check admin global stats again
    console.log('\n5. Checking admin global stats after reset...');
    const updatedStatsResponse = await axios.get(`${BASE_URL}/api/admin/global-statistics`, {
      headers: {
        'Authorization': `Bearer ${token.id}`
      }
    });

    console.log('✅ Updated admin global statistics:');
    console.log('📊 Updated stats:', JSON.stringify(updatedStatsResponse.data, null, 2));

    console.log('\n🎉 All tests completed successfully!');

  } catch (error) {
    console.error('❌ Test failed:', error.response?.data || error.message);
  }
}

testAdminGlobalStats(); 