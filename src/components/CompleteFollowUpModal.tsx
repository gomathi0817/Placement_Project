import React, { useState } from 'react';
import { X, CheckCircle, AlertCircle } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getCurrentDateString } from '../utils/dateHelpers';

interface CompleteFollowUpModalProps {
  followUpId: string;
  onClose: () => void;
}

export const CompleteFollowUpModal: React.FC<CompleteFollowUpModalProps> = ({ followUpId, onClose }) => {
  const { followUps, hrContacts, companies, completeFollowUp } = useApp();

  const task = followUps.find(f => f.id === followUpId);
  const hr = hrContacts.find(h => h.id === task?.hrId);
  const company = companies.find(c => c.id === hr?.companyId);

  // --- Form States ---
  const [outcome, setOutcome] = useState<'Successful' | 'No Response' | 'Asked to Call Later' | 'Interested' | 'Not Interested' | 'Meeting Scheduled' | 'Other'>('Successful');
  const [notes, setNotes] = useState('');
  
  // Next Follow-Up Chain states
  const [scheduleNext, setScheduleNext] = useState(false);
  const [nextTitle, setNextTitle] = useState('');
  const [nextDate, setNextDate] = useState('');
  const [nextTime, setNextTime] = useState('10:00');
  const [nextPriority, setNextPriority] = useState<'Low' | 'Medium' | 'High'>('High');
  const [nextReminderEnabled, setNextReminderEnabled] = useState(true);

  const [validationError, setValidationError] = useState('');

  if (!task) {
    return (
      <div className="bottom-sheet-overlay open">
        <div className="bottom-sheet" style={{ textAlign: 'center', padding: '30px' }}>
          <p>Follow-up task not found.</p>
          <button className="btn btn-secondary" onClick={onClose} style={{ marginTop: '16px' }}>Close</button>
        </div>
      </div>
    );
  }

  // Pre-fill next action details based on outcome
  const handleOutcomeChange = (newOutcome: typeof outcome) => {
    setOutcome(newOutcome);
    if (newOutcome === 'Asked to Call Later') {
      setScheduleNext(true);
      setNextTitle(`Call ${hr?.name || 'HR'} back to resume placement discussion`);
    } else if (newOutcome === 'Meeting Scheduled') {
      setScheduleNext(true);
      setNextTitle(`Prepare database & join placement meeting with ${company?.companyName || 'Company'}`);
    } else if (newOutcome === 'Interested') {
      setScheduleNext(true);
      setNextTitle(`Send student resumes and drive proposals to ${hr?.name || 'HR'}`);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError('');

    if (scheduleNext) {
      if (!nextDate) {
        setValidationError('Please select a date for the consecutive follow-up.');
        return;
      }
      if (nextDate < getCurrentDateString()) {
        setValidationError('Next follow-up date cannot be in the past.');
        return;
      }
      if (!nextTitle.trim()) {
        setValidationError('Please write a title for the next follow-up action.');
        return;
      }
    }

    // Call context completion
    completeFollowUp(
      followUpId,
      outcome,
      notes || `Follow-up completed: "${task.title}". Outcome: ${outcome}`,
      scheduleNext ? {
        title: nextTitle.trim(),
        date: nextDate,
        time: nextTime,
        priority: nextPriority,
        reminderEnabled: nextReminderEnabled
      } : undefined
    );

    onClose();
  };

  return (
    <div className="bottom-sheet-overlay open">
      <div className="bottom-sheet">
        <div className="sheet-handle"></div>
        <div className="bottom-sheet-header">
          <h3 className="bottom-sheet-title" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <CheckCircle style={{ color: 'var(--success)' }} /> Complete Follow-Up
          </h3>
          <button className="icon-button" onClick={onClose}><X /></button>
        </div>

        {validationError && (
          <div className="card" style={{ backgroundColor: 'var(--danger-light)', border: '1px solid var(--danger)', padding: '10px', color: 'var(--danger)', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.85rem', marginBottom: '14px' }}>
            <AlertCircle style={{ width: '18px', height: '18px' }} />
            {validationError}
          </div>
        )}

        <div style={{ backgroundColor: 'var(--background)', padding: '12px', borderRadius: '8px', marginBottom: '16px', fontSize: '0.85rem' }}>
          <strong>Task:</strong> {task.title}
          <div style={{ color: 'var(--text-secondary)', marginTop: '2px', fontSize: '0.8rem' }}>
            HR: {hr?.name || 'Unknown'} &bull; {company?.companyName || 'No Company Linked'}
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          {/* Outcome selection */}
          <div className="form-group">
            <label className="form-label">How did the follow-up go?</label>
            <select
              className="form-select"
              value={outcome}
              onChange={e => handleOutcomeChange(e.target.value as any)}
            >
              <option value="Successful">Successful</option>
              <option value="No Response">No Response</option>
              <option value="Asked to Call Later">Asked to Call Later</option>
              <option value="Interested">Interested / Send details</option>
              <option value="Meeting Scheduled">Meeting Scheduled</option>
              <option value="Not Interested">Not Interested</option>
              <option value="Other">Other</option>
            </select>
          </div>

          {/* Discussion Notes */}
          <div className="form-group">
            <label className="form-label">Outcome Notes / Next steps requests</label>
            <textarea
              className="form-textarea"
              placeholder="e.g. HR requested the student profile. She will confirm recruitment criteria next week."
              value={notes}
              onChange={e => setNotes(e.target.value)}
              style={{ minHeight: '80px' }}
            />
          </div>

          {/* Schedule next toggle */}
          <div className="card" style={{ padding: '12px 14px', marginBottom: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <strong style={{ fontSize: '0.88rem', display: 'block' }}>Schedule Next Follow-Up?</strong>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                Keep the conversation sequence going
              </span>
            </div>
            <input
              type="checkbox"
              checked={scheduleNext}
              onChange={e => setScheduleNext(e.target.checked)}
              style={{ width: '20px', height: '20px', cursor: 'pointer' }}
            />
          </div>

          {/* Nested Next Follow-up fields */}
          {scheduleNext && (
            <div style={{ borderLeft: '3px solid var(--primary)', paddingLeft: '12px', margin: '14px 0' }}>
              <div className="form-group">
                <label className="form-label" style={{ fontSize: '0.75rem' }}>Next Task Title</label>
                <input
                  type="text"
                  className="form-input"
                  value={nextTitle}
                  onChange={e => setNextTitle(e.target.value)}
                  placeholder="e.g. Call HR regarding proposal review"
                />
              </div>

              <div style={{ display: 'flex', gap: '8px', marginBottom: '10px' }}>
                <div className="form-group" style={{ flex: 1, margin: 0 }}>
                  <label className="form-label" style={{ fontSize: '0.75rem' }}>Due Date</label>
                  <input
                    type="date"
                    className="form-input"
                    value={nextDate}
                    onChange={e => setNextDate(e.target.value)}
                    style={{ padding: '8px', fontSize: '0.82rem' }}
                  />
                </div>
                <div className="form-group" style={{ flex: 1, margin: 0 }}>
                  <label className="form-label" style={{ fontSize: '0.75rem' }}>Time</label>
                  <input
                    type="time"
                    className="form-input"
                    value={nextTime}
                    onChange={e => setNextTime(e.target.value)}
                    style={{ padding: '8px', fontSize: '0.82rem' }}
                  />
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '10px' }}>
                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label" style={{ display: 'inline', marginRight: '6px', fontSize: '0.75rem' }}>Priority</label>
                  <select
                    className="form-select"
                    value={nextPriority}
                    onChange={e => setNextPriority(e.target.value as any)}
                    style={{ width: 'auto', display: 'inline', padding: '4px', fontSize: '0.8rem' }}
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                  </select>
                </div>

                <label style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.8rem', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={nextReminderEnabled}
                    onChange={e => setNextReminderEnabled(e.target.checked)}
                    style={{ width: '15px', height: '15px' }}
                  />
                  Enable Reminder
                </label>
              </div>
            </div>
          )}

          <div className="button-row">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-success">Mark Completed</button>
          </div>
        </form>
      </div>
    </div>
  );
};
