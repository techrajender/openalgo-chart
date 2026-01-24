/**
 * Market Hours Utility
 * Functions for checking if stock market is open
 * Uses API to fetch market timings for different exchanges
 */

import { getApiBase, getApiKey } from '../services/apiConfig';

// Fallback market timing constants (IST) - used if API fails
const FALLBACK_MARKET_OPEN = { hour: 9, minute: 15 };
const FALLBACK_MARKET_CLOSE = { hour: 15, minute: 30 };

// localStorage key for market timings
const STORAGE_KEY = 'tv_market_timings';
const CACHE_DURATION_MS = 24 * 60 * 60 * 1000; // 24 hours

/**
 * Get market timings from localStorage
 * @param {string} date - Date in YYYY-MM-DD format
 * @param {boolean} allowExpired - If true, return expired cache as fallback
 * @returns {Object|null} Map of exchange -> { start_time, end_time } or null
 */
const getCachedTimings = (date, allowExpired = false) => {
    try {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (!stored) {
            console.log('[MarketHours] No data in localStorage');
            return null;
        }
        
        const cache = JSON.parse(stored);
        const cached = cache[date];
        
        if (!cached) {
            console.log('[MarketHours] No cached data for date:', date);
            return null;
        }
        
        const age = Date.now() - cached.timestamp;
        const isExpired = age >= CACHE_DURATION_MS;
        
        if (!isExpired) {
            console.log('[MarketHours] Using valid cache (age:', Math.floor(age / 1000), 'seconds)');
            return cached.data;
        }
        
        if (allowExpired) {
            console.log('[MarketHours] Using expired cache as fallback (age:', Math.floor(age / 1000), 'seconds)');
            return cached.data;
        }
        
        console.log('[MarketHours] Cache expired, will fetch from API');
        return null;
    } catch (error) {
        console.error('[MarketHours] Error reading from localStorage:', error);
        return null;
    }
};

/**
 * Save market timings to localStorage
 * @param {string} date - Date in YYYY-MM-DD format
 * @param {Object} timings - Map of exchange -> { start_time, end_time }
 */
const saveCachedTimings = (date, timings) => {
    try {
        const stored = localStorage.getItem(STORAGE_KEY);
        const cache = stored ? JSON.parse(stored) : {};
        
        cache[date] = {
            data: timings,
            timestamp: Date.now()
        };
        
        // Keep only last 7 days in cache
        const dates = Object.keys(cache).sort();
        if (dates.length > 7) {
            dates.slice(0, dates.length - 7).forEach(oldDate => {
                delete cache[oldDate];
            });
        }
        
        localStorage.setItem(STORAGE_KEY, JSON.stringify(cache));
    } catch (error) {
        console.error('[MarketHours] Error saving to localStorage:', error);
    }
};

/**
 * Get all cached exchanges for today
 * @returns {Array} Array of exchange codes
 */
export const getCachedExchanges = () => {
    const today = new Date().toISOString().split('T')[0];
    const timings = getCachedTimings(today);
    return timings ? Object.keys(timings) : [];
};

/**
 * Convert HH:MM time string to epoch milliseconds for a given date
 * @param {string} timeStr - Time in "HH:MM" format
 * @param {string} date - Date in YYYY-MM-DD format
 * @returns {number} Epoch milliseconds
 */
const timeStringToTimestamp = (timeStr, date) => {
    const [hours, minutes] = timeStr.split(':').map(Number);
    const dateObj = new Date(date + 'T00:00:00');
    dateObj.setHours(hours, minutes, 0, 0);
    return dateObj.getTime();
};

/**
 * Fetch market timings from API
 * @param {string} date - Date in YYYY-MM-DD format (defaults to today)
 * @param {boolean} forceRefresh - If true, bypass localStorage cache and fetch from API
 * @returns {Promise<Object>} Map of exchange -> { start_time, end_time }
 */
