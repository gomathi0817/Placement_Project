import React, { useState, useEffect } from 'react';
import { X, UserPlus, Edit, AlertCircle } from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { HRContact } from '../types';

interface HRContactFormProps {
  hrId?: string; // If passed, we are in Edit Mode
  onClose: () => void;
}

export const HRContactForm: React.FC<HRContactFormProps> = ({ hrId, onClose }) => {
  const { hrContacts, companies, addCompany, addHRContact, editHRContact } = useApp();

  const isEditMode = !!hrId;
  const existingHR = isEditMode ? hrContacts.find(h => h.id === hrId) : null;

  // --- States ---
  const [name, setName] = useState('');
  const [companyId, setCompanyId] = useState('');
  
  // Inline company creation states
  const [showNewCompanyFields, setShowNewCompanyFields] = useState(false);
  const [newCompanyName, setNewCompanyName] = useState('');
  const [newCompanyIndustry, setNewCompanyIndustry] = useState('');
  
  const [designation, setDesignation] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [linkedin, setLinkedin] = useState('');
  const [location, setLocation] = useState('');
  const [preferredContactMethod, setPreferredContactMethod] = useState<HRContact['preferredContactMethod']>('Phone');
  const [notes, setNotes] = useState('');

  const [validationError, setValidationError] = useState('');

  // Pre-fill form if Edit Mode
  useEffect(() => {
    if (existingHR) {
      setName(existingHR.name);
      setCompanyId(existingHR.companyId);
      setDesignation(existingHR.designation);
      setPhone(existingHR.phone);
      setEmail(existingHR.email);
      setLinkedin(existingHR.linkedin);
      setLocation(existingHR.location);
      setPreferredContactMethod(existingHR.preferredContactMethod);
      setNotes(existingHR.notes);
    }
  }, [existingHR]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError('');

    // 1. Validation
    if (!name.trim()) {
      setValidationError('HR Contact Name is required.');
      return;
    }

    let finalCompanyId = companyId;

    if (showNewCompanyFields) {
      if (!newCompanyName.trim()) {
        setValidationError('Company Name is required.');
        return;
      }
      // Create company inline
      finalCompanyId = addCompany({
        companyName: newCompanyName.trim(),
        industry: newCompanyIndustry.trim() || 'Software/IT',
        website: '',
        location: location || 'Not Specified',
        recruitmentStatus: 'Contacted',
        notes: 'Created inline from HR contact creation.'
      });
    }

    if (!finalCompanyId) {
      setValidationError('Please select or specify a Company.');
      return;
    }

    // Phone / Email validations
    if (phone && !/^\+?[0-9\s\-()]{7,15}$/.test(phone.trim())) {
      setValidationError('Please enter a valid phone number format.');
      return;
    }

    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setValidationError('Please enter a valid email address.');
      return;
    }

    // 2. Submit Data
    const payload = {
      name: name.trim(),
      companyId: finalCompanyId,
      designation: designation.trim(),
      phone: phone.trim(),
      email: email.trim().toLowerCase(),
      linkedin: linkedin.trim(),
      location: location.trim() || 'Remote',
      preferredContactMethod,
      notes: notes.trim()
    };

    if (isEditMode && hrId) {
      editHRContact(hrId, payload);
    } else {
      addHRContact(payload);
    }

    onClose();
  };

  return (
    <div className="bottom-sheet-overlay open">
      <div className="bottom-sheet">
        <div className="sheet-handle"></div>
        <div className="bottom-sheet-header">
          <h3 className="bottom-sheet-title" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            {isEditMode ? <Edit /> : <UserPlus />} {isEditMode ? 'Edit HR Profile' : 'Add HR Contact'}
          </h3>
          <button className="icon-button" onClick={onClose}><X /></button>
        </div>

        {validationError && (
          <div className="card" style={{ backgroundColor: 'var(--danger-light)', border: '1px solid var(--danger)', padding: '10px', color: 'var(--danger)', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.85rem', marginBottom: '14px' }}>
            <AlertCircle style={{ width: '18px', height: '18px' }} />
            {validationError}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {/* HR Name */}
          <div className="form-group">
            <label className="form-label">HR Name *</label>
            <input
              type="text"
              className="form-input"
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="e.g. Omathi HR"
            />
          </div>

          {/* Company Selection */}
          <div className="form-group">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
              <label className="form-label" style={{ margin: 0 }}>Company *</label>
              <button
                type="button"
                onClick={() => setShowNewCompanyFields(!showNewCompanyFields)}
                style={{ background: 'none', border: 'none', color: 'var(--primary)', fontSize: '0.78rem', fontWeight: 'bold', cursor: 'pointer' }}
              >
                {showNewCompanyFields ? 'Choose Existing' : '+ Register New Company'}
              </button>
            </div>

            {showNewCompanyFields ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', padding: '8px', borderLeft: '3px solid var(--primary)', backgroundColor: 'var(--background)', borderRadius: '6px' }}>
                <input
                  type="text"
                  className="form-input"
                  placeholder="New Company Name *"
                  value={newCompanyName}
                  onChange={e => setNewCompanyName(e.target.value)}
                />
                <input
                  type="text"
                  className="form-input"
                  placeholder="Industry (e.g. Software, Core)"
                  value={newCompanyIndustry}
                  onChange={e => setNewCompanyIndustry(e.target.value)}
                />
              </div>
            ) : (
              <select
                className="form-select"
                value={companyId}
                onChange={e => setCompanyId(e.target.value)}
              >
                <option value="">-- Select Company --</option>
                {companies.map(c => (
                  <option key={c.id} value={c.id}>
                    {c.companyName}
                  </option>
                ))}
              </select>
            )}
          </div>

          {/* Designation */}
          <div className="form-group">
            <label className="form-label">Designation / Role</label>
            <input
              type="text"
              className="form-input"
              value={designation}
              onChange={e => setDesignation(e.target.value)}
              placeholder="e.g. Talent Acquisition Partner"
            />
          </div>

          {/* Phone Number */}
          <div className="form-group">
            <label className="form-label">Phone Number</label>
            <input
              type="tel"
              className="form-input"
              value={phone}
              onChange={e => setPhone(e.target.value)}
              placeholder="e.g. +919876543210"
            />
          </div>

          {/* Email Address */}
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input
              type="email"
              className="form-input"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="e.g. omathi@example.com"
            />
          </div>

          {/* LinkedIn URL */}
          <div className="form-group">
            <label className="form-label">LinkedIn Profile URL</label>
            <input
              type="url"
              className="form-input"
              value={linkedin}
              onChange={e => setLinkedin(e.target.value)}
              placeholder="https://linkedin.com/in/username"
            />
          </div>

          {/* Location */}
          <div className="form-group">
            <label className="form-label">Work Location</label>
            <input
              type="text"
              className="form-input"
              value={location}
              onChange={e => setLocation(e.target.value)}
              placeholder="e.g. Bangalore, Chennai"
            />
          </div>

          {/* Preferred Contact Method */}
          <div className="form-group">
            <label className="form-label">Preferred Contact Method</label>
            <select
              className="form-select"
              value={preferredContactMethod}
              onChange={e => setPreferredContactMethod(e.target.value as any)}
            >
              <option value="Phone">Phone Call</option>
              <option value="WhatsApp">WhatsApp</option>
              <option value="Email">Email</option>
              <option value="LinkedIn">LinkedIn DM</option>
              <option value="In-person">In-Person Meeting</option>
              <option value="Other">Other</option>
            </select>
          </div>

          {/* Notes */}
          <div className="form-group">
            <label className="form-label">Additional Profile Notes</label>
            <textarea
              className="form-textarea"
              value={notes}
              onChange={e => setNotes(e.target.value)}
              placeholder="Add details about contact preferences or background info..."
              style={{ minHeight: '80px' }}
            />
          </div>

          <div className="button-row">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary">Save Contact</button>
          </div>
        </form>
      </div>
    </div>
  );
};
export default HRContactForm;
