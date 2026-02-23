const http = require('http');

http.get('http://localhost:5000/api/services', (res) => {
    let data = '';
    res.on('data', (chunk) => { data += chunk; });
    res.on('end', () => {
        try {
            const services = JSON.parse(data);
            const cake = services.find(s => s.type === 'cake');
            console.log('API Cake Flavors structure:');
            if (cake && cake.customization && cake.customization.flavors) {
                console.log(JSON.stringify(cake.customization.flavors, null, 2));
            } else {
                console.log('Cake flavors not found in API response');
            }
        } catch (e) {
            console.error('Error parsing JSON:', e.message);
        }
    });
}).on('error', (err) => {
    console.error('API Error:', err.message);
});
