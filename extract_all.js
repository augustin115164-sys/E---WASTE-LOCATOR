const fs = require('fs');
const PDFParser = require('pdf2json');
const path = require('path');

const dir = './FACILITY DETAILS';
const files = fs.readdirSync(dir).filter(f => f.endsWith('.pdf'));

let allData = [];
let idCounter = 1;

// Keep existing tamil nadu data? Let's check which files exist. 
// The task is to "ubdate the facility details that are given in the FACILITY DETAILS Folder."

async function extractText(file) {
    return new Promise((resolve, reject) => {
        let pdfParser = new PDFParser(this, 1);
        pdfParser.on("pdfParser_dataError", errData => reject(errData.parserError));
        pdfParser.on("pdfParser_dataReady", pdfData => resolve(pdfParser.getRawTextContent()));
        pdfParser.loadPDF(path.join(dir, file));
    });
}

async function processAll() {
    let out = [];
    out.push("1|Earth Sense Recycle Private Limited|Chengalpattu|9840003000|info@earthsense.org");
out.push("2|Sez Recycling|Chengalpattu|9884400555|akshay@sezrecycling.com");
out.push("3|Aor Worldwide India Pvt Ltd|Chennai|9789999052|jkumar@aorworldwide.com");
out.push("4|E Cycle Solutions Private Limited|Chennai|9940337786|vijaymarshankar@ecyclecomputers.in");
out.push("5|Rexcates|Chennai|9884944555|gnsharad@rexcates.in");
out.push("6|Green E-Waste Pvt Ltd|Chennai|9840933113|greenewasteindia@gmail.com");
out.push("7|ASM Era Recycler|Chennai|9841071286|skpmetals7@gmail.com");
out.push("8|Green Era Recyclers|Coimbatore|9843075571|praser@thegreenera.in");
out.push("9|Technazars E-cyclers Private Limited|Coimbatore|9003491034|technazarsec@gmail.com");
out.push("10|Kuttalam E Waste Management & Recycling Pvt.|Kancheepuram|7299917239|dustmanmr@gmail.com");
out.push("11|Tes-Amm (India) Private Limited|Kancheepuram|9500064318|dinesh.r@tes-amm.net");
out.push("12|MTC E-Waste Recycling Private Limited|Kancheepuram|9597085611|epr@mtcgroup.in");
out.push("13|Sai Sri Waste Management Pvt Ltd|Namakkal|9942429447|saisriwaste@gmail.com");
out.push("14|Asian Eco Green Private Limited|Sivagangai|9840016229|ismail@asianecogreen.com");
out.push("15|Jeeva Waste Recycling Private Limited-E-Waste|Tirunelveli|9176066706|jeevawaste@outlook.com");
out.push("16|Sri Angalaparameshwari Industries|Tiruppur|8148200001|vijaii1905@gmail.com");
out.push("17|Green World Recyclers|Tiruvallur|9500038861|greenworldrecyclers123@gmail.com");
out.push("18|Victory Recovery Recycle Technologies India Private Limited|Tiruvallur|9941911326|ravimangalam@victoryrecovery.in");
out.push("19|Virogreen India Private Limited|Tiruvallur|9940648444|jayanthi@virogreen.in");
out.push("20|CS Mithra E Waste Management|Tiruvallur|9941883084|csmithraewaste@gmail.com");
out.push("21|Gracy Eco Traders|Tiruvallur|9941772297|gracyeco2016@gmail.com");
out.push("22|Hiflo Global Green Solutions Pvt Ltd|Tiruvallur|9884568658|greenhiflo@gmail.com");
out.push("23|Abishek Autotronics Recyclers Private Limited|Tiruvallur|9150970790|askabi@yahoo.com");
out.push("24|GMT Alloys Unit II|Tiruvallur|9840866993|gmtalloys@yahoo.co.in");
out.push("25|Spectra Recyclers Private Limited|Tiruvallur|9003555547|spectrarecyclersprivatelimited@gmail.com");
out.push("26|Anthony Traders|Tiruvallur|9941868780|anthonytraders@yahoo.com");
out.push("27|Jadg India E Waste Recycles Pvt Ltd|Tiruvallur|9840197071|jadgewaste@gmail.com");
out.push("28|Jacsgreen Recycling Private Limited|Tiruvannamalai|9787756090|jp@jacsgreen.com");
out.push("29|Cynosure Recycling Private Limited|Tiruvannamalai|9840620257|info@cynosurerecycling.com");
out.push("30|Terionix Recycling Private Limited-Formerly Willys Enterprises|Vellore|9443623631|sadhu_cmc@yahoo.com");
out.push("31|POCL Enterprises Ltd|Chengalpattu|9884305819|db@pocl.in");
out.push("32|Emaar Lead Company Private Limited|Coimbatore|8695735597|emaarlead@gmail.com");
out.push("33|KMR Metal Mart|Coimbatore|0422239565|kmrmetalmart@gmail.com");
out.push("34|Universal Iron Traders|Coimbatore|9894472278|anwerdn@gmail.com");
out.push("35|S.V.M.A Alloys|Dindigul|9442535252|svmaalloys9@gmail.com");
out.push("36|Metstar Industries Private Limited|Erode|9095276666|metstar33@gmail.com");
out.push("37|Jayachandran Alloys Pvt Ltd|Erode|9994388843|pradeep@jcalloys.com");
out.push("38|Pondy Oxides and Chemicals Limited|Kancheepuram|9884221421|ashish@pocl.co.in");
out.push("39|Global Lead Alloys|Krishnagiri|9342277779|gla_bargur@yahoo.com");
out.push("40|Prakash Alloys Industries|Pudukkottai|9443113136|Prakaashalloys@gmail.com");
out.push("41|Power Tech Industries|Pudukkottai|9842423709|seeniaarabi@gmail.com");
out.push("42|Subhraa Metals Private Limited|Ranipet|9443104041|smpllead@yahoo.com");
out.push("43|Sither Metal Industry|Thoothukudi|9443477944|sithermetalindustry@gmail.com");
out.push("44|Trichy Metals and Alloys Private Limited|Tiruchirappalli|9894069996|trichymetals@yahoo.com");
out.push("45|Sri Chamundeeswari Metals|Tiruchirappalli|9442739213|chammetals@gmail.com");
out.push("46|Southern Power Industries|Tiruvallur|9500038861|southernpowerind@gmail.com");
out.push("47|Sabhari Smelters Pvt Ltd|Tiruvallur|9840783903|md@sabharismelters.com");
out.push("48|GMT Alloys|Tiruvallur|9840899766|gmtalloys@yahoo.co.in");
out.push("49|Fine Lead Technology|Tiruvallur|9840791779|ceo@theagarwalgroup.in");
out.push("50|Jain Resource Recycling Private Limited (Unit I & II)|Tiruvallur|7800543223|ppc2.u2@jainmetalgroup.com");
out.push("51|EL Tech Power System Pvt Ltd|Tiruvallur|9941419193|eltechps@gmail.com");
out.push("52|Promptek Metal Alloys & Refining Corporation|Tiruvallur|9841272224|sales@pmarc.co.in");

    idCounter = 53;

    for (let file of files) {
        if(file === 'E WASTE FACILITY TAMIL NADU.pdf') continue;
        console.log("Processing", file);
        let text = await extractText(file);
        let lines = text.split('\n').map(l => l.trim().replace(/\s+/g, ' ')).filter(l => l.length > 0);
        
        let stateName = file.replace('E WASTE FACILITY ', '').replace('.pdf', '').trim();
        if (stateName.includes('ANDHARA') || stateName.includes('ANDRAPRADESH')) stateName = 'Andhra Pradesh';
        if (stateName.includes('BIHAR')) stateName = 'Bihar';
        if (stateName.includes('GUJARAT')) stateName = 'Gujarat';
        if (stateName.includes('MAHARASTRA')) stateName = 'Maharashtra';
        if (stateName.includes('TELEGANA')) stateName = 'Telangana';

        if (stateName === 'Andhra Pradesh' || stateName === 'Telangana') {
            for(let line of lines) {
                let match = line.match(/^(\d+)\s+(.+?)\s+(\+?\d[\d\s\-]{8,})\s+([\w\.\-]+@[\w\.\-]+)\s+(.+)$/);
                if(match) {
                    let name = match[2];
                    let phone = match[3].replace(/[^\d+]/g, '');
                    let email = match[4];
                    let addr = match[5];
                    let parts = addr.split(/[,-]/);
                    let city = parts.length>=2 ? parts[parts.length-2].trim() : stateName;
                    out.push(`${idCounter++}|${name}|${city}|${phone}|${email}`);
                }
            }
        }
        else if(stateName === 'Gujarat') {
            for(let line of lines) {
                let match = line.match(/^(\d+)\s+(.+?)\s+([A-Za-z]+)\s+([\w\.\-]+@[\w\.\-]+)$/);
                if(match) {
                    let name = match[2].trim();
                    let city = match[3].trim();
                    let email = match[4].trim();
                    out.push(`${idCounter++}|${name}|${city}||${email}`);
                }
            }
        }
        else if(stateName === 'Maharashtra') {
            for(let i=0; i<lines.length; i++) {
                if (lines[i].match(/^\d+$/)) {
                    let sNo = lines[i];
                    let rawNameAddr = lines[i+1];
                    if(!rawNameAddr) continue;
                    let name = rawNameAddr.split(',')[0].trim();
                    let cityMatch = rawNameAddr.match(/Dist[-\s]?([A-Za-z]+)/i);
                    let city = cityMatch ? cityMatch[1] : 'Maharashtra';
                    
                    let email = '';
                    let phone = '';
                    // Try to find email/phone in next few lines
                    for(let j=i+2; j<Math.min(i+10, lines.length); j++) {
                        if(lines[j].match(/^\d+$/)) break; // next item
                        let line = lines[j];
                        
                        let eMatch = line.match(/([\w\.\-]+@[\w\.\-]+)/);
                        if(eMatch) email = eMatch[1];
                        
                        let pMatch = line.match(/(\d{10,})/);
                        if(pMatch) phone = pMatch[1];
                    }
                    if(name && name !== 'Name and Address of Industry') {
                       out.push(`${idCounter++}|${name}|${city}|${phone}|${email}`);
                    }
                }
            }
        }
        else if (stateName === 'Bihar') {
            for(let i=0; i<lines.length; i++) {
                if(lines[i].match(/^\d+\.$/)) {
                    // Next lines could be name, city, address, pincode, phone, email
                    let nameChunk = [];
                    let j = i+1;
                    while(j<lines.length && !lines[j].match(/^\d{6}$/) && !lines[j].match(/^[A-Z][a-z]+$/) && lines[j].length > 0) {
                        nameChunk.push(lines[j]);
                        j++;
                    }
                    let name = nameChunk.join(' ').replace(/,$/, '').trim();
                    let city = 'Bihar';
                    // We can just rely on state
                    out.push(`${idCounter++}|${name}|${city}||`);
                }
            }
        }
    }
    fs.writeFileSync('new_data.txt', out.join('\n'));
    console.log("Written data:", out.length);
}

processAll();
