'use client';

import { useState } from 'react';

export default function TestChat() {
  const [response, setResponse] = useState('');
  const [logs, setLogs] = useState<string[]>([]);

  const addLog = (msg: string) => {
    setLogs(prev => [...prev, msg]);
    console.log(msg);
  };

  const testStream = async () => {
    setResponse('');
    setLogs([]);
    addLog('Starting test...');

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [{ role: 'user', content: 'Say hello' }],
          model: 'google/gemini-2.0-flash-exp:free',
        }),
      });

      addLog(`Status: ${res.status}`);
      addLog(`Headers: ${JSON.stringify(Object.fromEntries(res.headers.entries()))}`);

      if (!res.body) {
        addLog('❌ No response body');
        return;
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      let content = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) {
          addLog('✅ Stream done');
          break;
        }

        const chunk = decoder.decode(value, { stream: true });
        addLog(`📦 Chunk (${chunk.length} bytes): ${chunk.substring(0, 100)}`);
        buffer += chunk;
        
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          if (!line.trim()) continue;
          addLog(`📄 Line: ${line.substring(0, 100)}`);
          
          // Try parsing
          if (line.startsWith('0:')) {
            try {
              const data = JSON.parse(line.slice(2));
              addLog(`✓ Parsed: ${JSON.stringify(data).substring(0, 100)}`);
              if (data.type === 'text-delta') {
                content += data.textDelta;
                setResponse(content);
              }
            } catch (e: any) {
              addLog(`❌ Parse error: ${e.message}`);
            }
          }
        }
      }

      addLog(`Final content length: ${content.length}`);
    } catch (error: any) {
      addLog(`❌ Error: ${error.message}`);
    }
  };

  return (
    <div className="p-8 bg-black text-white min-h-screen">
      <h1 className="text-2xl mb-4">Stream Test</h1>
      
      <button
        onClick={testStream}
        className="px-4 py-2 bg-blue-600 rounded mb-4"
      >
        Test Stream
      </button>

      <div className="mb-4">
        <h2 className="text-xl mb-2">Response:</h2>
        <div className="bg-gray-800 p-4 rounded">
          {response || 'No response yet'}
        </div>
      </div>

      <div>
        <h2 className="text-xl mb-2">Logs:</h2>
        <div className="bg-gray-800 p-4 rounded font-mono text-xs space-y-1 max-h-96 overflow-y-auto">
          {logs.map((log, i) => (
            <div key={i}>{log}</div>
          ))}
        </div>
      </div>
    </div>
  );
}
