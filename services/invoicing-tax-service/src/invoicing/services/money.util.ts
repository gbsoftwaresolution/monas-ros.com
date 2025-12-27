export function minorToDecimalString(input: { minor: string; minorUnit: number }): string {
  const minorUnit = input.minorUnit;
  if (!Number.isInteger(minorUnit) || minorUnit < 0 || minorUnit > 6) {
    throw new Error('Invalid minorUnit');
  }

  let s = input.minor.trim();
  if (!/^[0-9]+$/.test(s)) throw new Error('minor must be an unsigned integer string');

  if (minorUnit === 0) return s;

  if (s.length <= minorUnit) {
    s = s.padStart(minorUnit + 1, '0');
  }

  const whole = s.slice(0, -minorUnit);
  const frac = s.slice(-minorUnit);
  return `${whole}.${frac}`;
}
