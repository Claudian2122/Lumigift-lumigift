/**
 * @jest-environment node
 */

// Mock resend before importing the module under test
const mockSend = jest.fn().mockResolvedValue({ data: { id: "email-id" }, error: null });
jest.mock("resend", () => ({
  Resend: jest.fn().mockImplementation(() => ({
    emails: { send: mockSend },
  })),
}));

// Mock serverConfig
jest.mock("@/server/config", () => ({
  serverConfig: {
    resend: { apiKey: "re_test_key" },
    app: { url: "https://lumigift.app" },
  },
}));

import {
  sendGiftReceivedEmail,
  sendUnlockReminderEmail,
  sendClaimConfirmationEmail,
} from "@/lib/email";

beforeEach(() => {
  mockSend.mockClear();
});

describe("sendGiftReceivedEmail", () => {
  it("calls resend.emails.send with correct to, subject, and html", async () => {
    await sendGiftReceivedEmail({
      to: "ada@example.com",
      recipientName: "Ada",
      senderName: "Chidi",
      amountNgn: 5000,
      unlockAt: new Date("2026-12-25T00:00:00Z"),
      appUrl: "https://lumigift.app",
    });

    expect(mockSend).toHaveBeenCalledTimes(1);
    const call = mockSend.mock.calls[0][0];
    expect(call.to).toBe("ada@example.com");
    expect(call.subject).toContain("Chidi");
    expect(call.html).toContain("Ada");
    expect(call.html).toContain("₦5,000");
    expect(call.html).toContain("Chidi");
  });
});

describe("sendUnlockReminderEmail", () => {
  it("calls resend.emails.send with correct to, subject, and html", async () => {
    await sendUnlockReminderEmail({
      to: "ada@example.com",
      recipientName: "Ada",
      senderName: "Chidi",
      amountNgn: 10000,
      claimUrl: "https://lumigift.app/gifts/abc/claim",
      appUrl: "https://lumigift.app",
    });

    expect(mockSend).toHaveBeenCalledTimes(1);
    const call = mockSend.mock.calls[0][0];
    expect(call.to).toBe("ada@example.com");
    expect(call.subject).toContain("Chidi");
    expect(call.html).toContain("₦10,000");
    expect(call.html).toContain("https://lumigift.app/gifts/abc/claim");
  });
});

describe("sendClaimConfirmationEmail", () => {
  it("calls resend.emails.send with correct to, subject, and html", async () => {
    const txHash = "abc123def456";
    await sendClaimConfirmationEmail({
      to: "ada@example.com",
      recipientName: "Ada",
      amountUsdc: "4.5000000",
      txHash,
      appUrl: "https://lumigift.app",
    });

    expect(mockSend).toHaveBeenCalledTimes(1);
    const call = mockSend.mock.calls[0][0];
    expect(call.to).toBe("ada@example.com");
    expect(call.subject).toContain("4.5000000 USDC");
    expect(call.html).toContain(txHash);
    expect(call.html).toContain("stellar.expert");
  });
});

describe("email HTML layout", () => {
  it("includes unsubscribe link pointing to /settings", async () => {
    await sendGiftReceivedEmail({
      to: "ada@example.com",
      recipientName: "Ada",
      senderName: "Chidi",
      amountNgn: 1000,
      unlockAt: new Date("2027-01-01T00:00:00Z"),
      appUrl: "https://lumigift.app",
    });
    const html: string = mockSend.mock.calls[0][0].html;
    expect(html).toContain("https://lumigift.app/settings");
  });
});
