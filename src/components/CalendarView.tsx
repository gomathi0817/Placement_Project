import React, { useState, useMemo } from 'react';
import { ChevronLeft, ChevronRight, Clock } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatDateString, getMonthName } from '../utils/dateHelpers';

export type CalendarViewMode = 'month' | 'week' | 'day';

interface CalendarViewProps {
  viewMode?: CalendarViewMode;
  onCompleteFollowUp: (id: string) => void;
  onOpenHRProfile: (hrId: string) => void;
}

export const CalendarView: React.FC<CalendarViewProps> = ({
  viewMode: initialViewMode = 'month',
  onCompleteFollowUp,
  onOpenHRProfile
}) => {
  const { followUps, hrContacts, companies } = useApp();
  const [viewMode, setViewMode] = useState<CalendarViewMode>(initialViewMode);
  
  // Start calendar view on August 2026 for simulation testing
  const [currentYear, setCurrentYear] = useState(2026);
  const [currentMonth, setCurrentMonth] = useState(7); // August (0-indexed is 7)
  const [selectedDate, setSelectedDate] = useState<string>('2026-08-23'); // Aug 23, 2026

  // --- Date Math for Calendar Grid ---
  const calendarCells = useMemo(() => {
    // Days in current month
    const firstDayIndex = new Date(currentYear, currentMonth, 1).getDay();
    const totalDays = new Date(currentYear, currentMonth + 1, 0).getDate();
    
    // Days in previous month (for padding)
    const prevMonthTotalDays = new Date(currentYear, currentMonth, 0).getDate();
    
    const cells: { dateStr: string; dayNum: number; isCurrentMonth: boolean }[] = [];
    
    // Previous Month padding days
    for (let i = firstDayIndex - 1; i >= 0; i--) {
      const dayNum = prevMonthTotalDays - i;
      const prevMonth = currentMonth === 0 ? 11 : currentMonth - 1;
      const prevYear = currentMonth === 0 ? currentYear - 1 : currentYear;
      const mm = String(prevMonth + 1).padStart(2, '0');
      const dd = String(dayNum).padStart(2, '0');
      cells.push({
        dateStr: `${prevYear}-${mm}-${dd}`,
        dayNum,
        isCurrentMonth: false
      });
    }
    
    // Current Month days
    for (let i = 1; i <= totalDays; i++) {
      const mm = String(currentMonth + 1).padStart(2, '0');
      const dd = String(i).padStart(2, '0');
      cells.push({
        dateStr: `${currentYear}-${mm}-${dd}`,
        dayNum: i,
        isCurrentMonth: true
      });
    }

    // Next Month padding days to fill 6 rows (42 cells)
    const totalCells = 42;
    const nextDaysNeeded = totalCells - cells.length;
    for (let i = 1; i <= nextDaysNeeded; i++) {
      const nextMonth = currentMonth === 11 ? 0 : currentMonth + 1;
      const nextYear = currentMonth === 11 ? currentYear + 1 : currentYear;
      const mm = String(nextMonth + 1).padStart(2, '0');
      const dd = String(i).padStart(2, '0');
      cells.push({
        dateStr: `${nextYear}-${mm}-${dd}`,
        dayNum: i,
        isCurrentMonth: false
      });
    }
    
    return cells;
  }, [currentYear, currentMonth]);

  // --- Filtered items by view mode ---
  const visibleDays = useMemo(() => {
    if (viewMode === 'month') return calendarCells;
    
    // Week view: Return the 7 days containing the selected date
    const selected = new Date(selectedDate);
    const dayOfWeek = selected.getDay(); // 0 is Sunday
    const startOfWeek = new Date(selected);
    startOfWeek.setDate(selected.getDate() - dayOfWeek);
    
    const weekCells = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date(startOfWeek);
      d.setDate(startOfWeek.getDate() + i);
      const yyyy = d.getFullYear();
      const mm = String(d.getMonth() + 1).padStart(2, '0');
      const dd = String(d.getDate()).padStart(2, '0');
      weekCells.push({
        dateStr: `${yyyy}-${mm}-${dd}`,
        dayNum: d.getDate(),
        isCurrentMonth: d.getMonth() === currentMonth
      });
    }
    return weekCells;
  }, [calendarCells, viewMode, selectedDate, currentMonth]);

  // --- Fetch followups for specific date ---
  const getFollowUpsForDate = (dateStr: string) => {
    return followUps.filter(f => f.dueDate === dateStr && f.status !== 'Cancelled');
  };

  const tasksForSelectedDate = useMemo(() => {
    return getFollowUpsForDate(selectedDate);
  }, [followUps, selectedDate]);

  // --- Calendar Month Navigation ---
  const handlePrevMonth = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear(prev => prev - 1);
    } else {
      setCurrentMonth(prev => prev - 1);
    }
  };

  const handleNextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear(prev => prev + 1);
    } else {
      setCurrentMonth(prev => prev + 1);
    }
  };

  const handleCall = (hrId: string) => {
    const hr = hrContacts.find(h => h.id === hrId);
    if (hr && hr.phone) window.location.href = `tel:${hr.phone}`;
  };

  return (
    <div className="scrollable">
      {/* View Selector Tabs */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
        <button 
          className={`btn ${viewMode === 'month' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setViewMode('month')}
          style={{ padding: '6px 12px', fontSize: '0.8rem' }}
        >
          Month
        </button>
        <button 
          className={`btn ${viewMode === 'week' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setViewMode('week')}
          style={{ padding: '6px 12px', fontSize: '0.8rem' }}
        >
          Week
        </button>
        <button 
          className={`btn ${viewMode === 'day' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setViewMode('day')}
          style={{ padding: '6px 12px', fontSize: '0.8rem' }}
        >
          Day
        </button>
      </div>

      {/* Month Navigator Header */}
      {viewMode !== 'day' && (
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
          <h2 style={{ fontSize: '1.1rem', color: 'var(--text)' }}>
            {getMonthName(currentMonth)} {currentYear}
          </h2>
          <div style={{ display: 'flex', gap: '4px' }}>
            <button className="icon-button" onClick={handlePrevMonth}><ChevronLeft /></button>
            <button className="icon-button" onClick={handleNextMonth}><ChevronRight /></button>
          </div>
        </div>
      )}

      {/* Day Mode Title */}
      {viewMode === 'day' && (
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
          <h2 style={{ fontSize: '1.1rem', color: 'var(--text)' }}>
            Tasks for: {formatDateString(selectedDate)}
          </h2>
          <input 
            type="date"
            className="form-input"
            value={selectedDate}
            onChange={e => setSelectedDate(e.target.value)}
            style={{ width: 'auto', padding: '6px', fontSize: '0.85rem' }}
          />
        </div>
      )}

      {/* Calendar Grid (Week/Month views) */}
      {viewMode !== 'day' && (
        <>
          <div className="calendar-grid">
            <span className="calendar-day-header">Su</span>
            <span className="calendar-day-header">Mo</span>
            <span className="calendar-day-header">Tu</span>
            <span className="calendar-day-header">We</span>
            <span className="calendar-day-header">Th</span>
            <span className="calendar-day-header">Fr</span>
            <span className="calendar-day-header">Sa</span>
          </div>

          <div className="calendar-grid">
            {visibleDays.map((cell, idx) => {
              const dayTasks = getFollowUpsForDate(cell.dateStr);
              const isSelected = selectedDate === cell.dateStr;
              const isToday = cell.dateStr === '2026-08-23';
              
              return (
                <div
                  key={`${cell.dateStr}-${idx}`}
                  className={`calendar-cell ${cell.isCurrentMonth ? '' : 'inactive'} ${isSelected ? 'selected' : ''} ${isToday ? 'today' : ''}`}
                  onClick={() => {
                    setSelectedDate(cell.dateStr);
                    // update month view if user clicked padded day
                    const parts = cell.dateStr.split('-');
                    const clickedMonth = parseInt(parts[1], 10) - 1;
                    const clickedYear = parseInt(parts[0], 10);
                    if (clickedMonth !== currentMonth || clickedYear !== currentYear) {
                      setCurrentMonth(clickedMonth);
                      setCurrentYear(clickedYear);
                    }
                  }}
                >
                  <span style={{ fontSize: '0.8rem' }}>{cell.dayNum}</span>
                  
                  {/* Task dots */}
                  {dayTasks.length > 0 && (
                    <div className="calendar-dot-container">
                      {dayTasks.slice(0, 3).map(t => (
                        <span 
                          key={t.id} 
                          className={`calendar-dot ${t.priority.toLowerCase()}`}
                          title={`${t.title} (${t.priority})`}
                        />
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </>
      )}

      {/* Tasks listing for selected date */}
      <div className="calendar-task-list">
        <h3 className="calendar-task-title">
          {formatDateString(selectedDate)} &ndash; {tasksForSelectedDate.length} Scheduled
        </h3>

        {tasksForSelectedDate.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '24px 0', color: 'var(--text-secondary)', fontStyle: 'italic', fontSize: '0.85rem' }}>
            No follow-up tasks scheduled for this date.
          </div>
        ) : (
          tasksForSelectedDate.map(task => {
            const hr = hrContacts.find(h => h.id === task.hrId);
            const company = companies.find(c => c.id === hr?.companyId);

            return (
              <div key={task.id} className="card" style={{ borderLeft: '4px solid var(--primary)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                    <Clock style={{ width: '12px', height: '12px' }} />
                    <span>{task.dueTime}</span>
                  </div>
                  <span className={`status-pill ${task.status.toLowerCase().replace(' ', '-')}`}>{task.status}</span>
                </div>

                <h4 
                  style={{ fontSize: '0.95rem', cursor: 'pointer', textDecoration: 'underline', color: 'var(--text)' }}
                  onClick={() => onOpenHRProfile(task.hrId)}
                >
                  {hr?.name || 'HR'} &bull; {company?.companyName || 'No Company'}
                </h4>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', margin: '4px 0 10px 0' }}>
                  {task.title}
                </p>

                {task.status !== 'Completed' && (
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button 
                      className="btn btn-secondary" 
                      onClick={() => handleCall(task.hrId)}
                      style={{ padding: '6px 12px', fontSize: '0.75rem', borderRadius: '6px' }}
                    >
                      Call
                    </button>
                    <button 
                      className="btn btn-success" 
                      onClick={() => onCompleteFollowUp(task.id)}
                      style={{ padding: '6px 12px', fontSize: '0.75rem', borderRadius: '6px' }}
                    >
                      Complete
                    </button>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
export default CalendarView;
