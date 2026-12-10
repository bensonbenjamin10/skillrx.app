import type { OnboardingStep } from '@skillrx/contracts';

/** Where a signed-in doctor belongs: the step they left off at, or home once onboarding is done. */
export const hrefFor = (step: OnboardingStep): '/onboarding/stage' | '/onboarding/goal' | '/home' =>
  step === 'done' ? '/home' : step === 'goal' ? '/onboarding/goal' : '/onboarding/stage';
