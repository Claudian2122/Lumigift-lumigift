import { Resend } from "resend";
import { serverConfig } from "@/server/config";

let _resend: Resend | null = null;
function getResend(): Resend {
  if (!_resend) _resend = new Resend(serverConfig.resend.apiKey);
  return _resend;
}

const FROM = "Lumigift <notifications@lumigift.app>";

// ─── Shared layout ────────────────────────────────────────────────────────────

function layout(body: string): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<style>
  body{margin:0;padding:0;background:#0d0d14;font-family:Inter,system-ui,sans-serif;color:#f0f0f5}
  .wrap{max-width:520px;margin:40px auto;background:#16161f;border:1px solid #2a2a3a;border-radius:16px;overflow:hidden}
  .header{background:#6c3bff;padding:32px 40px}
  .header h1{margin:0;font-size:22px;font-weight:700;color:#fff}
  .body{padding:32px 40px}
  .body p{margin:0 0 16px;font-size:15px;line-height:1.6;color:#d0d0e0}
  .amount{font-size:28px;font-weight:700;color:#6c3bff;margin:16px 0}
  .btn{display:inline-block;margin:8px 0 24px;padding:14px 28px;background:#6c3bff;color:#fff;text-decoration:none;border-radius:8px;font-weight:600;font-size:15px}
  .footer{padding:20px 40px;border-top:1px solid #2a2a3a;font-size:12px;color:#5a5a72}
</style>
</head>
<body>
<div class="wrap">
  <div class="header"><h1>🎁 Lumigift</h1></div>
  <div class="body">${body}</div>
  <div class="footer">You're receiving this because you have email notifications enabled on Lumigift. <a href="{unsubscribeUrl}" style="color:#6c3bff">Unsubscribe</a></div>
</div>
</body>
</html>`;
}

// ─── gift_received ────────────────────────────────────────────────────────────

export interface GiftReceivedParams {
  to: string;
  recipientName: string;
  senderName: string;
  amountNgn: number;
  unlockAt: Date;
  appUrl: string;
}

export async function sendGiftReceivedEmail(params: GiftReceivedParams): Promise<void> {
  const { to, recipientName, senderName, amountNgn, unlockAt, appUrl } = params;
  const unlockStr = unlockAt.toLocaleDateString("en-NG", {
    weekday: "long", year: "numeric", month: "long", day: "numeric",
  });
  const body = `
    <p>Hi ${recipientName},</p>
    <p><strong>${senderName}</strong> has sent you a surprise gift on Lumigift! 🎉</p>
    <div class="amount">₦${amountNgn.toLocaleString()}</div>
    <p>Your gift is locked until <strong>${unlockStr}</strong>. You'll get another email when it's ready to claim.</p>
    <a class="btn" href="${appUrl}/dashboard">View Dashboard</a>
    <p style="color:#9898b0;font-size:13px">The gift amount will be converted to USDC and held securely in a Stellar escrow contract until the unlock date.</p>
  `;
  await getResend().emails.send({
    from: FROM,
    to,
    subject: `🎁 ${senderName} sent you a gift on Lumigift!`,
    html: layout(body).replace("{unsubscribeUrl}", `${appUrl}/settings`),
  });
}

// ─── unlock_reminder ──────────────────────────────────────────────────────────

export interface UnlockReminderParams {
  to: string;
  recipientName: string;
  senderName: string;
  amountNgn: number;
  claimUrl: string;
  appUrl: string;
}

export async function sendUnlockReminderEmail(params: UnlockReminderParams): Promise<void> {
  const { to, recipientName, senderName, amountNgn, claimUrl, appUrl } = params;
  const body = `
    <p>Hi ${recipientName},</p>
    <p>Great news! The gift from <strong>${senderName}</strong> is now unlocked and ready to claim. 🔓</p>
    <div class="amount">₦${amountNgn.toLocaleString()}</div>
    <a class="btn" href="${claimUrl}">Claim Your Gift</a>
    <p style="color:#9898b0;font-size:13px">This gift will expire after 365 days if unclaimed.</p>
  `;
  await getResend().emails.send({
    from: FROM,
    to,
    subject: `🔓 Your gift from ${senderName} is unlocked — claim it now!`,
    html: layout(body).replace("{unsubscribeUrl}", `${appUrl}/settings`),
  });
}

// ─── claim_confirmation ───────────────────────────────────────────────────────

export interface ClaimConfirmationParams {
  to: string;
  recipientName: string;
  amountUsdc: string;
  txHash: string;
  appUrl: string;
}

export async function sendClaimConfirmationEmail(params: ClaimConfirmationParams): Promise<void> {
  const { to, recipientName, amountUsdc, txHash, appUrl } = params;
  const explorerUrl = `https://stellar.expert/explorer/public/tx/${txHash}`;
  const body = `
    <p>Hi ${recipientName},</p>
    <p>Your gift has been successfully claimed! The USDC has been sent to your Stellar wallet. ✅</p>
    <div class="amount">${amountUsdc} USDC</div>
    <a class="btn" href="${explorerUrl}">View on Stellar Explorer</a>
    <p style="color:#9898b0;font-size:13px">Transaction: <code style="font-size:11px;word-break:break-all">${txHash}</code></p>
  `;
  await getResend().emails.send({
    from: FROM,
    to,
    subject: `✅ Gift claimed — ${amountUsdc} USDC sent to your wallet`,
    html: layout(body).replace("{unsubscribeUrl}", `${appUrl}/settings`),
  });
}
