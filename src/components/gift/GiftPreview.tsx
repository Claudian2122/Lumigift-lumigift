"use client";

import type { CreateGiftInput } from "@/types/schemas";
import { Button } from "@/components/ui/Button";
import { GiftPreviewCard } from "./GiftPreviewCard";
import styles from "./GiftPreview.module.css";

interface GiftPreviewProps {
  data: CreateGiftInput;
  usdcEquivalent: string;
  onEdit: () => void;
  onConfirm: () => void;
  loading: boolean;
  error: string | null;
}

export function GiftPreview({
  data,
  usdcEquivalent,
  onEdit,
  onConfirm,
  loading,
  error,
}: GiftPreviewProps) {
  return (
    <div className={styles.preview}>
      <h2 className={styles.title}>Review Your Gift</h2>
      <p className={styles.subtitle}>
        This is how your recipient will see the gift. Confirm to proceed to payment.
      </p>

      <GiftPreviewCard data={data} usdcEquivalent={usdcEquivalent} onEdit={onEdit} />

      {error && <p className={styles.error}>{error}</p>}

      <div className={styles.actions}>
        <Button variant="secondary" onClick={onEdit} disabled={loading}>
          ← Edit
        </Button>
        <Button onClick={onConfirm} loading={loading}>
          Confirm &amp; Pay
        </Button>
      </div>
    </div>
  );
}
