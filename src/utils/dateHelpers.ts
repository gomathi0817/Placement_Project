// Date utilities matching local time '2026-08-23'

export const getCurrentDateString = (): string => {
  // Hardcoded to current simulation date or fallback to system if necessary, 
  // but let's stick to the simulation time of 2026-08-23 for consistent demonstration
  return '2026-08-23';
};

export const getCurrentTimeString = (): string => {
  return '20:37';
};

export const formatDateString = (dateStr: string): string => {
  if (!dateStr) return '';
  const parts = dateStr.split('-');
  if (parts.length !== 3) return dateStr;
  
  const year = parts[0];
  const monthIdx = parseInt(parts[1], 10) - 1;
  const day = parseInt(parts[2], 10);
  
  const months = [
    'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
  ];
  
  return `${day} ${months[monthIdx]} ${year}`;
};

export const getDaysDifference = (d1: string, d2: string): number => {
  const t1 = new Date(d1).getTime();
  const t2 = new Date(d2).getTime();
  const diffTime = t1 - t2;
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
};

export const computeStatus = (dueDate: string, _dueTime: string, isCompleted: boolean): 'Pending' | 'Due Today' | 'Completed' | 'Overdue' => {
  if (isCompleted) return 'Completed';
  
  const todayStr = getCurrentDateString();
  if (dueDate === todayStr) {
    return 'Due Today';
  }
  
  if (dueDate < todayStr) {
    return 'Overdue';
  }
  
  return 'Pending';
};

export const formatOverdueText = (dueDate: string): string => {
  const todayStr = getCurrentDateString();
  const diff = getDaysDifference(todayStr, dueDate);
  if (diff === 1) return '1 day overdue';
  if (diff > 1) return `${diff} days overdue`;
  return 'Overdue';
};

export const getMonthName = (monthIdx: number): string => {
  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];
  return months[monthIdx];
};
