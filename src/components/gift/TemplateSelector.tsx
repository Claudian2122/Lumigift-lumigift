"use client";

import { GIFT_TEMPLATES, BLANK_TEMPLATE, type GiftTemplate } from "@/data/giftTemplates";
import styles from "./TemplateSelector.module.css";

interface Props {
  onSelect: (template: GiftTemplate) => void;
}

export function TemplateSelector({ onSelect }: Props) {
  return (
    <div className={styles.container}>
      <h2 className={styles.title}>Choose an Occasion</h2>
      <p className={styles.subtitle}>Pick a template to get started, or begin with a blank gift.</p>

      <div className={styles.grid}>
        {GIFT_TEMPLATES.map((template) => (
          <button
            key={template.id}
            type="button"
            className={styles.card}
            onClick={() => onSelect(template)}
            aria-label={`Select ${template.label} template`}
          >
            <span className={styles.emoji} aria-hidden="true">{template.emoji}</span>
            <span className={styles.label}>{template.label}</span>
          </button>
        ))}

        <button
          type="button"
          className={`${styles.card} ${styles.cardBlank}`}
          onClick={() => onSelect(BLANK_TEMPLATE)}
          aria-label="Start with a blank gift"
        >
          <span className={styles.emoji} aria-hidden="true">{BLANK_TEMPLATE.emoji}</span>
          <span className={styles.label}>{BLANK_TEMPLATE.label}</span>
        </button>
      </div>
    </div>
  );
}
