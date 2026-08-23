import React, { useState, useEffect } from 'react';
import { X, Mic, MicOff, AlertCircle } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useSpeechToText } from '../hooks/useSpeechToText';
import { getCurrentDateString, getCurrentTimeString } from '../utils/dateHelpers';
import type { Interaction } from '../types';

interface InteractionFormProps {
  hrId?: string; // Pre-selected HR ID if logged from profile page
  onClose: () => void;
}

export const InteractionForm: React.FC<InteractionFormProps> = ({ hrId: initialHrId, onClose }) => {
  const { hrContacts, companies, addInteraction } = useApp();

  // --- Form States ---
  const [hrId, setHrId] = useState(initialHrId || '');
  const [interactionDate, setInteractionDate] = useState(getCurrentDateString());
  const [interactionTime, setInteractionTime] = useState(getCurrentTimeString());
  const [interactionType, setInteractionType] = useState<Interaction['interactionType']>('Phone Call');
  const [notes, setNotes] = useState('');
  
  const [hrResponse, setHrResponse] = useState<Interaction['hrResponse']>('Successful');
  const [importantPoints, setImportantPoints] = useState('');
  const [nextAction, setNextAction] = useState('');
  
  // Follow Up Chain Scheduling
  const [scheduleFollowUp, setScheduleFollowUp] = useState(false);
  const [followUpDate, setFollowUpDate] = useState('');
  const [followUpTime, setFollowUpTime] = useState('10:00');
  const [followUpPriority, setFollowUpPriority] = useState<'Low' | 'Medium' | 'High'>('High');
  const [reminderEnabled, setReminderEnabled] = useState(true);

  const [validationError, setValidationError] = useState('');
  const [toastMsg, setToastMsg] = useState('');

  // --- Speech Hook ---
  const {
    isListening,
    transcript,
    error: speechError,
    supported: speechSupported,
    startListening,
    stopListening,
    resetTranscript,
    simulateSpeech
  } = useSpeechToText();

  useEffect(() => {
    if (transcript) {
      setNotes(transcript);
    }
  }, [transcript]);

  const triggerToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 3000);
  };

  const handleMicClick = () => {
    if (isListening) {
      stopListening();
    } else {
      resetTranscript();
      startListening();
      if (!speechSupported) {
        simulateSpeech("Discussed campus calendar dates with Omathi HR. College visit tentatively scheduled for late October. Need to follow up to lock final schedules.");
        triggerToast("Simulating speech dictation output...");
      }
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError('');

    // 1. Validation
    if (!hrId) {
      setValidationError('Please select an HR Contact.');
      return;
    }

    if (!interactionDate) {
      setValidationError('Interaction Date is required.');
      return;
    }

    if (scheduleFollowUp) {
      if (!followUpDate) {
        setValidationError('Next Follow-Up Date is required.');
        return;
      }
      if (followUpDate < interactionDate) {
        setValidationError('Follow-up date cannot be earlier than the interaction date.');
        return;
      }
    }

    // Resolve Company
    const hr = hrContacts.find(h => h.id === hrId);
    const companyId = hr?.companyId || 'c1';

    // 2. Submit interaction
    addInteraction({
      hrId,
      companyId,
      interactionDate,
      interactionTime,
      interactionType,
      notes: notes.trim() || `Interaction log (${interactionType})`,
      hrResponse,
      importantPoints: importantPoints.trim(),
      nextAction: scheduleFollowUp ? nextAction.trim() || 'Follow-Up Call' : '',
      nextFollowUpDate: scheduleFollowUp ? followUpDate : '',
      nextFollowUpTime: scheduleFollowUp ? followUpTime : '',
      priority: followUpPriority
    }, scheduleFollowUp ? {
      title: nextAction.trim() || 'Follow-Up Action',
      date: followUpDate,
      time: followUpTime,
      priority: followUpPriority,
      reminderEnabled
    } : undefined);

    onClose();
  };

  return (
    <div className="bottom-sheet-overlay open">
      <div className="bottom-sheet">
        <div className="sheet-handle"></div>
        <div className="bottom-sheet-header">
          <h3 className="bottom-sheet-title">📝 Record HR Interaction</h3>
          <button className="icon-button" onClick={onClose}><X /></button>
        </div>

        {validationError && (
          <div className="card" style={{ backgroundColor: 'var(--danger-light)', border: '1px solid var(--danger)', padding: '10px', color: 'var(--danger)', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.85rem', marginBottom: '14px' }}>
            <AlertCircle style={{ width: '18px', height: '18px' }} />
            {validationError}
          </div>
        )}

        {toastMsg && (
          <div style={{ position: 'fixed', top: '20px', left: '50%', transform: 'translateX(-50%)', backgroundColor: 'var(--primary)', color: 'white', padding: '8px 16px', borderRadius: '20px', zIndex: 1000, boxShadow: 'var(--shadow-lg)', fontSize: '0.8rem', fontWeight: 'bold' }}>
            {toastMsg}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {/* HR Selector */}
          <div className="form-group">
            <label className="form-label">HR Contact *</label>
            <select
              className="form-select"
              value={hrId}
              onChange={e => setHrId(e.target.value)}
              disabled={!!initialHrId}
            >
              <option value="">-- Choose HR Contact --</option>
              {hrContacts.map(h => {
                const comp = companies.find(c => c.id === h.companyId);
                return (
                  <option key={h.id} value={h.id}>
                    {h.name} ({comp?.companyName || 'No Company Linked'})
                  </option>
                );
              })}
            </select>
          </div>

          {/* DateTime fields */}
          <div style={{ display: 'flex', gap: '8px' }}>
            <div className="form-group" style={{ flex: 1 }}>
              <label className="form-label">Log Date</label>
              <input
                type="date"
                className="form-input"
                value={interactionDate}
                onChange={e => setInteractionDate(e.target.value)}
              />
            </div>
            <div className="form-group" style={{ flex: 1 }}>
              <label className="form-label">Log Time</label>
              <input
                type="time"
                className="form-input"
                value={interactionTime}
                onChange={e => setInteractionTime(e.target.value)}
              />
            </div>
          </div>

          {/* Interaction Type */}
          <div className="form-group">
            <label className="form-label">Interaction Channel</label>
            <select
              className="form-select"
              value={interactionType}
              onChange={e => setInteractionType(e.target.value as any)}
            >
              <option value="Phone Call">Phone Call</option>
              <option value="WhatsApp">WhatsApp</option>
              <option value="Email">Email</option>
              <option value="LinkedIn">LinkedIn</option>
              <option value="Meeting">Meeting</option>
              <option value="College Visit">College Visit</option>
              <option value="Other">Other</option>
            </select>
          </div>

          {/* Notes (Mic Integrated) */}
          <div className="form-group">
            <label className="form-label">Conversation Log Notes</label>
            <div className="voice-input-wrapper">
              <textarea
                className="form-textarea"
                placeholder={isListening ? "Dictation listening..." : "Provide detailed notes of conversation..."}
                value={notes}
                onChange={e => setNotes(e.target.value)}
                style={{ paddingRight: '45px', minHeight: '90px' }}
              />
              <button
                type="button"
                className={`mic-button ${isListening ? 'recording' : ''}`}
                onClick={handleMicClick}
              >
                {isListening ? <MicOff style={{ width: '16px', height: '16px' }} /> : <Mic style={{ width: '16px', height: '16px' }} />}
              </button>
            </div>
            {speechError && (
              <span style={{ color: 'var(--danger)', fontSize: '0.75rem', marginTop: '4px', display: 'block' }}>
                {speechError}
              </span>
            )}
          </div>

          {/* Response Outcome */}
          <div className="form-group">
            <label className="form-label">HR Feedback Outcome</label>
            <select
              className="form-select"
              value={hrResponse}
              onChange={e => setHrResponse(e.target.value as any)}
            >
              <option value="Successful">Successful pitch / drive approved</option>
              <option value="Asked to Call Later">Asked to Call Later</option>
              <option value="Interested">Interested / reviewing plans</option>
              <option value="Meeting Scheduled">Meeting Scheduled</option>
              <option value="No Response">No Response</option>
              <option value="Not Interested">Not Interested</option>
              <option value="Other">Other</option>
            </select>
          </div>

          {/* Important Points */}
          <div className="form-group">
            <label className="form-label">Key Points / Takeaways</label>
            <input
              type="text"
              className="form-input"
              value={importantPoints}
              onChange={e => setImportantPoints(e.target.value)}
              placeholder="e.g. eligibility 7.0 CGPA, 10 LPA offer"
            />
          </div>

          {/* Schedule follow up toggle */}
          <div className="card" style={{ padding: '12px 14px', marginBottom: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <strong style={{ fontSize: '0.88rem', display: 'block' }}>Schedule Next Reminder?</strong>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                Set follow-up date and receive alerts
              </span>
            </div>
            <input
              type="checkbox"
              checked={scheduleFollowUp}
              onChange={e => setScheduleFollowUp(e.target.checked)}
              style={{ width: '20px', height: '20px', cursor: 'pointer' }}
            />
          </div>

          {/* Schedule fields */}
          {scheduleFollowUp && (
            <div style={{ borderLeft: '3px solid var(--primary)', paddingLeft: '12px', margin: '14px 0' }}>
              <div className="form-group">
                <label className="form-label" style={{ fontSize: '0.75rem' }}>Next Task Title</label>
                <input
                  type="text"
                  className="form-input"
                  value={nextAction}
                  onChange={e => setNextAction(e.target.value)}
                  placeholder="e.g. Call HR to confirm interview slots"
                />
              </div>

              <div style={{ display: 'flex', gap: '8px' }}>
                <div className="form-group" style={{ flex: 1, margin: 0 }}>
                  <label className="form-label" style={{ fontSize: '0.75rem' }}>Due Date</label>
                  <input
                    type="date"
                    className="form-input"
                    value={followUpDate}
                    onChange={e => setFollowUpDate(e.target.value)}
                    style={{ padding: '8px', fontSize: '0.82rem' }}
                  />
                </div>
                <div className="form-group" style={{ flex: 1, margin: 0 }}>
                  <label className="form-label" style={{ fontSize: '0.75rem' }}>Time</label>
                  <input
                    type="time"
                    className="form-input"
                    value={followUpTime}
                    onChange={e => setFollowUpTime(e.target.value)}
                    style={{ padding: '8px', fontSize: '0.82rem' }}
                  />
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '10px' }}>
                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label" style={{ display: 'inline', marginRight: '6px', fontSize: '0.75rem' }}>Priority</label>
                  <select
                    className="form-select"
                    value={followUpPriority}
                    onChange={e => setFollowUpPriority(e.target.value as any)}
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
                    checked={reminderEnabled}
                    onChange={e => setReminderEnabled(e.target.checked)}
                    style={{ width: '15px', height: '15px' }}
                  />
                  Enable Reminder
                </label>
              </div>
            </div>
          )}

          <div className="button-row">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary">Save Journal</button>
          </div>
        </form>
      </div>
    </div>
  );
};
export default InteractionForm;
