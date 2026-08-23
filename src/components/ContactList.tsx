import React, { useState, useMemo } from 'react';
import { Search, Phone, MapPin, Building2, User } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatDateString } from '../utils/dateHelpers';

interface ContactListProps {
  onOpenHRProfile: (id: string) => void;
}

type FilterStatus = 'all' | 'today' | 'upcoming' | 'overdue' | 'completed' | 'active';

export const ContactList: React.FC<ContactListProps> = ({ onOpenHRProfile }) => {
  const { hrContacts, companies, followUps } = useApp();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<FilterStatus>('all');

  // --- Filter and Search Logic ---
  const filteredContacts = useMemo(() => {
    return hrContacts.filter(hr => {
      // 1. Resolve Company
      const company = companies.find(c => c.id === hr.companyId);
      
      // 2. Resolve Follow-ups for this HR
      const hrFollowUps = followUps.filter(f => f.hrId === hr.id);
      
      // 3. Search Indexing
      const nameMatch = hr.name.toLowerCase().includes(searchQuery.toLowerCase());
      const compMatch = company?.companyName.toLowerCase().includes(searchQuery.toLowerCase()) || false;
      const phoneMatch = hr.phone.includes(searchQuery);
      const emailMatch = hr.email.toLowerCase().includes(searchQuery.toLowerCase());
      const searchMatch = nameMatch || compMatch || phoneMatch || emailMatch;

      if (!searchMatch) return false;

      // 4. Status Filtering
      if (activeFilter === 'all') return true;
      
      if (activeFilter === 'today') {
        return hrFollowUps.some(f => f.status === 'Due Today');
      }
      if (activeFilter === 'upcoming') {
        return hrFollowUps.some(f => f.status === 'Pending');
      }
      if (activeFilter === 'overdue') {
        return hrFollowUps.some(f => f.status === 'Overdue');
      }
      if (activeFilter === 'completed') {
        return hrFollowUps.every(f => f.status === 'Completed') && hrFollowUps.length > 0;
      }
      if (activeFilter === 'active') {
        // Active means there is a pending or due today follow-up, or recruitment discussion is active
        const hasActiveFollowUp = hrFollowUps.some(f => ['Pending', 'Due Today'].includes(f.status));
        const isCompActive = company ? !['Not Contacted', 'Not Interested', 'On Hold', 'Completed'].includes(company.recruitmentStatus) : false;
        return hasActiveFollowUp || isCompActive;
      }

      return true;
    });
  }, [hrContacts, companies, followUps, searchQuery, activeFilter]);

  // --- Helper: Get latest follow up status for card visual ---
  const getHRStatusBadge = (hrId: string) => {
    const hrFollowUps = followUps.filter(f => f.hrId === hrId && f.status !== 'Completed');
    if (hrFollowUps.length === 0) {
      // Check if there is any completed follow up
      const hasCompleted = followUps.some(f => f.hrId === hrId && f.status === 'Completed');
      if (hasCompleted) return <span className="status-pill completed">Completed</span>;
      return <span className="status-pill pending" style={{ opacity: 0.6 }}>No Follow-up</span>;
    }
    
    // Prioritize Overdue -> Due Today -> Pending
    if (hrFollowUps.some(f => f.status === 'Overdue')) {
      return <span className="status-pill overdue">Overdue</span>;
    }
    if (hrFollowUps.some(f => f.status === 'Due Today')) {
      return <span className="status-pill due-today">Today</span>;
    }
    return <span className="status-pill pending">Pending</span>;
  };

  return (
    <div className="scrollable">
      <div className="search-filter-box">
        {/* Search Input */}
        <div className="search-input-wrapper">
          <Search />
          <input
            type="text"
            className="search-input"
            placeholder="Search HR Name, Company, Phone, Email..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
          />
        </div>

        {/* Scrollable Filters */}
        <div className="filter-badge-list">
          <button
            className={`filter-badge ${activeFilter === 'all' ? 'active' : ''}`}
            onClick={() => setActiveFilter('all')}
          >
            All Contacts
          </button>
          <button
            className={`filter-badge ${activeFilter === 'today' ? 'active' : ''}`}
            onClick={() => setActiveFilter('today')}
          >
            Follow-Up Today
          </button>
          <button
            className={`filter-badge ${activeFilter === 'upcoming' ? 'active' : ''}`}
            onClick={() => setActiveFilter('upcoming')}
          >
            Upcoming
          </button>
          <button
            className={`filter-badge ${activeFilter === 'overdue' ? 'active' : ''}`}
            onClick={() => setActiveFilter('overdue')}
          >
            Overdue
          </button>
          <button
            className={`filter-badge ${activeFilter === 'active' ? 'active' : ''}`}
            onClick={() => setActiveFilter('active')}
          >
            Active Drives
          </button>
          <button
            className={`filter-badge ${activeFilter === 'completed' ? 'active' : ''}`}
            onClick={() => setActiveFilter('completed')}
          >
            Completed
          </button>
        </div>
      </div>

      {/* Contacts List Grid */}
      {filteredContacts.length === 0 ? (
        <div className="empty-state">
          <User />
          <h3>No HR Contacts Found</h3>
          <p>Create your first HR contact using the "+" button to start tracking conversations.</p>
        </div>
      ) : (
        filteredContacts.map(hr => {
          const company = companies.find(c => c.id === hr.companyId);
          // Find next follow-up date
          const nextFollowUp = followUps
            .filter(f => f.hrId === hr.id && f.status !== 'Completed' && f.status !== 'Cancelled')
            .sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime())[0];

          return (
            <div 
              key={hr.id} 
              className="card"
              onClick={() => onOpenHRProfile(hr.id)}
              style={{ cursor: 'pointer' }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                <div>
                  <h3 style={{ fontSize: '1.1rem', color: 'var(--text)' }}>{hr.name}</h3>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px', marginTop: '2px' }}>
                    <Building2 style={{ width: '12px', height: '12px', color: 'var(--text-secondary)' }} />
                    <span style={{ fontSize: '0.8rem', fontWeight: '600', color: 'var(--text-secondary)' }}>
                      {company?.companyName || 'No Company Linked'}
                    </span>
                  </div>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                    {hr.designation || 'HR Manager'}
                  </p>
                </div>
                {getHRStatusBadge(hr.id)}
              </div>

              <div style={{ display: 'flex', gap: '10px', fontSize: '0.8rem', margin: '8px 0', borderTop: '1px solid var(--border)', paddingTop: '8px' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <MapPin style={{ width: '12px', height: '12px' }} /> {hr.location || 'N/A'}
                </span>
                <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <Phone style={{ width: '12px', height: '12px' }} /> {hr.phone || 'N/A'}
                </span>
              </div>

              {nextFollowUp ? (
                <div style={{ backgroundColor: 'var(--background)', padding: '6px 10px', borderRadius: '6px', fontSize: '0.8rem', marginTop: '8px' }}>
                  <strong style={{ color: 'var(--text)' }}>Next Follow-Up: </strong>
                  <span style={{ color: 'var(--primary)' }}>
                    {formatDateString(nextFollowUp.dueDate)} at {nextFollowUp.dueTime}
                  </span>
                  <div style={{ fontSize: '0.75rem', marginTop: '2px', fontStyle: 'italic' }}>
                    &ldquo;{nextFollowUp.title}&rdquo;
                  </div>
                </div>
              ) : (
                <div style={{ backgroundColor: 'var(--background)', padding: '6px 10px', borderRadius: '6px', fontSize: '0.8rem', marginTop: '8px', color: 'var(--text-secondary)', fontStyle: 'italic' }}>
                  No upcoming follow-up scheduled.
                </div>
              )}
            </div>
          );
        })
      )}
    </div>
  );
};
