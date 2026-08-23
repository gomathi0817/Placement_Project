import React from 'react';
import { Users, Building2, Clock, CheckCircle2, Phone, AlertCircle, TrendingUp } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatDateString } from '../utils/dateHelpers';

interface DashboardProps {
  onCompleteFollowUp: (id: string) => void;
  onOpenHRProfile: (id: string) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ onCompleteFollowUp, onOpenHRProfile }) => {
  const { 
    hrContacts, 
    companies, 
    followUps, 
    setActiveTab, 
    settings 
  } = useApp();

  // --- Compute Statistics ---
  const totalHRs = hrContacts.length;
  const totalCompanies = companies.length;
  
  const todayTasks = followUps.filter(f => f.status === 'Due Today');
  const overdueTasks = followUps.filter(f => f.status === 'Overdue');
  const completedTasks = followUps.filter(f => f.status === 'Completed');

  const activeDiscussions = companies.filter(c => 
    !['Not Contacted', 'Not Interested', 'On Hold', 'Completed'].includes(c.recruitmentStatus)
  ).length;

  const totalTasksCount = followUps.length;
  const completionRate = totalTasksCount > 0 
    ? Math.round((completedTasks.length / totalTasksCount) * 100) 
    : 0;

  // --- Call Action deep link ---
  const handleCall = (hrId: string) => {
    const hr = hrContacts.find(h => h.id === hrId);
    if (hr && hr.phone) {
      window.location.href = `tel:${hr.phone}`;
    } else {
      alert(`No phone number available for ${hr?.name || 'this HR Contact'}.`);
    }
  };

  return (
    <div className="scrollable">
      {/* Daily Summary Greeting */}
      {settings.dailySummaryEnabled && (
        <div className="summary-banner">
          <div className="summary-banner-title">Good Morning, Placement Officer!</div>
          <div className="summary-banner-subtitle">
            Today's recruitment outlook: <strong>{todayTasks.length}</strong> tasks due today,{' '}
            <span style={{ color: '#fca5a5', fontWeight: 'bold' }}>{overdueTasks.length}</span> overdue.
          </div>
          {todayTasks.length > 0 ? (
            <ul className="summary-banner-tasks">
              {todayTasks.slice(0, 3).map((task, idx) => {
                const hr = hrContacts.find(h => h.id === task.hrId);
                const company = companies.find(c => c.id === hr?.companyId);
                return (
                  <li key={task.id}>
                    <Clock /> {idx + 1}. {hr?.name || 'HR'} ({company?.companyName || 'Unknown Company'}) &ndash; {task.dueTime}
                  </li>
                );
              })}
            </ul>
          ) : (
            <div style={{ fontSize: '0.8rem', opacity: 0.9 }}>
              🎉 Excellent! You have no tasks left to complete for today.
            </div>
          )}
        </div>
      )}

      {/* Main Grid Stats */}
      <h2 style={{ fontSize: '1rem', color: 'var(--text-secondary)', textTransform: 'uppercase', marginBottom: '10px', fontWeight: '700' }}>
        Placement Analytics
      </h2>
      <div className="stats-grid">
        <div className="stat-box" onClick={() => setActiveTab('hrs')} style={{ cursor: 'pointer' }}>
          <span className="stat-box-label">Total HRs</span>
          <span className="stat-box-value">{totalHRs}</span>
          <div className="stat-box-icon"><Users /></div>
        </div>
        <div className="stat-box" onClick={() => setActiveTab('more')} style={{ cursor: 'pointer' }}>
          <span className="stat-box-label">Companies</span>
          <span className="stat-box-value">{totalCompanies}</span>
          <div className="stat-box-icon"><Building2 /></div>
        </div>
        <div className="stat-box" onClick={() => setActiveTab('followups')} style={{ cursor: 'pointer' }}>
          <span className="stat-box-label">Due Today</span>
          <span className="stat-box-value">{todayTasks.length}</span>
          <div className="stat-box-icon"><Clock /></div>
        </div>
        <div className="stat-box" onClick={() => setActiveTab('followups')} style={{ cursor: 'pointer', borderLeft: overdueTasks.length > 0 ? '3px solid var(--danger)' : undefined }}>
          <span className="stat-box-label" style={{ color: overdueTasks.length > 0 ? 'var(--danger)' : undefined }}>Overdue</span>
          <span className="stat-box-value" style={{ color: overdueTasks.length > 0 ? 'var(--danger)' : undefined }}>{overdueTasks.length}</span>
          <div className="stat-box-icon"><AlertCircle /></div>
        </div>
        <div className="stat-box">
          <span className="stat-box-label">Active Drives</span>
          <span className="stat-box-value">{activeDiscussions}</span>
          <div className="stat-box-icon"><TrendingUp /></div>
        </div>
        <div className="stat-box">
          <span className="stat-box-label">Task Success</span>
          <span className="stat-box-value">{completionRate}%</span>
          <div className="stat-box-icon"><CheckCircle2 /></div>
        </div>
      </div>

      {/* Today's Tasks Screen Header Link */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
        <h2 style={{ fontSize: '1rem', color: 'var(--text-secondary)', textTransform: 'uppercase', fontWeight: '700' }}>
          Today's Follow-Ups
        </h2>
        <button 
          onClick={() => setActiveTab('followups')} 
          style={{ background: 'none', border: 'none', color: 'var(--primary)', fontWeight: '600', fontSize: '0.85rem', cursor: 'pointer' }}
        >
          View All
        </button>
      </div>

      {todayTasks.length === 0 ? (
        <div className="card" style={{ padding: '24px 16px', textAlign: 'center', color: 'var(--text-secondary)' }}>
          <CheckCircle2 style={{ width: '32px', height: '32px', color: 'var(--success)', margin: '0 auto 8px auto' }} />
          <p style={{ fontWeight: '600', color: 'var(--text)' }}>No follow-ups due today!</p>
          <p style={{ fontSize: '0.8rem' }}>Add a new contact or log a quick call to start planning drives.</p>
        </div>
      ) : (
        todayTasks.map(task => {
          const hr = hrContacts.find(h => h.id === task.hrId);
          const company = companies.find(c => c.id === hr?.companyId);

          return (
            <div key={task.id} className="card" style={{ borderLeft: '4px solid var(--warning)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '6px' }}>
                <div>
                  <h3 
                    style={{ fontSize: '1.05rem', cursor: 'pointer', textDecoration: 'underline' }}
                    onClick={() => onOpenHRProfile(task.hrId)}
                  >
                    {hr?.name || 'HR Representative'}
                  </h3>
                  <p style={{ fontSize: '0.8rem', fontWeight: '600', color: 'var(--text-secondary)' }}>
                    {company?.companyName || 'No Company Linked'}
                  </p>
                </div>
                <span className="status-pill due-today">Today</span>
              </div>
              <p style={{ fontSize: '0.9rem', color: 'var(--text)', marginBottom: '10px', fontStyle: 'italic' }}>
                &ldquo;{task.title}&rdquo;
              </p>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '12px' }}>
                <span>Scheduled for: {task.dueTime}</span>
                <span style={{ 
                  padding: '2px 6px', 
                  borderRadius: '4px', 
                  backgroundColor: task.priority === 'High' ? 'var(--danger-light)' : task.priority === 'Medium' ? 'var(--warning-light)' : 'var(--primary-light)',
                  color: task.priority === 'High' ? 'var(--danger)' : task.priority === 'Medium' ? 'var(--warning)' : 'var(--primary)',
                  fontWeight: 'bold'
                }}>
                  {task.priority} Priority
                </span>
              </div>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button 
                  className="btn btn-primary" 
                  onClick={() => handleCall(task.hrId)}
                  style={{ padding: '8px 12px', fontSize: '0.85rem' }}
                >
                  <Phone style={{ width: '14px', height: '14px' }} /> Call
                </button>
                <button 
                  className="btn btn-success" 
                  onClick={() => onCompleteFollowUp(task.id)}
                  style={{ padding: '8px 12px', fontSize: '0.85rem' }}
                >
                  <CheckCircle2 style={{ width: '14px', height: '14px' }} /> Complete
                </button>
              </div>
            </div>
          );
        })
      )}

      {/* Overdue Section in Dashboard */}
      {overdueTasks.length > 0 && (
        <div style={{ marginTop: '20px' }}>
          <h2 style={{ fontSize: '1rem', color: 'var(--danger)', textTransform: 'uppercase', marginBottom: '12px', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <AlertCircle style={{ width: '18px', height: '18px' }} /> Attention Required ({overdueTasks.length} Overdue)
          </h2>
          {overdueTasks.slice(0, 2).map(task => {
            const hr = hrContacts.find(h => h.id === task.hrId);
            const company = companies.find(c => c.id === hr?.companyId);

            return (
              <div key={task.id} className="card" style={{ borderLeft: '4px solid var(--danger)', backgroundColor: 'rgba(220, 38, 38, 0.02)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '4px' }}>
                  <div>
                    <h3 
                      style={{ fontSize: '1rem', cursor: 'pointer', textDecoration: 'underline' }}
                      onClick={() => onOpenHRProfile(task.hrId)}
                    >
                      {hr?.name || 'HR Representative'}
                    </h3>
                    <p style={{ fontSize: '0.75rem', fontWeight: '600' }}>
                      {company?.companyName || 'No Company Linked'}
                    </p>
                  </div>
                  <span className="status-pill overdue">Overdue</span>
                </div>
                <p style={{ fontSize: '0.85rem', color: 'var(--text)', marginBottom: '10px' }}>
                  {task.title}
                </p>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.75rem', color: 'var(--danger)', fontWeight: 'bold' }}>
                    Scheduled: {formatDateString(task.dueDate)} ({task.dueTime})
                  </span>
                  <div style={{ display: 'flex', gap: '6px' }}>
                    <button 
                      className="btn btn-secondary" 
                      onClick={() => handleCall(task.hrId)}
                      style={{ padding: '4px 8px', fontSize: '0.75rem', borderRadius: '6px' }}
                    >
                      Call
                    </button>
                    <button 
                      className="btn btn-success" 
                      onClick={() => onCompleteFollowUp(task.id)}
                      style={{ padding: '4px 8px', fontSize: '0.75rem', borderRadius: '6px' }}
                    >
                      Done
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
