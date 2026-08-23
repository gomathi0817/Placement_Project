import React, { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { BottomNav } from './components/BottomNav';
import { FloatingAdd } from './components/FloatingAdd';
import { Dashboard } from './components/Dashboard';
import { ContactList } from './components/ContactList';
import { HRDetail } from './components/HRDetail';
import { CompanyList } from './components/CompanyList';
import { CalendarView } from './components/CalendarView';
import { NotificationCenter } from './components/NotificationCenter';

// Modals
import { QuickAdd } from './components/QuickAdd';
import { HRContactForm } from './components/HRContactForm';
import { InteractionForm } from './components/InteractionForm';
import { CompanyForm } from './components/CompanyForm';
import { CompleteFollowUpModal } from './components/CompleteFollowUpModal';
import { RescheduleModal } from './components/RescheduleModal';

// Icons
import { Bell, Building2, Moon, Sun } from 'lucide-react';

const MainLayout: React.FC = () => {
  const { 
    activeTab, 
    setActiveTab, 
    selectedHRId, 
    setSelectedHRId,
    notifications,
    settings,
    updateSettings
  } = useApp();

  // --- Modal Open States ---
  const [showQuickAdd, setShowQuickAdd] = useState(false);
  const [showAddHR, setShowAddHR] = useState(false);
  const [editingHRId, setEditingHRId] = useState<string | undefined>(undefined);
  
  const [showAddInteraction, setShowAddInteraction] = useState(false);
  const [interactionHRId, setInteractionHRId] = useState<string | undefined>(undefined);
  
  const [showAddCompany, setShowAddCompany] = useState(false);
  const [editingCompanyId, setEditingCompanyId] = useState<string | undefined>(undefined);

  const [activeFollowUpId, setActiveFollowUpId] = useState<string | null>(null);
  const [rescheduleFollowUpId, setRescheduleFollowUpId] = useState<string | null>(null);

  // --- Sub navigation in 'More' tab ---
  const [moreTabMode, setMoreTabMode] = useState<'menu' | 'companies' | 'notifications'>('menu');

  const unreadNotifications = notifications.filter(n => !n.read).length;

  // --- Navigation Router ---
  const renderScreen = () => {
    switch (activeTab) {
      case 'home':
        return (
          <Dashboard 
            onCompleteFollowUp={(id) => setActiveFollowUpId(id)}
            onOpenHRProfile={(id) => {
              setSelectedHRId(id);
              setActiveTab('hrs');
            }}
          />
        );
      case 'hrs':
        if (selectedHRId) {
          return (
            <HRDetail
              hrId={selectedHRId}
              onBack={() => setSelectedHRId(null)}
              onLogInteraction={(id) => {
                setInteractionHRId(id);
                setShowAddInteraction(true);
              }}
              onCompleteFollowUp={(id) => setActiveFollowUpId(id)}
              onRescheduleFollowUp={(id) => setRescheduleFollowUpId(id)}
              onEditHR={(id) => {
                setEditingHRId(id);
                setShowAddHR(true);
              }}
            />
          );
        }
        return (
          <ContactList 
            onOpenHRProfile={(id) => setSelectedHRId(id)}
          />
        );
      case 'followups':
        return (
          <FollowUpTasksList 
            onCompleteFollowUp={(id) => setActiveFollowUpId(id)}
            onRescheduleFollowUp={(id) => setRescheduleFollowUpId(id)}
            onOpenHRProfile={(id) => {
              setSelectedHRId(id);
              setActiveTab('hrs');
            }}
          />
        );
      case 'calendar':
        return (
          <CalendarView 
            viewMode="month"
            onCompleteFollowUp={(id) => setActiveFollowUpId(id)}
            onOpenHRProfile={(id) => {
              setSelectedHRId(id);
              setActiveTab('hrs');
            }}
          />
        );
      case 'more':
        if (moreTabMode === 'companies') {
          return (
            <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
              <button 
                onClick={() => setMoreTabMode('menu')}
                style={{ background: 'none', border: 'none', color: 'var(--primary)', fontWeight: 'bold', padding: '8px 16px', textAlign: 'left', cursor: 'pointer' }}
              >
                &larr; Back to More Menu
              </button>
              <CompanyList 
                onOpenAddCompany={() => {
                  setEditingCompanyId(undefined);
                  setShowAddCompany(true);
                }}
                onEditCompany={(comp) => {
                  setEditingCompanyId(comp.id);
                  setShowAddCompany(true);
                }}
              />
            </div>
          );
        }
        if (moreTabMode === 'notifications') {
          return (
            <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
              <button 
                onClick={() => setMoreTabMode('menu')}
                style={{ background: 'none', border: 'none', color: 'var(--primary)', fontWeight: 'bold', padding: '8px 16px', textAlign: 'left', cursor: 'pointer' }}
              >
                &larr; Back to More Menu
              </button>
              <NotificationCenter />
            </div>
          );
        }
        return (
          <div className="scrollable" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <h2 style={{ fontSize: '1.2rem', marginBottom: '16px' }}>Assistant Utility Panel</h2>
            
            <div 
              className="card" 
              onClick={() => setMoreTabMode('companies')}
              style={{ display: 'flex', gap: '14px', alignItems: 'center', cursor: 'pointer', padding: '18px 16px' }}
            >
              <Building2 style={{ width: '24px', height: '24px', color: 'var(--primary)' }} />
              <div>
                <strong style={{ fontSize: '1.05rem', display: 'block' }}>Company CRM Database</strong>
                <p style={{ fontSize: '0.8rem', margin: 0 }}>
                  Manage client recruiting statuses, drive calendar logs, and location profiles.
                </p>
              </div>
            </div>

            <div 
              className="card" 
              onClick={() => setMoreTabMode('notifications')}
              style={{ display: 'flex', gap: '14px', alignItems: 'center', cursor: 'pointer', padding: '18px 16px' }}
            >
              <Bell style={{ width: '24px', height: '24px', color: 'var(--secondary)' }} />
              <div style={{ flex: 1 }}>
                <strong style={{ fontSize: '1.05rem', display: 'block', position: 'relative' }}>
                  Alerts & App Settings
                  {unreadNotifications > 0 && <span style={{ marginLeft: '8px', backgroundColor: 'var(--danger)', color: 'white', borderRadius: '10px', fontSize: '0.68rem', padding: '1px 6px' }}>{unreadNotifications} unread</span>}
                </strong>
                <p style={{ fontSize: '0.8rem', margin: 0 }}>
                  Review alerts, toggle dark mode theme, adjust timings, and download backups.
                </p>
              </div>
            </div>

            <div className="card" style={{ marginTop: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <strong>Light / Dark Theme</strong>
                <p style={{ fontSize: '0.8rem', margin: 0 }}>Toggle display contrast</p>
              </div>
              <button 
                className="icon-button" 
                onClick={() => updateSettings({ darkMode: !settings.darkMode })}
                style={{ backgroundColor: 'var(--primary-light)', color: 'var(--primary)' }}
              >
                {settings.darkMode ? <Sun /> : <Moon />}
              </button>
            </div>
          </div>
        );
      default:
        return <Dashboard onCompleteFollowUp={(id) => setActiveFollowUpId(id)} onOpenHRProfile={(id) => setSelectedHRId(id)} />;
    }
  };

  return (
    <>
      {/* App Header */}
      <header className="app-header">
        <div className="app-header-title">
          <h1>Placement Assistant</h1>
          <p>HR Follow-Up Dashboard</p>
        </div>
        <div style={{ display: 'flex', gap: '6px' }}>
          <button 
            className="icon-button"
            onClick={() => {
              setActiveTab('more');
              setMoreTabMode('notifications');
            }}
            title="Notifications"
          >
            <Bell />
            {unreadNotifications > 0 && <span className="badge-dot" />}
          </button>
        </div>
      </header>

      {/* Main content display */}
      {renderScreen()}

      {/* Floating Add Trigger Button */}
      <FloatingAdd
        onOpenQuickAdd={() => setShowQuickAdd(true)}
        onOpenAddHR={() => {
          setEditingHRId(undefined);
          setShowAddHR(true);
        }}
        onOpenAddInteraction={() => {
          setInteractionHRId(undefined);
          setShowAddInteraction(true);
        }}
      />

      {/* Bottom navigation */}
      <BottomNav />

      {/* --- Overlay sheets and dialogs --- */}
      {showQuickAdd && (
        <QuickAdd onClose={() => setShowQuickAdd(false)} />
      )}
      {showAddHR && (
        <HRContactForm hrId={editingHRId} onClose={() => setShowAddHR(false)} />
      )}
      {showAddInteraction && (
        <InteractionForm hrId={interactionHRId} onClose={() => setShowAddInteraction(false)} />
      )}
      {showAddCompany && (
        <CompanyForm companyId={editingCompanyId} onClose={() => setShowAddCompany(false)} />
      )}
      {activeFollowUpId && (
        <CompleteFollowUpModal followUpId={activeFollowUpId} onClose={() => setActiveFollowUpId(null)} />
      )}
      {rescheduleFollowUpId && (
        <RescheduleModal followUpId={rescheduleFollowUpId} onClose={() => setRescheduleFollowUpId(null)} />
      )}
    </>
  );
};

// Consolidate Tasks List inside App file to prevent cyclic imports
import { FollowUpTasksList } from './components/FollowUpTasksList';

export default function App() {
  return (
    <AppProvider>
      <MainLayout />
    </AppProvider>
  );
}
