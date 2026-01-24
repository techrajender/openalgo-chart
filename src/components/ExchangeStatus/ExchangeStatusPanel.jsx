import React, { useState, useEffect, useCallback } from 'react';
import { Wifi, RefreshCw } from 'lucide-react';
import { getAllExchangeStatus, fetchMarketTimings } from '../../utils/marketHours';
import ExchangeListItem from './ExchangeListItem';
import styles from './ExchangeStatusPanel.module.css';
import classNames from 'classnames';

const ExchangeStatusPanel = () => {
    const [exchanges, setExchanges] = useState([]);
    const [isRefreshing, setIsRefreshing] = useState(false);
    const [lastUpdated, setLastUpdated] = useState(null);
    const [currentTime, setCurrentTime] = useState(new Date());

    const loadExchangeStatus = useCallback(() => {
        const status = getAllExchangeStatus();
        setExchanges(status);
        setLastUpdated(new Date());
        setCurrentTime(new Date());
    }, []);

    const handleRefresh = useCallback(async () => {
        setIsRefreshing(true);
        try {
            // Force refresh from API (bypass localStorage cache)
            await fetchMarketTimings(null, true); // forceRefresh = true
            loadExchangeStatus();
        } catch (error) {
            console.error('[ExchangeStatus] Error refreshing:', error);
        } finally {
            setIsRefreshing(false);
        }
    }, [loadExchangeStatus]);

    // Load on mount - fetch from API if no cached data
    useEffect(() => {
        const initializeData = async () => {
            // First check if we have cached data
            const cachedStatus = getAllExchangeStatus();
            
            if (cachedStatus.length === 0) {
                // No cached data, fetch from API
                console.log('[ExchangeStatus] No cached data, fetching from API...');
                setIsRefreshing(true);
                try {
                    await fetchMarketTimings(null, false); // Don't force refresh, but fetch if not cached
                    loadExchangeStatus();
                } catch (error) {
                    console.error('[ExchangeStatus] Error fetching initial data:', error);
                } finally {
                    setIsRefreshing(false);
                }
            } else {
                // Use cached data
                loadExchangeStatus();
            }
        };

        initializeData();
        
        // Update current time every second
        const timeInterval = setInterval(() => {
            setCurrentTime(new Date());
        }, 1000);
        
        // Refresh exchange status every minute
        const statusInterval = setInterval(async () => {
            // Refresh from API periodically
            try {
                await fetchMarketTimings(null, false);
                loadExchangeStatus();
            } catch (error) {
                console.error('[ExchangeStatus] Error refreshing status:', error);
            }
        }, 60000);
        
        return () => {
            clearInterval(timeInterval);
            clearInterval(statusInterval);
        };
    }, [loadExchangeStatus]);


    return (
        <div className={styles.container}>
            {/* Header */}
            <div className={styles.header}>
                <div className={styles.title}>
                    <Wifi size={16} />
                    <span>Exchange Status</span>
                </div>
                <div className={styles.headerActions}>
                    <button
                        className={classNames(styles.refreshBtn, { [styles.refreshing]: isRefreshing })}
                        onClick={handleRefresh}
                        title="Refresh"
                    >
                        <RefreshCw size={14} />
                    </button>
                </div>
            </div>

            {/* Last Updated */}
            {lastUpdated && (
                <div className={styles.lastUpdated}>
                    Updated: {lastUpdated.toLocaleTimeString('en-IN', { 
                        hour: '2-digit', 
                        minute: '2-digit' 
                    })}
                </div>
            )}

            {/* Exchange List */}
            <div className={styles.list}>
                {exchanges.length === 0 ? (
                    <div className={styles.empty}>
                        <p>No exchange data available</p>
                        <p className={styles.emptySubtext}>
                            Click refresh to fetch market timings
                        </p>
                    </div>
                ) : (
                    <>
                        {/* Current Time Display */}
                        <div className={styles.currentTimeSection}>
                            <div className={styles.currentTimeLabel}>Current Time:</div>
                            <div className={styles.currentTimeValue}>
                                {currentTime.toLocaleTimeString('en-IN', { 
                                    hour: '2-digit', 
                                    minute: '2-digit',
                                    second: '2-digit',
                                    hour12: false 
                                })}
                            </div>
                        </div>

                        {/* Exchange List */}
                        {exchanges.map((exchange) => (
                            <ExchangeListItem
                                key={exchange.exchange}
                                exchange={exchange}
                                currentTime={currentTime}
                            />
                        ))}
                    </>
                )}
            </div>
        </div>
    );
};

export default ExchangeStatusPanel;
