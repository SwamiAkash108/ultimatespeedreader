import { useState, useEffect, useCallback } from 'react';
import { formatTime } from '../utils/time';

export const useSpeedReader = (initialText = '', initialIndex = 0, initialWpm = 300, onProgressUpdate) => {
    const [words, setWords] = useState([]);
    const [currentIndex, setCurrentIndex] = useState(initialIndex);
    const [isPlaying, setIsPlaying] = useState(false);
    const [wpm, setWpm] = useState(initialWpm);
    const [smartPacing, setSmartPacing] = useState(true); // Default to smart on

    // Initialize
    useEffect(() => {
        if (initialText) {
            const splitWords = initialText.split(/\s+/).filter(w => w.length > 0);
            setWords(splitWords);
            setCurrentIndex(Math.min(initialIndex, splitWords.length - 1));
        } else {
            setWords([]);
        }
    }, [initialText, initialIndex]);

    // Notify parent
    useEffect(() => {
        if (onProgressUpdate && words.length > 0) {
            onProgressUpdate(currentIndex);
        }
    }, [currentIndex, onProgressUpdate, words.length]);

    const [wordsRead, setWordsRead] = useState(0);

    // Timer Logic with Dynamic Interval
    useEffect(() => {
        let timeout;
        if (isPlaying && currentIndex < words.length) {
            const currentWord = words[currentIndex];
            let intervalTime = 60000 / wpm;

            if (smartPacing) {
                // Punctuation delay
                if (/[.,!?;]/.test(currentWord)) {
                    intervalTime += 150;
                }
                // Long word delay
                if (currentWord.length > 8) {
                    intervalTime += 50;
                }
                // Sentence end extra delay
                if (/[.!?]/.test(currentWord)) {
                    intervalTime += 100;
                }
            }

            timeout = setTimeout(() => {
                setCurrentIndex(prev => {
                    if (prev >= words.length - 1) {
                        setIsPlaying(false);
                        return prev;
                    }
                    setWordsRead(c => c + 1);
                    return prev + 1;
                });
            }, intervalTime);
        }
        return () => clearTimeout(timeout);
    }, [isPlaying, wpm, words.length, currentIndex, smartPacing]);

    const togglePlay = useCallback(() => setIsPlaying(p => !p), []);

    const setProgress = useCallback((percentage) => {
        const newIndex = Math.floor((percentage / 100) * words.length);
        setCurrentIndex(Math.min(Math.max(newIndex, 0), words.length - 1));
    }, [words.length]);

    const displayWord = words[currentIndex] || '';
    const progress = words.length > 0 ? (currentIndex / words.length) * 100 : 0;

    const wordsLeft = words.length - currentIndex;
    const totalSeconds = (wordsLeft / wpm) * 60;
    const timeRemaining = formatTime(totalSeconds);

    return {
        displayWord,
        currentIndex,
        totalWords: words.length,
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
        wordsRead
    };
};
