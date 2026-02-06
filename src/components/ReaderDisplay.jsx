import React from 'react';

const ReaderDisplay = ({ word, font, fontSize }) => {
    if (!word) return null;

    // Calculate Optimal Recognition Point (ORP) - User requested "Middle"
    // Using Math.floor((length - 1) / 2) to get the center (or left-center for even)
    const length = word.length;
    const pivotIndex = Math.floor((length - 1) / 2);

    const start = word.substring(0, pivotIndex);
    const pivot = word.substring(pivotIndex, pivotIndex + 1);
    const end = word.substring(pivotIndex + 1);

    return (
        <div className="flex-center" style={{ flex: 1, position: 'relative', width: '100%', flexDirection: 'column' }}>

            <div style={{
                display: 'flex',
                alignItems: 'baseline',
                justifyContent: 'center',
                fontSize: `${fontSize || 4}rem`, // Slightly smaller default
                fontWeight: '600',
                letterSpacing: '-0.02em',
                fontFamily: font || '"Courier New", monospace',
                lineHeight: 1,
                width: '100%',
                overflow: 'hidden' // Prevent scrollbars from jittering layout
            }}>
                <span style={{
                    textAlign: 'right',
                    flex: 1,
                    flexBasis: 0, // CRITICAL: Forces equal width regardless of content
                    minWidth: 0,  // Allows shrinking
                    whiteSpace: 'nowrap',
                    color: 'var(--text-primary)'
                }}>{start}</span>

                <span style={{
                    color: 'var(--error-color)',
                    fontWeight: 'bold',
                    transform: 'scale(1.1)',
                    display: 'inline-block',
                    textAlign: 'center',
                    minWidth: '1ch',
                    flexShrink: 0 // Never shrink the pivot
                }}>{pivot}</span>

                <span style={{
                    textAlign: 'left',
                    flex: 1,
                    flexBasis: 0, // CRITICAL: Forces equal width
                    minWidth: 0,
                    whiteSpace: 'nowrap',
                    color: 'var(--text-primary)'
                }}>{end}</span>
            </div>

            {/* Optional: Static guides/lines */}
            <div style={{
                position: 'absolute',
                top: '30%',
                left: '50%',
                width: '4px',
                height: '40%',
                borderTop: '2px solid var(--surface-color)',
                borderBottom: '2px solid var(--surface-color)',
                opacity: 0.1,
                transform: 'translateX(-50%)',
                zIndex: -1
            }}></div>
        </div>
    );
};

export default ReaderDisplay;
