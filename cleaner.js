const fs = require('fs');

let input = fs.readFileSync('new_data.txt', 'utf8').split('\n');
let clean = [];
let idx = 1;

for(let line of input) {
    if(!line) continue;
    let parts = line.split('|');
    if(parts.length < 5) continue;
    let name = parts[1];
    let city = parts[2];
    let phone = parts[3];
    let email = parts[4];
    
    // Filter out bad names
    if(name.length < 4 || name.match(/^[0-9]+$/)) continue;
    if(name.startsWith('dt:') || name.startsWith('Dated') || name.startsWith('-----') || name.startsWith('List of')) continue;
    if(name.includes('Break')) continue;
    
    // clean email and phone
    email = email.replace(/[0-9]{10}$/, ''); // sometimes phone at end of email
    if(email.startsWith('2023') || email.startsWith('28-02-2026') || email.startsWith('31-05-2024')) {
        email = email.replace(/^[0-9\-]+/, '');
    }
    
    clean.push(`${idx++}|${name}|${city}|${phone}|${email}`);
}

fs.writeFileSync('clean_data.txt', clean.join('\n'));
console.log("Clean items:", clean.length);

