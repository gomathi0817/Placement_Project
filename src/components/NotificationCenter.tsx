import React, { useState } from 'react';
import { Bell, Settings, Database, Trash2, Sun, Moon, Check, ShieldAlert, Download, Upload } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const NotificationCenter: React.FC = () => {
  const {
    notifications,
    settings,
    updateSettings,
    markNotificationRead,
    clearAllNotifications,
    backupData,
    restoreData,
    triggerNotification
  } = useApp();

  const [activeSubTab, setActiveSubTab] = useState<'notifications' | 'settings' | 'backups'>('notifications');
  const [backupText, setBackupText] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const handleExport = () => {
    try {
      const dump = backupData();
      setBackupText(dump);
      
      // Also offer direct download as file
      const blob = new Blob([dump], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `hr_placement_backup_${new Date().toISOString().slice(0,10)}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      setSuccessMsg('Database backup generated and downloaded!');
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (e) {
      setErrorMsg('Failed to generate backup.');
      setTimeout(() => setErrorMsg(''), 4000);
    }
  };

  const handleImport = (e: React.FormEvent) => {
    e.preventDefault();
    if (!backupText.trim()) {
      setErrorMsg('Please paste JSON backup content.');
      return;
    }
    
    const success = restoreData(backupText);
    if (success) {
      setSuccessMsg('Database restored successfully!');
      setBackupText('');
      setTimeout(() => setSuccessMsg(''), 4000);
    } else {
      setErrorMsg('Invalid backup JSON structure. Please check and try again.');
      setTimeout(() => setErrorMsg(''), 4000);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      setBackupText(content);
      const success = restoreData(content);
      if (success) {
        setSuccessMsg('Database restored successfully from file!');
        setBackupText('');
        setTimeout(() => setSuccessMsg(''), 4000);
      } else {
        setErrorMsg('Invalid backup file. Could not parse data.');
        setTimeout(() => setErrorMsg(''), 4000);
      }
    };
    reader.readAsText(file);
  };

  const handleToggleDarkMode = () => {
    updateSettings({ darkMode: !settings.darkMode });
    triggerNotification('Theme Changed', `App set to ${!settings.darkMode ? 'Dark' : 'Light'} Mode`, 'info');
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <div className="scrollable">
      {/* Sub tabs header */}
      <div style={{ display: 'flex', borderBottom: '1px solid var(--border)', marginBottom: '16px' }}>
        <button
          onClick={() => setActiveSubTab('notifications')}
          style={{
            flex: 1,
            padding: '10px 0',
            background: 'none',
            border: 'none',
            borderBottom: activeSubTab === 'notifications' ? '2.5px solid var(--primary)' : 'none',
            color: activeSubTab === 'notifications' ? 'var(--primary)' : 'var(--text-secondary)',
            fontWeight: 'bold',
            fontSize: '0.85rem',
            cursor: 'pointer',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            gap: '6px'
          }}
        >
          <Bell style={{ width: '16px', height: '16px' }} />
          Alerts {unreadCount > 0 && <span style={{ backgroundColor: 'var(--danger)', color: 'white', borderRadius: '50%', fontSize: '0.65rem', padding: '1px 5px' }}>{unreadCount}</span>}
        </button>
        <button
          onClick={() => setActiveSubTab('settings')}
          style={{
            flex: 1,
            padding: '10px 0',
            background: 'none',
            border: 'none',
            borderBottom: activeSubTab === 'settings' ? '2.5px solid var(--primary)' : 'none',
            color: activeSubTab === 'settings' ? 'var(--primary)' : 'var(--text-secondary)',
            fontWeight: 'bold',
            fontSize: '0.85rem',
            cursor: 'pointer',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            gap: '6px'
          }}
        >
          <Settings style={{ width: '16px', height: '16px' }} />
          Preferences
        </button>
        <button
          onClick={() => setActiveSubTab('backups')}
          style={{
            flex: 1,
            padding: '10px 0',
            background: 'none',
            border: 'none',
            borderBottom: activeSubTab === 'backups' ? '2.5px solid var(--primary)' : 'none',
            color: activeSubTab === 'backups' ? 'var(--primary)' : 'var(--text-secondary)',
            fontWeight: 'bold',
            fontSize: '0.85rem',
            cursor: 'pointer',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            gap: '6px'
          }}
        >
          <Database style={{ width: '16px', height: '16px' }} />
          Backups
        </button>
      </div>

      {/* --- SubTab: Notifications --- */}
      {activeSubTab === 'notifications' && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
            <h3 style={{ fontSize: '0.95rem', color: 'var(--text)' }}>System Alerts Center</h3>
            {notifications.length > 0 && (
              <button
                onClick={clearAllNotifications}
                style={{ background: 'none', border: 'none', color: 'var(--danger)', fontSize: '0.8rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px', fontWeight: 'bold' }}
              >
                <Trash2 style={{ width: '14px', height: '14px' }} /> Clear All
              </button>
            )}
          </div>

          {notifications.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--text-secondary)', fontStyle: 'italic', fontSize: '0.9rem' }}>
              No notification logs recorded.
            </div>
          ) : (
            notifications.map(n => (
              <div
                key={n.id}
                className="card"
                onClick={() => markNotificationRead(n.id)}
                style={{
                  borderLeft: `4px solid ${
                    n.type === 'overdue' ? 'var(--danger)' : n.type === 'success' ? 'var(--success)' : 'var(--primary)'
                  }`,
                  backgroundColor: n.read ? undefined : 'var(--primary-light)',
                  cursor: n.read ? undefined : 'pointer',
                  padding: '12px 14px',
                  marginBottom: '8px'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                  <strong style={{ fontSize: '0.85rem', color: 'var(--text)' }}>{n.title}</strong>
                  <span style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>{n.timestamp}</span>
                </div>
                <p style={{ fontSize: '0.82rem', color: 'var(--text)', margin: 0 }}>{n.message}</p>
                {!n.read && (
                  <span style={{ fontSize: '0.7rem', color: 'var(--primary)', fontWeight: 'bold', display: 'block', marginTop: '4px' }}>
                    &bull; Tap to mark read
                  </span>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {/* --- SubTab: Settings --- */}
      {activeSubTab === 'settings' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <h3 style={{ fontSize: '0.95rem', color: 'var(--text)', marginBottom: '4px' }}>App Settings</h3>
          
          <div className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px' }}>
            <div>
              <strong style={{ fontSize: '0.95rem', display: 'block' }}>Visual Theme</strong>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                Toggle dark mode for comfortable night use
              </span>
            </div>
            <button 
              className="btn-icon-only" 
              onClick={handleToggleDarkMode}
              style={{ borderRadius: '50%', color: 'var(--primary)' }}
            >
              {settings.darkMode ? <Sun /> : <Moon />}
            </button>
          </div>

          <div className="card" style={{ padding: '16px' }}>
            <strong style={{ fontSize: '0.95rem', display: 'block', marginBottom: '12px' }}>Notification Configuration</strong>
            
            <label style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.9rem', marginBottom: '12px', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={settings.notificationsEnabled}
                onChange={e => updateSettings({ notificationsEnabled: e.target.checked })}
                style={{ width: '18px', height: '18px' }}
              />
              Enable Local Notifications
            </label>

            <label style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.9rem', marginBottom: '12px', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={settings.dailySummaryEnabled}
                onChange={e => updateSettings({ dailySummaryEnabled: e.target.checked })}
                style={{ width: '18px', height: '18px' }}
              />
              Show Morning Summary Banner
            </label>

            <div className="form-group" style={{ margin: '12px 0 0 0' }}>
              <label className="form-label" style={{ fontSize: '0.78rem' }}>Default Reminder Time</label>
              <input
                type="time"
                className="form-input"
                value={settings.defaultReminderTime}
                onChange={e => updateSettings({ defaultReminderTime: e.target.value })}
                style={{ padding: '8px' }}
              />
            </div>
          </div>
        </div>
      )}

      {/* --- SubTab: Backups --- */}
      {activeSubTab === 'backups' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <h3 style={{ fontSize: '0.95rem', color: 'var(--text)', marginBottom: '4px' }}>Data Security</h3>

          <div className="card" style={{ backgroundColor: 'rgba(245, 158, 11, 0.05)', border: '1px solid var(--warning)' }}>
            <div style={{ display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
              <ShieldAlert style={{ color: 'var(--warning)', width: '20px', height: '20px', flexShrink: 0 }} />
              <div>
                <strong style={{ fontSize: '0.85rem', color: 'var(--text)', display: 'block' }}>Privacy Warning</strong>
                <p style={{ fontSize: '0.75rem', margin: 0 }}>
                  This application uses browser local storage. Clearing your browser cache or switching devices will wipe your contacts. Make a monthly backup to keep your records safe!
                </p>
              </div>
            </div>
          </div>

          {successMsg && (
            <div className="card" style={{ backgroundColor: 'var(--success-light)', border: '1px solid var(--success)', padding: '10px', color: 'var(--success)', fontWeight: 'bold', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Check style={{ width: '18px', height: '18px' }} /> {successMsg}
            </div>
          )}

          {errorMsg && (
            <div className="card" style={{ backgroundColor: 'var(--danger-light)', border: '1px solid var(--danger)', padding: '10px', color: 'var(--danger)', fontWeight: 'bold', fontSize: '0.85rem' }}>
              {errorMsg}
            </div>
          )}

          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <strong>Export Database</strong>
            <p style={{ fontSize: '0.8rem' }}>Export all HR contacts, companies, conversation logs and settings to a JSON file.</p>
            <button className="btn btn-primary" onClick={handleExport} style={{ alignSelf: 'flex-start' }}>
              <Download style={{ width: '16px', height: '16px' }} /> Backup Database (.json)
            </button>
          </div>

          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <strong>Import / Restore Database</strong>
            <p style={{ fontSize: '0.8rem' }}>Upload or paste a valid JSON backup file to overwrite your current local database.</p>
            
            {/* File Upload */}
            <label className="btn btn-secondary" style={{ alignSelf: 'flex-start', margin: 0, display: 'inline-flex', cursor: 'pointer' }}>
              <Upload style={{ width: '16px', height: '16px' }} /> Choose Backup File
              <input
                type="file"
                accept=".json"
                onChange={handleFileUpload}
                style={{ display: 'none' }}
              />
            </label>

            {/* Pasting Backup Form */}
            <form onSubmit={handleImport} style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '10px' }}>
              <textarea
                className="form-textarea"
                placeholder="Or paste JSON backup string here..."
                value={backupText}
                onChange={e => setBackupText(e.target.value)}
                style={{ fontSize: '0.8rem', fontFamily: 'monospace' }}
              />
              <button type="submit" className="btn btn-secondary" style={{ alignSelf: 'flex-end' }}>
                Restore Paste
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
