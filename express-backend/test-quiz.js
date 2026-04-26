// Simple test script to verify quiz endpoints
import fetch from 'node-fetch';

const BASE_URL = 'http://localhost:3000';

async function testQuizEndpoints() {
  console.log('🧪 Testing Quiz Endpoints...\n');

  try {
    // Test 1: Health check
    console.log('1️⃣ Testing health endpoint...');
    const healthResponse = await fetch(`${BASE_URL}/health`);
    const healthData = await healthResponse.json();
    console.log('✅ Health check:', healthData);
    console.log('');

    // Test 2: Quiz routes test
    console.log('2️⃣ Testing quiz routes test endpoint...');
    const testResponse = await fetch(`${BASE_URL}/api/quiz/test`);
    const testData = await testResponse.json();
    console.log('✅ Quiz routes test:', testData);
    console.log('');

    // Test 3: Fallback quiz generation (no API key required)
    console.log('3️⃣ Testing fallback quiz generation...');
    const fallbackResponse = await fetch(`${BASE_URL}/api/quiz/generate-quiz-fallback`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ topic: 'HTML Fundamentals' }),
    });
    const fallbackData = await fallbackResponse.json();
    console.log('✅ Fallback quiz generation:', {
      questionsCount: fallbackData.questions?.length || 0,
      note: fallbackData.note,
      firstQuestion: fallbackData.questions?.[0]?.question
    });
    console.log('');

    // Test 4: AI quiz generation (requires GEMINI_API_KEY)
    console.log('4️⃣ Testing AI quiz generation...');
    const aiResponse = await fetch(`${BASE_URL}/api/quiz/generate-quiz`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ topic: 'HTML Fundamentals' }),
    });
    
    if (aiResponse.ok) {
      const aiData = await aiResponse.json();
      console.log('✅ AI quiz generation:', {
        questionsCount: aiData.questions?.length || 0,
        firstQuestion: aiData.questions?.[0]?.question
      });
    } else {
      const errorData = await aiResponse.json();
      console.log('⚠️ AI quiz generation failed:', errorData.error);
      console.log('💡 This is expected if GEMINI_API_KEY is not set');
    }

    console.log('\n🎉 All tests completed!');
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
    console.log('\n💡 Make sure the backend server is running on port 3000');
    console.log('💡 Run: cd express-backend && npm run dev');
  }
}

// Run the tests
testQuizEndpoints();

