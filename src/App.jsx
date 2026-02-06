import { useState, useCallback } from 'react';
import Library from './components/Library';
import ReaderDisplay from './components/ReaderDisplay';
import TextBrowser from './components/TextBrowser';
import Controls from './components/Controls';
import BookmarksList from './components/BookmarksList';
import { useSpeedReader } from './hooks/useSpeedReader';
import { saveBook, updateProgress, saveSession, toggleBookmark } from './utils/storage';
import { hapticImpactLight, hapticImpactMedium } from './utils/haptics';
import { analyzePDFText } from './utils/pdfDebug';

function App() {
  // activeBook = { id, title, text, progressIndex, totalWords }
  const [activeBook, setActiveBook] = useState(null);
  const [font, setFont] = useState('"Courier New", monospace');
  const [fontSize, setFontSize] = useState(3);

  // Night Mode / Red Light
  const [redMode, setRedMode] = useState(false);
  const [redIntensity, setRedIntensity] = useState(0.5);

  // Browse Mode
  const [browseMode, setBrowseMode] = useState(false);
  const [showBookmarks, setShowBookmarks] = useState(false);

  // Callback to save progress periodically or when navigating away
  const handleProgressUpdate = useCallback((currentIndex) => {
    if (activeBook?.id) {
      updateProgress(activeBook.id, currentIndex);
    }
  }, [activeBook]);

  // Themes
  const [theme, setTheme] = useState('dark'); // 'dark', 'light', 'sepia', 'oled'

  const {
    displayWord,
    isPlaying,
    setIsPlaying,
    togglePlay,
    wpm,
    setWpm,
    smartPacing,
    setSmartPacing,
    progress,
    setProgress,
    timeRemaining,
    wordsRead,
    currentIndex,
    totalWords
  } = useSpeedReader(
    activeBook?.text,
    activeBook?.progressIndex || 0,
    300, // Initial WPM
    handleProgressUpdate
  );

  const handleBookSelect = (book) => {
    setActiveBook(book);
  };

  const handleNewBook = async (text, title, format, sections = []) => {
    // Debug: Analyze PDF extraction results
    if (format === 'pdf') {
      analyzePDFText(text, sections);
    }

    const textWordCount = text.split(/\s+/).filter(w => w.length > 0).length;
    const newBook = await saveBook({
      title,
      text,
      format,
      totalWords: textWordCount,
      progressIndex: 0,
      sections
    });
    setActiveBook(newBook);
  };

  // Check if current position is bookmarked (approximate)
  const hasBookmark = activeBook?.bookmarks?.some(
    b => Math.abs(b.index - (Math.floor((progress / 100) * (activeBook.totalWords || 0)))) < 5
  ) || false;

  const handleToggleBookmark = async () => {
    if (!activeBook) return;
    hapticImpactMedium(); // Tactile feedback
    const currentIdx = Math.floor((progress / 100) * (activeBook.totalWords || 0));
    const updatedBookmarks = await toggleBookmark(activeBook.id, currentIdx);

    // Update local state
    setActiveBook(prev => ({
      ...prev,
      bookmarks: updatedBookmarks
    }));
  };

  const handleBackToLibrary = async () => {
    setIsPlaying(false);

    // Save Session Stats
    if (wordsRead > 0) {
      const timeSeconds = Math.round((wordsRead / wpm) * 60);
      await saveSession({
        wordsRead,
        timeSeconds,
        wpm
      });
    }

    setActiveBook(null);
  };

  // Context Peek Logic
  const getContextPeek = () => {
    if (!activeBook?.text || isPlaying) return null;
    const words = activeBook.text.split(/\s+/).filter(w => w.length > 0);
    const start = Math.max(0, currentIndex - 10);
    const end = Math.min(words.length, currentIndex + 20);

    return (
      <div style={{
        marginTop: 'var(--peek-margin-top)',
        padding: 'var(--peek-padding)',
        background: 'rgba(255,255,255,0.03)',
        borderRadius: '12px',
        fontSize: 'var(--peek-font-size)',
        lineHeight: '1.6',
        maxWidth: '80%',
        color: 'var(--text-secondary)',
        textAlign: 'justify',
        maxHeight: 'var(--peek-max-height)',
        overflowY: 'auto'
      }}>
        {words.slice(start, currentIndex).join(' ')}
        <span style={{ color: 'var(--accent-color)', fontWeight: 'bold', margin: '0 4px', textDecoration: 'underline' }}>
          {words[currentIndex]}
        </span>
        {words.slice(currentIndex + 1, end).join(' ')}
        ...
      </div>
    );
  };

  return (
    <div
      className={`theme-${theme}`}
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        position: 'relative',
        backgroundColor: 'var(--bg-color)',
        color: 'var(--text-primary)'
      }}
    >
      {/* Red Light Overlay */}
      {redMode && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'red',
          opacity: redIntensity,
          mixBlendMode: 'multiply',
          pointerEvents: 'none',
          zIndex: 9999
        }}></div>
      )}

      {!activeBook ? (
        <Library onBookSelect={handleBookSelect} onNewBook={handleNewBook} />
      ) : (
        <>
          {showBookmarks && (
            <BookmarksList
              book={activeBook}
              onClose={() => setShowBookmarks(false)}
              onSelectBookmark={(index) => {
                setProgress((index / activeBook.totalWords) * 100);
                setShowBookmarks(false);
              }}
            />
          )}
          {/* Top Bar Header */}
          <div style={{
            paddingTop: 'calc(env(safe-area-inset-top) + var(--header-padding-top))',
            paddingBottom: '1rem',
            paddingLeft: '1.5rem',
            paddingRight: '1.5rem',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 'var(--header-gap)',
            zIndex: 10,
            flexShrink: 0
          }}>
            <div style={{
              opacity: 0.7,
              fontSize: '0.9rem',
              fontWeight: '600',
              maxWidth: '80%',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
              textAlign: 'center',
              color: 'var(--text-secondary)'
            }}>
              {activeBook.title}
            </div>

            <div style={{ display: 'flex', width: '100%', justifyContent: 'space-between', alignItems: 'center' }}>
              <button
                onClick={handleBackToLibrary}
                style={{
                  padding: '0.8rem 1.2rem',
                  background: 'var(--surface-color)',
                  borderRadius: '30px',
                  fontSize: '0.9rem',
                  fontWeight: '600',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
                  border: '1px solid rgba(255,255,255,0.1)'
                }}>
                Library
              </button>

              <button
                onClick={() => setBrowseMode(true)}
                style={{
                  padding: '0.8rem 1.2rem',
                  background: 'var(--surface-color)',
                  borderRadius: '30px',
                  fontSize: '0.9rem',
                  fontWeight: '600',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
                  border: '1px solid rgba(255,255,255,0.1)'
                }}>
                Browse Text
              </button>
            </div>
          </div>

          {/* Content */}
          <div style={{ flex: 1, display: 'flex', position: 'relative', width: '100%' }}>
            {browseMode ? (
              <TextBrowser
                text={activeBook.text}
                sections={activeBook.sections}
                currentIndex={Math.floor((progress / 100) * (activeBook.totalWords || 0))}
                onSelectIndex={(idx) => {
                  setProgress((idx / activeBook.totalWords) * 100);
                  setBrowseMode(false);
                }}
                onClose={() => setBrowseMode(false)}
              />
            ) : (
              <div style={{
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                width: '100%'
              }} onClick={togglePlay}>
                <ReaderDisplay word={displayWord} font={font} fontSize={fontSize} />
                {getContextPeek()}
              </div>
            )}
          </div>

          {/* Controls */}
          <div style={{ flexShrink: 0 }}>
            <Controls
              isPlaying={isPlaying}
              onTogglePlay={togglePlay}
              wpm={wpm}
              onWpmChange={setWpm}
              smartPacing={smartPacing}
              onToggleSmartPacing={() => setSmartPacing(!smartPacing)}
              progress={progress}
              onSeek={setProgress}
              timeRemaining={timeRemaining}
              onReset={handleBackToLibrary}
              font={font}
              onFontChange={setFont}
              fontSize={fontSize}
              onFontSizeChange={setFontSize}
              // Red Mode Props
              redMode={redMode}
              onToggleRedMode={() => setRedMode(!redMode)}
              redIntensity={redIntensity}
              onRedIntensityChange={setRedIntensity}
              // Bookmark Props
              onToggleBookmark={handleToggleBookmark}
              hasBookmark={hasBookmark}
              onShowBookmarks={() => setShowBookmarks(true)}
              theme={theme}
              onThemeChange={setTheme}
            />
          </div>
        </>
      )}
    </div>
  );
}

export default App;
