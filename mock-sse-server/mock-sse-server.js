const http = require('http');

const PORT = process.env.PORT || 4000;

// Test events to stream sequentially
const eventsSequence = [
  // under threshold (error rate < 5.0)
  {
    source: 'checkout-api',
    metric: 'error_rate',
    value: 4.0
  },
  // exceeds threshold (should trigger alert)
  {
    source: 'checkout-api',
    metric: 'error_rate',
    value: 7.5
  },
  // queue depth rule match, quiet alert
  {
    source: 'payment-worker',
    metric: 'queue_depth',
    value: 12.0
  },
  // different metric, no trigger
  {
    source: 'checkout-api',
    metric: 'latency_ms',
    value: 350.0
  },
  // triggers threshold but happens inside cooldown window (suppressed)
  {
    source: 'checkout-api',
    metric: 'error_rate',
    value: 8.2
  },
  // invalid payload: missing metric field
  {
    source: 'auth-service',
    value: 99.0
  },
  // invalid payload: value isn't a number
  {
    source: 'checkout-api',
    metric: 'error_rate',
    value: 'NOT_A_NUMBER'
  },
  // matches metric but has no source rule (should trigger rule-wide)
  {
    source: 'database-cluster',
    metric: 'cpu_utilization',
    value: 92.5
  },
  // standard low-priority metrics
  {
    source: 'checkout-api',
    metric: 'request_count',
    value: 1500
  }
];

let eventIdCounter = 1;

const server = http.createServer((req, res) => {
  // CORS Headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  if (req.url === '/events') {
    // Write SSE Headers
    res.writeHead(200, {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive'
    });

    console.log(`[SSE] Client connected from ${req.socket.remoteAddress}`);

    let index = 0;

    const intervalId = setInterval(() => {
      const baseEvent = eventsSequence[index];
      index = (index + 1) % eventsSequence.length;

      let payloadString = '';
      
      // Introduce an occasional raw string that is malformed JSON to test robustness
      if (Math.random() < 0.05) {
        payloadString = "{invalid-json-structure-here";
      } else {
        const eventObj = {
          id: `evt-${String(eventIdCounter++).padStart(3, '0')}`,
          timestamp: new Date().toISOString(),
          ...baseEvent
        };
        payloadString = JSON.stringify(eventObj);
      }

      res.write(`data: ${payloadString}\n\n`);
      console.log(`[SSE] Sent: ${payloadString}`);
    }, 3000);

    req.on('close', () => {
      clearInterval(intervalId);
      console.log('[SSE] Client disconnected');
    });

  } else {
    res.writeHead(404, { 'Content-Type': 'text/plain' });
    res.end('Not Found. Please connect to /events for SSE.');
  }
});

server.listen(PORT, () => {
  console.log(`[SSE Server] Listening on http://localhost:${PORT}`);
  console.log(`[SSE Server] Stream active at http://localhost:${PORT}/events`);
});
