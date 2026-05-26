import { format } from "date-fns";
import type { CreateGiftInput } from "@/types/schemas";
import styles from "./GiftPreviewCard.module.css";

interface GiftPreviewCardProps {
  data: CreateGiftInput;
  usdcEquivalent: string;
  onEdit: () => void;
}

export function GiftPreviewCard({ data, usdcEquivalent, onEdit }: GiftPreviewCardProps) {
  const unlockLabel = `Unlocks ${format(new Date(data.unlockAt), "MMM d, yyyy 'at' h:mm a")}`;

  return (
    <article className={styles.card} aria-label="Gift preview">
      <div className={styles.header}>
        <span className={styles.name}>A gift for {data.recipientName}</span>
        <span className={styles.badge}>🔒 Locked</span>
      </div>

      <div className={styles.amount} aria-label="Amount hidden until unlock">
        <span className={styles.hidden}>₦ ••••••</span>
        <span className={styles.usdc}>≈ {usdcEquivalent} USDC</span>
      </div>

      <div className={styles.meta}>{unlockLabel}</div>

      {data.message && (
        <p className={styles.message}>{data.message}</p>
      )}

      <button type="button" className={styles.editBtn} onClick={onEdit}>
        ✏️ Edit gift
      </button>
    </article>
  );
}
