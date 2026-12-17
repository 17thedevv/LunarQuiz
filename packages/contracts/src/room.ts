export function parseRoomCode(value: unknown): string | null {
  if (typeof value !== 'string' || value.length > 12) return null;
  const code = value.trim().replaceAll(' ', '');
  return /^[0-9]{8}$/.test(code) ? code : null;
}
