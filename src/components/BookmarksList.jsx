import React, { useEffect, useState } from 'react';

const BookmarksList = ({ book, onClose, onSelectBookmark }) => {
    if (!book || !book.bookmarks || book.bookmarks.length === 0) {
        return (
            <div style={{
                position: 'fixed',
                top: 0, left: 0, right: 0, bottom: 0,
                background: 'var(--bg-color)',
                zIndex: 100,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexDirection: 'column',
                gap: '1rem'
            }}>
                <p>No bookmarks yet.</p>
                <button onClick={onClose} style={{ padding: '1rem', background: 'var(--surface-color)', borderRadius: '8px' }}>
                    Close
                </button>
            </div>
        );
    }

    return (
        <div style={{
            position: 'fixed',
            top: 0, left: 0, right: 0, bottom: 0,
            background: 'var(--bg-color)',
            zIndex: 100,
            display: 'flex',
            flexDirection: 'column'
        }}>
            <div style={{
                padding: '1rem',
                paddingTop: 'calc(env(safe-area-inset-top) + 1rem)',
                background: 'var(--surface-color)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
            }}>
                <h2>Bookmarks</h2>
                <button onClick={onClose} style={{ padding: '0.5rem 1rem', background: 'var(--text-secondary)', borderRadius: '20px', color: 'var(--bg-color)' }}>
                    Close
                </button>
            </div>

            <div style={{ flex: 1, overflowY: 'auto', padding: '1rem' }}>
                {book.bookmarks.map((b, i) => {
                    const previewText = book.text.split(/\s+/).slice(b.index, b.index + 10).join(' ') + '...';
                    return (
                        <div key={i}
                            onClick={() => { onSelectBookmark(b.index); onClose(); }}
                            style={{
                                background: 'var(--surface-color)',
                                padding: '1rem',
                                marginBottom: '1rem',
                                borderRadius: '12px',
                                cursor: 'pointer',
                                borderLeft: '4px solid var(--accent-color)'
                            }}
                        >
                            <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>
                                Word {b.index} • {new Date(b.date).toLocaleDateString()}
                            </div>
                            <div style={{ fontStyle: 'italic', color: 'var(--text-primary)' }}>
                                "{previewText}"
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default BookmarksList;
