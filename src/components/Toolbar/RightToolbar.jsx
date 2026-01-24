import React from 'react';
import { Bookmark, Clock, TrendingUp, Layers, ArrowLeftRight, Brain, Filter, Wifi, Calendar, BarChart3, Grid3x3, Network, TrendingDown, Bell, Activity } from 'lucide-react';
import styles from './RightToolbar.module.css';
import classNames from 'classnames';
import Tooltip from '../Tooltip/Tooltip';

const RightToolbar = ({ activePanel, onPanelChange, badges = {}, onOptionsClick, onHeatmapClick, onStraddleClick, strategyConfig }) => {
    const tools = [
        { id: 'watchlist', icon: Bookmark, label: 'Watchlist' },
        { id: 'objectTree', icon: Layers, label: 'Object Tree' },
        { id: 'screener', icon: Filter, label: 'Market Screener' },
        { id: 'position_tracker', icon: TrendingUp, label: 'Position Flow' },
        { id: 'ann_scanner', icon: Brain, label: 'ANN Scanner' },
        { id: 'alerts', icon: Clock, label: 'Alerts' },
        { id: 'createAlert', icon: Bell, label: 'Create Alert' },
        { id: 'createIndicatorAlert', icon: Activity, label: 'Create Indicator Alert' },
        { id: 'dom', icon: Layers, label: 'Depth of Market' },
        { id: 'trade', icon: ArrowLeftRight, label: 'Trade Panel' },
        { id: 'exchangeStatus', icon: Wifi, label: 'Exchange Status' },
        { id: 'holidays', icon: Calendar, label: 'Holidays' },
        { id: 'connectionStatus', icon: Network, label: 'Connection Status' },
        { id: 'options', icon: Grid3x3, label: 'Options', action: onOptionsClick },
        { id: 'heatmap', icon: BarChart3, label: 'Heatmap', action: onHeatmapClick },
        { id: 'optionStrategy', icon: TrendingDown, label: strategyConfig ? strategyConfig.displayName : 'Option Strategy', action: onStraddleClick },
    ];

    const handleToolClick = (id, action) => {
        if (action) {
            // For action buttons (options, heatmap), call the action directly
            action();
        } else {
            // For panel buttons, toggle the panel
            if (activePanel === id) {
                onPanelChange(null); // Toggle off if already active
            } else {
                onPanelChange(id);
            }
        }
    };

    return (
        <div className={styles.toolbar}>
            {tools.map((tool) => (
                <Tooltip
                    key={tool.id}
                    content={tool.label}
                    position="left"
                    delay={300}
                >
                    <div
                        className={classNames(styles.tool, { 
                            [styles.active]: (activePanel === tool.id && !tool.action) || (tool.id === 'optionStrategy' && strategyConfig)
                        })}
                        onClick={() => handleToolClick(tool.id, tool.action)}
                    >
                        {tool.id === 'optionStrategy' ? (
                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M3 17l6-6 4 4 8-8" />
                                <path d="M17 7h4v4" />
                                <path d="M3 7l6 6 4-4 8 8" />
                                <path d="M17 17h4v-4" />
                            </svg>
                        ) : (
                            <tool.icon size={20} strokeWidth={1.5} />
                        )}
                        {badges[tool.id] > 0 && (
                            <span className={styles.badge}>{badges[tool.id]}</span>
                        )}
                    </div>
                </Tooltip>
            ))}
        </div>
    );
};

export default RightToolbar;
