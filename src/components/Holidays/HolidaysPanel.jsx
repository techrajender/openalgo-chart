import React, { useState, useEffect, useCallback } from 'react';
import { Calendar, RefreshCw, ChevronDown } from 'lucide-react';
import { getApiBase, getApiKey } from '../../services/apiConfig';
import HolidayListItem from './HolidayListItem';
import styles from './HolidaysPanel.module.css';
import classNames from 'classnames';

const HolidaysPanel = () => {
    const [holidays, setHolidays] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [isRefreshing, setIsRefreshing] = useState(false);
    const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
    const [yearInfo, setYearInfo] = useState(null);
    const [error, setError] = useState(null);

    const fetchHolidays = useCallback(async (year, forceRefresh = false) => {
        if (isLoading && !forceRefresh) return;
        
        setIsLoading(true);
        setIsRefreshing(forceRefresh);
        setError(null);

        try {
            const apiKey = getApiKey();
            if (!apiKey) {
                setError('No API key configured');
                setIsLoading(false);
                setIsRefreshing(false);
                return;
            }

            const response = await fetch(`${getApiBase()}/market/holidays`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                credentials: 'include',
                body: JSON.stringify({
                    apikey: apiKey,
                    year: year
                })
            });

            if (!response.ok) {
                const errorText = await response.text().catch(() => 'Unable to read error');
                throw new Error(`Failed to fetch holidays: ${response.status} ${errorText}`);
            }

            const result = await response.json();
            
            if (result.status === 'success') {
                setHolidays(result.data || []);
                setYearInfo({
                    year: result.year,
                    timezone: result.timezone
                });
            } else {
                throw new Error(result.message || 'Failed to fetch holidays');
            }
        } catch (error) {
            console.error('[Holidays] Error fetching holidays:', error);
            setError(error.message || 'Failed to load holidays');
            setHolidays([]);
        } finally {
            setIsLoading(false);
            setIsRefreshing(false);
        }
    }, [isLoading]);

    const handleYearChange = useCallback((newYear) => {
        setSelectedYear(newYear);
        fetchHolidays(newYear, true);
    }, [fetchHolidays]);

    const handleRefresh = useCallback(() => {
        fetchHolidays(selectedYear, true);
    }, [fetchHolidays, selectedYear]);

    // Load holidays on mount
    useEffect(() => {
        fetchHolidays(selectedYear);
    }, []); // Only run on mount


    // Generate year options (previous year, current year, and next 2 years)
    const currentYear = new Date().getFullYear();
    const yearOptions = [];
    for (let i = currentYear - 1; i <= currentYear + 2; i++) {
        yearOptions.push(i);
    }

    // Group holidays by type
    const tradingHolidays = holidays.filter(h => h.holiday_type === 'TRADING_HOLIDAY');
    const settlementHolidays = holidays.filter(h => h.holiday_type === 'SETTLEMENT_HOLIDAY');
    const specialSessions = holidays.filter(h => h.holiday_type === 'SPECIAL_SESSION');

    return (
        <div className={styles.container}>
            {/* Header */}
            <div className={styles.header}>
                <div className={styles.title}>
                    <Calendar size={16} />
                    <span>Market Holidays</span>
                </div>
                <div className={styles.headerActions}>
                    <div className={styles.yearSelector}>
                        <select
                            className={styles.yearSelect}
                            value={selectedYear}
                            onChange={(e) => handleYearChange(Number(e.target.value))}
                            disabled={isLoading}
                        >
                            {yearOptions.map(year => (
                                <option key={year} value={year}>{year}</option>
                            ))}
                        </select>
                        <ChevronDown size={14} className={styles.chevron} />
                    </div>
                    <button
                        className={classNames(styles.refreshBtn, { [styles.refreshing]: isRefreshing })}
                        onClick={handleRefresh}
                        title="Refresh"
                        disabled={isLoading}
                    >
                        <RefreshCw size={14} />
                    </button>
                </div>
            </div>

            {/* Year Info */}
            {yearInfo && (
                <div className={styles.yearInfo}>
                    <span>Year: {yearInfo.year}</span>
                    <span className={styles.timezone}>Timezone: {yearInfo.timezone}</span>
                    <span className={styles.total}>Total: {holidays.length} holidays</span>
                </div>
            )}

            {/* Error Message */}
            {error && (
                <div className={styles.error}>
                    <p>{error}</p>
                    <button onClick={handleRefresh} className={styles.retryBtn}>
                        Retry
                    </button>
                </div>
            )}

            {/* Loading State */}
            {isLoading && !holidays.length && (
                <div className={styles.loading}>
                    <p>Loading holidays...</p>
                </div>
            )}

            {/* Holidays List */}
            <div className={styles.list}>
                {!isLoading && holidays.length === 0 && !error && (
                    <div className={styles.empty}>
                        <p>No holidays found for {selectedYear}</p>
                    </div>
                )}

                {/* Trading Holidays */}
                {tradingHolidays.length > 0 && (
                    <div className={styles.section}>
                        <div className={styles.sectionHeader}>
                            <span className={styles.sectionTitle}>Trading Holidays</span>
                            <span className={styles.sectionCount}>({tradingHolidays.length})</span>
                        </div>
                        {tradingHolidays.map((holiday, index) => (
                            <HolidayListItem key={index} holiday={holiday} />
                        ))}
                    </div>
                )}

                {/* Settlement Holidays */}
                {settlementHolidays.length > 0 && (
                    <div className={styles.section}>
                        <div className={styles.sectionHeader}>
                            <span className={styles.sectionTitle}>Settlement Holidays</span>
                            <span className={styles.sectionCount}>({settlementHolidays.length})</span>
                        </div>
                        {settlementHolidays.map((holiday, index) => (
                            <HolidayListItem key={index} holiday={holiday} />
                        ))}
                    </div>
                )}

                {/* Special Sessions */}
                {specialSessions.length > 0 && (
                    <div className={styles.section}>
                        <div className={styles.sectionHeader}>
                            <span className={styles.sectionTitle}>Special Sessions</span>
                            <span className={styles.sectionCount}>({specialSessions.length})</span>
                        </div>
                        {specialSessions.map((holiday, index) => (
                            <HolidayListItem key={index} holiday={holiday} />
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default HolidaysPanel;
