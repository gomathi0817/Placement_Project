import { useMemo } from 'react';
import { getCurrentDateString } from '../utils/dateHelpers';

interface SuggestedFollowUp {
  date: string;
  action: string;
  title: string;
}

export const useFollowUpDetection = (notes: string): SuggestedFollowUp | null => {
  return useMemo(() => {
    if (!notes || notes.trim().length < 5) return null;
    
    const text = notes.toLowerCase();
    const today = new Date(getCurrentDateString()); // 2026-08-23 (Sunday)
    let suggestedDate = new Date(today);
    let dateDetected = false;
    let action = 'Call HR';
    let title = 'Call HR regarding placement discussion';

    // 1. Action detection
    if (text.includes('whatsapp') || text.includes('message') || text.includes('text')) {
      action = 'WhatsApp';
      title = 'WhatsApp HR for update';
    } else if (text.includes('mail') || text.includes('email') || text.includes('resume') || text.includes('profile')) {
      action = 'Email';
      title = 'Email student database/resumes';
    } else if (text.includes('meet') || text.includes('discussion') || text.includes('office') || text.includes('in-person')) {
      action = 'Meeting';
      title = 'Meeting with HR';
    } else if (text.includes('visit') || text.includes('drive') || text.includes('campus')) {
      action = 'College Visit';
      title = 'Coordinate College Visit / Campus Drive';
    } else if (text.includes('call') || text.includes('phone') || text.includes('contact')) {
      action = 'Call HR';
      title = 'Call HR';
    }

    // 2. Relative date detection
    if (text.includes('today')) {
      suggestedDate = new Date(today);
      dateDetected = true;
    } else if (text.includes('tomorrow')) {
      suggestedDate.setDate(today.getDate() + 1);
      dateDetected = true;
    } else if (text.includes('next week') || text.includes('after a week')) {
      suggestedDate.setDate(today.getDate() + 7);
      dateDetected = true;
    } else if (text.includes('next monday')) {
      // Find next Monday
      const daysUntilMonday = (1 - today.getDay() + 7) % 7 || 7;
      suggestedDate.setDate(today.getDate() + daysUntilMonday);
      dateDetected = true;
    } else {
      // Day of week detection: monday, tuesday, etc.
      const daysOfWeek = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
      for (let i = 0; i < 7; i++) {
        if (text.includes(daysOfWeek[i])) {
          const targetDay = i;
          const currentDay = today.getDay();
          let diff = targetDay - currentDay;
          if (diff <= 0) diff += 7; // Next week's day
          suggestedDate.setDate(today.getDate() + diff);
          dateDetected = true;
          break;
        }
      }
    }

    // 3. Specific Month Date detection (e.g. "27th august", "august 27", "27 august", "september 5")
    if (!dateDetected) {
      const months = [
        'january', 'february', 'march', 'april', 'may', 'june',
        'july', 'august', 'september', 'october', 'november', 'december'
      ];
      const monthsShort = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
      
      // Match "27th August" or "27 August" or "August 27"
      // Match digits, optional st/nd/rd/th, and month name
      for (let m = 0; m < 12; m++) {
        const mFull = months[m];
        const mShort = monthsShort[m];
        
        if (text.includes(mFull) || text.includes(mShort)) {
          // Find numerical digits near the month name
          const regex = /\b(\d{1,2})(st|nd|rd|th)?\b/;
          const match = text.match(regex);
          if (match) {
            const dayNum = parseInt(match[1], 10);
            if (dayNum >= 1 && dayNum <= 31) {
              const currentYear = today.getFullYear();
              // Create suggested date
              suggestedDate = new Date(currentYear, m, dayNum);
              // If date has already passed in current year, push to next year (or keep current if close)
              // But for the sake of college placements 2026, keep it in 2026
              suggestedDate.setFullYear(2026);
              dateDetected = true;
              break;
            }
          }
        }
      }
    }

    if (!dateDetected) {
      // Default to +3 days if notes don't specify date to encourage scheduling next step
      return null;
    }

    // Format date as YYYY-MM-DD
    const yyyy = suggestedDate.getFullYear();
    const mm = String(suggestedDate.getMonth() + 1).padStart(2, '0');
    const dd = String(suggestedDate.getDate()).padStart(2, '0');
    const dateStr = `${yyyy}-${mm}-${dd}`;

    // Refine title slightly based on action
    if (title === 'Call HR') {
      title = `Call HR regarding placement discussion`;
    }

    return {
      date: dateStr,
      action,
      title
    };
  }, [notes]);
};
