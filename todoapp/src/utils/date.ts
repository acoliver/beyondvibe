/**
 * Format a Date to yyyy.mm.dd or yyyy.mm.dd:hh:mm
 */
export function formatDate(date: Date, includeTime = false): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  
  if (!includeTime) {
    return `${year}.${month}.${day}`;
  }
  
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${year}.${month}.${day}:${hours}:${minutes}`;
}

/**
 * Parse yyyy.mm.dd or yyyy.mm.dd:hh:mm to Date
 */
export function parseDate(dateStr: string): Date | null {
  const dateTimeMatch = dateStr.match(/^(\d{4})\.(\d{2})\.(\d{2}):(\d{2}):(\d{2})$/);
  if (dateTimeMatch) {
    const [, year, month, day, hours, minutes] = dateTimeMatch;
    return new Date(+year, +month - 1, +day, +hours, +minutes);
  }
  
  const dateMatch = dateStr.match(/^(\d{4})\.(\d{2})\.(\d{2})$/);
  if (dateMatch) {
    const [, year, month, day] = dateMatch;
    return new Date(+year, +month - 1, +day);
  }
  
  return null;
}

/**
 * Check if a due date is overdue
 */
export function isOverdue(dueDate: string | null): boolean {
  if (!dueDate) return false;
  const parsed = parseDate(dueDate);
  if (!parsed) return false;
  return parsed < new Date();
}

/**
 * Get current timestamp in app format
 */
export function nowTimestamp(): string {
  return formatDate(new Date(), true);
}
