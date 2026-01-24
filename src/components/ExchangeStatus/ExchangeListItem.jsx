import React from 'react';
import { Wifi, WifiOff } from 'lucide-react';
import styles from './ExchangeListItem.module.css';
import classNames from 'classnames';

const ExchangeListItem = ({ exchange, currentTime }) => {
    const formatTimeShort = (timestamp) => {
        const date = new Date(timestamp);
        return date.toLocaleTimeString('en-IN', { 
            hour: '2-digit', 
            minute: '2-digit',
            hour12: false 
        });
    };

    const isTimeInRange = (startTime, endTime, currentTime) => {
        const current = currentTime.getTime();
        return current >= startTime && current <= endTime;
    };

    const getStatusColor = (isOpen, status) => {
        if (status === 'Weekend') return styles.statusWeekend;
        if (isOpen) return styles.statusOpen;
        if (status === 'Pre-Market') return styles.statusPreMarket;
        return styles.statusClosed;
    };

    const getStatusIcon = (isOpen) => {
        return isOpen ? (
            <Wifi size={14} className={styles.iconOpen} />
        ) : (
            <WifiOff size={14} className={styles.iconClosed} />
        );
    };

    const inRange = isTimeInRange(exchange.start_time, exchange.end_time, currentTime);

    return (
        <div
            className={classNames(styles.item, getStatusColor(exchange.isOpen, exchange.status))}
        >
            <div className={styles.itemLeft}>
                {getStatusIcon(exchange.isOpen)}
                <span className={styles.exchangeName}>{exchange.exchange}</span>
            </div>
            <div className={styles.itemRight}>
                <span className={styles.status}>{exchange.status}</span>
                <div className={styles.timings}>
                    <div className={styles.timeRow}>
                        <span className={styles.timeLabel}>Start:</span>
                        <span className={styles.timeValue}>
                            {formatTimeShort(exchange.start_time)}
                        </span>
                    </div>
                    <div className={styles.timeRow}>
                        <span className={styles.timeLabel}>End:</span>
                        <span className={styles.timeValue}>
                            {formatTimeShort(exchange.end_time)}
                        </span>
                    </div>
                    <div className={classNames(styles.timeRow, styles.currentTimeRow)}>
                        <span className={styles.timeLabel}>Now:</span>
                        <span className={classNames(styles.timeValue, {
                            [styles.inRange]: inRange,
                            [styles.outOfRange]: !inRange
                        })}>
                            {currentTime.toLocaleTimeString('en-IN', { 
                                hour: '2-digit', 
                                minute: '2-digit',
                                second: '2-digit',
                                hour12: false 
                            })}
                        </span>
                        {inRange && (
                            <span className={styles.inRangeBadge}>✓ In Range</span>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ExchangeListItem;
