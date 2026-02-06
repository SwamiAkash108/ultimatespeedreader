import * as pdfjsLib from 'pdfjs-dist';
import pdfjsWorker from 'pdfjs-dist/build/pdf.worker?url';

// Configure worker
pdfjsLib.GlobalWorkerOptions.workerSrc = pdfjsWorker;

/**
 * Detects chapter headings from PDF text using pattern matching and heuristics.
 * @param {Array<string>} pageTexts - Array of text content for each page
 * @param {Array<number>} pageWordOffsets - Word index offset for each page
 * @returns {Array<{title: string, index: number}>} Detected chapters
 */
function detectChaptersFromText(pageTexts, pageWordOffsets) {
    console.log('[Smart ToC] Starting detection on', pageTexts.length, 'pages');

    const chapterPatterns = [
        // "Chapter 1", "CHAPTER ONE", etc.
        /^(CHAPTER|Chapter|CHAPITRE|Chapitre)\s+(\d+|[IVXLCDM]+|One|Two|Three|Four|Five|Six|Seven|Eight|Nine|Ten|Eleven|Twelve)[\s:.-]/i,
        // Numbered sections: "1.", "1.1 Title", "I. Title"
        /^(\d+\.|\d+\.\d+|[IVXLCDM]+\.)\s+[A-Z]/,
        // Part/Section: "Part I", "Section 1"
        /^(PART|Part|SECTION|Section)\s+(\d+|[IVXLCDM]+|One|Two|Three|Four|Five)[\s:.-]/i,
        // Appendix patterns
        /^(APPENDIX|Appendix)\s+[A-Z0-9]/i,
        // Introduction, Preface, etc.
        /^(Introduction|Preface|Foreword|Prologue|Epilogue|Conclusion|Bibliography|Index|Glossary)$/i,
    ];

    const candidates = [];

    pageTexts.forEach((pageText, pageIndex) => {
        const lines = pageText.split('\n').map(l => l.trim()).filter(l => l.length > 0);

        // Debug: Show first few lines of first few pages
        if (pageIndex < 3) {
            console.log(`[Smart ToC] Page ${pageIndex} first 5 lines:`, lines.slice(0, 5));
        }

        lines.forEach((line, lineIndex) => {
            // Skip very short or very long lines
            if (line.length < 3 || line.length > 150) return;

            // Filter out incomplete phrases (ending with prepositions, conjunctions, articles)
            const incompleteEndings = /\b(of|and|the|is|are|was|were|in|on|at|to|for|with|by|from|as|or|but|a|an)$/i;
            if (incompleteEndings.test(line.trim())) {
                return; // Skip incomplete phrases
            }

            let score = 0;
            let matchedPattern = null;
            let isSubchapter = false;

            // Check against chapter patterns
            for (const pattern of chapterPatterns) {
                if (pattern.test(line)) {
                    score += 15;
                    matchedPattern = pattern;
                    console.log('[Smart ToC] Pattern match!', line, 'score:', score);
                    break;
                }
            }

            // Check for subchapter patterns (e.g., "1.1 Title", "2.3.1 Subtitle")
            if (/^\d+\.\d+(\.\d+)?\s+[A-Z]/.test(line)) {
                score += 12; // Slightly lower than main chapters
                isSubchapter = true;
                console.log('[Smart ToC] Subchapter match!', line, 'score:', score);
            }

            // Heuristic scoring
            if (lineIndex < 5) score += 5;  // Near top of page
            if (line === line.toUpperCase() && line.length < 80 && line.length > 3) score += 4;  // All caps, reasonable length
            if (line.length < 60 && line.length > 5) score += 2;  // Short line (likely heading)
            if (/^\d+\./.test(line)) score += 3;  // Starts with number
            if (/^[IVXLCDM]+\./.test(line)) score += 3;  // Starts with Roman numeral

            // Bonus for lines that end without punctuation (headings typically don't)
            if (!/[.!?;,]$/.test(line) && line.length < 80 && line.length > 5) score += 2;

            // Bonus for lines with title case (First Letter Capitalized)
            const words = line.split(/\s+/);
            if (words.length >= 2 && words.length <= 10) {
                const titleCaseWords = words.filter(w => /^[A-Z]/.test(w));
                if (titleCaseWords.length >= words.length * 0.7) {
                    score += 3;
                }
            }

            // Must meet minimum threshold
            if (score >= 15) {
                console.log('[Smart ToC] Candidate found:', line, 'score:', score, isSubchapter ? '(subchapter)' : '');
                candidates.push({
                    title: line,
                    pageIndex,
                    lineIndex,
                    score,
                    isSubchapter,
                    index: pageWordOffsets[pageIndex]
                });
            }
        });
    });

    console.log('[Smart ToC] Total candidates found:', candidates.length);

    if (candidates.length === 0) {
        console.log('[Smart ToC] No chapters detected. This could mean:');
        console.log('  - The PDF has no clear chapter markers');
        console.log('  - The text extraction is not working properly');
        console.log('  - The chapter patterns need adjustment');
        console.log('  - Try using the Word List view to navigate');
    }

    // Sort by page order (not score) and filter duplicates
    const filtered = candidates
        .sort((a, b) => a.pageIndex - b.pageIndex)
        .filter((candidate, index, arr) => {
            // Remove duplicates (similar titles on consecutive pages)
            if (index === 0) return true;
            const prev = arr[index - 1];
            const similarity = candidate.title.toLowerCase() === prev.title.toLowerCase();
            return !similarity;
        });

    // Return top candidates (limit to reasonable number)
    const result = filtered
        .filter(c => c.score >= 15)
        .slice(0, 50)  // Max 50 chapters
        .map(c => ({ title: c.title, index: c.index }));

    console.log('[Smart ToC] Final sections:', result);
    return result;
}

