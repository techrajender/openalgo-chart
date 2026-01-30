import React, { useState, useEffect } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { getThemeType } from '../../utils/chartTheme';

const DEFAULT_HOST = 'http://127.0.0.1:5000';

// Add keyframes animation
const styleSheet = document.createElement('style');
styleSheet.textContent = `
  @keyframes apiDialogSlideIn {
    from {
      opacity: 0;
      transform: translateY(-20px) scale(0.95);
    }
    to {
      opacity: 1;
      transform: translateY(0) scale(1);
    }
  }
  @keyframes apiDialogFadeIn {
    from {
      opacity: 0;
    }
    to {
      opacity: 1;
    }
  }
`;
if (!document.head.querySelector('#api-dialog-animations')) {
  styleSheet.id = 'api-dialog-animations';
  document.head.appendChild(styleSheet);
}

const ApiKeyDialog = ({ onSave, onClose }) => {
    const { theme } = useTheme();
    const isDark = getThemeType(theme) === 'dark';

    const [hostUrl, setHostUrl] = useState(() => {
        return localStorage.getItem('oa_host_url') || DEFAULT_HOST;
    });
    const [apiKey, setApiKey] = useState('');
    const [showApiKey, setShowApiKey] = useState(false);
    const [error, setError] = useState('');
    const [isValidating, setIsValidating] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!apiKey.trim()) {
            setError('Please enter your API key');
            return;
        }

        setIsValidating(true);
        setError('');

        try {
            // Save host URL before validation
            localStorage.setItem('oa_host_url', hostUrl);

            // For local development, use relative path to leverage Vite proxy
            // This avoids CORS issues when frontend (localhost:5001) calls backend (127.0.0.1:5000)
            const isLocalhost = hostUrl === DEFAULT_HOST ||
                hostUrl === 'http://localhost:5000' ||
                hostUrl === 'http://127.0.0.1:5000';
            const apiUrl = isLocalhost
                ? `/api/v1/chart?apikey=${encodeURIComponent(apiKey.trim())}`
                : `${hostUrl}/api/v1/chart?apikey=${encodeURIComponent(apiKey.trim())}`;

            // Validate API key and fetch preferences in one request
            // Uses GET with apikey as query parameter
            const response = await fetch(apiUrl, {
                method: 'GET',
                credentials: 'include'
            });

            if (response.ok) {
                // API key is valid - save API key
                localStorage.setItem('oa_apikey', apiKey.trim());

                // Parse and save preferences directly from the validation response
                // This eliminates the need for a separate cloud sync fetch
                try {
                    const result = await response.json();
                    // Response format: { status: 'success', data: {...prefs...} }
                    const prefs = result.data || result;
                    if (prefs && typeof prefs === 'object') {
                        Object.entries(prefs).forEach(([key, value]) => {
                            if (value !== null && value !== undefined) {
                                localStorage.setItem(key, value);
                            }
                        });
                        // Mark that cloud data has been loaded to skip cloud sync
                        localStorage.setItem('_cloud_sync_done', 'true');
                    }
                } catch (parseError) {
                    console.warn('[ApiKeyDialog] Could not parse preferences, cloud sync will handle it');
                }

                onSave(apiKey.trim());
            } else if (response.status === 400 || response.status === 401 || response.status === 403) {
                // Invalid API key
                setError('Invalid API key. Please check your credentials and try again.');
            } else {
                // Other server error
                setError(`Server error: ${response.status}. Please try again later.`);
            }
        } catch (err) {
            console.error('[ApiKeyDialog] Validation error:', err);
            setError('Could not connect to rapoalgo server. Please check if the server is running.');
        } finally {
            setIsValidating(false);
        }
    };

    const inputStyle = {
        width: '100%',
        padding: '14px 16px',
        backgroundColor: isDark ? '#131722' : '#f9fafb',
        border: isDark ? '1px solid #363a45' : '1px solid #e5e7eb',
        borderRadius: '8px',
        color: isDark ? '#d1d4dc' : '#131722',
        fontSize: '14px',
        outline: 'none',
        boxSizing: 'border-box',
        transition: 'all 0.2s ease',
        fontFamily: 'inherit'
    };

    const labelStyle = {
        display: 'block',
        color: isDark ? '#d1d4dc' : '#131722',
        fontSize: '14px',
        marginBottom: '10px',
        fontWeight: 600
    };

    const hintStyle = {
        margin: '8px 0 0 0',
        color: isDark ? '#787b86' : '#6b7280',
        fontSize: '12px',
        lineHeight: 1.5
    };

    return (
        <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: isDark ? 'rgba(0, 0, 0, 0.8)' : 'rgba(0, 0, 0, 0.6)',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            zIndex: 10000,
            backdropFilter: 'blur(4px)',
            animation: 'apiDialogFadeIn 0.2s ease-out'
        }}>
            <div style={{
                backgroundColor: isDark ? '#1e222d' : '#ffffff',
                borderRadius: '12px',
                padding: '32px',
                width: '480px',
                maxWidth: '90%',
                boxShadow: isDark ? '0 8px 40px rgba(0, 0, 0, 0.5)' : '0 8px 40px rgba(0, 0, 0, 0.2)',
                animation: 'apiDialogSlideIn 0.3s ease-out'
            }}>
                {/* Branding Header */}
                <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '10px',
                    marginBottom: '24px',
                    paddingBottom: '20px',
                    borderBottom: isDark ? '1px solid #363a45' : '1px solid #e5e7eb'
                }}>
                    <img 
                        src="/rapoalgo-icon.png" 
                        alt="rapoalgo" 
                        style={{
                            width: '40px',
                            height: '40px',
                            objectFit: 'contain'
                        }}
                    />
                    <span style={{
                        fontSize: '28px',
                        fontWeight: 700,
                        color: '#f57c00',
                        letterSpacing: '0.5px',
                        textTransform: 'lowercase'
                    }}>
                        rapoalgo
                    </span>
                </div>

                <h2 style={{
                    margin: '0 0 8px 0',
                    color: isDark ? '#d1d4dc' : '#131722',
                    fontSize: '20px',
                    fontWeight: 600,
                    textAlign: 'center'
                }}>
                    Connect to Server
                </h2>
                <p style={{
                    margin: '0 0 28px 0',
                    color: isDark ? '#787b86' : '#6b7280',
                    fontSize: '14px',
                    lineHeight: 1.6,
                    textAlign: 'center'
                }}>
                    Enter your credentials to connect to rapoalgo server
                </p>

                <form onSubmit={handleSubmit}>
                    {/* Host URL Field */}
                    <div style={{ marginBottom: '24px' }}>
                        <label style={labelStyle}>
                            <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                🌐 Host URL
                            </span>
                        </label>
                        <input
                            type="text"
                            value={hostUrl}
                            onChange={(e) => setHostUrl(e.target.value)}
                            placeholder="http://127.0.0.1:5000"
                            style={inputStyle}
                            onFocus={(e) => {
                                e.target.style.borderColor = '#2962ff';
                                e.target.style.boxShadow = isDark ? '0 0 0 3px rgba(41, 98, 255, 0.1)' : '0 0 0 3px rgba(41, 98, 255, 0.08)';
                            }}
                            onBlur={(e) => {
                                e.target.style.borderColor = isDark ? '#363a45' : '#e5e7eb';
                                e.target.style.boxShadow = 'none';
                            }}
                        />
                        <p style={hintStyle}>
                            💡 Default: http://127.0.0.1:5000
                        </p>
                    </div>

                    {/* API Key Field */}
                    <div style={{ marginBottom: '20px' }}>
                        <label style={labelStyle}>
                            <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                🔑 API Key
                            </span>
                        </label>
                        <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                            <input
                                type={showApiKey ? "text" : "password"}
                                value={apiKey}
                                onChange={(e) => {
                                    setApiKey(e.target.value);
                                    setError('');
                                }}
                                placeholder="Enter your API key"
                                autoFocus
                                style={{
                                    ...inputStyle,
                                    paddingRight: '48px',
                                    border: error ? '2px solid #f23645' : (isDark ? '1px solid #363a45' : '1px solid #e5e7eb')
                                }}
                                onFocus={(e) => {
                                    if (!error) {
                                        e.target.style.borderColor = '#2962ff';
                                        e.target.style.boxShadow = isDark ? '0 0 0 3px rgba(41, 98, 255, 0.1)' : '0 0 0 3px rgba(41, 98, 255, 0.08)';
                                    }
                                }}
                                onBlur={(e) => {
                                    if (!error) {
                                        e.target.style.borderColor = isDark ? '#363a45' : '#e5e7eb';
                                        e.target.style.boxShadow = 'none';
                                    }
                                }}
                            />
                            <button
                                type="button"
                                onClick={() => setShowApiKey(!showApiKey)}
                                title={showApiKey ? "Hide API key" : "Show API key"}
                                style={{
                                    position: 'absolute',
                                    right: '12px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    background: 'none',
                                    border: 'none',
                                    color: isDark ? '#787b86' : '#6b7280',
                                    cursor: 'pointer',
                                    padding: '6px',
                                    borderRadius: '6px',
                                    transition: 'all 0.2s ease'
                                }}
                                onMouseEnter={(e) => {
                                    e.currentTarget.style.backgroundColor = isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.05)';
                                }}
                                onMouseLeave={(e) => {
                                    e.currentTarget.style.backgroundColor = 'transparent';
                                }}
                            >
                                {showApiKey ? <EyeOff size={18} /> : <Eye size={18} />}
                            </button>
                        </div>
                        {error && (
                            <div style={{
                                margin: '12px 0 0 0',
                                padding: '12px 16px',
                                backgroundColor: isDark ? 'rgba(242, 54, 69, 0.1)' : 'rgba(242, 54, 69, 0.08)',
                                border: '1px solid #f23645',
                                borderRadius: '8px',
                                display: 'flex',
                                alignItems: 'flex-start',
                                gap: '8px'
                            }}>
                                <span style={{ fontSize: '16px' }}>⚠️</span>
                                <p style={{
                                    margin: 0,
                                    color: '#f23645',
                                    fontSize: '13px',
                                    lineHeight: 1.5,
                                    flex: 1
                                }}>
                                    {error}
                                </p>
                            </div>
                        )}
                    </div >

                    <div style={{
                        display: 'flex',
                        gap: '12px',
                        marginTop: '32px',
                        flexDirection: 'column'
                    }}>
                        <button
                            type="submit"
                            disabled={isValidating}
                            style={{
                                width: '100%',
                                padding: '14px 24px',
                                backgroundColor: isValidating ? (isDark ? '#4a5568' : '#9ca3af') : '#2962ff',
                                border: 'none',
                                borderRadius: '8px',
                                color: '#fff',
                                fontSize: '15px',
                                fontWeight: 600,
                                cursor: isValidating ? 'not-allowed' : 'pointer',
                                opacity: isValidating ? 0.7 : 1,
                                transition: 'all 0.2s ease',
                                boxShadow: isValidating ? 'none' : '0 2px 8px rgba(41, 98, 255, 0.3)'
                            }}
                            onMouseEnter={(e) => {
                                if (!isValidating) {
                                    e.currentTarget.style.backgroundColor = '#2451cc';
                                    e.currentTarget.style.transform = 'translateY(-1px)';
                                    e.currentTarget.style.boxShadow = '0 4px 12px rgba(235, 138, 65, 0.4)';
                                }
                            }}
                            onMouseLeave={(e) => {
                                if (!isValidating) {
                                    e.currentTarget.style.backgroundColor = '#2962ff';
                                    e.currentTarget.style.transform = 'translateY(0)';
                                    e.currentTarget.style.boxShadow = '0 2px 8px rgba(41, 98, 255, 0.3)';
                                }
                            }}
                        >
                            {isValidating ? '⏳ Validating...' : '🚀 Connect to Bot Server'}
                        </button>
                        
                        <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '12px',
                            margin: '8px 0'
                        }}>
                            <div style={{
                                flex: 1,
                                height: '1px',
                                backgroundColor: isDark ? '#363a45' : '#e5e7eb'
                            }}></div>
                            <span style={{
                                color: isDark ? '#787b86' : '#6b7280',
                                fontSize: '12px',
                                fontWeight: 500
                            }}>OR</span>
                            <div style={{
                                flex: 1,
                                height: '1px',
                                backgroundColor: isDark ? '#363a45' : '#e5e7eb'
                            }}></div>
                        </div>

                        <a
                            href={`${hostUrl}/auth/login`}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{
                                width: '100%',
                                padding: '12px 20px',
                                backgroundColor: 'transparent',
                                border: isDark ? '2px solid #363a45' : '2px solid #e5e7eb',
                                borderRadius: '8px',
                                color: isDark ? '#d1d4dc' : '#131722',
                                fontSize: '14px',
                                fontWeight: 500,
                                cursor: 'pointer',
                                textDecoration: 'none',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: '8px',
                                transition: 'all 0.2s ease',
                                boxSizing: 'border-box'
                            }}
                            onMouseEnter={(e) => {
                                e.currentTarget.style.borderColor = '#2962ff';
                                e.currentTarget.style.backgroundColor = isDark ? 'rgba(41, 98, 255, 0.05)' : 'rgba(41, 98, 255, 0.03)';
                            }}
                            onMouseLeave={(e) => {
                                e.currentTarget.style.borderColor = isDark ? '#363a45' : '#e5e7eb';
                                e.currentTarget.style.backgroundColor = 'transparent';
                            }}
                        >
                            🔐 Login to rapoalgo Dashboard
                        </a>
                    </div>
                </form >
            </div >
        </div >
    );
};

export default ApiKeyDialog;
