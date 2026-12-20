import type { OnboardingStep } from '@skillrx/contracts';

/**
 * Where a signed-in doctor belongs: Today once their plan is saved; otherwise the opening (ADR-0034, board OP17), which
 * asks again from the first question and saves the whole plan at once.
 */
export const hrefFor = (step: OnboardingStep): '/start' | '/today' => (step === 'done' ? '/today' : '/start');
