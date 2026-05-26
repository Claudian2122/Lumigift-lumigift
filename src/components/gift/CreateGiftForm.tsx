"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { createGiftSchema } from "@/types/schemas";
import type { CreateGiftInput } from "@/types/schemas";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { Button } from "@/components/ui/Button";
import { GiftPreview } from "./GiftPreview";
import { WizardProgress } from "./WizardProgress";
import { useState } from "react";
import { useCsrf } from "@/hooks/useCsrf";
import styles from "./CreateGiftForm.module.css";

const STEPS = ["Recipient", "Amount", "Message", "Unlock Date", "Review"];
// Step indices
const S_RECIPIENT = 0;
const S_AMOUNT = 1;
const S_MESSAGE = 2;
const S_UNLOCK = 3;
const S_REVIEW = 4;

// Fields validated at each step before advancing
const STEP_FIELDS: Record<number, (keyof CreateGiftInput)[]> = {
  [S_RECIPIENT]: ["recipientName", "recipientPhone"],
  [S_AMOUNT]: ["amountNgn"],
  [S_MESSAGE]: [], // optional field — always allow next
  [S_UNLOCK]: ["unlockAt"],
};

export function CreateGiftForm() {
  const [step, setStep] = useState(S_RECIPIENT);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [usdcEquivalent, setUsdcEquivalent] = useState("…");
  const [showUnregisteredWarning, setShowUnregisteredWarning] = useState(false);
  const [recipientRegistered, setRecipientRegistered] = useState<boolean | null>(null);

  const { csrfFetch } = useCsrf();

  const {
    register,
    trigger,
    getValues,
    formState: { errors },
  } = useForm<CreateGiftInput>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: zodResolver(createGiftSchema) as any,
    defaultValues: { paymentProvider: "paystack", recipientIsRegistered: true },
    mode: "onBlur",
  });

  const goBack = () => setStep((s) => Math.max(0, s - 1));

  const goNext = async () => {
    const fields = STEP_FIELDS[step];
    if (fields && fields.length > 0) {
      const valid = await trigger(fields);
      if (!valid) return;
    }

    // On leaving Recipient step: check registration
    if (step === S_RECIPIENT) {
      const phone = getValues("recipientPhone");
      try {
        const res = await fetch(`/api/v1/users?phone=${encodeURIComponent(phone)}`);
        if (res.ok) {
          const json = await res.json();
          const exists = json.data?.exists ?? false;
          setRecipientRegistered(exists);
          if (!exists) {
            setShowUnregisteredWarning(true);
            return;
          }
        } else {
          setRecipientRegistered(true);
        }
      } catch {
        setRecipientRegistered(true);
      }
    }

    // On entering Review step: fetch USDC estimate
    if (step === S_UNLOCK) {
      try {
        const res = await fetch(`/api/v1/exchange-rate?ngn=${getValues("amountNgn")}`);
        if (res.ok) {
          const json = await res.json();
          setUsdcEquivalent(json.data?.usdc ?? "—");
        }
      } catch {
        // non-critical
      }
    }

    setStep((s) => Math.min(S_REVIEW, s + 1));
  };

  const onProceedUnregistered = async () => {
    setShowUnregisteredWarning(false);
    try {
      const res = await fetch(`/api/v1/exchange-rate?ngn=${getValues("amountNgn")}`);
      if (res.ok) {
        const json = await res.json();
        setUsdcEquivalent(json.data?.usdc ?? "—");
      }
    } catch {
      // non-critical
    }
    setStep((s) => s + 1);
  };

  const onConfirm = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = getValues();
      const res = await csrfFetch("/api/v1/gifts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...data,
          recipientIsRegistered: recipientRegistered ?? true,
        }),
      });

      if (!res.ok) {
        const errorData = await res.json();
        setError(errorData.error || "Failed to create gift");
        return;
      }

      const json = await res.json();
      window.location.href = json.data.paymentUrl;
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  if (step === S_REVIEW) {
    return (
      <div className={styles.wizard}>
        <WizardProgress steps={STEPS} current={S_REVIEW} />
        <GiftPreview
          data={getValues()}
          usdcEquivalent={usdcEquivalent}
          onEdit={goBack}
          onConfirm={onConfirm}
          loading={loading}
          error={error}
        />
      </div>
    );
  }

  return (
    <>
      <div className={styles.wizard}>
        <WizardProgress steps={STEPS} current={step} />

        <div className={styles.stepBody}>
          {step === S_RECIPIENT && (
            <>
              <h2 className={styles.title}>Who are you gifting?</h2>
              <Input
                label="Recipient's Name"
                placeholder="e.g. Amara"
                error={errors.recipientName?.message}
                {...register("recipientName")}
              />
              <Input
                label="Recipient's Phone"
                type="tel"
                placeholder="+2348012345678"
                error={errors.recipientPhone?.message}
                {...register("recipientPhone")}
              />
            </>
          )}

          {step === S_AMOUNT && (
            <>
              <h2 className={styles.title}>How much?</h2>
              <Input
                label="Gift Amount (₦)"
                type="number"
                placeholder="5000"
                min={500}
                max={500000}
                error={errors.amountNgn?.message}
                {...register("amountNgn", { valueAsNumber: true })}
              />
              <p className="input-hint">Min ₦500 · Max ₦500,000 · Daily limit ₦1,000,000</p>
            </>
          )}

          {step === S_MESSAGE && (
            <>
              <h2 className={styles.title}>Add a message</h2>
              <Textarea
                label="Personal Message (optional)"
                id="message"
                rows={4}
                placeholder="Write something heartfelt…"
                error={errors.message?.message}
                {...register("message")}
              />
            </>
          )}

          {step === S_UNLOCK && (
            <>
              <h2 className={styles.title}>When should it unlock?</h2>
              <Input
                label="Unlock Date & Time"
                type="datetime-local"
                error={errors.unlockAt?.message}
                {...register("unlockAt")}
              />
            </>
          )}
        </div>

        <div className={styles.nav}>
          {step > 0 && (
            <Button variant="secondary" onClick={goBack}>
              ← Back
            </Button>
          )}
          <Button onClick={goNext} fullWidth={step === 0}>
            {step === S_UNLOCK ? "Review Gift →" : "Next →"}
          </Button>
        </div>
      </div>

      {showUnregisteredWarning && (
        <div className={styles.overlay}>
          <div className={styles.modal}>
            <h3>Unregistered Recipient</h3>
            <p>
              This phone number isn't registered on Lumigift. They'll receive an SMS
              invitation to claim the gift after registering.
            </p>
            <p>Do you want to proceed?</p>
            <div className={styles.modalActions}>
              <Button variant="secondary" onClick={() => setShowUnregisteredWarning(false)}>
                Cancel
              </Button>
              <Button onClick={onProceedUnregistered}>Proceed</Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