export const fetchMarketTimings = async (date = null, forceRefresh = false) => {
    const today = date || new Date().toISOString().split('T')[0];
    
    // Check localStorage cache first (unless force refresh)
    if (!forceRefresh) {
        const cached = getCachedTimings(today);
        if (cached) {
            console.log('[MarketHours] Using cached timings from localStorage');
            return cached;
        }
    }

    // If not in cache or force refresh, fetch from API
    console.log('[MarketHours] Fetching market timings from API');
    try {
        const apiKey = getApiKey();
        if (!apiKey) {
            console.warn('[MarketHours] No API key, using fallback timings');
            return null;
        }

        // Build URL with API key as query parameter (GET request pattern)
        const url = `${getApiBase()}/market/timings/exchanges?apikey=${encodeURIComponent(apiKey)}`;
        console.log('[MarketHours] Fetching from URL:', url);
        
        const response = await fetch(url, {
            method: 'GET',
            credentials: 'include',
        });

        console.log('[MarketHours] Response status:', response.status, response.statusText);

        if (!response.ok) {
            const errorText = await response.text().catch(() => 'Unable to read error');
            console.warn('[MarketHours] Failed to fetch market timings:', response.status, errorText);
            // Try to use cached data even if expired
            const expiredCache = getCachedTimings(today, true); // Allow expired cache
            if (expiredCache) {
                console.log('[MarketHours] Using expired cache as fallback');
                return expiredCache;
            }
            return null;
        }

        const result = await response.json();
        console.log('[MarketHours] API response:', result);
        
        if (result.status === 'success' && result.data && result.data.exchanges && Array.isArray(result.data.exchanges)) {
            // Convert array to map for easy lookup
            // Convert HH:MM strings to epoch milliseconds for the target date
            const timingsMap = {};
            result.data.exchanges.forEach(item => {
                if (item.exchange && item.start_time && item.end_time) {
                    timingsMap[item.exchange] = {
                        start_time: timeStringToTimestamp(item.start_time, today),
                        end_time: timeStringToTimestamp(item.end_time, today)
                    };
                }
            });

            console.log('[MarketHours] Parsed timings map:', timingsMap);

            // Save to localStorage
            saveCachedTimings(today, timingsMap);
            console.log('[MarketHours] Market timings saved to localStorage:', Object.keys(timingsMap));

            return timingsMap;
        }

        console.warn('[MarketHours] Invalid response format:', result);
        return null;
    } catch (error) {
        console.error('[MarketHours] Error fetching market timings:', error);
        // Try to use cached data even if expired
        const expiredCache = getCachedTimings(today, true); // Allow expired cache
        if (expiredCache) {
            console.log('[MarketHours] Using expired cache as fallback after error');
            return expiredCache;
        }
        return null;
    }
};

/**
 * Get market timings for a specific exchange
 * @param {string} exchange - Exchange code (e.g., 'NSE', 'BSE')
 * @param {string} date - Date in YYYY-MM-DD format (optional)
 * @returns {Promise<{start_time: number, end_time: number}|null>}
 */
const getExchangeTimings = async (exchange = 'NSE', date = null) => {
    const timings = await fetchMarketTimings(date);
    if (timings && timings[exchange]) {
        return timings[exchange];
    }
    return null;
};

/**
 * Get current market status using API timings
 * @param {string} exchange - Exchange code (optional, defaults to NSE)
 * @returns {Promise<{ isOpen: boolean, status: string }>}
 */
export const getMarketStatus = async (exchange = 'NSE') => {
    const now = new Date();
    const day = now.getDay();

    // Weekend check (Saturday = 6, Sunday = 0)
    if (day === 0 || day === 6) {
        return { isOpen: false, status: 'Weekend' };
    }

    // Try to get timings from API
    const timings = await getExchangeTimings(exchange);
    
    if (timings) {
        const currentTime = now.getTime();
        const startTime = timings.start_time;
        const endTime = timings.end_time;

        if (currentTime >= startTime && currentTime <= endTime) {
            return { isOpen: true, status: 'Market Open' };
        } else if (currentTime < startTime) {
            return { isOpen: false, status: 'Pre-Market' };
        } else {
            return { isOpen: false, status: 'Market Closed' };
        }
    }

    // Fallback to hardcoded timings if API fails
    const hours = now.getHours();
    const minutes = now.getMinutes();
    const timeInMinutes = hours * 60 + minutes;
    const openTime = FALLBACK_MARKET_OPEN.hour * 60 + FALLBACK_MARKET_OPEN.minute;
    const closeTime = FALLBACK_MARKET_CLOSE.hour * 60 + FALLBACK_MARKET_CLOSE.minute;

    if (timeInMinutes >= openTime && timeInMinutes <= closeTime) {
        return { isOpen: true, status: 'Market Open' };
    } else if (timeInMinutes < openTime) {
        return { isOpen: false, status: 'Pre-Market' };
    } else {
        return { isOpen: false, status: 'Market Closed' };
    }
};

/**
 * Get exchange end time for a specific exchange
 * @param {string} exchange - Exchange code (optional, defaults to NSE)
 * @returns {number|null} End time in epoch milliseconds, or null if not available
 */
