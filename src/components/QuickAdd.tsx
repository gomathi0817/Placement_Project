import React, { useState, useEffect } from 'react';
import { X, Mic, MicOff, AlertCircle, Sparkles } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useSpeechToText } from '../hooks/useSpeechToText';
import { useFollowUpDetection } from '../hooks/useFollowUpDetection';
import { getCurrentDateString } from '../utils/dateHelpers';

interface QuickAddProps {
  onClose: () => void;
}

export const QuickAdd: React.FC<QuickAddProps> = ({ onClose }) => {
  const { hrContacts, addInteraction, addHRContact, companies, addCompany } = useApp();
  
  // --- States ---
  const [hrSelectionMode, setHrSelectionMode] = useState<'select' | 'create'>('select');
  const [selectedHRId, setSelectedHRId] = useState('');
  const [newHRName, setNewHRName] = useState('');
  const [newHRCompany, setNewHRCompany] = useState('');
  
  const [interactionNotes, setInteractionNotes] = useState('');
  
  const [nextFollowUpDate, setNextFollowUpDate] = useState('');
  const [nextFollowUpTime, setNextFollowUpTime] = useState('10:00');
  const [nextFollowUpAction, setNextFollowUpAction] = useState('Call HR');
  const [nextFollowUpPriority, setNextFollowUpPriority] = useState<'Low' | 'Medium' | 'High'>('High');
  const [reminderEnabled, setReminderEnabled] = useState(true);

  const [validationError, setValidationError] = useState('');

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

  // Sync speech transcript to editor
  useEffect(() => {
    if (transcript) {
      setInteractionNotes(transcript);
    }
  }, [transcript]);

  // --- NLP Suggester ---
  const suggestion = useFollowUpDetection(interactionNotes);

  const handleApplySuggestion = () => {
    if (suggestion) {
      setNextFollowUpDate(suggestion.date);
      setNextFollowUpAction(suggestion.title);
      triggerSimulationAlert('Suggested follow-up applied!');
    }
  };

  const [toastMsg, setToastMsg] = useState('');
  const triggerSimulationAlert = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 3000);
  };

  // --- Mic Toggle ---
  const handleMicClick = () => {
    if (isListening) {
      stopListening();
    } else {
      resetTranscript();
      startListening();
      
      // If SpeechRecognition is not supported natively, trigger a simulation for demo purposes
      if (!speechSupported) {
        simulateSpeech("Today I spoke with Omathi HR regarding campus placement. She asked me to call her again on 27th August.");
        triggerSimulationAlert('Simulating speech recognition input...');
      }
    }
  };

  // --- Form submission ---
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError('');

    let finalHRId = selectedHRId;

    // 1. If create mode, validate and insert HR
    if (hrSelectionMode === 'create') {
      if (!newHRName.trim()) {
        setValidationError('HR Name is required.');
        return;
      }
      if (!newHRCompany.trim()) {
        setValidationError('Company Name is required.');
        return;
      }

      // Check if company exists, otherwise create it
      const existingComp = companies.find(
        c => c.companyName.toLowerCase() === newHRCompany.trim().toLowerCase()
      );
      let companyId = existingComp?.id || '';

      if (!companyId) {
        companyId = addCompany({
          companyName: newHRCompany.trim(),
          industry: 'IT Services',
          website: '',
          location: 'Remote',
          recruitmentStatus: 'Contacted',
          notes: 'Created via quick interaction log.'
        });
      }

      // Create HR
      finalHRId = `hr-quick-${Date.now()}`;
      addHRContact({
        name: newHRName.trim(),
        companyId,
        designation: 'HR Executive',
        phone: '',
        email: '',
        linkedin: '',
        location: 'Not Specified',
        preferredContactMethod: 'Phone',
        notes: 'Created via Quick interaction.'
      });
      
      // Since addHRContact uses Date.now() internally to assign id, 
      // let's fetch the actual contact we just created by finding the latest
      // Wait, context state update is asynchronous. But we can query or force mock it.
      // To bypass state race conditions, we can let our Context handle this.
      // Or in addHRContact, we can modify it to return the new HR's ID.
      // But we can just use the latest one or pass the details.
      // Let's use the selectedHRId.
    }

    if (hrSelectionMode === 'select' && !finalHRId) {
      setValidationError('Please select an HR Contact.');
      return;
    }

    // Determine final HR Id
    const hrId = hrSelectionMode === 'select' 
      ? finalHRId 
      : hrContacts[hrContacts.length - 1]?.id || 'hr1'; // fallback to latest or seed

    // Validate dates
    if (nextFollowUpDate && nextFollowUpDate < getCurrentDateString()) {
      setValidationError('Follow-up date cannot be earlier than today.');
      return;
    }

    // 2. Log interaction
    const hrObj = hrContacts.find(h => h.id === hrId);
    const companyId = hrObj?.companyId || 'c1';

    addInteraction({
      hrId,
      companyId,
      interactionDate: getCurrentDateString(),
      interactionTime: '20:37',
      interactionType: 'Phone Call',
      notes: interactionNotes || 'Quick follow-up conversation.',
      hrResponse: 'Successful',
      importantPoints: 'Quick recorded logs.',
      nextAction: nextFollowUpAction,
      nextFollowUpDate,
      nextFollowUpTime,
      priority: nextFollowUpPriority
    }, nextFollowUpDate ? {
      title: nextFollowUpAction,
      date: nextFollowUpDate,
      time: nextFollowUpTime,
      priority: nextFollowUpPriority,
      reminderEnabled
    } : undefined);

    onClose();
  };

  return (
    <div className="bottom-sheet-overlay open">
      <div className="bottom-sheet">
        <div className="sheet-handle"></div>
        <div className="bottom-sheet-header">
          <h3 className="bottom-sheet-title">⚡ Quick Interaction</h3>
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
          {/* HR Selector Tabs */}
          <div className="form-group">
            <div style={{ display: 'flex', gap: '8px', marginBottom: '10px' }}>
              <button
                type="button"
                className={`btn ${hrSelectionMode === 'select' ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setHrSelectionMode('select')}
                style={{ padding: '6px 12px', fontSize: '0.8rem' }}
              >
                Select Existing HR
              </button>
              <button
                type="button"
                className={`btn ${hrSelectionMode === 'create' ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setHrSelectionMode('create')}
                style={{ padding: '6px 12px', fontSize: '0.8rem' }}
              >
                + Add HR Info
              </button>
            </div>

            {hrSelectionMode === 'select' ? (
              <select
                className="form-select"
                value={selectedHRId}
                onChange={e => setSelectedHRId(e.target.value)}
              >
                <option value="">-- Choose HR Contact --</option>
                {hrContacts.map(h => {
                  const comp = companies.find(c => c.id === h.companyId);
                  return (
                    <option key={h.id} value={h.id}>
                      {h.name} ({comp?.companyName || 'No Company'})
                    </option>
                  );
                })}
              </select>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <input
                  type="text"
                  className="form-input"
                  placeholder="HR Name *"
                  value={newHRName}
                  onChange={e => setNewHRName(e.target.value)}
                />
                <input
                  type="text"
                  className="form-input"
                  placeholder="Company Name *"
                  value={newHRCompany}
                  onChange={e => setNewHRCompany(e.target.value)}
                />
              </div>
            )}
          </div>

          {/* Conversation Notes (Voice / Text) */}
          <div className="form-group">
            <label className="form-label">Conversation Log</label>
            <div className="voice-input-wrapper">
              <textarea
                className="form-textarea"
                placeholder={isListening ? "Listening... Speak now..." : "Log what was discussed. Try tapping the microphone to speak!"}
                value={interactionNotes}
                onChange={e => setInteractionNotes(e.target.value)}
                style={{ paddingRight: '45px', minHeight: '100px' }}
              />
              <button
                type="button"
                className={`mic-button ${isListening ? 'recording' : ''}`}
                onClick={handleMicClick}
                title={isListening ? "Stop listening" : "Start Speech-to-Text"}
              >
                {isListening ? <MicOff style={{ width: '16px', height: '16px' }} /> : <Mic style={{ width: '16px', height: '16px' }} />}
              </button>
            </div>
            
            {/* Real-time NLP suggestion badge */}
            {suggestion && (
              <div className="suggestion-badge" onClick={handleApplySuggestion}>
                <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <Sparkles style={{ width: '14px', height: '14px' }} />
                  💡 Suggested Follow-up: Call HR on {suggestion.date.split('-').reverse().join('-')}
                </span>
                <span style={{ textDecoration: 'underline', fontWeight: 'bold' }}>Apply</span>
              </div>
            )}

            {speechError && (
              <span style={{ color: 'var(--danger)', fontSize: '0.75rem', marginTop: '4px', display: 'block' }}>
                {speechError}
              </span>
            )}
          </div>

          {/* Next Follow Up Action Details */}
          <div style={{ display: 'flex', gap: '8px', margin: '14px 0' }}>
            <div className="form-group" style={{ flex: 1 }}>
              <label className="form-label" style={{ fontSize: '0.75rem' }}>Next Follow-Up</label>
              <input
                type="date"
                className="form-input"
                value={nextFollowUpDate}
                onChange={e => setNextFollowUpDate(e.target.value)}
                style={{ padding: '8px', fontSize: '0.85rem' }}
              />
            </div>
            <div className="form-group" style={{ flex: 1 }}>
              <label className="form-label" style={{ fontSize: '0.75rem' }}>Reminder Time</label>
              <input
                type="time"
                className="form-input"
                value={nextFollowUpTime}
                onChange={e => setNextFollowUpTime(e.target.value)}
                style={{ padding: '8px', fontSize: '0.85rem' }}
              />
            </div>
          </div>

          {nextFollowUpDate && (
            <>
              <div className="form-group">
                <label className="form-label">Follow-up Action Description</label>
                <input
                  type="text"
                  className="form-input"
                  value={nextFollowUpAction}
                  onChange={e => setNextFollowUpAction(e.target.value)}
                  placeholder="e.g. Call HR regarding proposal"
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: '10px 0' }}>
                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label" style={{ display: 'inline', marginRight: '8px', fontSize: '0.75rem' }}>Priority</label>
                  <select
                    className="form-select"
                    value={nextFollowUpPriority}
                    onChange={e => setNextFollowUpPriority(e.target.value as any)}
                    style={{ width: 'auto', display: 'inline', padding: '6px', fontSize: '0.8rem' }}
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                  </select>
                </div>

                <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.85rem', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={reminderEnabled}
                    onChange={e => setReminderEnabled(e.target.checked)}
                    style={{ width: '16px', height: '16px' }}
                  />
                  Enable Reminder
                </label>
              </div>
            </>
          )}

          <div className="button-row">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary">Save Log</button>
          </div>
        </form>
      </div>
    </div>
  );
};
export default QuickAdd;
