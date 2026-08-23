import React, { createContext, useContext, useState, useEffect } from 'react';
import type { Company, HRContact, Interaction, FollowUp, AppSettings, AppNotification } from '../types';
import { SEED_COMPANIES, SEED_HR_CONTACTS, SEED_INTERACTIONS, SEED_FOLLOW_UPS } from '../database/seedData';
import { computeStatus, getCurrentDateString, getCurrentTimeString } from '../utils/dateHelpers';

interface AppContextType {
  companies: Company[];
  hrContacts: HRContact[];
  interactions: Interaction[];
  followUps: FollowUp[];
  settings: AppSettings;
  notifications: AppNotification[];
  activeTab: string;
  selectedHRId: string | null;
  selectedCompanyId: string | null;
  
  setActiveTab: (tab: string) => void;
  setSelectedHRId: (id: string | null) => void;
  setSelectedCompanyId: (id: string | null) => void;
  
  addHRContact: (hr: Omit<HRContact, 'id' | 'createdAt' | 'updatedAt'>) => void;
  editHRContact: (id: string, hr: Partial<HRContact>) => void;
  deleteHRContact: (id: string) => void;
  
  addCompany: (company: Omit<Company, 'id' | 'createdAt' | 'updatedAt'>) => string;
  editCompany: (id: string, company: Partial<Company>) => void;
  deleteCompany: (id: string) => void;
  
  addInteraction: (
    interaction: Omit<Interaction, 'id' | 'createdAt'>, 
    scheduleFollowUp?: { title: string; date: string; time: string; priority: 'Low' | 'Medium' | 'High'; reminderEnabled: boolean }
  ) => void;
  
  addFollowUp: (followUp: Omit<FollowUp, 'id' | 'status' | 'createdAt' | 'updatedAt'>) => void;
  completeFollowUp: (
    id: string, 
    hrResponse: Interaction['hrResponse'], 
    notes: string, 
    nextFollowUp?: { title: string; date: string; time: string; priority: 'Low' | 'Medium' | 'High'; reminderEnabled: boolean }
  ) => void;
  rescheduleFollowUp: (id: string, newDate: string, newTime: string) => void;
  
  updateSettings: (settings: Partial<AppSettings>) => void;
  markNotificationRead: (id: string) => void;
  clearAllNotifications: () => void;
  triggerNotification: (title: string, message: string, type: AppNotification['type'], followUpId?: string) => void;
  
  backupData: () => string;
  restoreData: (jsonStr: string) => boolean;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const STORAGE_KEYS = {
  COMPANIES: 'placement_companies',
  HR_CONTACTS: 'placement_hr_contacts',
  INTERACTIONS: 'placement_interactions',
  FOLLOW_UPS: 'placement_follow_ups',
  SETTINGS: 'placement_settings',
  NOTIFICATIONS: 'placement_notifications'
};

const DEFAULT_SETTINGS: AppSettings = {
  notificationsEnabled: true,
  defaultReminderTime: '10:00',
  reminderBeforeMinutes: 15,
  dailySummaryEnabled: true,
  darkMode: false
};

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // --- State Initialization ---
  const [companies, setCompanies] = useState<Company[]>(() => {
    const raw = localStorage.getItem(STORAGE_KEYS.COMPANIES);
    return raw ? JSON.parse(raw) : SEED_COMPANIES;
  });

  const [hrContacts, setHrContacts] = useState<HRContact[]>(() => {
    const raw = localStorage.getItem(STORAGE_KEYS.HR_CONTACTS);
    return raw ? JSON.parse(raw) : SEED_HR_CONTACTS;
  });

  const [interactions, setInteractions] = useState<Interaction[]>(() => {
    const raw = localStorage.getItem(STORAGE_KEYS.INTERACTIONS);
    return raw ? JSON.parse(raw) : SEED_INTERACTIONS;
  });

  const [followUps, setFollowUps] = useState<FollowUp[]>(() => {
    const raw = localStorage.getItem(STORAGE_KEYS.FOLLOW_UPS);
    let items: FollowUp[] = raw ? JSON.parse(raw) : SEED_FOLLOW_UPS;
    // Auto-update statuses on initial load based on 2026-08-23
    return items.map(f => ({
      ...f,
      status: computeStatus(f.dueDate, f.dueTime, !!f.completedAt)
    }));
  });

  const [settings, setSettings] = useState<AppSettings>(() => {
    const raw = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    return raw ? JSON.parse(raw) : DEFAULT_SETTINGS;
  });

