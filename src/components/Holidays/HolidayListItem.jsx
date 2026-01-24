import React from 'react';
import styles from './HolidayListItem.module.css';
import classNames from 'classnames';

const HolidayListItem = ({ holiday }) => {
    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-IN', {
            weekday: 'short',
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    };

    const formatTime = (timestamp) => {
        const date = new Date(timestamp);
        return date.toLocaleTimeString('en-IN', {
            hour: '2-digit',
            minute: '2-digit',
            hour12: false
        });
    };

    const getHolidayTypeClass = (type) => {
        if (type === 'SPECIAL_SESSION') return styles.specialSession;
        if (type === 'SETTLEMENT_HOLIDAY') return styles.settlementHoliday;
        return styles.tradingHoliday;
    };

    const getHolidayTypeLabel = (type) => {
        if (type === 'SPECIAL_SESSION') return 'Special Session';
        if (type === 'SETTLEMENT_HOLIDAY') return 'Settlement Holiday';
        return 'Trading Holiday';
    };

    return (
        <div className={classNames(styles.item, getHolidayTypeClass(holiday.holiday_type))}>
            <div className={styles.itemLeft}>
                <div className={styles.date}>{formatDate(holiday.date)}</div>
                <div className={styles.description}>{holiday.description}</div>
            </div>
            <div className={styles.itemRight}>
                <span className={styles.typeBadge}>{getHolidayTypeLabel(holiday.holiday_type)}</span>
                {(holiday.holiday_type === 'TRADING_HOLIDAY' || holiday.holiday_type === 'SETTLEMENT_HOLIDAY') && holiday.closed_exchanges && holiday.closed_exchanges.length > 0 && (
                    <div className={styles.exchanges}>
                        <span className={styles.exchangeLabel}>Closed:</span>
                        <span className={styles.exchangeList}>
                            {holiday.closed_exchanges.join(', ')}
                        </span>
                    </div>
                )}
                {holiday.holiday_type === 'TRADING_HOLIDAY' && holiday.open_exchanges && holiday.open_exchanges.length > 0 && (
                    <div className={styles.exchangeDetails}>
                        {holiday.open_exchanges.map((ex, idx) => (
                            <div key={idx} className={styles.exchangeItem}>
                                <span className={styles.exchangeName}>{ex.exchange}</span>
                                <span className={styles.exchangeTime}>
                                    {formatTime(ex.start_time)} - {formatTime(ex.end_time)}
                                </span>
                            </div>
                        ))}
                    </div>
                )}
                {holiday.holiday_type === 'SPECIAL_SESSION' && holiday.open_exchanges && holiday.open_exchanges.length > 0 && (
                    <div className={styles.exchangeDetails}>
                        {holiday.open_exchanges.map((ex, idx) => (
                            <div key={idx} className={styles.exchangeItem}>
                                <span className={styles.exchangeName}>{ex.exchange}</span>
                                <span className={styles.exchangeTime}>
                                    {formatTime(ex.start_time)} - {formatTime(ex.end_time)}
                                </span>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default HolidayListItem;
