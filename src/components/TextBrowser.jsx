import React, { useState, useEffect, useMemo } from 'react';

const WORDS_PER_PAGE = 300;

const TextBrowser = ({ text, sections = [], currentIndex, onSelectIndex, onClose }) => {
    console.log('[TextBrowser] Received sections:', sections);
    console.log('[TextBrowser] Sections length:', sections?.length || 0);

    const [view, setView] = useState(sections.length > 0 ? 'chapters' : 'words');
    const [searchQuery, setSearchQuery] = useState('');

    const tokens = useMemo(() => {
        return text.split(/\s+/).filter(w => w.length > 0);
    }, [text]);

    // Calculate initial page based on current index
    const [page, setPage] = useState(0);

    useEffect(() => {
        if (currentIndex >= 0 && tokens.length > 0) {
            const initialPage = Math.floor(currentIndex / WORDS_PER_PAGE);
            setPage(initialPage);
        }
    }, [currentIndex, tokens.length]);

    // Paginate
    const totalPages = Math.ceil(tokens.length / WORDS_PER_PAGE);
    const startIdx = page * WORDS_PER_PAGE;
    const endIdx = Math.min(startIdx + WORDS_PER_PAGE, tokens.length);
    const visibleTokens = tokens.slice(startIdx, endIdx);

    const handleWordClick = (localIndex) => {
        const globalIndex = startIdx + localIndex;
        onSelectIndex(globalIndex);
    };

    const filteredSections = useMemo(() => {
        if (!searchQuery) return sections;
        return sections.filter(s => s.title.toLowerCase().includes(searchQuery.toLowerCase()));
    }, [sections, searchQuery]);

    const handleSectionClick = (index) => {
        const targetPage = Math.floor(index / WORDS_PER_PAGE);
        setPage(targetPage);
        setView('words');
    };

    // Global word search
    const wordSearchResults = useMemo(() => {
        if (view !== 'words' || !searchQuery || searchQuery.length < 2) return [];
        const query = searchQuery.toLowerCase();
        const results = [];
        // Limit results for performance
        for (let i = 0; i < tokens.length && results.length < 100; i++) {
            if (tokens[i].toLowerCase().includes(query)) {
                results.push({ word: tokens[i], index: i });
            }
        }
        return results;
    }, [tokens, searchQuery, view]);

    return (
        <div style={{
            position: 'fixed',
            top: 0, left: 0, right: 0, bottom: 0,
            background: 'var(--bg-color)',
            display: 'flex',
            flexDirection: 'column',
            zIndex: 100,
            animation: 'slideUp 0.3s ease-out'
        }}>
            {/* Header */}
            <div style={{
                padding: '1rem',
                paddingTop: 'calc(env(safe-area-inset-top) + 0.5rem)',
                background: 'var(--surface-color)',
                borderBottom: '1px solid rgba(255,255,255,0.1)',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.8rem'
            }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h2 style={{ fontSize: '1.2rem', fontWeight: 'bold' }}>Browse Book</h2>
                    <button
                        onClick={onClose}
                        style={{
                            padding: '0.6rem 1.2rem',
                            background: 'rgba(255,255,255,0.1)',
                            borderRadius: '20px',
                            fontSize: '0.9rem'
                        }}
                    >
                        Close
                    </button>
                </div>

                {/* View Toggles */}
                <div style={{ display: 'flex', gap: '0.5rem', background: 'rgba(0,0,0,0.2)', padding: '4px', borderRadius: '12px' }}>
                    <button
                        onClick={() => { setView('chapters'); setSearchQuery(''); }}
                        style={{
                            flex: 1, padding: '0.6rem', borderRadius: '8px',
                            background: view === 'chapters' ? 'var(--accent-color)' : 'transparent',
                            color: view === 'chapters' ? '#fff' : 'var(--text-secondary)',
                            fontWeight: '600', transition: 'all 0.2s',
                            opacity: sections.length === 0 ? 0.3 : 1
                        }}
                        disabled={sections.length === 0}
                    >
                        Chapters
                    </button>
                    <button
                        onClick={() => { setView('words'); setSearchQuery(''); }}
                        style={{
                            flex: 1, padding: '0.6rem', borderRadius: '8px',
                            background: view === 'words' ? 'var(--accent-color)' : 'transparent',
                            color: view === 'words' ? '#fff' : 'var(--text-secondary)',
                            fontWeight: '600', transition: 'all 0.2s'
                        }}
                    >
                        Word List
                    </button>
                </div>

                {/* Search / Filter */}
                <div style={{ position: 'relative' }}>
                    <input
                        type="text"
                        placeholder={view === 'chapters' ? "Search chapters..." : "Search for a word..."}
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        style={{
                            width: '100%',
                            padding: '0.8rem 1rem',
                            borderRadius: '10px',
                            background: 'rgba(0,0,0,0.2)',
                            border: '1px solid rgba(255,255,255,0.05)',
                            color: 'var(--text-primary)'
                        }}
                    />
                </div>
            </div>

            {/* Content Area */}
            <div style={{ flex: 1, overflowY: 'auto', padding: '1rem' }}>
                {view === 'chapters' ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                        {filteredSections.map((section, i) => (
                            <div
                                key={i}
                                onClick={() => handleSectionClick(section.index)}
                                style={{
                                    padding: '1.2rem',
                                    background: 'var(--surface-color)',
                                    borderRadius: '12px',
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center',
                                    cursor: 'pointer',
                                    border: '1px solid transparent',
                                    transition: 'border 0.2s'
                                }}
                                onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--accent-color)'}
                                onMouseLeave={e => e.currentTarget.style.borderColor = 'transparent'}
                            >
                                <span style={{ fontWeight: '500' }}>{section.title}</span>
                                <span style={{ fontSize: '0.8rem', opacity: 0.5 }}>#{section.index}</span>
                            </div>
                        ))}
                        {filteredSections.length === 0 && (
                            <div style={{
                                textAlign: 'center',
                                padding: '3rem 2rem',
                                opacity: 0.7,
                                display: 'flex',
                                flexDirection: 'column',
                                gap: '1rem',
                                alignItems: 'center'
                            }}>
                                <div style={{ fontSize: '2rem' }}>📖</div>
                                <div style={{ fontWeight: '600', fontSize: '1.1rem' }}>
                                    {sections.length === 0 ? 'No Chapters Available' : 'No Matching Chapters'}
                                </div>
                                {sections.length === 0 && (
                                    <div style={{ fontSize: '0.9rem', maxWidth: '400px', lineHeight: '1.6' }}>
                                        This document doesn't have embedded bookmarks or a table of contents.
                                        <br /><br />
                                        Try using the <strong>Word List</strong> tab to navigate through the text.
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                ) : (
                    <>
                        {searchQuery && searchQuery.length >= 2 ? (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>
                                    Found {wordSearchResults.length} matches:
                                </div>
                                {wordSearchResults.map((result, i) => (
                                    <div
                                        key={i}
                                        onClick={() => {
                                            const targetPage = Math.floor(result.index / WORDS_PER_PAGE);
                                            setPage(targetPage);
                                            onSelectIndex(result.index); // Update global index
                                            setSearchQuery(''); // Clear search to show the page
                                        }}
                                        style={{
                                            padding: '1rem',
                                            background: 'var(--surface-color)',
                                            borderRadius: '10px',
                                            display: 'flex',
                                            justifyContent: 'space-between',
                                            cursor: 'pointer'
                                        }}
                                    >
                                        <span>... {result.word} ...</span>
                                        <span style={{ opacity: 0.5 }}>#{result.index}</span>
                                    </div>
                                ))}
                                {wordSearchResults.length === 0 && (
                                    <div style={{ textAlign: 'center', padding: '2rem', opacity: 0.5 }}>
                                        No matches found.
                                    </div>
                                )}
                            </div>
                        ) : (
                            <div style={{ fontSize: '1.1rem', lineHeight: '1.8', fontFamily: 'var(--font-family)' }}>
                                {visibleTokens.map((word, i) => {
                                    const globalIndex = startIdx + i;
                                    const isCurrent = globalIndex === currentIndex;

                                    return (
                                        <span
                                            key={i}
                                            onClick={() => handleWordClick(i)}
                                            style={{
                                                display: 'inline-block',
                                                margin: '0 4px 4px 0',
                                                padding: '2px 6px',
                                                borderRadius: '4px',
                                                cursor: 'pointer',
                                                background: isCurrent ? 'var(--accent-color)' : 'transparent',
                                                color: isCurrent ? '#fff' : 'inherit',
                                                boxShadow: isCurrent ? '0 2px 8px rgba(255,123,0,0.4)' : 'none'
                                            }}
                                        >
                                            {word}
                                        </span>
                                    );
                                })}
                            </div>
                        )}
                    </>
                )}
            </div>

            {/* Pagination (Word view only, and not searching) */}
            {view === 'words' && (!searchQuery || searchQuery.length < 2) && (
                <div style={{
                    padding: '1rem',
                    paddingBottom: 'calc(env(safe-area-inset-bottom) + 1rem)',
                    background: 'var(--surface-color)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    borderTop: '1px solid rgba(255,255,255,0.1)'
                }}>
                    <button
                        disabled={page === 0}
                        onClick={() => setPage(p => Math.max(0, p - 1))}
                        style={{ padding: '0.8rem', opacity: page === 0 ? 0.3 : 1, fontSize: '1.2rem' }}
                    >
                        ←
                    </button>
                    <div style={{ textAlign: 'center' }}>
                        <div style={{ fontSize: '0.9rem', fontWeight: 'bold' }}>Page {page + 1}</div>
                        <div style={{ fontSize: '0.7rem', opacity: 0.5 }}>of {totalPages}</div>
                    </div>
                    <button
                        disabled={page >= totalPages - 1}
                        onClick={() => setPage(p => Math.min(totalPages - 1, p + 1))}
                        style={{ padding: '0.8rem', opacity: page >= totalPages - 1 ? 0.3 : 1, fontSize: '1.2rem' }}
                    >
                        →
                    </button>
                </div>
            )}
        </div>
    );
};

export default TextBrowser;
