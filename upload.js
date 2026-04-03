const fs = require('fs');
const https = require('https');
const querystring = require('querystring');

const serverJs = fs.readFileSync('server.js', 'utf8');
const apiJs = fs.readFileSync('api/get-ntp-time.js', 'utf8');

const content = `// ================== server.js ==================\n${serverJs}\n\n// ================== api/get-ntp-time.js ==================\n${apiJs}`;

const postData = querystring.stringify({
    content: content,
    lexer: 'javascript',
    format: 'url'
});

const options = {
    hostname: 'dpaste.com',
    path: '/api/',
    method: 'POST',
    headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'Content-Length': Buffer.byteLength(postData)
    }
};

const req = https.request(options, (res) => {
    let data = '';
    res.on('data', (chunk) => { data += chunk; });
    res.on('end', () => { console.log('SHARE URL: ' + data.trim()); });
});

req.on('error', (e) => { console.error('Error: ' + e.message); });
req.write(postData);
req.end();
