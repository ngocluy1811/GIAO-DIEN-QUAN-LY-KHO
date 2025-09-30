// Test script để debug login
async function testLogin() {
    console.log('🔐 Testing login...');
    
    try {
        const response = await fetch('http://localhost:5187/api/auth/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                username: 'admin',
                password: 'admin123'
            })
        });
        
        console.log('📥 Response status:', response.status);
        console.log('📥 Response headers:', [...response.headers.entries()]);
        
        const data = await response.json();
        console.log('📥 Response data:', data);
        
        if (data.success) {
            console.log('✅ Login successful!');
        } else {
            console.log('❌ Login failed:', data.message);
        }
        
    } catch (error) {
        console.error('💥 Error:', error);
    }
}

// Chạy test
testLogin();
