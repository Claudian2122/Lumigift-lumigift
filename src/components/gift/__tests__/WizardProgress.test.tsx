import React from "react";
import { render, screen } from "@testing-library/react";
import { WizardProgress } from "@/components/gift/WizardProgress";

const STEPS = ["Recipient", "Amount", "Message", "Unlock Date", "Review"];

describe("WizardProgress", () => {
  it("renders all step labels", () => {
    render(<WizardProgress steps={STEPS} current={0} />);
    STEPS.forEach((label) => expect(screen.getByText(label)).toBeInTheDocument());
  });

  it("announces current step to screen readers", () => {
    render(<WizardProgress steps={STEPS} current={2} />);
    expect(screen.getByText(/Step 3 of 5: Message/i)).toBeInTheDocument();
  });

  it("shows checkmark for completed steps", () => {
    render(<WizardProgress steps={STEPS} current={2} />);
    // Steps 0 and 1 are done — their dots show ✓
    const dots = screen.getAllByText("✓");
    expect(dots).toHaveLength(2);
  });

  it("shows step number for active and upcoming steps", () => {
    render(<WizardProgress steps={STEPS} current={1} />);
    // Step 1 is active (dot shows "2"), steps 2-4 are upcoming (dots show 3,4,5)
    expect(screen.getByText("2")).toBeInTheDocument();
    expect(screen.getByText("3")).toBeInTheDocument();
  });

  it("marks first step active when current=0", () => {
    const { container } = render(<WizardProgress steps={STEPS} current={0} />);
    const items = container.querySelectorAll("li");
    expect(items[0].className).toContain("active");
    expect(items[1].className).toContain("upcoming");
  });

  it("marks all previous steps done when on last step", () => {
    const { container } = render(<WizardProgress steps={STEPS} current={4} />);
    const items = container.querySelectorAll("li");
    for (let i = 0; i < 4; i++) {
      expect(items[i].className).toContain("done");
    }
    expect(items[4].className).toContain("active");
  });
});
