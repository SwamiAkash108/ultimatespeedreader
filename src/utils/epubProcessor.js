import JSZip from 'jszip';

/** Resolve href relative to a base path (OPF directory). */
function resolvePath(baseDir, href) {
    if (!href) return href;
    const base = baseDir ? baseDir.split('/').filter(Boolean) : [];
    const parts = href.split('#')[0].split('/').filter(Boolean);
    for (const p of parts) {
        if (p === '..') base.pop();
        else if (p !== '.') base.push(p);
    }
    return base.join('/');
}

/** Find a file in the zip by path; try exact match then case-insensitive match. */
function findZipFile(zip, path) {
    const normalized = path.replace(/\\/g, '/');
    if (zip.file(normalized)) return zip.file(normalized);
    const lower = normalized.toLowerCase();
    for (const name of Object.keys(zip.files)) {
        if (name.replace(/\\/g, '/').toLowerCase() === lower) return zip.files[name];
    }
    return null;
}

/**
 * Extracts text and Table of Contents (sections) from an EPUB file.
 * @param {File} file - The EPUB file object.
 * @returns {Promise<{text: string, title: string, sections: Array<{title: string, index: number}>}>}
 */
export const extractTextFromEPUB = async (file) => {
    try {
        const zip = await JSZip.loadAsync(file);
        const parser = new DOMParser();

        // 1. Find the OPF file path from container.xml (handle namespaces)
        const containerEntry = findZipFile(zip, "META-INF/container.xml");
        if (!containerEntry) throw new Error("Invalid EPUB: No container.xml in META-INF");
        const containerXml = await containerEntry.async("string");
        const containerDoc = parser.parseFromString(containerXml, "application/xml");
        const rootfiles = containerDoc.getElementsByTagName("rootfile");
        const rootfile = rootfiles.length ? rootfiles[0] : containerDoc.querySelector("rootfile");
        if (!rootfile) throw new Error("Invalid EPUB: No rootfile found");
        const opfPath = (rootfile.getAttribute("full-path") || rootfile.getAttribute("fullPath") || "").replace(/\\/g, '/');
        if (!opfPath) throw new Error("Invalid EPUB: rootfile has no full-path");
        const opfDir = opfPath.includes('/') ? opfPath.split('/').slice(0, -1).join('/') : '';

        // 2. Read OPF file (handle namespaces: use getElementsByTagName)
        const opfEntry = findZipFile(zip, opfPath);
        if (!opfEntry) throw new Error("Invalid EPUB: OPF file not found: " + opfPath);
        const opfContent = await opfEntry.async("string");
        const opfDoc = parser.parseFromString(opfContent, "application/xml");

        const titleEl = opfDoc.getElementsByTagName("title")[0] || opfDoc.querySelector("dc\\:title, title");
        const title = (titleEl && titleEl.textContent && titleEl.textContent.trim()) || file.name.replace(/\.epub$/i, '');

        const spine = opfDoc.getElementsByTagName("spine")[0] || opfDoc.querySelector("spine");
        if (!spine) throw new Error("Invalid EPUB: No spine in OPF");
        const manifest = opfDoc.getElementsByTagName("manifest")[0] || opfDoc.querySelector("manifest");
        if (!manifest) throw new Error("Invalid EPUB: No manifest in OPF");

        const manifestItems = {};
        const tocId = spine.getAttribute("toc");
        let navPath = null;
        const itemEls = manifest.getElementsByTagName("item");
        for (let i = 0; i < itemEls.length; i++) {
            const item = itemEls[i];
            const id = item.getAttribute("id");
            const href = item.getAttribute("href");
            if (id && href) manifestItems[id] = href;
            if ((item.getAttribute("properties") || "").indexOf("nav") !== -1 && href) {
                navPath = resolvePath(opfDir, href);
            }
        }
        if (!navPath && tocId && manifestItems[tocId]) {
            navPath = resolvePath(opfDir, manifestItems[tocId]);
        }

        let fullText = '';
        const sections = [];
        let currentWordCount = 0;
        const tocMap = {};

        // 3. Extract ToC from nav/NCX if present
        const navEntry = navPath ? findZipFile(zip, navPath) : null;
        if (navEntry) {
            try {
                const navContent = await navEntry.async("string");
                const navDoc = parser.parseFromString(navContent, "application/xhtml+xml");
                const navLinks = navDoc.querySelectorAll("nav a, nav[epub\\:type='toc'] a");
                for (let i = 0; i < navLinks.length; i++) {
                    const link = navLinks[i];
                    const h = link.getAttribute("href");
                    if (h) {
                        const base = h.split('#')[0];
                        const resolved = resolvePath(opfDir, base);
                        if (base && !tocMap[resolved]) tocMap[resolved] = link.textContent.trim();
                    }
                }
                if (Object.keys(tocMap).length === 0) {
                    const navPoints = navDoc.getElementsByTagName("navPoint");
                    for (let i = 0; i < navPoints.length; i++) {
                        const point = navPoints[i];
                        const textEl = point.getElementsByTagName("text")[0];
                        const contentEl = point.getElementsByTagName("content")[0];
                        const src = contentEl && contentEl.getAttribute("src");
                        const label = textEl && textEl.textContent && textEl.textContent.trim();
                        if (src && label) {
                            const resolved = resolvePath(opfDir, src);
                            if (!tocMap[resolved]) tocMap[resolved] = label;
                        }
                    }
                }
            } catch (_) { /* ignore nav parse errors */ }
        }

        // 4. Get reading order: spine itemrefs first
        const itemrefs = spine.getElementsByTagName("itemref");
        const idsToRead = [];
        for (let i = 0; i < itemrefs.length; i++) {
            const idref = itemrefs[i].getAttribute("idref");
            if (idref && manifestItems[idref]) idsToRead.push(manifestItems[idref]);
        }

        // Fallback: if spine is empty, use all manifest items that look like HTML
        if (idsToRead.length === 0) {
            for (let i = 0; i < itemEls.length; i++) {
                const item = itemEls[i];
                const mt = (item.getAttribute("media-type") || "").toLowerCase();
                const href = item.getAttribute("href") || "";
                if ((mt.indexOf("html") !== -1 || /\.(xhtml|html)$/i.test(href)) && mt.indexOf("nav") === -1) {
                    idsToRead.push(href);
                }
            }
        }

        for (const href of idsToRead) {
            const filePath = resolvePath(opfDir, href);
            const fileInZip = findZipFile(zip, filePath);
            if (!fileInZip) continue;
            try {
                const chapterContent = await fileInZip.async("string");
                const chapterDoc = parser.parseFromString(chapterContent, "application/xml");
                const root = chapterDoc.body || chapterDoc.documentElement;
                if (!root) continue;
                const text = extractTextFromNode(root);
                const cleanedChapterText = text
                    .replace(/[ \t]+/g, ' ')
                    .replace(/\n\s*\n/g, '\n\n')
                    .trim();
                const tocTitle = tocMap[filePath] || tocMap[href];
                if (tocTitle && cleanedChapterText.length > 0) {
                    sections.push({ title: tocTitle, index: currentWordCount });
                }
                fullText += cleanedChapterText + ' ';
                currentWordCount += cleanedChapterText.split(/\s+/).filter(w => w.length > 0).length;
            } catch (_) { /* skip unreadable chapter */ }
        }

        const cleanedText = fullText.trim();
        if (cleanedText.length < 50) {
            throw new Error("EPUB contained too little extractable text. It may use images or unsupported formatting.");
        }

        return { text: cleanedText, title: title.trim(), sections };
    } catch (error) {
        console.error("Error parsing EPUB:", error);
        const msg = error && error.message ? error.message : "Failed to parse EPUB";
        throw new Error(msg);
    }
};

/**
 * Helper to recursivley extract text with spacing for block elements
 */
function extractTextFromNode(node) {
    if (node.nodeType === Node.TEXT_NODE) {
        return node.textContent;
    }

    let text = '';
    const isBlock = ['p', 'div', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'li'].includes(node.nodeName.toLowerCase());
    const isBr = node.nodeName.toLowerCase() === 'br';

    node.childNodes.forEach(child => {
        text += extractTextFromNode(child);
    });

    if (isBlock) {
        return text + '\n\n';
    }
    if (isBr) {
        return text + '\n';
    }

    return text;
}
