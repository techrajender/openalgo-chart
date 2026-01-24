import React, { useState, useEffect, useCallback } from 'react';
import { Wifi, WifiOff, RefreshCw, CheckCircle, XCircle, AlertCircle, Copy, Check, Radio } from 'lucide-react';
import { subscribeToConnectionStatus, ConnectionState } from '../../services/connectionStatus';
import { sharedWebSocket } from '../../services/openalgo';
import { ping } from '../../services/accountService';
import { getApiBase, getWebSocketUrl, getApiKey, getHostUrl } from '../../services/apiConfig';
import styles from './ConnectionStatusPanel.module.css';
import classNames from 'classnames';

const ConnectionStatusPanel = () => {
    const [wsStatus, setWsStatus] = useState(ConnectionState.DISCONNECTED);
    const [httpStatus, setHttpStatus] = useState(false);
    const [isReconnecting, setIsReconnecting] = useState(false);
    const [lastChecked, setLastChecked] = useState(new Date());
    const [copiedField, setCopiedField] = useState(null);

    // Subscribe to WebSocket connection status
    useEffect(() => {
        const unsubscribe = subscribeToConnectionStatus((status) => {
            setWsStatus(status);
        });
        return unsubscribe;
    }, []);

    // Check HTTP API connection
    const checkHttpConnection = useCallback(async () => {
        try {
            const result = await ping();
            setHttpStatus(result !== null);
            setLastChecked(new Date());
        } catch (error) {
            setHttpStatus(false);
            setLastChecked(new Date());
        }
    }, []);

    // Initial check and periodic updates
    useEffect(() => {
        checkHttpConnection();
        const interval = setInterval(checkHttpConnection, 5000); // Check every 5 seconds
        return () => clearInterval(interval);
    }, [checkHttpConnection]);

    // Handle reconnect
    const handleReconnect = useCallback(async () => {
        setIsReconnecting(true);
        try {
            // Reconnect WebSocket
            sharedWebSocket.reconnect();
            
            // Check HTTP connection
            await checkHttpConnection();
        } catch (error) {
            console.error('[ConnectionStatus] Reconnect error:', error);
        } finally {
            setIsReconnecting(false);
        }
    }, [checkHttpConnection]);

    // Copy to clipboard
    const handleCopy = useCallback(async (text, fieldName) => {
        try {
            await navigator.clipboard.writeText(text);
            setCopiedField(fieldName);
            setTimeout(() => setCopiedField(null), 2000);
        } catch (error) {
            console.error('Failed to copy:', error);
        }
    }, []);

    const apiKey = getApiKey();
    const apiBase = getApiBase();
    const wsUrl = getWebSocketUrl();
    const hostUrl = getHostUrl();
    const maskedApiKey = apiKey ? `${apiKey.substring(0, 8)}...${apiKey.substring(apiKey.length - 4)}` : 'Not configured';

    const getStatusIcon = (isConnected) => {
        return isConnected ? (
            <CheckCircle size={16} className={styles.iconConnected} />
        ) : (
            <XCircle size={16} className={styles.iconDisconnected} />
        );
    };

    const getStatusText = (isConnected) => {
        return isConnected ? 'Connected' : 'Disconnected';
    };

    const getStatusClass = (isConnected) => {
        return isConnected ? styles.statusConnected : styles.statusDisconnected;
    };

    const wsConnected = wsStatus === ConnectionState.CONNECTED;
    const wsConnecting = wsStatus === ConnectionState.CONNECTING || wsStatus === ConnectionState.RECONNECTING;
    const isLive = httpStatus && wsConnected;

    return (
        <div className={styles.panel}>
            <div className={styles.header}>
                <div className={styles.headerLeft}>
                    {isLive ? (
                        <Radio size={18} className={styles.liveIcon} />
                    ) : (
                        <Wifi size={18} className={styles.headerIcon} />
                    )}
                    <h3 className={styles.title}>Connection Status</h3>
                    {isLive && (
                        <span className={styles.liveBadge}>
                            <span className={styles.liveDot}></span>
                            LIVE
                        </span>
                    )}
                </div>
                <button
                    className={styles.refreshButton}
                    onClick={checkHttpConnection}
                    title="Refresh status"
                >
                    <RefreshCw size={16} />
                </button>
            </div>

            <div className={styles.content}>
                {/* Overall Status */}
                <div className={styles.section}>
                    <div className={styles.sectionTitle}>Overall Status</div>
                    <div className={styles.statusCard}>
                        <div className={styles.statusRow}>
                            <span className={styles.statusLabel}>HTTP API:</span>
                            <div className={styles.statusValue}>
                                {httpStatus ? (
                                    <div className={styles.liveIndicator}>
                                        <Radio size={16} className={styles.liveIconSmall} />
                                    </div>
                                ) : (
                                    getStatusIcon(httpStatus)
                                )}
                                <span className={classNames(styles.statusText, httpStatus ? styles.liveStatus : getStatusClass(httpStatus))}>
                                    {httpStatus ? 'Connected' : getStatusText(httpStatus)}
                                </span>
                            </div>
                        </div>
                        <div className={styles.statusRow}>
                            <span className={styles.statusLabel}>WebSocket:</span>
                            <div className={styles.statusValue}>
                                {wsConnecting ? (
                                    <RefreshCw size={16} className={styles.iconConnecting} />
                                ) : wsConnected ? (
                                    <div className={styles.liveIndicator}>
                                        <Radio size={16} className={styles.liveIconSmall} />
                                    </div>
                                ) : (
                                    getStatusIcon(wsConnected)
                                )}
                                <span className={classNames(styles.statusText, wsConnected ? styles.liveStatus : getStatusClass(wsConnected))}>
                                    {wsConnecting ? 'Connecting...' : wsConnected ? 'Connected' : getStatusText(wsConnected)}
                                </span>
                            </div>
                        </div>
                        <div className={styles.lastChecked}>
                            Last checked: {lastChecked.toLocaleTimeString()}
                        </div>
                    </div>
                </div>

                {/* Connection Details */}
                <div className={styles.section}>
                    <div className={styles.sectionTitle}>Connection Details</div>
                    <div className={styles.detailsCard}>
                        <div className={styles.detailRow}>
                            <span className={styles.detailLabel}>HTTP Base URL:</span>
                            <div className={styles.detailValue}>
                                <code className={styles.code}>{apiBase}</code>
                                <button
                                    className={styles.copyButton}
                                    onClick={() => handleCopy(apiBase, 'apiBase')}
                                    title="Copy URL"
                                >
                                    {copiedField === 'apiBase' ? (
                                        <Check size={14} className={styles.iconCopied} />
                                    ) : (
                                        <Copy size={14} />
                                    )}
                                </button>
                            </div>
                        </div>
                        <div className={styles.detailRow}>
                            <span className={styles.detailLabel}>WebSocket URL:</span>
                            <div className={styles.detailValue}>
                                <code className={styles.code}>{wsUrl}</code>
                                <button
                                    className={styles.copyButton}
                                    onClick={() => handleCopy(wsUrl, 'wsUrl')}
                                    title="Copy URL"
                                >
                                    {copiedField === 'wsUrl' ? (
                                        <Check size={14} className={styles.iconCopied} />
                                    ) : (
                                        <Copy size={14} />
                                    )}
                                </button>
                            </div>
                        </div>
                        <div className={styles.detailRow}>
                            <span className={styles.detailLabel}>Host URL:</span>
                            <div className={styles.detailValue}>
                                <code className={styles.code}>{hostUrl}</code>
                                <button
                                    className={styles.copyButton}
                                    onClick={() => handleCopy(hostUrl, 'hostUrl')}
                                    title="Copy URL"
                                >
                                    {copiedField === 'hostUrl' ? (
                                        <Check size={14} className={styles.iconCopied} />
                                    ) : (
                                        <Copy size={14} />
                                    )}
                                </button>
                            </div>
                        </div>
                        <div className={styles.detailRow}>
                            <span className={styles.detailLabel}>API Key:</span>
                            <div className={styles.detailValue}>
                                <code className={styles.code}>{maskedApiKey}</code>
                                {apiKey && (
                                    <button
                                        className={styles.copyButton}
                                        onClick={() => handleCopy(apiKey, 'apiKey')}
                                        title="Copy API Key"
                                    >
                                        {copiedField === 'apiKey' ? (
                                            <Check size={14} className={styles.iconCopied} />
                                        ) : (
                                            <Copy size={14} />
                                        )}
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Actions */}
                <div className={styles.section}>
                    <div className={styles.sectionTitle}>Actions</div>
                    <div className={styles.actionsCard}>
                        <button
                            className={classNames(styles.reconnectButton, {
                                [styles.reconnecting]: isReconnecting
                            })}
                            onClick={handleReconnect}
                            disabled={isReconnecting}
                        >
                            {isReconnecting ? (
                                <>
                                    <RefreshCw size={16} className={styles.spinning} />
                                    <span>Reconnecting...</span>
                                </>
                            ) : (
                                <>
                                    <RefreshCw size={16} />
                                    <span>Reconnect</span>
                                </>
                            )}
                        </button>
                        {(!httpStatus || !wsConnected) && (
                            <div className={styles.warning}>
                                <AlertCircle size={14} />
                                <span>One or more connections are down. Click Reconnect to retry.</span>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ConnectionStatusPanel;
