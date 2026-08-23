export interface Company {
  id: string;
  companyName: string;
  industry: string;
  website: string;
  location: string;
  recruitmentStatus:
    | 'Not Contacted'
    | 'Contacted'
    | 'Discussion'
    | 'Interested'
    | 'Assessment Planned'
    | 'Interview Planned'
    | 'Recruitment Confirmed'
    | 'Completed'
    | 'Not Interested'
    | 'On Hold';
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface HRContact {
  id: string;
  name: string;
  companyId: string;
  designation: string;
  phone: string;
  email: string;
  linkedin: string;
  companyWebsite?: string; // fallback field requested by some views
  location: string;
  industry?: string;       // fallback field
  preferredContactMethod: 'Phone' | 'WhatsApp' | 'Email' | 'LinkedIn' | 'In-person' | 'Other';
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface Interaction {
  id: string;
  hrId: string;
  companyId: string;
  interactionDate: string; // YYYY-MM-DD
  interactionTime: string; // HH:MM
  interactionType: 'Phone Call' | 'WhatsApp' | 'Email' | 'LinkedIn' | 'Meeting' | 'College Visit' | 'Other';
  notes: string;
  hrResponse: 'Successful' | 'No Response' | 'Asked to Call Later' | 'Interested' | 'Not Interested' | 'Meeting Scheduled' | 'Other';
  importantPoints: string;
  nextAction: string;
  nextFollowUpDate: string; // YYYY-MM-DD
  nextFollowUpTime: string; // HH:MM
  priority: 'Low' | 'Medium' | 'High';
  createdAt: string;
}

export interface FollowUp {
  id: string;
  hrId: string;
  interactionId: string; // link to interaction that created it or 'none'
  title: string;
  description: string;
  dueDate: string; // YYYY-MM-DD
  dueTime: string; // HH:MM
  status: 'Pending' | 'Due Today' | 'Completed' | 'Overdue' | 'Cancelled' | 'Rescheduled';
  priority: 'Low' | 'Medium' | 'High';
  reminderEnabled: boolean;
  notificationId?: string;
  completedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AppSettings {
  notificationsEnabled: boolean;
  defaultReminderTime: string; // e.g. "10:00"
  reminderBeforeMinutes: number; // e.g. 15, 30, 60
  dailySummaryEnabled: boolean;
  darkMode: boolean;
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  timestamp: string; // YYYY-MM-DD HH:MM:SS
  read: boolean;
  type: 'info' | 'reminder' | 'overdue' | 'success';
  followUpId?: string;
}
