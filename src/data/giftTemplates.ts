export interface GiftTemplate {
  id: string;
  occasion: string;
  emoji: string;
  label: string;
  message: string;
}

export const GIFT_TEMPLATES: GiftTemplate[] = [
  {
    id: "birthday",
    occasion: "Birthday",
    emoji: "🎂",
    label: "Birthday",
    message: "Wishing you a wonderful birthday! 🎂 May this gift bring a smile to your face on your special day.",
  },
  {
    id: "valentine",
    occasion: "Valentine's Day",
    emoji: "❤️",
    label: "Valentine's Day",
    message: "Happy Valentine's Day! ❤️ A little something to show how much you mean to me.",
  },
  {
    id: "graduation",
    occasion: "Graduation",
    emoji: "🎓",
    label: "Graduation",
    message: "Congratulations on your graduation! 🎓 Your hard work has paid off — here's to the next chapter!",
  },
  {
    id: "anniversary",
    occasion: "Anniversary",
    emoji: "💍",
    label: "Anniversary",
    message: "Happy Anniversary! 💍 Celebrating another beautiful year together with this little surprise.",
  },
  {
    id: "eid",
    occasion: "Eid",
    emoji: "🌙",
    label: "Eid Mubarak",
    message: "Eid Mubarak! 🌙 May this blessed occasion bring you joy, peace, and prosperity.",
  },
];

export const BLANK_TEMPLATE: GiftTemplate = {
  id: "blank",
  occasion: "Custom",
  emoji: "✨",
  label: "Start Blank",
  message: "",
};
