const fetch = require('node-fetch');

async function testGlobalStatsAPI() {
  try {
    console.log('=== Testing Global Stats API ===');
    
    // First, login as admin to get a token
    const loginResponse = await fetch('http://localhost:3003/api/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        username: 'admin',
        password: 'test1234'
      })
    });

    if (!loginResponse.ok) {
      console.log('❌ Login failed');
      const loginError = await loginResponse.text();
      console.log('Login error:', loginError);
      return;
    }

    const loginData = await loginResponse.json();
    console.log('✅ Login successful');

    // Get cookies from login response
    const cookies = loginResponse.headers.get('set-cookie');
    console.log('Cookies:', cookies);

    // Test global stats API
    const globalStatsResponse = await fetch('http://localhost:3003/api/admin/global-statistics', {
      method: 'GET',
      headers: {
        'Cookie': cookies,
        'Content-Type': 'application/json',
      }
    });

    console.log('Global stats response status:', globalStatsResponse.status);
    
    if (globalStatsResponse.ok) {
      const globalStatsData = await globalStatsResponse.json();
      console.log('✅ Global stats API response:');
      console.log(JSON.stringify(globalStatsData, null, 2));
      
      // Check if the response has the expected structure
      if (globalStatsData.overallStats && globalStatsData.waiterStats) {
        console.log('✅ Response has correct structure');
        console.log('Overall stats:', globalStatsData.overallStats);
        console.log('Waiter stats count:', globalStatsData.waiterStats.length);
        console.log('Product stats count:', globalStatsData.productStats.length);
      } else {
        console.log('❌ Response missing expected structure');
      }
    } else {
      console.log('❌ Global stats API failed');
      const errorText = await globalStatsResponse.text();
      console.log('Error:', errorText);
    }

  } catch (error) {
    console.error('Error testing API:', error);
  }
}

testGlobalStatsAPI(); 