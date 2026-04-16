const fs = require('fs');
const PDFParser = require('pdf2json');
const path = require('path');

const dir = './FACILITY DETAILS';

function logPdf(file) {
    let pdfParser = new PDFParser(this, 1);
    pdfParser.on("pdfParser_dataReady", pdfData => {
        let text = pdfParser.getRawTextContent();
        let lines = text.split('\n').map(l => l.trim()).filter(l => l.length > 0);
        console.log(`\n=== ${file} ===`);
        for(let i=0; i<Math.min(20, lines.length); i++) {
            console.log(lines[i]);
        }
    });
    pdfParser.loadPDF(path.join(dir, file));
}

logPdf('E WASTE FACILITY BIHAR.pdf');
logPdf('E WASTE FACILITY GUJARAT.pdf');
logPdf('E WASTE FACILITY MAHARASTRA.pdf');
