import styles from "./WizardProgress.module.css";

interface WizardProgressProps {
  steps: string[];
  current: number; // 0-based
}

export function WizardProgress({ steps, current }: WizardProgressProps) {
  return (
    <nav aria-label="Gift creation progress" className={styles.nav}>
      <ol className={styles.list}>
        {steps.map((label, i) => {
          const state =
            i < current ? "done" : i === current ? "active" : "upcoming";
          return (
            <li key={label} className={`${styles.item} ${styles[state]}`}>
              <span className={styles.dot} aria-hidden="true">
                {i < current ? "✓" : i + 1}
              </span>
              <span className={styles.label}>{label}</span>
              {i < steps.length - 1 && (
                <span className={styles.connector} aria-hidden="true" />
              )}
            </li>
          );
        })}
      </ol>
      <p className="sr-only">
        Step {current + 1} of {steps.length}: {steps[current]}
      </p>
    </nav>
  );
}
