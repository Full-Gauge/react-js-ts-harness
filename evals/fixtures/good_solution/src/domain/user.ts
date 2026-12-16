export interface User {
  id: string;
  email: string;
}

export function isCorporateEmail(email: string): boolean {
  return email.trim().toLowerCase().endsWith('@fullgauge.com.br');
}
