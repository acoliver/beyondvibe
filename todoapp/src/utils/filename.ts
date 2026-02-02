/**
 * Convert a list name to a safe filename
 */
export function nameToFilename(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .substring(0, 50) || 'untitled';
}

/**
 * Convert a filename back to a display name (best effort)
 */
export function filenameToName(filename: string): string {
  return filename
    .replace(/-/g, ' ')
    .replace(/\b\w/g, c => c.toUpperCase());
}
