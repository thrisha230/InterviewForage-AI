export function OnboardingSteps({step}) {
  return <ol className="onboarding-steps" aria-label="Candidate onboarding">
    {['Your invitation', 'Interview setup', 'Ready'].map((label, index) =>
      <li key={label} aria-current={step === index ? 'step' : undefined}>
        <span>{index + 1}</span>{label}
      </li>)}
  </ol>;
}
