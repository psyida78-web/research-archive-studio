export const ADMIN_EMAIL = 'psyida78@gmail.com';

export function isAdminEmail(email) {
  if (!email) return false;
  return email.trim().toLowerCase() === ADMIN_EMAIL.trim().toLowerCase();
}
