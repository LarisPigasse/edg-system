// src/utils/generaPassword.ts
//
// Una password casuale sicura, per chi crea o reimposta l'account di un'altra
// persona (EDG Pro e le persone del cliente in EDG App, ADR136). Almeno un
// carattere per classe, come PasswordUtils.validate() in auth-service; con
// crypto.getRandomValues, non Math.random.
const UPPERCASE = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const LOWERCASE = 'abcdefghijklmnopqrstuvwxyz';
const NUMBERS = '0123456789';
const SPECIAL = '!@#$%^&*()_+-=[]{}|;:,.<>?';
const ALL = UPPERCASE + LOWERCASE + NUMBERS + SPECIAL;

function randomChar(charset: string): string {
  const bytes = new Uint32Array(1);
  crypto.getRandomValues(bytes);
  return charset[bytes[0] % charset.length];
}

function shuffle(value: string): string {
  const chars = value.split('');
  for (let i = chars.length - 1; i > 0; i--) {
    const bytes = new Uint32Array(1);
    crypto.getRandomValues(bytes);
    const j = bytes[0] % (i + 1);
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }
  return chars.join('');
}

/** Password casuale di `length` caratteri (16 se non detto) */
export function generateSecurePassword(length = 16): string {
  let password = randomChar(UPPERCASE) + randomChar(LOWERCASE) + randomChar(NUMBERS) + randomChar(SPECIAL);
  for (let i = password.length; i < length; i++) password += randomChar(ALL);
  return shuffle(password);
}
