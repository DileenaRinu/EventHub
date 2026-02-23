const http = require('http');

console.log('Testing connectivity to http://localhost:5000...');

const req = http.request({
    hostname: 'localhost',
    port: 5000,
    path: '/',
    method: 'GET',
    timeout: 5000
}, (res) => {
    console.log(`Success! Status Code: ${res.statusCode}`);
});

req.on('error', (e) => {
    console.error(`Connection failed: ${e.message}`);
    process.exit(1);
});

req.on('timeout', () => {
    console.error('Connection timed out');
    req.destroy();
    process.exit(1);
});

req.end();
