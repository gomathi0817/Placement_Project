import React from 'react';
import { Phone, Mail, Linkedin, MapPin, Calendar, ChevronLeft, Trash2, Edit3, MessageCircle, Plus } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatDateString } from '../utils/dateHelpers';

interface HRDetailProps {
  hrId: string;
  onBack: () => void;
  onLogInteraction: (hrId: string) => void;
  onCompleteFollowUp: (followUpId: string) => void;
  onRescheduleFollowUp: (followUpId: string) => void;
  onEditHR: (hrId: string) => void;
}

export const HRDetail: React.FC<HRDetailProps> = ({
  hrId,
  onBack,
  onLogInteraction,
  onCompleteFollowUp,
  onRescheduleFollowUp,
  onEditHR
}) => {
  const { hrContacts, companies, interactions, followUps, deleteHRContact } = useApp();

  const hr = hrContacts.find(h => h.id === hrId);
  const company = companies.find(c => c.id === hr?.companyId);

  // If HR not found
  if (!hr) {
    return (
      <div className="scrollable" style={{ textAlign: 'center', paddingTop: '40px' }}>
        <p>HR Contact not found.</p>
        <button className="btn btn-primary" onClick={onBack} style={{ marginTop: '16px' }}>
          Back to List
        </button>
      </div>
    );
  }

  // Get interactions for this HR
  const hrInteractions = interactions
    .filter(i => i.hrId === hrId)
    .sort((a, b) => new Date(b.interactionDate).getTime() - new Date(a.interactionDate).getTime());

  // Get active upcoming follow ups for this HR
  const activeFollowUps = followUps
    .filter(f => f.hrId === hrId && f.status !== 'Completed' && f.status !== 'Cancelled')
    .sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime());

  const handleDelete = () => {
    if (window.confirm(`Are you sure you want to delete ${hr.name}? All history and follow-ups will be removed.`)) {
      deleteHRContact(hrId);
      onBack();
    }
  };

  const handleCall = () => {
    if (hr.phone) window.location.href = `tel:${hr.phone}`;
  };

  const handleWhatsApp = () => {
    if (hr.phone) {
      const numericPhone = hr.phone.replace(/\D/g, '');
      window.location.href = `https://wa.me/${numericPhone}`;
    }
  };

  const handleEmail = () => {
    if (hr.email) window.location.href = `mailto:${hr.email}`;
  };

  const handleLinkedIn = () => {
    if (hr.linkedin) window.open(hr.linkedin, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="scrollable">
      {/* Header buttons */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
        <button 
          onClick={onBack} 
          style={{ background: 'none', border: 'none', color: 'var(--primary)', fontWeight: '600', display: 'flex', alignItems: 'center', cursor: 'pointer', fontSize: '0.9rem' }}
        >
          <ChevronLeft style={{ width: '20px', height: '20px' }} /> Contacts
        </button>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button 
            className="icon-button" 
            onClick={() => onEditHR(hrId)}
            title="Edit Contact"
          >
            <Edit3 style={{ width: '18px', height: '18px', color: 'var(--text-secondary)' }} />
          </button>
          <button 
            className="icon-button" 
            onClick={handleDelete}
            title="Delete Contact"
            style={{ color: 'var(--danger)' }}
          >
            <Trash2 style={{ width: '18px', height: '18px' }} />
          </button>
        </div>
      </div>

      {/* Profile Header */}
      <div className="profile-header">
        <div className="profile-avatar">
          {hr.name.charAt(0)}
        </div>
        <div className="profile-meta">
          <h2>{hr.name}</h2>
          <p style={{ fontWeight: '600', color: 'var(--primary)' }}>
            {company?.companyName || 'No Company Linked'}
          </p>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
            {hr.designation || 'HR Executive'}
          </p>
        </div>
      </div>

      {/* Recruitment Status Pill */}
      <div className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 16px', marginBottom: '16px' }}>
        <div>
          <span style={{ fontSize: '0.75rem', fontWeight: '700', textTransform: 'uppercase', color: 'var(--text-secondary)' }}>
            Recruitment Drive Status
          </span>
          <p style={{ fontWeight: '700', color: 'var(--text)', fontSize: '0.95rem' }}>
            {company?.recruitmentStatus || 'Not Contacted'}
          </p>
        </div>
        <span className={`status-pill ${
          company?.recruitmentStatus === 'Recruitment Confirmed' 
            ? 'completed' 
            : company?.recruitmentStatus === 'Not Interested' 
            ? 'overdue' 
            : 'pending'
        }`}>
          {company?.recruitmentStatus || 'Inactive'}
        </span>
      </div>

      {/* Contact Quick Buttons */}
      <div style={{ display: 'flex', justifyContent: 'space-around', margin: '20px 0', gap: '8px' }}>
        <button 
          className="btn btn-secondary" 
          onClick={handleCall} 
          disabled={!hr.phone}
          style={{ flexDirection: 'column', padding: '8px 0', fontSize: '0.75rem', gap: '4px', opacity: hr.phone ? 1 : 0.4 }}
        >
          <Phone style={{ width: '18px', height: '18px' }} /> Call
        </button>
        <button 
          className="btn btn-secondary" 
          onClick={handleWhatsApp} 
          disabled={!hr.phone}
          style={{ flexDirection: 'column', padding: '8px 0', fontSize: '0.75rem', gap: '4px', opacity: hr.phone ? 1 : 0.4 }}
        >
          <MessageCircle style={{ width: '18px', height: '18px' }} /> WhatsApp
        </button>
        <button 
          className="btn btn-secondary" 
          onClick={handleEmail} 
          disabled={!hr.email}
          style={{ flexDirection: 'column', padding: '8px 0', fontSize: '0.75rem', gap: '4px', opacity: hr.email ? 1 : 0.4 }}
        >
          <Mail style={{ width: '18px', height: '18px' }} /> Email
        </button>
        <button 
          className="btn btn-secondary" 
          onClick={handleLinkedIn} 
          disabled={!hr.linkedin}
          style={{ flexDirection: 'column', padding: '8px 0', fontSize: '0.75rem', gap: '4px', opacity: hr.linkedin ? 1 : 0.4 }}
        >
          <Linkedin style={{ width: '18px', height: '18px' }} /> LinkedIn
        </button>
      </div>

      {/* Detailed contact properties */}
      <div className="profile-section-title">Contact & Company Profile</div>
      <div className="profile-info-grid">
        <span className="profile-info-label">Industry:</span>
        <span className="profile-info-value">{company?.industry || hr.industry || 'Not Specified'}</span>
        
        <span className="profile-info-label">Location:</span>
        <span className="profile-info-value">
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '2px' }}>
            <MapPin style={{ width: '12px', height: '12px' }} />
            {hr.location || company?.location || 'Not Specified'}
          </span>
        </span>
        
        <span className="profile-info-label">Website:</span>
        <span className="profile-info-value">
          {company?.website || hr.companyWebsite ? (
            <a href={company?.website || hr.companyWebsite} target="_blank" rel="noreferrer">
              {company?.website || hr.companyWebsite}
            </a>
          ) : 'N/A'}
        </span>
        
        <span className="profile-info-label">Preferred Contact:</span>
        <span className="profile-info-value" style={{ fontWeight: 'bold', color: 'var(--primary)' }}>
          {hr.preferredContactMethod}
        </span>
      </div>

      {/* Upcoming Reminders / Follow-Ups */}
      <div className="profile-section-title">Next Follow-Up Task</div>
      {activeFollowUps.length === 0 ? (
        <div className="card" style={{ padding: '16px', textAlign: 'center', fontStyle: 'italic', fontSize: '0.85rem' }}>
          No pending follow-ups scheduled for {hr.name}.
          <button 
            className="btn btn-primary" 
            onClick={() => onLogInteraction(hrId)}
            style={{ margin: '10px auto 0 auto', padding: '6px 12px', fontSize: '0.8rem', width: 'fit-content' }}
          >
            <Plus style={{ width: '12px', height: '12px' }} /> Schedule Reminder
          </button>
        </div>
      ) : (
        activeFollowUps.map(fUp => (
          <div key={fUp.id} className="card" style={{ borderLeft: '4px solid var(--primary)', backgroundColor: 'var(--primary-light)', color: 'var(--text)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Calendar style={{ width: '14px', height: '14px', color: 'var(--primary)' }} />
                <span style={{ fontSize: '0.85rem', fontWeight: '700' }}>
                  {formatDateString(fUp.dueDate)} &middot; {fUp.dueTime}
                </span>
              </div>
              <span className={`status-pill ${fUp.status.toLowerCase().replace(' ', '-')}`}>{fUp.status}</span>
            </div>
            
            <h4 style={{ fontSize: '0.95rem', margin: '4px 0 8px 0', color: 'var(--text)' }}>
              {fUp.title}
            </h4>

            <div style={{ display: 'flex', gap: '6px' }}>
              <button 
                className="btn btn-primary" 
                onClick={() => onCompleteFollowUp(fUp.id)}
                style={{ padding: '6px 10px', fontSize: '0.75rem', borderRadius: '6px' }}
              >
                Mark Complete
              </button>
              <button 
                className="btn btn-secondary" 
                onClick={() => onRescheduleFollowUp(fUp.id)}
                style={{ padding: '6px 10px', fontSize: '0.75rem', borderRadius: '6px' }}
              >
                Reschedule
              </button>
            </div>
          </div>
        ))
      )}

      {/* Historical Interactions Timeline */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '24px' }}>
        <div className="profile-section-title" style={{ borderBottom: 'none', paddingBottom: 0, margin: 0 }}>
          Conversation History
        </div>
        <button 
          className="btn btn-primary" 
          onClick={() => onLogInteraction(hrId)}
          style={{ padding: '6px 10px', fontSize: '0.8rem', width: 'fit-content' }}
        >
          <Plus style={{ width: '12px', height: '12px' }} /> Add Interaction
        </button>
      </div>

      {hrInteractions.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '24px 0', color: 'var(--text-secondary)', fontStyle: 'italic', fontSize: '0.85rem' }}>
          No interaction logs recorded.
        </div>
      ) : (
        <div className="timeline">
          {hrInteractions.map(item => (
            <div key={item.id} className="timeline-item">
              <div className="timeline-dot"></div>
              <div className="timeline-date">
                {formatDateString(item.interactionDate)} &bull; {item.interactionTime} ({item.interactionType})
              </div>
              <div className="timeline-content">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                  <span style={{ fontSize: '0.75rem', fontWeight: 'bold', color: 'var(--text-secondary)' }}>
                    Response: {item.hrResponse}
                  </span>
                  <span style={{ 
                    fontSize: '0.7rem', 
                    padding: '1px 5px', 
                    borderRadius: '4px',
                    backgroundColor: item.priority === 'High' ? 'var(--danger-light)' : 'var(--border)',
                    color: item.priority === 'High' ? 'var(--danger)' : 'var(--text-secondary)',
                    fontWeight: 'bold'
                  }}>
                    {item.priority}
                  </span>
                </div>
                <p style={{ fontSize: '0.85rem', color: 'var(--text)', fontStyle: 'italic', marginBottom: '4px' }}>
                  &ldquo;{item.notes}&rdquo;
                </p>
                {item.importantPoints && (
                  <div style={{ fontSize: '0.75rem', marginTop: '6px', color: 'var(--text-secondary)', borderTop: '1px dashed var(--border)', paddingTop: '4px' }}>
                    <strong>Key Points:</strong> {item.importantPoints}
                  </div>
                )}
                {item.nextAction && (
                  <div style={{ fontSize: '0.75rem', marginTop: '2px', color: 'var(--primary)' }}>
                    <strong>Next step:</strong> {item.nextAction} 
                    {item.nextFollowUpDate && ` (Due: ${formatDateString(item.nextFollowUpDate)})`}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
