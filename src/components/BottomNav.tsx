import React from 'react';
import { Home, Users, CheckSquare, Calendar, MoreHorizontal } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const BottomNav: React.FC = () => {
  const { activeTab, setActiveTab, notifications } = useApp();
  
  const unreadCount = notifications.filter(n => !n.read).length;

  const tabs = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'hrs', label: 'HRs', icon: Users },
    { id: 'followups', label: 'Follow-Ups', icon: CheckSquare },
    { id: 'calendar', label: 'Calendar', icon: Calendar },
    { id: 'more', label: 'More', icon: MoreHorizontal, badge: unreadCount > 0 ? unreadCount : undefined }
  ];

  return (
    <nav className="bottom-nav">
      {tabs.map(tab => {
        const Icon = tab.icon;
        const isActive = activeTab === tab.id;
        
        return (
          <button
            key={tab.id}
            className={`bottom-nav-item ${isActive ? 'active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
            aria-label={tab.label}
          >
            <div style={{ position: 'relative' }}>
              <Icon />
              {tab.badge && (
                <span style={{
                  position: 'absolute',
                  top: '-4px',
                  right: '-6px',
                  backgroundColor: '#dc2626',
                  color: 'white',
                  borderRadius: '50%',
                  fontSize: '0.65rem',
                  fontWeight: 'bold',
                  width: '15px',
                  height: '15px',
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                  border: '1.5px solid var(--card)'
                }}>
                  {tab.badge}
                </span>
              )}
            </div>
            <span>{tab.label}</span>
          </button>
        );
      })}
    </nav>
  );
};
