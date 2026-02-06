import { get, set, del, values } from 'idb-keyval';

const STORE_KEY_PREFIX = 'sr-book-';
const STATS_KEY = 'sr-stats';

export const saveBook = async (bookData) => {
    const id = bookData.id || crypto.randomUUID();
    const now = Date.now();

    const book = {
        id,
        title: bookData.title,
        text: bookData.text,
        totalWords: bookData.totalWords || 0,
        progressIndex: bookData.progressIndex || 0,
        lastAccessed: now,
        format: bookData.format || 'pdf',
        bookmarks: [], // Array of { index, note, date }
        sections: bookData.sections || [] // Array of { title, index }
    };

    await set(`${STORE_KEY_PREFIX}${id}`, book);
    return book;
};

export const getBooks = async () => {
    const allItems = await values();
    // Filter for our books and sort by lastAccessed (newest first)
    return allItems
        .filter(item => item.id && item.text) // Simple check
        .sort((a, b) => b.lastAccessed - a.lastAccessed);
};

export const getBook = async (id) => {
    return await get(`${STORE_KEY_PREFIX}${id}`);
};

export const updateProgress = async (id, index) => {
    const book = await get(`${STORE_KEY_PREFIX}${id}`);
    if (book) {
        book.progressIndex = index;
        book.lastAccessed = Date.now();
        await set(`${STORE_KEY_PREFIX}${id}`, book);
    }
};

export const deleteBook = async (id) => {
    await del(`${STORE_KEY_PREFIX}${id}`);
};

export const toggleBookmark = async (id, index, note = '') => {
    const book = await get(`${STORE_KEY_PREFIX}${id}`);
    if (book) {
        book.bookmarks = book.bookmarks || [];

        // Check if bookmark exists near this index (within 5 words)
        const existingIdx = book.bookmarks.findIndex(b => Math.abs(b.index - index) < 5);

        if (existingIdx >= 0) {
            // Remove
            book.bookmarks.splice(existingIdx, 1);
        } else {
            // Add
            book.bookmarks.push({ index, note, date: Date.now() });
            // Sort by index
            book.bookmarks.sort((a, b) => a.index - b.index);
        }

        await set(`${STORE_KEY_PREFIX}${id}`, book);
        return book.bookmarks; // Return updated list
    }
    return [];
};

export const saveSession = async ({ wordsRead, timeSeconds, wpm }) => {
    if (wordsRead === 0 && timeSeconds === 0) return;

    let stats = await get(STATS_KEY) || { totalWordsRead: 0, totalTimeSeconds: 0, sessions: [] };

    stats.totalWordsRead += wordsRead;
    stats.totalTimeSeconds += timeSeconds;

    // Keep last 100 sessions to save space
    const newSession = { date: Date.now(), words: wordsRead, time: timeSeconds, wpm };
    stats.sessions = [newSession, ...stats.sessions].slice(0, 100);

    await set(STATS_KEY, stats);
    return stats;
};

export const getStats = async () => {
    return await get(STATS_KEY) || { totalWordsRead: 0, totalTimeSeconds: 0, sessions: [] };
};

export const getDailyStats = (sessions) => {
    if (!sessions) return { words: 0, time: 0 };
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);
    const today = startOfDay.getTime();

    return sessions.reduce((acc, session) => {
        if (session.date >= today) {
            acc.words += session.words;
            acc.time += session.time;
        }
        return acc;
    }, { words: 0, time: 0 });
};

export const getDailyGoal = async () => {
    return await get('daily_goal') || 5000;
};

export const setDailyGoal = async (goal) => {
    await set('daily_goal', goal);
};

export const getStreak = async () => {
    const stats = await getStats();
    if (!stats.sessions || stats.sessions.length === 0) return 0;

    // Extract unique dates (start of day)
    const sessionDates = [...new Set(stats.sessions.map(s => {
        const d = new Date(s.date);
        d.setHours(0, 0, 0, 0);
        return d.getTime();
    }))].sort((a, b) => b - a); // Newest first

    if (sessionDates.length === 0) return 0;

    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);
    const today = startOfToday.getTime();
    const yesterday = today - 86400000;

    // If last session was not today or yesterday, streak is broken
    if (sessionDates[0] < yesterday) return 0;

    let streak = 0;
    let currentCheck = sessionDates[0] === today ? today : yesterday;

    // Optimization: we could iterate through sessionDates instead of day by day
    // but day by day is safer for "consecutive" logic.
    while (sessionDates.includes(currentCheck)) {
        streak++;
        currentCheck -= 86400000;
    }

    return streak;
};
