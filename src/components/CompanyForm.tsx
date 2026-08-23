import React, { useState, useEffect } from 'react';
import { X, Building, AlertCircle } from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { Company } from '../types';

interface CompanyFormProps {
  companyId?: string; // If passed, edit mode
  onClose: () => void;
}

export const CompanyForm: React.FC<CompanyFormProps> = ({ companyId, onClose }) => {
  const { companies, addCompany, editCompany } = useApp();

  const isEditMode = !!companyId;
  const existingCompany = isEditMode ? companies.find(c => c.id === companyId) : null;

  // --- States ---
  const [name, setName] = useState('');
  const [industry, setIndustry] = useState('');
  const [website, setWebsite] = useState('');
  const [location, setLocation] = useState('');
  const [recruitmentStatus, setRecruitmentStatus] = useState<Company['recruitmentStatus']>('Contacted');
  const [notes, setNotes] = useState('');
  
  const [validationError, setValidationError] = useState('');

  // Load existing details in edit mode
  useEffect(() => {
    if (existingCompany) {
      setName(existingCompany.companyName);
      setIndustry(existingCompany.industry);
      setWebsite(existingCompany.website);
      setLocation(existingCompany.location);
      setRecruitmentStatus(existingCompany.recruitmentStatus);
      setNotes(existingCompany.notes);
    }
  }, [existingCompany]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError('');

    if (!name.trim()) {
      setValidationError('Company Name is required.');
      return;
    }

    if (website && !/^(https?:\/\/)?([\da-z.-]+)\.([a-z.]{2,6})([/\w .-]*)*\/?$/.test(website.trim())) {
      setValidationError('Please enter a valid website URL (e.g. https://google.com).');
      return;
    }

    const payload = {
      companyName: name.trim(),
      industry: industry.trim() || 'Software Development',
      website: website.trim(),
      location: location.trim() || 'Remote',
      recruitmentStatus,
      notes: notes.trim()
    };

    if (isEditMode && companyId) {
      editCompany(companyId, payload);
    } else {
      addCompany(payload);
    }

    onClose();
  };

  return (
    <div className="bottom-sheet-overlay open">
      <div className="bottom-sheet">
        <div className="sheet-handle"></div>
        <div className="bottom-sheet-header">
          <h3 className="bottom-sheet-title" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Building style={{ color: 'var(--primary)' }} /> {isEditMode ? 'Edit Company Spaces' : 'Register Recruiters'}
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
          {/* Company Name */}
          <div className="form-group">
            <label className="form-label">Company Name *</label>
            <input
              type="text"
              className="form-input"
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="e.g. Google India"
            />
          </div>

          {/* Industry */}
          <div className="form-group">
            <label className="form-label">Sector / Industry</label>
            <input
              type="text"
              className="form-input"
              value={industry}
              onChange={e => setIndustry(e.target.value)}
              placeholder="e.g. Cloud Engineering, E-Commerce, Core Mech"
            />
          </div>

          {/* Website */}
          <div className="form-group">
            <label className="form-label">Corporate Website URL</label>
            <input
              type="url"
              className="form-input"
              value={website}
              onChange={e => setWebsite(e.target.value)}
              placeholder="https://example.com"
            />
          </div>

          {/* Location */}
          <div className="form-group">
            <label className="form-label">Headquarters / Branch Location</label>
            <input
              type="text"
              className="form-input"
              value={location}
              onChange={e => setLocation(e.target.value)}
              placeholder="e.g. Chennai, Pune"
            />
          </div>

          {/* Recruitment Status */}
          <div className="form-group">
            <label className="form-label">Recruitment Status Pipeline</label>
            <select
              className="form-select"
              value={recruitmentStatus}
              onChange={e => setRecruitmentStatus(e.target.value as any)}
            >
              <option value="Not Contacted">Not Contacted</option>
              <option value="Contacted">Contacted</option>
              <option value="Discussion">Discussion</option>
              <option value="Interested">Interested</option>
              <option value="Assessment Planned">Assessment Planned</option>
              <option value="Interview Planned">Interview Planned</option>
              <option value="Recruitment Confirmed">Recruitment Confirmed</option>
              <option value="Completed">Completed</option>
              <option value="Not Interested">Not Interested</option>
              <option value="On Hold">On Hold</option>
            </select>
          </div>

          {/* Notes */}
          <div className="form-group">
            <label className="form-label">Recruitment Notes</label>
            <textarea
              className="form-textarea"
              value={notes}
              onChange={e => setNotes(e.target.value)}
              placeholder="Add key recruitment goals, eligibility requirements, or points..."
              style={{ minHeight: '80px' }}
            />
          </div>

          <div className="button-row">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary">Save Company</button>
          </div>
        </form>
      </div>
    </div>
  );
};
export default CompanyForm;