export const getExchangeEndTime = (exchange = 'NSE') => {
    const now = new Date();
    const today = now.toISOString().split('T')[0];
    const cached = getCachedTimings(today);
    
    if (cached && cached[exchange]) {
        return cached[exchange].end_time;
    }

    // Fallback to hardcoded timings
    const hours = FALLBACK_MARKET_CLOSE.hour;
    const minutes = FALLBACK_MARKET_CLOSE.minute;
    const dateObj = new Date(today + 'T00:00:00');
    dateObj.setHours(hours, minutes, 0, 0);
    return dateObj.getTime();
};

/**
 * Check if market is currently open (synchronous version with caching)
 * Uses cached API response or falls back to hardcoded values
 * @param {string} exchange - Exchange code (optional, defaults to NSE)
 * @returns {boolean}
 */
export const isMarketOpen = (exchange = 'NSE') => {
    const now = new Date();
    const day = now.getDay();

    // Weekend check
    if (day === 0 || day === 6) {
        return false;
    }

    const today = now.toISOString().split('T')[0];
    const cached = getCachedTimings(today);
    
    if (cached && cached[exchange]) {
        const currentTime = now.getTime();
        const { start_time, end_time } = cached[exchange];
        return currentTime >= start_time && currentTime <= end_time;
    }

    // Fallback to hardcoded timings
    const hours = now.getHours();
    const minutes = now.getMinutes();
    const timeInMinutes = hours * 60 + minutes;
    const openTime = FALLBACK_MARKET_OPEN.hour * 60 + FALLBACK_MARKET_OPEN.minute;
    const closeTime = FALLBACK_MARKET_CLOSE.hour * 60 + FALLBACK_MARKET_CLOSE.minute;
    
    return timeInMinutes >= openTime && timeInMinutes <= closeTime;
};

/**
 * Pre-fetch market timings for today (call this on app startup)
 * Only fetches from API if not already in localStorage
 * This ensures the cache is populated before first check
 */
export const prefetchMarketTimings = async () => {
    try {
        const today = new Date().toISOString().split('T')[0];
        const cached = getCachedTimings(today);
        
        if (cached) {
            console.log('[MarketHours] Market timings already in localStorage, skipping API call');
            return cached;
        }
        
        console.log('[MarketHours] No data in localStorage, fetching from API...');
        const timings = await fetchMarketTimings();
        if (timings) {
            console.log('[MarketHours] Market timings prefetched and saved to localStorage');
        }
        return timings;
    } catch (error) {
        console.warn('[MarketHours] Failed to prefetch market timings:', error);
        return null;
    }
};

/**
 * Get all exchanges with their current market status
 * @param {string} date - Optional date in YYYY-MM-DD format (defaults to today)
 * @param {Date} compareTime - Optional time to compare against (defaults to now)
 * @returns {Array} Array of { exchange, isOpen, status, start_time, end_time }
 */
export const getAllExchangeStatus = (date = null, compareTime = null) => {
    const now = compareTime || new Date();
    const targetDate = date || now.toISOString().split('T')[0];
    const day = now.getDay();
    const cached = getCachedTimings(targetDate);
    const currentTime = now.getTime();
    
    if (!cached) {
        return [];
    }
    
    return Object.keys(cached).map(exchange => {
        const { start_time, end_time } = cached[exchange];
        let isOpen = false;
        let status = 'Market Closed';
        
        if (day === 0 || day === 6) {
            status = 'Weekend';
        } else if (currentTime >= start_time && currentTime <= end_time) {
            isOpen = true;
            status = 'Market Open';
        } else if (currentTime < start_time) {
            status = 'Pre-Market';
        }
        
        return {
            exchange,
            isOpen,
            status,
            start_time,
            end_time
        };
    }).sort((a, b) => a.exchange.localeCompare(b.exchange));
};

/**
 * Clear market timings cache (useful for testing or when date changes)
 */
export const clearMarketTimingsCache = () => {
    try {
        localStorage.removeItem(STORAGE_KEY);
        console.log('[MarketHours] Market timings cache cleared');
    } catch (error) {
        console.error('[MarketHours] Error clearing cache:', error);
    }
};

export default {
    getMarketStatus,
    isMarketOpen,
    prefetchMarketTimings,
    fetchMarketTimings,
    getAllExchangeStatus,
    getCachedExchanges,
    clearMarketTimingsCache,
    getExchangeEndTime,
};
