import type { OnboardingStep } from '@skillrx/contracts';

/** Where a signed-in doctor belongs: the step they left off at, or Today once onboarding is done. */
export const hrefFor = (step: OnboardingStep): '/onboarding/stage' | '/onboarding/goal' | '/today' =>
  step === 'done' ? '/today' : step === 'goal' ? '/onboarding/goal' : '/onboarding/stage';
