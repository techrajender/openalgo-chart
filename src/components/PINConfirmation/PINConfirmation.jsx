import React, { useState, useEffect, useRef, useCallback } from 'react';
import { RefreshCw, X, Trash2 } from 'lucide-react';
import styles from './PINConfirmation.module.css';

/**
 * Generate a random 6-digit PIN
 */
const generatePIN = () => {
    return Math.floor(100000 + Math.random() * 900000).toString();
};

/**
 * Format seconds to MM:SS
 */
const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
};

/**
 * PIN Confirmation Dialog Component
 */
const PINConfirmation = ({
    isOpen,
    onClose,
    onConfirm,
    title = 'Confirm Deletion',
    message = 'Enter the PIN to confirm deletion',
    itemName = '',
}) => {
    const [pin, setPin] = useState('');
    const [enteredPin, setEnteredPin] = useState(['', '', '', '', '', '']);
    const [timeLeft, setTimeLeft] = useState(60);
    const [isExpired, setIsExpired] = useState(false);
    const [isPinCorrect, setIsPinCorrect] = useState(false);
    const inputRefs = useRef([]);

    // Generate PIN when dialog opens
    useEffect(() => {
        if (isOpen) {
            const newPin = generatePIN();
            setPin(newPin);
            setEnteredPin(['', '', '', '', '', '']);
            setTimeLeft(60);
            setIsExpired(false);
            setIsPinCorrect(false);
            // Focus first input
            setTimeout(() => {
                inputRefs.current[0]?.focus();
            }, 100);
        }
    }, [isOpen]);

    // Countdown timer
    useEffect(() => {
        if (!isOpen || isExpired) return;

        const timer = setInterval(() => {
            setTimeLeft((prev) => {
                if (prev <= 1) {
                    setIsExpired(true);
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        return () => clearInterval(timer);
    }, [isOpen, isExpired]);

    // Regenerate PIN
    const handleRegenerate = useCallback(() => {
        const newPin = generatePIN();
        setPin(newPin);
        setEnteredPin(['', '', '', '', '', '']);
        setTimeLeft(60);
        setIsExpired(false);
        setIsPinCorrect(false);
        setTimeout(() => {
            inputRefs.current[0]?.focus();
        }, 100);
    }, []);

    // Handle delete confirmation
    const handleDelete = useCallback(() => {
        if (isPinCorrect) {
            onConfirm?.(pin);
        }
    }, [isPinCorrect, pin, onConfirm]);

    // Handle input change
    const handleInputChange = useCallback((index, value) => {
        // Only allow digits
        if (value && !/^\d$/.test(value)) return;

        const newEnteredPin = [...enteredPin];
        newEnteredPin[index] = value;
        setEnteredPin(newEnteredPin);

        // Auto-focus next input
        if (value && index < 5) {
            inputRefs.current[index + 1]?.focus();
        }

        // Check if all digits are entered and correct
        const enteredPinString = newEnteredPin.join('');
        if (newEnteredPin.every(digit => digit !== '') && enteredPinString === pin) {
            setIsPinCorrect(true);
        } else {
            setIsPinCorrect(false);
        }
    }, [enteredPin, pin]);

    // Handle backspace
    const handleKeyDown = useCallback((index, e) => {
        if (e.key === 'Backspace' && !enteredPin[index] && index > 0) {
            inputRefs.current[index - 1]?.focus();
        }
    }, [enteredPin]);

    // Handle paste
    const handlePaste = useCallback((e) => {
        e.preventDefault();
        const pastedData = e.clipboardData.getData('text').slice(0, 6);
        if (/^\d{6}$/.test(pastedData)) {
            const digits = pastedData.split('');
            const newEnteredPin = [...enteredPin];
            digits.forEach((digit, i) => {
                if (i < 6) {
                    newEnteredPin[i] = digit;
                }
            });
            setEnteredPin(newEnteredPin);
            if (pastedData === pin) {
                setIsPinCorrect(true);
            } else {
                setIsPinCorrect(false);
                inputRefs.current[5]?.focus();
            }
        }
    }, [enteredPin, pin]);

    if (!isOpen) return null;

    return (
        <div className={styles.overlay} onClick={onClose}>
            <div className={styles.dialog} onClick={(e) => e.stopPropagation()}>
                <div className={styles.header}>
                    <h3 className={styles.title}>{title}</h3>
                    <button className={styles.closeBtn} onClick={onClose} aria-label="Close">
                        <X size={18} />
                    </button>
                </div>

                <div className={styles.content}>
                    <p className={styles.message}>
                        {message}
                        {itemName && (
                            <span className={styles.itemName}> "{itemName}"</span>
                        )}
                    </p>

                    <div className={styles.pinDisplay}>
                        <div className={styles.pinLabel}>PIN:</div>
                        <div className={styles.pinValue}>{pin}</div>
                    </div>

                    <div className={styles.timer}>
                        <span className={`${styles.timerText} ${isExpired ? styles.expired : ''}`}>
                            {isExpired ? 'Expired' : formatTime(timeLeft)}
                        </span>
                    </div>

                    <div className={styles.inputContainer}>
                        <label className={styles.inputLabel}>Enter PIN:</label>
                        <div className={styles.pinInputs}>
                            {enteredPin.map((digit, index) => (
                                <input
                                    key={index}
                                    ref={(el) => (inputRefs.current[index] = el)}
                                    type="text"
                                    inputMode="numeric"
                                    maxLength={1}
                                    value={digit}
                                    onChange={(e) => handleInputChange(index, e.target.value)}
                                    onKeyDown={(e) => handleKeyDown(index, e)}
                                    onPaste={index === 0 ? handlePaste : undefined}
                                    className={`${styles.pinInput} ${digit ? styles.filled : ''}`}
                                    disabled={isExpired}
                                />
                            ))}
                        </div>
                    </div>

                    {isExpired && (
                        <div className={styles.expiredMessage}>
                            PIN has expired. Please regenerate to continue.
                        </div>
                    )}

                    {isPinCorrect && !isExpired && (
                        <div className={styles.successMessage}>
                            PIN verified! Click Delete to confirm.
                        </div>
                    )}
                </div>

                <div className={styles.footer}>
                    <button className={styles.cancelBtn} onClick={onClose}>
                        Cancel
                    </button>
                    {isExpired && (
                        <button
                            className={styles.regenerateBtnLarge}
                            onClick={handleRegenerate}
                        >
                            <RefreshCw size={16} />
                            Regenerate PIN
                        </button>
                    )}
                    {isPinCorrect && !isExpired && (
                        <button
                            className={styles.deleteBtn}
                            onClick={handleDelete}
                        >
                            <Trash2 size={16} />
                            Delete
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
};

export default PINConfirmation;
