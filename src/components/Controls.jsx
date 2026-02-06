import React from 'react';
import { hapticImpactLight, hapticImpactMedium } from '../utils/haptics';

const Controls = ({
    isPlaying,
    onTogglePlay,
    wpm,
    onWpmChange,
    smartPacing,
    onToggleSmartPacing,
    progress,
    onSeek,
    timeRemaining,
    onReset,
    onFontChange,
    font,
    fontSize,
    onFontSizeChange,
    redMode,
    onToggleRedMode,
    redIntensity,
    onRedIntensityChange,
    onToggleBookmark,
    hasBookmark,
    onShowBookmarks,
    theme,
    onThemeChange
}) => {
    return (
        <div style={{
            padding: '1rem',
            paddingBottom: 'calc(env(safe-area-inset-bottom) + var(--controls-padding-bottom))',
            width: '100%',
            maxWidth: '800px',
            margin: '0 auto',
            display: 'flex',
            flexDirection: 'column',
            gap: 'var(--controls-gap)',
            opacity: isPlaying ? 0.3 : 1,
            transition: 'opacity 0.5s',
        }}
            className="landscape-compact-gap"
            onMouseEnter={(e) => e.currentTarget.style.opacity = 1}
            onMouseLeave={(e) => isPlaying && (e.currentTarget.style.opacity = 0.3)}
        >

            {/* Progress Bar - Full width row except in landscape where it might need to shrink */}
            <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                <input
                    type="range"
                    min="0"
                    max="100"
                    value={progress}
                    onChange={(e) => onSeek(e.target.value)}
                    style={{ width: '100%', cursor: 'pointer', accentColor: '#4caf50' }}
                />
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-secondary)' }} className="landscape-hide">
                    <span>{Math.round(progress)}%</span>
                    <span>{timeRemaining} left</span>
                </div>
            </div>

            <div className="flex-center landscape-row landscape-compact-gap" style={{ gap: 'var(--controls-gap)', flexWrap: 'wrap', justifyContent: 'center' }}>

                {/* Smart Pacing Toggle */}
                <div className="flex-center" style={{ gap: '0.3rem', flexDirection: 'column' }}>
                    <span style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '1px' }} className="landscape-hide">Smart</span>
                    <button
                        onClick={() => {
                            hapticImpactLight();
                            onToggleSmartPacing();
                        }}
                        style={{
                            padding: '0.5rem',
                            borderRadius: '8px',
                            background: smartPacing ? 'var(--accent-color)' : 'var(--surface-color)',
                            color: smartPacing ? '#fff' : 'var(--text-secondary)',
                            fontSize: '0.8rem',
                            fontWeight: 'bold',
                            border: '1px solid rgba(255,255,255,0.1)'
                        }}
                    >
                        {smartPacing ? 'AUTO ON' : 'AUTO OFF'}
                    </button>
                </div>

                {/* Theme Selector */}
                <div className="flex-center" style={{ gap: '0.3rem', flexDirection: 'column' }}>
                    <span style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '1px' }} className="landscape-hide">Theme</span>
                    <select
                        value={theme}
                        onChange={(e) => {
                            hapticImpactLight();
                            onThemeChange(e.target.value);
                        }}
                        style={{
                            padding: '0.4rem',
                            borderRadius: '8px',
                            background: 'var(--surface-color)',
                            color: 'var(--text-primary)',
                            border: '1px solid var(--text-secondary)',
                            cursor: 'pointer',
                            fontSize: '0.85rem'
                        }}
                    >
                        <option value="dark">Dark</option>
                        <option value="light">Light</option>
                        <option value="sepia">Sepia</option>
                        <option value="oled">OLED</option>
                    </select>
                </div>

                {/* WPM Slider */}
                <div className="flex-center" style={{ gap: '0.3rem', flexDirection: 'column' }}>
                    <span style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '1px' }} className="landscape-hide">Speed</span>
                    <div className="flex-center" style={{ gap: '0.5rem' }}>
                        <input
                            type="range"
                            min="60"
                            max="1000"
                            step="10"
                            value={wpm}
                            onChange={(e) => onWpmChange(Number(e.target.value))}
                            style={{ width: '100px', accentColor: 'var(--accent-color)' }}
                        />
                        <span style={{ minWidth: '45px', textAlign: 'left', fontWeight: 'bold', fontSize: '0.8rem' }}>{wpm}</span>
                    </div>
                </div>

                {/* Zoom / Font Size */}
                <div className="flex-center" style={{ gap: '0.3rem', flexDirection: 'column' }}>
                    <span style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '1px' }} className="landscape-hide">Zoom</span>
                    <div className="flex-center" style={{ gap: '0.5rem' }}>
                        <button
                            onClick={() => onFontSizeChange(Math.max(1, fontSize - 0.5))}
                            style={{ background: 'none', border: 'none', color: 'var(--text-primary)', cursor: 'pointer', fontSize: '1.2rem' }}
                        >-</button>
                        <span style={{ minWidth: '20px', textAlign: 'center', fontWeight: 'bold', fontSize: '0.9rem' }}>{fontSize}</span>
                        <button
                            onClick={() => onFontSizeChange(Math.min(10, fontSize + 0.5))}
                            style={{ background: 'none', border: 'none', color: 'var(--text-primary)', cursor: 'pointer', fontSize: '1.2rem' }}
                        >+</button>
                    </div>
                </div>

                {/* Font Selector */}
                <div className="flex-center" style={{ gap: '0.3rem', flexDirection: 'column' }}>
                    <span style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '1px' }} className="landscape-hide">Font</span>
                    <select
                        value={font}
                        onChange={(e) => onFontChange && onFontChange(e.target.value)}
                        style={{
                            padding: '0.4rem',
                            borderRadius: '8px',
                            background: 'var(--surface-color)',
                            color: 'var(--text-primary)',
                            border: '1px solid var(--text-secondary)',
                            cursor: 'pointer',
                            fontSize: '0.85rem'
                        }}
                    >
                        <option value='"Courier New", monospace'>Monospace</option>
                        <option value="'Inter', sans-serif">Sans Serif</option>
                        <option value="'Merriweather', serif">Serif</option>
                        <option value="'Arial', sans-serif">Arial</option>
                    </select>
                </div>

                {/* Night / Red Mode */}
                <div className="flex-center" style={{ gap: '0.3rem', flexDirection: 'column' }}>
                    <span style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '1px' }} className="landscape-hide">Night</span>
                    <div className="flex-center" style={{ gap: '0.5rem' }}>
                        {/* Toggle */}
                        <button
                            onClick={() => {
                                hapticImpactLight();
                                onToggleRedMode();
                            }}
                            style={{
                                background: redMode ? 'var(--error-color)' : 'var(--surface-color)',
                                color: redMode ? '#fff' : 'var(--text-secondary)',
                                border: 'none',
                                borderRadius: '50%',
                                width: '32px',
                                height: '32px',
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center'
                            }}
                        >
                            {redMode ? '🔴' : '⚪'}
                        </button>
                    </div>
                </div>

                {/* Intensity Slider - Only Visible when Red Mode is ON */}
                {redMode && (
                    <div className="flex-center" style={{ gap: '0.3rem', flexDirection: 'column', minWidth: '100px' }}>
                        <span style={{ fontSize: '0.7rem', color: 'var(--error-color)', textTransform: 'uppercase', letterSpacing: '1px' }} className="landscape-hide">Intensity</span>
                        <input
                            type="range"
                            min="0.1"
                            max="0.9"
                            step="0.05"
                            value={redIntensity}
                            onChange={(e) => onRedIntensityChange(Number(e.target.value))}
                            style={{ width: '80px', accentColor: 'red' }}
                        />
                    </div>
                )}

                {/* Bookmark Button */}
                <div className="flex-center" style={{ gap: '0.3rem', flexDirection: 'column' }}>
                    <span style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '1px' }} className="landscape-hide">Bookmark</span>
                    <div className="flex-center" style={{ gap: '0.5rem' }}>
                        <button
                            onClick={onToggleBookmark}
                            style={{
                                background: hasBookmark ? 'var(--accent-color)' : 'var(--surface-color)',
                                color: hasBookmark ? '#fff' : 'var(--text-secondary)',
                                border: 'none',
                                borderRadius: '50%',
                                width: '32px',
                                height: '32px',
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                transition: 'all 0.2s',
                                boxShadow: hasBookmark ? '0 0 10px var(--accent-color)' : 'none'
                            }}
                        >
                            🔖
                        </button>
                        <button
                            onClick={onShowBookmarks}
                            style={{
                                background: 'transparent',
                                color: 'var(--text-secondary)',
                                border: '1px solid var(--text-secondary)',
                                borderRadius: '12px',
                                fontSize: '0.7rem',
                                padding: '0.4rem 0.6rem',
                                cursor: 'pointer'
                            }}
                        >
                            List
                        </button>
                    </div>
                </div>

                {/* Play/Pause Button */}
                <button
                    onClick={() => {
                        hapticImpactMedium();
                        onTogglePlay();
                    }}
                    style={{
                        width: '56px',
                        height: '56px',
                        borderRadius: '50%',
                        background: 'var(--surface-color)',
                        color: 'var(--accent-color)',
                        fontSize: '1.4rem',
                        boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                    }}
                >
                    {isPlaying ? '⏸' : '▶'}
                </button>

                {/* Reset / Exit */}
                <button
                    onClick={onReset}
                    style={{
                        fontSize: '0.8rem',
                        color: 'var(--text-secondary)',
                        opacity: 0.7,
                        marginLeft: '0.5rem',
                        padding: '0.5rem'
                    }}
                >
                    Exit
                </button>

            </div>
        </div>
    );
};

export default Controls;
