import React, { useState } from 'react';
import { extractTextFromPDF } from '../utils/pdfProcessor';
import { extractTextFromEPUB } from '../utils/epubProcessor';

const FileUpload = ({ onFileLoaded, small }) => {
    const [showPasteModal, setShowPasteModal] = useState(false);
    const [pasteTitle, setPasteTitle] = useState('');
    const [pasteText, setPasteText] = useState('');

    const handleFileChange = async (e) => {
        const file = e.target.files[0];
        if (file) {
            try {
                let text = '', title = '', sections = [];
                if (file.type === 'application/pdf') {
                    const result = await extractTextFromPDF(file);
                    text = result.text;
                    title = result.title;
                    sections = result.sections;
                } else if (file.type === 'application/epub+zip' || file.name.endsWith('.epub')) {
                    const result = await extractTextFromEPUB(file);
                    text = result.text;
                    title = result.title;
                    sections = result.sections;
                } else {
                    alert('Unsupported file type. Please upload a PDF or EPUB.');
                    return;
                }
                onFileLoaded(text, title, file.type ? (file.type.includes('pdf') ? 'pdf' : 'epub') : 'epub', sections);
            } catch (err) {
                console.error(err);
                alert('Failed to load file');
            }
        }
    };

    const handlePasteSubmit = () => {
        if (!pasteText.trim()) return;
        const title = pasteTitle.trim() || 'Untitled Paste ' + new Date().toLocaleDateString();
        onFileLoaded(pasteText, title, 'txt');
        setShowPasteModal(false);
        setPasteText('');
        setPasteTitle('');
    };

    return (
        <>
            {/* Modal for Pasting */}
            {showPasteModal && (
                <div style={{
                    position: 'fixed',
                    top: 0, left: 0, right: 0, bottom: 0,
                    background: 'rgba(0,0,0,0.8)',
                    zIndex: 1000,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: '1rem'
                }} onClick={() => setShowPasteModal(false)}>
                    <div style={{
                        background: 'var(--surface-color)',
                        padding: '2rem',
                        borderRadius: '16px',
                        width: '100%',
                        maxWidth: '500px',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '1rem'
                    }} onClick={e => e.stopPropagation()}>
                        <h2 style={{ fontSize: '1.2rem' }}>Paste Text</h2>
                        <input
                            type="text"
                            placeholder="Title (optional)"
                            value={pasteTitle}
                            onChange={(e) => setPasteTitle(e.target.value)}
                            style={{
                                padding: '0.8rem',
                                borderRadius: '8px',
                                border: '1px solid var(--text-secondary)',
                                background: 'transparent',
                                color: 'var(--text-primary)'
                            }}
                        />
                        <textarea
                            placeholder="Paste your text here..."
                            rows={10}
                            value={pasteText}
                            onChange={(e) => setPasteText(e.target.value)}
                            style={{
                                padding: '0.8rem',
                                borderRadius: '8px',
                                border: '1px solid var(--text-secondary)',
                                background: 'transparent',
                                color: 'var(--text-primary)',
                                resize: 'vertical'
                            }}
                        />
                        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
                            <button onClick={() => setShowPasteModal(false)} style={{ color: 'var(--text-secondary)' }}>
                                Cancel
                            </button>
                            <button
                                onClick={handlePasteSubmit}
                                disabled={!pasteText.trim()}
                                style={{
                                    padding: '0.8rem 1.5rem',
                                    background: 'var(--accent-color)',
                                    color: '#fff',
                                    borderRadius: '8px',
                                    fontWeight: 'bold',
                                    opacity: pasteText.trim() ? 1 : 0.5
                                }}
                            >
                                Read Now
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {small ? (
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <label
                        style={{
                            padding: '0.8rem 1.5rem',
                            background: '#ff7b00',
                            color: '#fff',
                            borderRadius: 'var(--border-radius)',
                            cursor: 'pointer',
                            fontSize: '0.9rem',
                            fontWeight: '600',
                            transition: 'background 0.2s',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '0.5rem',
                            boxShadow: '0 4px 12px rgba(255, 123, 0, 0.3)'
                        }}
                        onMouseOver={(e) => e.currentTarget.style.background = '#ff9500'}
                        onMouseOut={(e) => e.currentTarget.style.background = '#ff7b00'}
                    >
                        <span>+ File</span>
                        <input
                            type="file"
                            accept="application/pdf, application/epub+zip, .epub"
                            onChange={handleFileChange}
                            className="sr-only"
                        />
                    </label>
                    <button
                        onClick={() => setShowPasteModal(true)}
                        style={{
                            padding: '0.8rem 1.5rem',
                            background: 'var(--surface-color)',
                            color: 'var(--text-primary)',
                            borderRadius: 'var(--border-radius)',
                            cursor: 'pointer',
                            fontSize: '0.9rem',
                            fontWeight: '600',
                            border: '1px solid var(--text-secondary)',
                            transition: 'background 0.2s',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '0.5rem'
                        }}
                    >
                        <span>📋 Paste</span>
                    </button>
                </div>
            ) : (
                <div className="flex-center" style={{ height: '100%', flexDirection: 'column', gap: '2rem' }}>
                    <h1 style={{ fontSize: '2.5rem', fontWeight: '300', opacity: 0.9 }}>Speed Reader</h1>
                    <div className="flex-center" style={{ gap: '1rem', flexWrap: 'wrap' }}>
                        <label
                            htmlFor="file-upload"
                            style={{
                                padding: '2rem 4rem',
                                border: '2px dashed var(--text-secondary)',
                                borderRadius: 'var(--border-radius)',
                                cursor: 'pointer',
                                textAlign: 'center',
                                transition: 'all 0.2s'
                            }}
                            onMouseOver={(e) => e.currentTarget.style.borderColor = 'var(--accent-color)'}
                            onMouseOut={(e) => e.currentTarget.style.borderColor = 'var(--text-secondary)'}
                        >
                            <span style={{ fontSize: '1.2rem', color: 'var(--text-secondary)' }}>
                                Drop PDF / EPUB or Browse
                            </span>
                            <input
                                id="file-upload"
                                type="file"
                                accept="application/pdf, application/epub+zip, .epub"
                                onChange={handleFileChange}
                                className="sr-only"
                            />
                        </label>

                        <button
                            onClick={() => setShowPasteModal(true)}
                            style={{
                                padding: '2rem 3rem',
                                border: '2px dashed var(--text-secondary)',
                                borderRadius: 'var(--border-radius)',
                                cursor: 'pointer',
                                textAlign: 'center',
                                background: 'transparent',
                                color: 'inherit'
                            }}
                            onMouseOver={(e) => e.currentTarget.style.borderColor = 'var(--accent-color)'}
                            onMouseOut={(e) => e.currentTarget.style.borderColor = 'var(--text-secondary)'}
                        >
                            <span style={{ fontSize: '1.2rem', color: 'var(--text-secondary)' }}>
                                📋 Paste Text
                            </span>
                        </button>
                    </div>
                </div>
            )}
        </>
    );
};

export default FileUpload;
