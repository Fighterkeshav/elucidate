// Test script to see what the API returns
const fetch = require('node-fetch');

async function testAPI() {
  console.log('Testing API...\n');
  
  const response = await fetch('http://localhost:5173/api/chat', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      messages: [
        { role: 'user', content: 'Say hello' }
      ],
      model: 'anthropic.claude-haiku-4-5-20251001-v1:0'
    }),
  });

  console.log('Status:', response.status);
  console.log('Headers:', Object.fromEntries(response.headers.entries()));
  console.log('\nResponse body:');
  
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  
  let chunkCount = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    
    chunkCount++;
    const chunk = decoder.decode(value, { stream: true });
    console.log(`\n=== Chunk ${chunkCount} ===`);
    console.log(chunk);
    console.log('=== End Chunk ===');
  }
  
  console.log(`\nTotal chunks: ${chunkCount}`);
}

testAPI().catch(console.error);
