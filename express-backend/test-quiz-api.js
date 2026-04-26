// Test script for quiz generation API
import fetch from 'node-fetch';

async function testQuizGeneration() {
  const url = 'http://localhost:3000/api/quiz/generate-quiz';
  const payload = {
    topic: 'HTML Fundamentals',
    count: 3,
    type: 'multiple-choice'
  };

  try {
    console.log('🧪 Testing quiz generation...');
    console.log('📤 Sending request to:', url);
    console.log('📦 Payload:', JSON.stringify(payload, null, 2));
    
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload)
    });

    console.log('📥 Response status:', response.status);
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error('❌ Request failed:', errorText);
      return;
    }

    const result = await response.json();
    console.log('✅ Quiz generation successful!');
    console.log('📋 Generated questions:', JSON.stringify(result, null, 2));
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
  }
}

// Run the test
testQuizGeneration();
