// PDF Debug Test
// This file helps diagnose PDF text extraction issues

export function analyzePDFText(text, sections) {
    console.group('📊 PDF Analysis Report');

    // Basic stats
    console.log('Total text length:', text.length);
    console.log('Total sections:', sections.length);

    // Word analysis
    const words = text.split(/\s+/).filter(w => w.length > 0);
    console.log('Total words:', words.length);
    console.log('Average word length:', (text.length / words.length).toFixed(2));

    // First 500 characters
    console.log('\n📝 First 500 characters:');
    console.log(text.substring(0, 500));

    // Sections info
    if (sections.length > 0) {
        console.log('\n📚 Sections found:');
        sections.forEach((s, i) => {
            console.log(`  ${i + 1}. "${s.title}" at word index ${s.index}`);
        });
    } else {
        console.warn('⚠️ No sections detected!');
        console.log('Possible reasons:');
        console.log('  1. PDF has no embedded bookmarks');
        console.log('  2. Text extraction failed (check if text length is very small)');
        console.log('  3. Chapter patterns don\'t match this document\'s structure');
    }

    // Check for common issues
    if (text.length < 100) {
        console.error('❌ CRITICAL: Text is too short! PDF text extraction likely failed.');
        console.log('This could be a scanned PDF (image-based) that needs OCR.');
    } else if (words.length < 50) {
        console.warn('⚠️ WARNING: Very few words extracted. Check PDF format.');
    } else {
        console.log('✅ Text extraction appears successful');
    }

    console.groupEnd();
}
