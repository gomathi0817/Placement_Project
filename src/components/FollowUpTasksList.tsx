import React, { useState } from 'react';
import { Calendar, Phone, MessageCircle, Mail, CheckCircle2, RefreshCw } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatDateString, formatOverdueText } from '../utils/dateHelpers';

interface FollowUpTasksListProps {
  onCompleteFollowUp: (id: string) => void;
  onRescheduleFollowUp: (id: string) => void;
  onOpenHRProfile: (hrId: string) => void;
}

type SubTabMode = 'today' | 'overdue' | 'upcoming' | 'completed';

export const FollowUpTasksList: React.FC<FollowUpTasksListProps> = ({
  onCompleteFollowUp,
  onRescheduleFollowUp,
  onOpenHRProfile
}) => {
  const { followUps, hrContacts, companies } = useApp();
  const [subTab, setSubTab] = useState<SubTabMode>('today');

  // --- Group Tasks ---
  const todayTasks = followUps.filter(f => f.status === 'Due Today');
  const overdueTasks = followUps.filter(f => f.status === 'Overdue');
  const upcomingTasks = followUps.filter(f => f.status === 'Pending');
  const completedTasks = followUps.filter(f => f.status === 'Completed');

  const visibleTasks = {
    today: todayTasks,
    overdue: overdueTasks,
    upcoming: upcomingTasks,
    completed: completedTasks
  }[subTab];

  const handleCall = (phone: string) => {
    if (phone) window.location.href = `tel:${phone}`;
    else alert('No phone number available.');
  };

  const handleWhatsApp = (phone: string) => {
    if (phone) {
      const num = phone.replace(/\D/g, '');
      window.location.href = `https://wa.me/${num}`;
    } else {
      alert('No phone number available.');
    }
  };

  const handleEmail = (email: string) => {
    if (email) window.location.href = `mailto:${email}`;
    else alert('No email address available.');
  };

  return (
    <div className="scrollable">
      {/* Sub Tabs selector */}
      <div style={{ display: 'flex', borderBottom: '1px solid var(--border)', marginBottom: '16px' }}>
        {[
          { id: 'today', label: 'Today', count: todayTasks.length, badgeColor: 'var(--warning)' },
          { id: 'overdue', label: 'Overdue', count: overdueTasks.length, badgeColor: 'var(--danger)' },
          { id: 'upcoming', label: 'Upcoming', count: upcomingTasks.length, badgeColor: 'var(--primary)' },
          { id: 'completed', label: 'Done', count: completedTasks.length, badgeColor: 'var(--success)' }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setSubTab(tab.id as any)}
            style={{
              flex: 1,
              padding: '10px 0',
              background: 'none',
              border: 'none',
              borderBottom: subTab === tab.id ? '2.5px solid var(--primary)' : 'none',
              color: subTab === tab.id ? 'var(--primary)' : 'var(--text-secondary)',
              fontWeight: 'bold',
              fontSize: '0.8rem',
              cursor: 'pointer',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              position: 'relative'
            }}
          >
            <span>{tab.label}</span>
            {tab.count > 0 && (
              <span style={{
                fontSize: '0.65rem',
                backgroundColor: tab.badgeColor,
                color: 'white',
                borderRadius: '50%',
                width: '14px',
                height: '14px',
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                marginTop: '2px'
              }}>
                {tab.count}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Screen Title */}
      <h2 style={{ fontSize: '1.1rem', color: 'var(--text)', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '6px' }}>
        {subTab === 'today' && 'Today\'s Follow-Ups'}
        {subTab === 'overdue' && 'Overdue Reminders'}
        {subTab === 'upcoming' && 'Upcoming Tasks'}
        {subTab === 'completed' && 'Completed Follow-Ups'}
      </h2>

      {/* Listing */}
      {visibleTasks.length === 0 ? (
        <div className="empty-state">
          {subTab === 'today' && <CheckCircle2 style={{ color: 'var(--success)', width: '40px', height: '40px' }} />}
          {subTab === 'overdue' && <CheckCircle2 style={{ color: 'var(--success)', width: '40px', height: '40px' }} />}
          {subTab === 'upcoming' && <Calendar />}
          {subTab === 'completed' && <CheckCircle2 />}
          
          <h3>
            {subTab === 'today' && 'Clear Slate!'}
            {subTab === 'overdue' && 'Great! No overdue items.'}
            {subTab === 'upcoming' && 'No upcoming reminders.'}
            {subTab === 'completed' && 'No completed tasks yet.'}
          </h3>
          <p>
            {subTab === 'today' && 'All follow-up calls and meetings for today are completed.'}
            {subTab === 'overdue' && 'All historical follow-ups have been resolved successfully.'}
            {subTab === 'upcoming' && 'Tasks appear here when you schedule reminders in conversation logs.'}
            {subTab === 'completed' && 'Completed tasks from the pipeline appear here.'}
          </p>
        </div>
      ) : (
        visibleTasks.map(task => {
          const hr = hrContacts.find(h => h.id === task.hrId);
          const company = companies.find(c => c.id === hr?.companyId);

          return (
            <div
              key={task.id}
              className="card"
              style={{
                borderLeft: `4px solid ${
                  task.status === 'Overdue' 
                    ? 'var(--danger)' 
                    : task.status === 'Due Today' 
                    ? 'var(--warning)' 
                    : task.status === 'Completed' 
                    ? 'var(--success)' 
                    : 'var(--primary)'
                }`
              }}
            >
              {/* Card Header info */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                <div>
                  <h3 
                    style={{ fontSize: '1.05rem', color: 'var(--text)', display: 'inline-flex', alignItems: 'center', gap: '4px', cursor: 'pointer', textDecoration: 'underline' }}
                    onClick={() => onOpenHRProfile(task.hrId)}
                  >
                    {hr?.name || 'HR Representative'}
                  </h3>
                  <div style={{ fontSize: '0.78rem', fontWeight: '600', color: 'var(--text-secondary)' }}>
                    {company?.companyName || 'No Company Linked'}
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '4px' }}>
                  <span className={`status-pill ${task.status.toLowerCase().replace(' ', '-')}`}>
                    {task.status === 'Overdue' ? 'Overdue' : task.status === 'Due Today' ? 'Today' : task.status}
                  </span>
                  <span style={{ 
                    fontSize: '0.68rem', 
                    padding: '1px 5px', 
                    borderRadius: '4px', 
                    backgroundColor: task.priority === 'High' ? 'var(--danger-light)' : 'var(--border)', 
                    color: task.priority === 'High' ? 'var(--danger)' : 'var(--text-secondary)',
                    fontWeight: 'bold'
                  }}>
                    {task.priority}
                  </span>
                </div>
              </div>

              {/* Task Title / Action details */}
              <p style={{ fontSize: '0.9rem', color: 'var(--text)', marginBottom: '10px', fontStyle: 'italic' }}>
                &ldquo;{task.title}&rdquo;
              </p>

              {/* Due Date & Times */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.78rem', color: 'var(--text-secondary)', marginBottom: '14px', borderTop: '1px solid var(--border)', paddingTop: '6px' }}>
                <span>
                  {task.status === 'Overdue' ? (
                    <strong style={{ color: 'var(--danger)' }}>
                      Scheduled: {formatOverdueText(task.dueDate)} ({task.dueTime})
                    </strong>
                  ) : (
                    <span>Due Date: {formatDateString(task.dueDate)} ({task.dueTime})</span>
                  )}
                </span>
                {task.completedAt && (
                  <span style={{ color: 'var(--success)' }}>
                    Done: {formatDateString(task.completedAt.slice(0, 10))}
                  </span>
                )}
              </div>

              {/* Action buttons (only if not completed) */}
              {task.status !== 'Completed' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {/* Comm actions */}
                  <div style={{ display: 'flex', gap: '6px' }}>
                    <button
                      className="btn btn-secondary"
                      onClick={() => handleCall(hr?.phone || '')}
                      disabled={!hr?.phone}
                      style={{ padding: '6px', fontSize: '0.75rem', flex: 1, gap: '4px', opacity: hr?.phone ? 1 : 0.4 }}
                    >
                      <Phone style={{ width: '12px', height: '12px' }} /> Call
                    </button>
                    <button
                      className="btn btn-secondary"
                      onClick={() => handleWhatsApp(hr?.phone || '')}
                      disabled={!hr?.phone}
                      style={{ padding: '6px', fontSize: '0.75rem', flex: 1, gap: '4px', opacity: hr?.phone ? 1 : 0.4 }}
                    >
                      <MessageCircle style={{ width: '12px', height: '12px' }} /> WhatsApp
                    </button>
                    <button
                      className="btn btn-secondary"
                      onClick={() => handleEmail(hr?.email || '')}
                      disabled={!hr?.email}
                      style={{ padding: '6px', fontSize: '0.75rem', flex: 1, gap: '4px', opacity: hr?.email ? 1 : 0.4 }}
                    >
                      <Mail style={{ width: '12px', height: '12px' }} /> Email
                    </button>
                  </div>

                  {/* Complete & Reschedule actions */}
                  <div style={{ display: 'flex', gap: '6px' }}>
                    <button
                      className="btn btn-success"
                      onClick={() => onCompleteFollowUp(task.id)}
                      style={{ padding: '8px 12px', fontSize: '0.8rem', flex: 2, borderRadius: '6px' }}
                    >
                      <CheckCircle2 style={{ width: '14px', height: '14px' }} /> Mark Complete
                    </button>
                    <button
                      className="btn btn-secondary"
                      onClick={() => onRescheduleFollowUp(task.id)}
                      style={{ padding: '8px 12px', fontSize: '0.8rem', flex: 1, borderRadius: '6px' }}
                    >
                      <RefreshCw style={{ width: '14px', height: '14px' }} /> Reschedule
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })
      )}
    </div>
  );
};
export default FollowUpTasksList;
