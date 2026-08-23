import React, { useState, useMemo } from 'react';
import { Search, Building2, MapPin, Link as LinkIcon, Plus, Users } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatDateString } from '../utils/dateHelpers';
import type { Company } from '../types';

interface CompanyListProps {
  onOpenAddCompany: () => void;
  onEditCompany: (company: Company) => void;
}

export const CompanyList: React.FC<CompanyListProps> = ({ onOpenAddCompany, onEditCompany }) => {
  const { companies, hrContacts, interactions, followUps } = useApp();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<string>('all');

  const statuses = [
    'all',
    'Not Contacted',
    'Contacted',
    'Discussion',
    'Interested',
    'Assessment Planned',
    'Interview Planned',
    'Recruitment Confirmed',
    'Completed',
    'Not Interested',
    'On Hold'
  ];

  // --- Filter & Search Logic ---
  const filteredCompanies = useMemo(() => {
    return companies.filter(c => {
      const nameMatch = c.companyName.toLowerCase().includes(searchQuery.toLowerCase());
      const indMatch = c.industry.toLowerCase().includes(searchQuery.toLowerCase());
      const locMatch = c.location.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesSearch = nameMatch || indMatch || locMatch;

      if (!matchesSearch) return false;

      if (activeFilter === 'all') return true;
      return c.recruitmentStatus === activeFilter;
    });
  }, [companies, searchQuery, activeFilter]);

  // --- Helpers for extra stats ---
  const getCompanyStats = (companyId: string) => {
    const linkedHRs = hrContacts.filter(h => h.companyId === companyId);
    const hrIds = linkedHRs.map(h => h.id);
    
    // Interactions
    const linkedInteractions = interactions.filter(i => hrIds.includes(i.hrId));
    
    // Last Contact Date
    const lastContact = linkedInteractions.length > 0
      ? linkedInteractions.sort((a, b) => new Date(b.interactionDate).getTime() - new Date(a.interactionDate).getTime())[0].interactionDate
      : null;

    // Next Follow Up Date
    const nextFups = followUps.filter(f => hrIds.includes(f.hrId) && f.status !== 'Completed' && f.status !== 'Cancelled');
    const nextContact = nextFups.length > 0
      ? nextFups.sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime())[0].dueDate
      : null;

    return {
      hrCount: linkedHRs.length,
      interactionCount: linkedInteractions.length,
      lastContact,
      nextContact
    };
  };

  return (
    <div className="scrollable">
      {/* Header with Search and Quick Add */}
      <div className="search-filter-box">
        <div style={{ display: 'flex', gap: '8px' }}>
          <div className="search-input-wrapper" style={{ flex: 1 }}>
            <Search />
            <input
              type="text"
              className="search-input"
              placeholder="Search Company, Industry, Location..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
            />
          </div>
          <button 
            className="btn btn-primary" 
            onClick={onOpenAddCompany}
            style={{ width: '48px', height: '48px', padding: 0, borderRadius: '12px' }}
            title="Add Company"
          >
            <Plus />
          </button>
        </div>

        {/* Scrollable Status Filters */}
        <div className="filter-badge-list">
          {statuses.map(st => (
            <button
              key={st}
              className={`filter-badge ${activeFilter === st ? 'active' : ''}`}
              onClick={() => setActiveFilter(st)}
              style={{ textTransform: 'capitalize' }}
            >
              {st === 'all' ? 'All Companies' : st}
            </button>
          ))}
        </div>
      </div>

      {/* Grid List */}
      {filteredCompanies.length === 0 ? (
        <div className="empty-state">
          <Building2 />
          <h3>No Companies Listed</h3>
          <p>Click the "+" button to log your first recruiter client profile.</p>
        </div>
      ) : (
        filteredCompanies.map(c => {
          const stats = getCompanyStats(c.id);

          return (
            <div key={c.id} className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                <div>
                  <h3 style={{ fontSize: '1.1rem', color: 'var(--text)' }}>{c.companyName}</h3>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 600 }}>
                    {c.industry || 'Unknown Sector'}
                  </span>
                </div>
                <button 
                  onClick={() => onEditCompany(c)} 
                  style={{
                    background: 'var(--primary-light)', 
                    border: 'none', 
                    color: 'var(--primary)', 
                    padding: '4px 10px', 
                    borderRadius: '6px', 
                    fontSize: '0.75rem', 
                    fontWeight: 'bold', 
                    cursor: 'pointer'
                  }}
                >
                  Edit Space
                </button>
              </div>

              {/* Company Details Metadata */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px 16px', fontSize: '0.8rem', margin: '8px 0', padding: '6px 0', borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)' }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                  <MapPin style={{ width: '12px', height: '12px' }} /> {c.location || 'N/A'}
                </span>
                {c.website && (
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                    <LinkIcon style={{ width: '12px', height: '12px' }} />
                    <a href={c.website} target="_blank" rel="noreferrer" style={{ color: 'var(--primary)', textDecoration: 'none' }}>
                      Website
                    </a>
                  </span>
                )}
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                  <Users style={{ width: '12px', height: '12px' }} /> {stats.hrCount} HR Contacts
                </span>
              </div>

              {/* Status Indicator */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: '6px 0', fontSize: '0.8rem' }}>
                <span style={{ fontWeight: '600', color: 'var(--text-secondary)' }}>Recruitment Drive:</span>
                <span style={{ 
                  padding: '2px 8px', 
                  borderRadius: '4px',
                  backgroundColor: c.recruitmentStatus === 'Recruitment Confirmed' 
                    ? 'var(--success-light)' 
                    : c.recruitmentStatus === 'Not Interested' 
                    ? 'var(--danger-light)' 
                    : 'var(--warning-light)',
                  color: c.recruitmentStatus === 'Recruitment Confirmed' 
                    ? 'var(--success)' 
                    : c.recruitmentStatus === 'Not Interested' 
                    ? 'var(--danger)' 
                    : 'var(--warning)',
                  fontWeight: 'bold'
                }}>
                  {c.recruitmentStatus}
                </span>
              </div>

              {/* Sub summaries */}
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-secondary)', backgroundColor: 'var(--background)', padding: '6px 10px', borderRadius: '6px', marginTop: '8px' }}>
                <span>
                  Last Touch: {stats.lastContact ? formatDateString(stats.lastContact) : 'Never'}
                </span>
                <span style={{ color: stats.nextContact ? 'var(--primary)' : undefined, fontWeight: stats.nextContact ? 'bold' : undefined }}>
                  Next Follow-Up: {stats.nextContact ? formatDateString(stats.nextContact) : 'None'}
                </span>
              </div>

              {c.notes && (
                <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: '8px', borderLeft: '2px solid var(--border)', paddingLeft: '6px', fontStyle: 'italic' }}>
                  &ldquo;{c.notes}&rdquo;
                </div>
              )}
            </div>
          );
        })
      )}
    </div>
  );
};
