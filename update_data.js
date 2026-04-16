const fs = require('fs');

const cleanData = fs.readFileSync('clean_data.txt', 'utf8');

let dataJs = fs.readFileSync('data.js', 'utf8');

// The new STATE_DEFAULTS to add to CITY_DATA
const extraCityData = `  "Bihar": { "s": "Bihar", "lat": 25.0961, "lng": 85.3131 },
  "Gujarat": { "s": "Gujarat", "lat": 22.2587, "lng": 71.1924 },
  "Maharashtra": { "s": "Maharashtra", "lat": 19.7515, "lng": 75.7139 },
  "Ahmedabad": { "s": "Gujarat", "lat": 23.0225, "lng": 72.5714 },
  "Sanand": { "s": "Gujarat", "lat": 22.9806, "lng": 72.3780 },
  "Dholka": { "s": "Gujarat", "lat": 22.7212, "lng": 72.4649 },
  "Bharuch": { "s": "Gujarat", "lat": 21.7051, "lng": 72.9959 },
  "Vadodara": { "s": "Gujarat", "lat": 22.3072, "lng": 73.1812 },
  "Surat": { "s": "Gujarat", "lat": 21.1702, "lng": 72.8311 },
  "Mehsana": { "s": "Gujarat", "lat": 23.5880, "lng": 72.3693 },
  "Mundra": { "s": "Gujarat", "lat": 22.8465, "lng": 69.7247 },
  "Rajkot": { "s": "Gujarat", "lat": 22.3039, "lng": 70.8022 },
  "Bhavnagar": { "s": "Gujarat", "lat": 21.7645, "lng": 72.1519 },
  "Gandhinagar": { "s": "Gujarat", "lat": 23.2156, "lng": 72.6369 },
  "Jamnagar": { "s": "Gujarat", "lat": 22.4707, "lng": 70.0577 },
  "Morbi": { "s": "Gujarat", "lat": 22.8120, "lng": 70.8320 },
  "Anand": { "s": "Gujarat", "lat": 22.5645, "lng": 72.9289 },
  "Vapi": { "s": "Gujarat", "lat": 20.3705, "lng": 72.9069 },
  "Panchmahal": { "s": "Gujarat", "lat": 22.9327, "lng": 73.5415 },
  "Banaskantha": { "s": "Gujarat", "lat": 24.3|40, "lng": 71.7621 },
  "Junagadh": { "s": "Gujarat", "lat": 21.5222, "lng": 70.4579 },
  // Adding state fallbacks inside CITY_DATA to work organically with line 234 fallback logic -> \`const cd = CITY_DATA[city] || {s:"Tamil Nadu",lat:13.0827,lng:80.2707};\``; // Wait, if the city is not there, we can just replace the logic in the script

const newCityDataStr = `"Hyderabad": {
    "s": "Telangana",
    "lat": 17.3850,
    "lng": 78.4867
  },
${extraCityData}`;

dataJs = dataJs.replace(/"Hyderabad": \{\s*"s": "Telangana",\s*"lat": 17\.3850,\s*"lng": 78\.4867\s*\}/, newCityDataStr);

const regexRawData = /const RAW_DATA = \`[\s\S]*?\`;/;
dataJs = dataJs.replace(regexRawData, "const RAW_DATA = `" + cleanData + "`;");

// We also should fix the fallback line in data.js to use the state fallback if the state is found somehow.
// Wait, city goes to CITY_DATA. If city is exactly "Maharashtra", then CITY_DATA["Maharashtra"] will be hit, which we just added. That's perfect.
// If it misses CITY_DATA, it defaults to Tamil Nadu. That's fine since we provided city == "Maharashtra" for all MAHARASHTRA PDFs.

fs.writeFileSync('data.js', dataJs);
console.log("data.js successfully built!");