  const [notifications, setNotifications] = useState<AppNotification[]>(() => {
    const raw = localStorage.getItem(STORAGE_KEYS.NOTIFICATIONS);
    return raw ? JSON.parse(raw) : [
      {
        id: 'n-welcome',
        title: 'System Active',
        message: 'Placement Officer Assistant ready. Check follow-ups scheduled for today.',
        timestamp: '2026-08-23 09:00:00',
        read: false,
        type: 'info'
      }
    ];
  });

  const [activeTab, setActiveTab] = useState<string>('home');
  const [selectedHRId, setSelectedHRId] = useState<string | null>(null);
  const [selectedCompanyId, setSelectedCompanyId] = useState<string | null>(null);

  // --- Sync with Local Storage ---
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.COMPANIES, JSON.stringify(companies));
  }, [companies]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.HR_CONTACTS, JSON.stringify(hrContacts));
  }, [hrContacts]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.INTERACTIONS, JSON.stringify(interactions));
  }, [interactions]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.FOLLOW_UPS, JSON.stringify(followUps));
  }, [followUps]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
    if (settings.darkMode) {
      document.documentElement.classList.add('dark-mode');
    } else {
      document.documentElement.classList.remove('dark-mode');
    }
  }, [settings]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(notifications));
  }, [notifications]);

  // --- Recalculate status periodically or on visibility ---
  useEffect(() => {
    const interval = setInterval(() => {
      setFollowUps(prev => 
        prev.map(f => {
          const currentComputed = computeStatus(f.dueDate, f.dueTime, !!f.completedAt);
          if (f.status !== currentComputed) {
            // If overdue triggers, we might want to throw a notification
            if (currentComputed === 'Overdue' && f.status !== 'Completed' && f.status !== 'Cancelled') {
              triggerNotification(
                'Overdue Follow-Up',
                `Follow-up with ${hrContacts.find(h => h.id === f.hrId)?.name || 'HR'} is overdue!`,
                'overdue',
                f.id
              );
            }
            return { ...f, status: currentComputed };
          }
          return f;
        })
      );
    }, 15000); // Check every 15s

    return () => clearInterval(interval);
  }, [hrContacts]);

  // --- Helper: Trigger Notification ---
  const triggerNotification = (title: string, message: string, type: AppNotification['type'], followUpId?: string) => {
    if (!settings.notificationsEnabled) return;
    
    const newNotif: AppNotification = {
      id: `n-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      title,
      message,
      timestamp: `${getCurrentDateString()} ${getCurrentTimeString()}:00`,
      read: false,
      type,
      followUpId
    };

    setNotifications(prev => [newNotif, ...prev]);

    // HTML5 native browser notification
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification(title, { body: message });
    }
  };

  // --- HR Contact Actions ---
  const addHRContact = (hr: Omit<HRContact, 'id' | 'createdAt' | 'updatedAt'>) => {
    const newHR: HRContact = {
      ...hr,
      id: `hr-${Date.now()}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    setHrContacts(prev => [...prev, newHR]);
    triggerNotification('Contact Added', `${hr.name} has been added successfully.`, 'success');
  };

  const editHRContact = (id: string, hr: Partial<HRContact>) => {
    setHrContacts(prev =>
      prev.map(item => (item.id === id ? { ...item, ...hr, updatedAt: new Date().toISOString() } : item))
    );
  };

  const deleteHRContact = (id: string) => {
    setHrContacts(prev => prev.filter(item => item.id !== id));
    setFollowUps(prev => prev.filter(f => f.hrId !== id));
    setInteractions(prev => prev.filter(i => i.hrId !== id));
    if (selectedHRId === id) setSelectedHRId(null);
  };

  // --- Company Actions ---
  const addCompany = (company: Omit<Company, 'id' | 'createdAt' | 'updatedAt'>): string => {
    const newId = `c-${Date.now()}`;
    const newCompany: Company = {
      ...company,
      id: newId,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    setCompanies(prev => [...prev, newCompany]);
    triggerNotification('Company Added', `${company.companyName} CRM space created.`, 'success');
    return newId;
  };

  const editCompany = (id: string, company: Partial<Company>) => {
    setCompanies(prev =>
      prev.map(item => (item.id === id ? { ...item, ...company, updatedAt: new Date().toISOString() } : item))
    );
  };

  const deleteCompany = (id: string) => {
    setCompanies(prev => prev.filter(item => item.id !== id));
    // Set matching HRs companyId to empty or delete? Better to update company status
    setHrContacts(prev => prev.map(hr => hr.companyId === id ? { ...hr, companyId: '' } : hr));
    if (selectedCompanyId === id) setSelectedCompanyId(null);
  };

  // --- Interaction Actions ---
  const addInteraction = (
    interaction: Omit<Interaction, 'id' | 'createdAt'>,
    scheduleFollowUp?: { title: string; date: string; time: string; priority: 'Low' | 'Medium' | 'High'; reminderEnabled: boolean }
  ) => {
    const interactionId = `i-${Date.now()}`;
    const newInteraction: Interaction = {
      ...interaction,
      id: interactionId,
      createdAt: new Date().toISOString()
    };
    setInteractions(prev => [...prev, newInteraction]);

    // Update last contacted date / recruitment status on company
    const hr = hrContacts.find(h => h.id === interaction.hrId);
    if (hr && hr.companyId) {
      editCompany(hr.companyId, {
        recruitmentStatus: interaction.hrResponse === 'Interested' 
          ? 'Interested'
          : interaction.hrResponse === 'Meeting Scheduled'
          ? 'Interview Planned'
          : undefined, // leave as is if not matching
        updatedAt: new Date().toISOString()
      });
    }

    // Schedule next follow up if requested
    if (scheduleFollowUp && scheduleFollowUp.date) {
      const followUpId = `f-${Date.now()}`;
      const newFollowUp: FollowUp = {
        id: followUpId,
        hrId: interaction.hrId,
        interactionId: interactionId,
        title: scheduleFollowUp.title || 'Follow-Up',
        description: interaction.notes || 'Next conversation log step',
        dueDate: scheduleFollowUp.date,
        dueTime: scheduleFollowUp.time || settings.defaultReminderTime,
        status: computeStatus(scheduleFollowUp.date, scheduleFollowUp.time || settings.defaultReminderTime, false),
        priority: scheduleFollowUp.priority,
        reminderEnabled: scheduleFollowUp.reminderEnabled,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      setFollowUps(prev => [...prev, newFollowUp]);
      
      if (scheduleFollowUp.reminderEnabled) {
        triggerNotification(
          'Reminder Scheduled',
          `Follow-up reminder set for ${hr?.name} on ${scheduleFollowUp.date} at ${scheduleFollowUp.time}`,
          'info',
          followUpId
        );
      }
    }
  };

  // --- Follow-Up Actions ---
  const addFollowUp = (followUp: Omit<FollowUp, 'id' | 'status' | 'createdAt' | 'updatedAt'>) => {
    const followUpId = `f-${Date.now()}`;
    const newFollowUp: FollowUp = {
      ...followUp,
      id: followUpId,
      status: computeStatus(followUp.dueDate, followUp.dueTime, false),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    setFollowUps(prev => [...prev, newFollowUp]);

    if (followUp.reminderEnabled) {
      const hr = hrContacts.find(h => h.id === followUp.hrId);
      triggerNotification(
        'Reminder Scheduled',
        `Follow-up scheduled with ${hr?.name || 'HR'} on ${followUp.dueDate} at ${followUp.dueTime}`,
        'info',
        followUpId
      );
    }
  };

  const completeFollowUp = (
    id: string,
    hrResponse: Interaction['hrResponse'],
    notes: string,
    nextFollowUp?: { title: string; date: string; time: string; priority: 'Low' | 'Medium' | 'High'; reminderEnabled: boolean }
  ) => {
    const fUp = followUps.find(f => f.id === id);
    if (!fUp) return;

    // 1. Mark Follow-Up completed
    setFollowUps(prev =>
      prev.map(f =>
        f.id === id
          ? {
              ...f,
              status: 'Completed' as const,
              completedAt: new Date().toISOString(),
              updatedAt: new Date().toISOString()
            }
          : f
      )
    );

    // 2. Log this completion as a new Interaction
    const hr = hrContacts.find(h => h.id === fUp.hrId);
    const companyId = hr?.companyId || '';
    
    const newInteraction: Interaction = {
      id: `i-comp-${Date.now()}`,
      hrId: fUp.hrId,
      companyId,
      interactionDate: getCurrentDateString(),
      interactionTime: getCurrentTimeString(),
      interactionType: 'Phone Call', // Default to phone call or match follow-up
      notes: notes || `Follow-up completed: "${fUp.title}"`,
      hrResponse,
      importantPoints: `Completion details. Outcome: ${hrResponse}`,
      nextAction: nextFollowUp?.title || '',
      nextFollowUpDate: nextFollowUp?.date || '',
      nextFollowUpTime: nextFollowUp?.time || '',
      priority: nextFollowUp?.priority || 'Medium',
      createdAt: new Date().toISOString()
    };
    setInteractions(prev => [...prev, newInteraction]);

    // 3. Update Company status based on outcome
    if (companyId) {
      let recruitmentStatus: Company['recruitmentStatus'] | undefined;
      if (hrResponse === 'Interested') recruitmentStatus = 'Interested';
      else if (hrResponse === 'Not Interested') recruitmentStatus = 'Not Interested';
      else if (hrResponse === 'Meeting Scheduled') recruitmentStatus = 'Interview Planned';
      
      if (recruitmentStatus) {
        editCompany(companyId, { recruitmentStatus, updatedAt: new Date().toISOString() });
      }
    }

    triggerNotification(
      'Follow-Up Completed',
      `Completed task for ${hr?.name || 'HR'}. Outcome: ${hrResponse}`,
      'success',
      id
    );

    // 4. Create consecutive next follow-up in the chain if provided
    if (nextFollowUp && nextFollowUp.date) {
      const nextFollowUpId = `f-${Date.now()}-next`;
      const newNext: FollowUp = {
        id: nextFollowUpId,
        hrId: fUp.hrId,
        interactionId: newInteraction.id,
        title: nextFollowUp.title || 'Follow-Up',
        description: notes || 'Next follow-up action',
        dueDate: nextFollowUp.date,
        dueTime: nextFollowUp.time || settings.defaultReminderTime,
        status: computeStatus(nextFollowUp.date, nextFollowUp.time || settings.defaultReminderTime, false),
        priority: nextFollowUp.priority,
        reminderEnabled: nextFollowUp.reminderEnabled,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      setFollowUps(prev => [...prev, newNext]);

      if (nextFollowUp.reminderEnabled) {
        triggerNotification(
          'Reminder Scheduled',
          `Next follow-up scheduled with ${hr?.name || 'HR'} on ${nextFollowUp.date} at ${nextFollowUp.time}`,
          'info',
          nextFollowUpId
        );
      }
    }
  };

  const rescheduleFollowUp = (id: string, newDate: string, newTime: string) => {
    setFollowUps(prev =>
      prev.map(f =>
        f.id === id
          ? {
              ...f,
              dueDate: newDate,
              dueTime: newTime,
              status: 'Rescheduled' as const,
              updatedAt: new Date().toISOString()
            }
          : f
      )
    );
    const hr = hrContacts.find(h => h.id === followUps.find(f => f.id === id)?.hrId);
    triggerNotification(
      'Rescheduled Task',
      `Follow-up with ${hr?.name || 'HR'} rescheduled to ${newDate} at ${newTime}`,
      'info',
      id
    );
  };

  // --- Setting Actions ---
  const updateSettings = (updates: Partial<AppSettings>) => {
    setSettings(prev => ({ ...prev, ...updates }));
  };

  const markNotificationRead = (id: string) => {
    setNotifications(prev =>
      prev.map(n => (n.id === id ? { ...n, read: true } : n))
    );
  };

  const clearAllNotifications = () => {
    setNotifications([]);
  };

  // --- Data Backups (Export / Import) ---
  const backupData = (): string => {
    const data = {
      companies,
      hrContacts,
      interactions,
      followUps,
      settings,
      notifications
    };
    return JSON.stringify(data, null, 2);
  };

  const restoreData = (jsonStr: string): boolean => {
    try {
      const data = JSON.parse(jsonStr);
      if (
        data.companies && 
        data.hrContacts && 
        data.interactions && 
        data.followUps
      ) {
        setCompanies(data.companies);
        setHrContacts(data.hrContacts);
        setInteractions(data.interactions);
        // Force status re-eval on restore
        const fUps: FollowUp[] = data.followUps;
        setFollowUps(fUps.map(f => ({
          ...f,
          status: computeStatus(f.dueDate, f.dueTime, !!f.completedAt)
        })));
        if (data.settings) setSettings(data.settings);
        if (data.notifications) setNotifications(data.notifications);
        triggerNotification('Backup Restored', 'Database restored successfully from JSON file.', 'success');
        return true;
      }
      return false;
    } catch (e) {
      console.error(e);
      return false;
    }
  };

  return (
    <AppContext.Provider
      value={{
        companies,
        hrContacts,
        interactions,
        followUps,
        settings,
        notifications,
        activeTab,
        selectedHRId,
        selectedCompanyId,
        setActiveTab,
        setSelectedHRId,
        setSelectedCompanyId,
        addHRContact,
        editHRContact,
        deleteHRContact,
        addCompany,
        editCompany,
        deleteCompany,
        addInteraction,
        addFollowUp,
        completeFollowUp,
        rescheduleFollowUp,
        updateSettings,
        markNotificationRead,
        clearAllNotifications,
        triggerNotification,
        backupData,
        restoreData
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
