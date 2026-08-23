import React, { useState, useEffect } from 'react';
import { X, Calendar, AlertCircle } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getCurrentDateString } from '../utils/dateHelpers';

interface RescheduleModalProps {
  followUpId: string;
  onClose: () => void;
}

export const RescheduleModal: React.FC<RescheduleModalProps> = ({ followUpId, onClose }) => {
  const { followUps, rescheduleFollowUp } = useApp();
  const task = followUps.find(f => f.id === followUpId);

  const [newDate, setNewDate] = useState('');
  const [newTime, setNewTime] = useState('');
  const [validationError, setValidationError] = useState('');

  useEffect(() => {
    if (task) {
      setNewDate(task.dueDate);
      setNewTime(task.dueTime);
    }
  }, [task]);

  if (!task) {
    return null;
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError('');

    if (!newDate) {
      setValidationError('Please select a date.');
      return;
    }

    if (newDate < getCurrentDateString()) {
      setValidationError('Rescheduled date cannot be in the past.');
      return;
    }

    rescheduleFollowUp(followUpId, newDate, newTime || '10:00');
    onClose();
  };

  return (
    <div className="bottom-sheet-overlay open">
      <div className="bottom-sheet">
        <div className="sheet-handle"></div>
        <div className="bottom-sheet-header">
          <h3 className="bottom-sheet-title" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Calendar style={{ color: 'var(--primary)' }} /> Reschedule Follow-Up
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
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">New Date *</label>
            <input
              type="date"
              className="form-input"
              value={newDate}
              onChange={e => setNewDate(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="form-label">New Time</label>
            <input
              type="time"
              className="form-input"
              value={newTime}
              onChange={e => setNewTime(e.target.value)}
            />
          </div>

          <div className="button-row" style={{ marginTop: '24px' }}>
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary">Update Schedule</button>
          </div>
        </form>
      </div>
    </div>
  );
};
export default RescheduleModal;
