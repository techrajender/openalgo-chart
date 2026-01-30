/**
 * OpenAlgo Section Component (rapoalgo branding)
 * Connection settings for SettingsPopup
 */
import React, { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import styles from '../SettingsPopup.module.css';

const OpenAlgoSection = ({
    localHostUrl,
    setLocalHostUrl,
    localApiKey,
    setLocalApiKey,
    localWsUrl,
    setLocalWsUrl,
    localUsername,
    setLocalUsername,
}) => {
    const [showApiKey, setShowApiKey] = useState(false);

    return (
        <div className={styles.section}>
            <h3 className={styles.sectionTitle}>RAPOALGO CONNECTION</h3>

            <div className={styles.inputGroup}>
                <label className={styles.inputLabel}>Host URL</label>
                <input
                    type="text"
                    value={localHostUrl}
                    onChange={(e) => setLocalHostUrl(e.target.value)}
                    placeholder="http://127.0.0.1:5000"
                    className={styles.input}
                />
                <p className={styles.inputHint}>
                    Default: http://127.0.0.1:5000. Change to use a custom rapoalgo server URL.
                </p>
            </div>

            <div className={styles.inputGroup}>
                <label className={styles.inputLabel}>API Key</label>
                <div className={styles.inputWithIcon}>
                    <input
                        type={showApiKey ? "text" : "password"}
                        value={localApiKey}
                        onChange={(e) => setLocalApiKey(e.target.value)}
                        placeholder="Enter your rapoalgo API key"
                        className={styles.input}
                    />
                    <button
                        type="button"
                        className={styles.eyeButton}
                        onClick={() => setShowApiKey(!showApiKey)}
                        title={showApiKey ? "Hide API key" : "Show API key"}
                    >
                        {showApiKey ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                </div>
            </div>

            <div className={styles.inputGroup}>
                <label className={styles.inputLabel}>WebSocket URL</label>
                <input
                    type="text"
                    value={localWsUrl}
                    onChange={(e) => setLocalWsUrl(e.target.value)}
                    placeholder="127.0.0.1:8765"
                    className={styles.input}
                />
                <p className={styles.inputHint}>
                    Default: 127.0.0.1:8765. Change to use a custom domain (e.g., rapoalgo.example.com:8765)
                </p>
            </div>

            <div className={styles.inputGroup}>
                <label className={styles.inputLabel}>rapoalgo Username</label>
                <input
                    type="text"
                    value={localUsername}
                    onChange={(e) => setLocalUsername(e.target.value)}
                    placeholder="Enter your rapoalgo login username"
                    className={styles.input}
                />
                <p className={styles.inputHint}>
                    Your rapoalgo login username (NOT Telegram username). Required for Telegram notifications.
                </p>
            </div>
        </div>
    );
};

export default OpenAlgoSection;
