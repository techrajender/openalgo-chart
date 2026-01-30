import React from 'react';
import { useTheme } from '../../context/ThemeContext';
import { getThemeType } from '../../utils/chartTheme';
import styles from './LogoutConfirmDialog.module.css';

const LogoutConfirmDialog = ({ isOpen, onConfirm, onCancel }) => {
  const { theme } = useTheme();
  const isDark = getThemeType(theme) === 'dark';

  if (!isOpen) return null;

  return (
    <div 
      className={styles.overlay} 
      onClick={onCancel}
      style={{ backgroundColor: isDark ? 'rgba(0, 0, 0, 0.6)' : 'rgba(0, 0, 0, 0.4)' }}
    >
      <div 
        className={styles.dialog} 
        onClick={(e) => e.stopPropagation()}
        style={{
          backgroundColor: isDark ? 'var(--tv-color-pane-background, #1e222d)' : '#ffffff',
          boxShadow: isDark ? '0 8px 32px rgba(0, 0, 0, 0.4)' : '0 8px 32px rgba(0, 0, 0, 0.15)'
        }}
      >
        {/* Branding Header */}
        <div 
          className={styles.brandingHeader}
          style={{
            borderBottom: isDark ? '1px solid var(--tv-color-border, #2A2E39)' : '1px solid #e5e7eb'
          }}
        >
          <img 
            src="/rapoalgo-icon.png" 
            alt="rapoalgo" 
            className={styles.brandingIcon}
          />
          <span className={styles.brandingText}>rapoalgo</span>
        </div>

        {/* Dialog Content */}
        <h3 
          className={styles.title}
          style={{
            color: isDark ? 'var(--tv-color-text-primary, #d1d4dc)' : '#131722'
          }}
        >
          Logout Confirmation
        </h3>
        <p 
          className={styles.message}
          style={{
            color: isDark ? 'var(--tv-color-text-secondary, #787b86)' : '#6b7280'
          }}
        >
          You are about to logout. Do you really want to logout and return to the login page?
        </p>

        {/* Actions */}
        <div className={styles.actions}>
          <button 
            className={styles.cancelButton} 
            onClick={onCancel}
            style={{
              border: isDark ? '1px solid var(--tv-color-border, #363a45)' : '1px solid #d1d4dc',
              color: isDark ? 'var(--tv-color-text-secondary, #787b86)' : '#6b7280'
            }}
          >
            Cancel
          </button>
          <button className={styles.logoutButton} onClick={onConfirm}>
            Logout
          </button>
        </div>
      </div>
    </div>
  );
};

export default LogoutConfirmDialog;
