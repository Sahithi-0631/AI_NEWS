// =========================================================================
// Antigravity Finance - API Load Performance Benchmarker
// Simulates concurrent request pipelines and records average response latency.
// =========================================================================

const http = require('http');

const host = 'localhost';
const port = 3000;
const concurrentRequests = 50;
const endpoint = '/api/news?limit=2';

function makeRequest(index) {
  return new Promise((resolve) => {
    const start = Date.now();
    const options = {
      host,
      port,
      path: endpoint,
      method: 'GET',
      headers: {
        'x-user-id': 'b27e8d72-fcfa-45b7-8dbf-c0c53ad8d7a1'
      }
    };

    const req = http.request(options, (res) => {
      let body = '';
      res.on('data', (chunk) => body += chunk);
      res.on('end', () => {
        const latency = Date.now() - start;
        resolve({ index, success: res.statusCode === 200, latency });
      });
    });

    req.on('error', (err) => {
      resolve({ index, success: false, latency: Date.now() - start, error: err.message });
    });

    req.end();
  });
}

async function runBenchmark() {
  console.log(`[PERF TEST] Initiating local API load benchmark on http://${host}:${port}${endpoint}`);
  console.log(`[PERF TEST] Simulating ${concurrentRequests} concurrent query request pipelines...`);

  const startTime = Date.now();
  const promises = [];
  
  for (let i = 1; i <= concurrentRequests; i++) {
    promises.push(makeRequest(i));
  }

  const results = await Promise.all(promises);
  const totalDuration = Date.now() - startTime;

  const successfulRequests = results.filter(r => r.success);
  const failedRequests = results.filter(r => !r.success);

  const latencies = successfulRequests.map(r => r.latency);
  const avgLatency = latencies.reduce((sum, val) => sum + val, 0) / latencies.length || 0;
  const maxLatency = Math.max(...latencies, 0);
  const minLatency = Math.min(...latencies, 0);

  console.log('\n======================================================');
  console.log('                 BENCHMARK RESULTS                    ');
  console.log('======================================================');
  console.log(`Total Requests Sent : ${concurrentRequests}`);
  console.log(`Successful Resolves : ${successfulRequests.length}`);
  console.log(`Failed Exceptions   : ${failedRequests.length}`);
  console.log(`Total Duration      : ${totalDuration} ms`);
  console.log(`Average Latency     : ${avgLatency.toFixed(2)} ms`);
  console.log(`Min Latency         : ${minLatency} ms`);
  console.log(`Max Latency         : ${maxLatency} ms`);
  console.log(`Throughput          : ${(concurrentRequests / (totalDuration / 1000)).toFixed(2)} req/sec`);
  console.log('======================================================\n');
}

// Check if running server is active, otherwise prompt warning
const pingOptions = { host, port, path: '/api/categories', method: 'GET', timeout: 1000 };
const ping = http.request(pingOptions, (res) => {
  if (res.statusCode === 200) {
    runBenchmark();
  } else {
    console.error(`[PERF TEST ERROR]: Local server returned status ${res.statusCode}. Start server first!`);
  }
});
ping.on('error', () => {
  console.error('[PERF TEST ERROR]: Local server is offline. Please launch "node server.js" before running performance benchmarks.');
});
ping.end();
