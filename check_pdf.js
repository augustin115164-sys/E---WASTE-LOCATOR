const fs = require('fs');
const PDFParser = require('pdf2json');

let pdfParser = new PDFParser(this, 1);

pdfParser.on("pdfParser_dataError", errData => console.error(errData.parserError) );
pdfParser.on("pdfParser_dataReady", pdfData => {
    console.log(pdfParser.getRawTextContent().substring(0, 1000));
});

pdfParser.loadPDF('./FACILITY DETAILS/E WASTE FACILITY ANDRAPRADESH.pdf');
