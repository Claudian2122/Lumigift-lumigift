import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { GiftPreviewCard } from "@/components/gift/GiftPreviewCard";
import type { CreateGiftInput } from "@/types/schemas";

const baseData: CreateGiftInput = {
  recipientName: "Amara",
  recipientPhone: "+2348012345678",
  amountNgn: 5000,
  unlockAt: "2027-06-01T12:00:00.000Z",
  paymentProvider: "paystack",
  recipientIsRegistered: true,
};

describe("GiftPreviewCard", () => {
  it("renders recipient name", () => {
    render(<GiftPreviewCard data={baseData} usdcEquivalent="3.2" onEdit={jest.fn()} />);
    expect(screen.getByText(/Amara/)).toBeInTheDocument();
  });

  it("masks the amount with ₦ ••••••", () => {
    render(<GiftPreviewCard data={baseData} usdcEquivalent="3.2" onEdit={jest.fn()} />);
    expect(screen.getByText(/₦ ••••••/)).toBeInTheDocument();
  });

  it("shows USDC equivalent", () => {
    render(<GiftPreviewCard data={baseData} usdcEquivalent="3.2" onEdit={jest.fn()} />);
    expect(screen.getByText(/3\.2 USDC/)).toBeInTheDocument();
  });

  it("shows unlock date", () => {
    render(<GiftPreviewCard data={baseData} usdcEquivalent="3.2" onEdit={jest.fn()} />);
    expect(screen.getByText(/Jun 1, 2027/)).toBeInTheDocument();
  });

  it("shows message when provided", () => {
    render(
      <GiftPreviewCard
        data={{ ...baseData, message: "Happy birthday!" }}
        usdcEquivalent="3.2"
        onEdit={jest.fn()}
      />
    );
    expect(screen.getByText("Happy birthday!")).toBeInTheDocument();
  });

  it("does not render message element when message is absent", () => {
    render(<GiftPreviewCard data={baseData} usdcEquivalent="3.2" onEdit={jest.fn()} />);
    expect(screen.queryByRole("paragraph")).not.toBeInTheDocument();
  });

  it("calls onEdit when edit button is clicked", () => {
    const onEdit = jest.fn();
    render(<GiftPreviewCard data={baseData} usdcEquivalent="3.2" onEdit={onEdit} />);
    fireEvent.click(screen.getByRole("button", { name: /edit gift/i }));
    expect(onEdit).toHaveBeenCalledTimes(1);
  });
});
