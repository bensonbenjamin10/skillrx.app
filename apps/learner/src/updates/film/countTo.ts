const NUMBER = /\d+(?:,\d{3})*(?:\.\d+)?/;
const EVERY = new RegExp(NUMBER, 'g');

/** "250 mL" part of the way there (`k` from 0 to 1): "120 mL". Its decimals and commas stay. `every`: each number in it. */
export function countTo(say: string, k: number, every = false): string {
  if (k >= 1) return say;
  return say.replace(every ? EVERY : NUMBER, (n) => {
    const digits = n.split('.')[1]?.length ?? 0;
    const v = Number(n.replace(/,/g, '')) * k;
    return n.includes(',') ? v.toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits }) : v.toFixed(digits);
  });
}
