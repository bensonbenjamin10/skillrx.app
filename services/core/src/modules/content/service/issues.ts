import { AppError, type Issue } from '../../../platform/errors';

/** The most problems one response lists (validate, import and publish alike). */
export const MAX_ISSUES = 50;

/** VALIDATION_FAILED naming the first ten problems in the message and listing up to 50 with their paths. */
export const validationFailed = (issues: Issue[]): AppError =>
  new AppError(
    'VALIDATION_FAILED',
    issues.slice(0, 10).map((i) => `${i.path}: ${i.message}`).join('; ') + (issues.length > 10 ? `; and ${issues.length - 10} more` : ''),
    issues.slice(0, MAX_ISSUES),
  );