/**
 * Extracts text and bookmarks (sections) from a PDF file.
 * @param {File} file - The PDF file object.
 * @returns {Promise<{text: string, title: string, sections: Array<{title: string, index: number}>}>}
 */
export const extractTextFromPDF = async (file) => {
    try {
        const arrayBuffer = await file.arrayBuffer();
        const loadingTask = pdfjsLib.getDocument(arrayBuffer);
        const pdf = await loadingTask.promise;

        let fullText = '';
        const totalPages = pdf.numPages;
        const pageWordOffsets = [0]; // Offset for each page
        const pageTexts = []; // Store individual page texts for smart ToC

        for (let i = 1; i <= totalPages; i++) {
            const page = await pdf.getPage(i);
            const textContent = await page.getTextContent();

            // Debug logging for first few pages
            if (i <= 3) {
                console.log(`[PDF Debug] Page ${i}: ${textContent.items.length} text items`);
                if (textContent.items.length > 0) {
                    console.log(`[PDF Debug] First 3 items:`, textContent.items.slice(0, 3).map(item => ({
                        str: item.str,
                        transform: item.transform
                    })));
                }
            }

            // Preserve line breaks by tracking Y-position changes
            let pageText = '';
            let lastY = null;

            textContent.items.forEach((item, index) => {
                const currentY = item.transform[5]; // Y-position

                // If Y position changed significantly, it's a new line
                if (lastY !== null && Math.abs(currentY - lastY) > 5) {
                    pageText += '\n';
                } else if (index > 0 && item.str.trim()) {
                    // Same line, add space if needed
                    pageText += ' ';
                }

                pageText += item.str;
                lastY = currentY;
            });

            const cleanedPageText = pageText
                .replace(/ +/g, ' ')
                .replace(/-\s/g, '')
                .trim();

            // Debug logging
            if (i <= 3) {
                console.log(`[PDF Debug] Page ${i} extracted text length:`, cleanedPageText.length);
                console.log(`[PDF Debug] Page ${i} first 200 chars:`, cleanedPageText.substring(0, 200));
            }

            pageTexts.push(cleanedPageText);
            fullText += cleanedPageText + '\n\n';

            // Record the starting word index for the NEXT page
            const wordCount = cleanedPageText.split(/\s+/).filter(w => w.length > 0).length;
            pageWordOffsets.push(pageWordOffsets[i - 1] + wordCount);
        }

        // Extract Outline (Bookmarks)
        const outline = await pdf.getOutline();
        let sections = [];

        if (outline && outline.length > 0) {
            // Use embedded bookmarks
            for (const item of outline) {
                if (item.dest) {
                    const dest = typeof item.dest === 'string'
                        ? await pdf.getDestination(item.dest)
                        : item.dest;

                    if (dest && dest[0]) {
                        const pageIndex = await pdf.getPageIndex(dest[0]);
                        sections.push({
                            title: item.title,
                            index: pageWordOffsets[pageIndex]
                        });
                    }
                }
            }
        } else {
            // Fallback: Smart ToC extraction from text patterns
            sections = detectChaptersFromText(pageTexts, pageWordOffsets);
        }

        const cleanedText = fullText.trim();

        return {
            text: cleanedText,
            title: file.name.replace('.pdf', ''),
            sections: sections
        };

    } catch (error) {
        console.error('Error parsing PDF:', error);
        throw new Error('Failed to parse PDF');
    }
};
