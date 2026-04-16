$docxPath = (Get-ChildItem "c:\e waste\*.docx" | Select-Object -First 1).FullName
Add-Type -Assembly System.IO.Compression.FileSystem
$zip = [System.IO.Compression.ZipFile]::OpenRead($docxPath)
$entry = $zip.Entries | Where-Object { $_.Name -eq "document.xml" }
$reader = New-Object System.IO.StreamReader($entry.Open())
$content = $reader.ReadToEnd()
$reader.Close()
$zip.Dispose()

$clean = $content -replace '<[^>]+>',''
$clean = $clean -replace '\s+',' '
$clean = $clean.Trim()

# Known cities list
$cities = @("Nashik","New Delhi","Mumbai","Pune","Bengaluru","Warangal","Salem","Hyderabad","Nagpur","Kochi","Ahmedabad","Vadodara","Madurai","Coimbatore","Thiruvananthapuram","Kozhikode","Tiruppur","Chennai","Surat","Mysuru","Mangaluru","Hubballi")

# Build regex: match ID, company name (ending in Pvt Ltd), state+city, phone+email
# Pattern: (number) (company name ending in Pvt Ltd) (state)(city) (10-digit phone)(email)
$cityPattern = ($cities | Sort-Object { $_.Length } -Descending) -join '|'
$pattern = '(\d+)\s+((?:(?!\d{10}).)+?Pvt Ltd)\s+\w[\w\s]*?(' + $cityPattern + ')\s*(\d{10})(info@\S+)'

$matches2 = [regex]::Matches($clean, $pattern)
Write-Host "Found $($matches2.Count) entries with regex"

$lines = @()
foreach ($m in $matches2) {
    $id = $m.Groups[1].Value
    $name = $m.Groups[2].Value.Trim()
    $city = $m.Groups[3].Value
    $phone = $m.Groups[4].Value
    $email = $m.Groups[5].Value
    $lines += "$id|$name|$city|$phone|$email"
}

Write-Host "Parsed $($lines.Count) entries"
if ($lines.Count -gt 0) {
    Write-Host "First: $($lines[0])"
    Write-Host "Last: $($lines[$lines.Count-1])"
}

$rawData = $lines -join "`n"

$jsContent = @'
/* E-WASTE LOCATOR - Facility Data (Auto-generated from Excel) */
const CITY_DATA = {
  "Nashik":{s:"Maharashtra",lat:20.0063,lng:73.7903},
  "New Delhi":{s:"Delhi",lat:28.6139,lng:77.2090},
  "Mumbai":{s:"Maharashtra",lat:19.0760,lng:72.8777},
  "Pune":{s:"Maharashtra",lat:18.5204,lng:73.8567},
  "Bengaluru":{s:"Karnataka",lat:12.9716,lng:77.5946},
  "Warangal":{s:"Telangana",lat:17.9784,lng:79.5941},
  "Salem":{s:"Tamil Nadu",lat:11.6643,lng:78.1460},
  "Hyderabad":{s:"Telangana",lat:17.3850,lng:78.4867},
  "Nagpur":{s:"Maharashtra",lat:21.1458,lng:79.0882},
  "Kochi":{s:"Kerala",lat:9.9312,lng:76.2673},
  "Ahmedabad":{s:"Gujarat",lat:23.0225,lng:72.5714},
  "Vadodara":{s:"Gujarat",lat:22.3072,lng:73.1812},
  "Madurai":{s:"Tamil Nadu",lat:9.9252,lng:78.1198},
  "Coimbatore":{s:"Tamil Nadu",lat:11.0168,lng:76.9558},
  "Thiruvananthapuram":{s:"Kerala",lat:8.5241,lng:76.9366},
  "Kozhikode":{s:"Kerala",lat:11.2588,lng:75.7804},
  "Tiruppur":{s:"Tamil Nadu",lat:11.1085,lng:77.3411},
  "Chennai":{s:"Tamil Nadu",lat:13.0827,lng:80.2707},
  "Surat":{s:"Gujarat",lat:21.1702,lng:72.8311},
  "Mysuru":{s:"Karnataka",lat:12.2958,lng:76.6394},
  "Mangaluru":{s:"Karnataka",lat:12.9141,lng:74.8560},
  "Hubballi":{s:"Karnataka",lat:15.3647,lng:75.1240}
};

'@

$jsContent += "const RAW_DATA = ``" + $rawData + "``;" + "`r`n`r`n"

$jsContent += @'

const facilities = RAW_DATA.trim().split('\n').map(line => {
  const p = line.split('|');
  const id = parseInt(p[0]);
  const name = p[1] || '';
  const city = p[2] || '';
  const phone = p[3] || '';
  const email = p[4] || '';
  const cd = CITY_DATA[city] || {s:"India",lat:20.59,lng:78.96};
  const a = id * 2.399, r = 0.008 + (id % 47) * 0.0006;
  return {
    id, name,
    type: name.includes('Recycl') ? 'Recycler' : 'Collection Center',
    address: city + ', ' + cd.s,
    city, state: cd.s,
    lat: parseFloat((cd.lat + r * Math.cos(a)).toFixed(4)),
    lng: parseFloat((cd.lng + r * Math.sin(a)).toFixed(4)),
    phone, email
  };
});
'@

# Fix backticks - replace double backtick with single backtick for JS template literal
$jsContent = $jsContent.Replace('``', '`')

[System.IO.File]::WriteAllText("C:\e waste\data.js", $jsContent, [System.Text.Encoding]::UTF8)
Write-Host "SUCCESS: Generated data.js with $($lines.Count) facilities"
