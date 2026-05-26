import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { GIFT_TEMPLATES, BLANK_TEMPLATE } from "@/data/giftTemplates";
import { TemplateSelector } from "@/components/gift/TemplateSelector";

// ─── giftTemplates data ───────────────────────────────────────────────────────

describe("GIFT_TEMPLATES", () => {
  it("has exactly 5 templates", () => {
    expect(GIFT_TEMPLATES).toHaveLength(5);
  });

  it("includes required occasions", () => {
    const ids = GIFT_TEMPLATES.map((t) => t.id);
    expect(ids).toContain("birthday");
    expect(ids).toContain("valentine");
    expect(ids).toContain("graduation");
    expect(ids).toContain("anniversary");
    expect(ids).toContain("eid");
  });

  it("every template has id, occasion, emoji, label, and message", () => {
    for (const t of GIFT_TEMPLATES) {
      expect(t.id).toBeTruthy();
      expect(t.occasion).toBeTruthy();
      expect(t.emoji).toBeTruthy();
      expect(t.label).toBeTruthy();
      expect(t.message).toBeTruthy();
    }
  });
});

describe("BLANK_TEMPLATE", () => {
  it("has id 'blank'", () => {
    expect(BLANK_TEMPLATE.id).toBe("blank");
  });

  it("has an empty message", () => {
    expect(BLANK_TEMPLATE.message).toBe("");
  });
});

// ─── TemplateSelector component ───────────────────────────────────────────────

describe("TemplateSelector", () => {
  it("renders all 5 occasion templates plus the blank option", () => {
    const onSelect = jest.fn();
    render(<TemplateSelector onSelect={onSelect} />);

    expect(screen.getByLabelText("Select Birthday template")).toBeInTheDocument();
    expect(screen.getByLabelText("Select Valentine's Day template")).toBeInTheDocument();
    expect(screen.getByLabelText("Select Graduation template")).toBeInTheDocument();
    expect(screen.getByLabelText("Select Anniversary template")).toBeInTheDocument();
    expect(screen.getByLabelText("Select Eid Mubarak template")).toBeInTheDocument();
    expect(screen.getByLabelText("Start with a blank gift")).toBeInTheDocument();
  });

  it("calls onSelect with the correct template when a card is clicked", () => {
    const onSelect = jest.fn();
    render(<TemplateSelector onSelect={onSelect} />);

    fireEvent.click(screen.getByLabelText("Select Birthday template"));

    expect(onSelect).toHaveBeenCalledTimes(1);
    expect(onSelect).toHaveBeenCalledWith(
      expect.objectContaining({ id: "birthday" })
    );
  });

  it("calls onSelect with BLANK_TEMPLATE when 'Start Blank' is clicked", () => {
    const onSelect = jest.fn();
    render(<TemplateSelector onSelect={onSelect} />);

    fireEvent.click(screen.getByLabelText("Start with a blank gift"));

    expect(onSelect).toHaveBeenCalledWith(
      expect.objectContaining({ id: "blank", message: "" })
    );
  });
});
