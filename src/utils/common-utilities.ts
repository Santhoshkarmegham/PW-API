import { randomInt, randomUUID } from 'node:crypto';

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
const ALPHANUMERIC = `${LETTERS}0123456789`;

export class CommonUtilities {
  randomNumber(min = 1, max = 999_999): number {
    if (!Number.isInteger(min) || !Number.isInteger(max) || min > max) {
      throw new Error('randomNumber requires integers where min is not greater than max.');
    }
    return randomInt(min, max + 1);
  }

  randomString(length = 10, alphanumeric = false): string {
    if (!Number.isInteger(length) || length < 1) throw new Error('Length must be a positive integer.');
    const characters = alphanumeric ? ALPHANUMERIC : LETTERS;
    return Array.from({ length }, () => characters[this.randomNumber(0, characters.length - 1)]).join('');
  }

  randomEmail(prefix = 'api-test', domain = 'example.com'): string {
    return `${prefix}-${this.randomString(8, true).toLowerCase()}@${domain}`;
  }

  randomUuid(): string { return randomUUID(); }
  randomBoolean(): boolean { return this.randomNumber(0, 1) === 1; }

  randomDate(daysFromTodayMin = 1, daysFromTodayMax = 30): string {
    const date = new Date();
    date.setUTCDate(date.getUTCDate() + this.randomNumber(daysFromTodayMin, daysFromTodayMax));
    return date.toISOString().slice(0, 10);
  }

  randomDateTime(daysFromTodayMin = 1, daysFromTodayMax = 30): string {
    const date = new Date(this.randomDate(daysFromTodayMin, daysFromTodayMax));
    date.setUTCHours(this.randomNumber(0, 23), this.randomNumber(0, 59), 0, 0);
    return date.toISOString();
  }

  randomTime(startHour = 8, endHour = 17): string {
    const minutes = [0, 15, 30, 45] as const;
    const minute = minutes[this.randomNumber(0, minutes.length - 1)];
    return `${String(this.randomNumber(startHour, endHour)).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
  }
}
