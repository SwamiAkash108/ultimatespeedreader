import { extractTextFromPDF } from './src/utils/pdfProcessor.js';
import { readFile } from 'fs/promises';

async function testPDF() {
    try {
        const pdfPath = '/Users/swamiakash/Downloads/Ojas and Rajas_ The White and Red Bindu in Brahmacharya.pdf';
        const arrayBuffer = await readFile(pdfPath);

        console.log('Processing PDF...');
        const result = await extractTextFromPDF(arrayBuffer);

        console.log('\n=== PDF Processing Results ===');
        console.log('Title:', result.title);
        console.log('Total words:', result.text.split(/\s+/).filter(w => w.length > 0).length);
        console.log('Sections found:', result.sections?.length || 0);

        if (result.sections && result.sections.length > 0) {
            console.log('\n=== First 10 Sections ===');
            result.sections.slice(0, 10).forEach((section, i) => {
                console.log(`${i + 1}. "${section.title}" at word index ${section.index}`);
            });
        } else {
            console.log('\n⚠️ No sections found! This is the issue.');
        }
    } catch (error) {
        console.error('Error:', error);
    }
}

testPDF();
