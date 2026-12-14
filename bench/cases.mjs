// Planted bugs for the Handoff benchmark.
//
// Each case takes examples/checkout/good.html (a build that passes every check)
// and changes one thing, the way an AI or a rushed developer might. The runner
// then asks: did Handoff catch it, and would a screenshot comparison alone
// have caught it?
//
// Fields
//   id      short name, used in the results table
//   area    which part of the handoff the bug belongs to
//   bug     what went wrong, in plain words
//   edits   [find, replace] pairs applied to good.html. Every find must match.
//   expect  what counts as caught:
//             { check: "tokens", kind, value }  token audit names this value
//             { check: "a11y" }                 accessibility check fails
//             { check: "targets", sel }         a small target is reported for this element
//             { check: "visual" }               pixel diff is over the limit
//   gap     true when the bug is outside what Handoff is built to check.
//           These are reported on their own so the main score stays honest.
//
// Clean cases (expect: null) change the code but not the result. Handoff
// should pass them. A failure there is a false alarm.

const css = (find, replace) => [find, replace];

export const cases = [
  // Colour: values that are close to a token but are not the token
  { id: "brand-one-shade-off", area: "Colour", bug: "Pay button uses #4a3fd5, one shade off the brand token #4b3fd6",
    edits: [css(".pay { margin-top: auto; height: 52px; border-radius: var(--radius-md); background: var(--color-brand);", ".pay { margin-top: auto; height: 52px; border-radius: var(--radius-md); background: #4a3fd5;")],
    expect: { check: "tokens", kind: "background", value: "#4a3fd5" } },
  { id: "muted-text-hex", area: "Colour", bug: "Muted text hard-coded as #666670 instead of color/muted",
    edits: [css(".muted { color: var(--color-muted); }", ".muted { color: #666670; }")],
    expect: { check: "tokens", kind: "color", value: "#666670" } },
  { id: "surface-near-miss", area: "Colour", bug: "Order summary background #f5f5f7 instead of color/surface #f6f6f8",
    edits: [css(".summary { background: var(--color-surface);", ".summary { background: #f5f5f7;")],
    expect: { check: "tokens", kind: "background", value: "#f5f5f7" } },
  { id: "line-grey", area: "Colour", bug: "Divider uses a generic #e5e5e5 grey",
    edits: [css(".rule { height: 1px; background: var(--color-line);", ".rule { height: 1px; background: #e5e5e5;")],
    expect: { check: "tokens", kind: "background", value: "#e5e5e5" } },
  { id: "pure-black-heading", area: "Colour", bug: "Heading set to #000000 instead of color/ink",
    edits: [css("h1 { font-size: var(--font-size-xl); }", "h1 { font-size: var(--font-size-xl); color: #000000; }")],
    expect: { check: "tokens", kind: "color", value: "#000000" } },
  { id: "pay-label-offwhite", area: "Colour", bug: "Pay label #fafafa instead of color/brand-ink #ffffff",
    edits: [css("color: var(--color-brand-ink);", "color: #fafafa;")],
    expect: { check: "tokens", kind: "color", value: "#fafafa" } },
  { id: "selected-border-tailwind", area: "Colour", bug: "Selected payment method border uses a default Tailwind indigo #4f46e5",
    edits: [css(".method[aria-checked=\"true\"] { border-color: var(--color-brand);", ".method[aria-checked=\"true\"] { border-color: #4f46e5;")],
    expect: { check: "tokens", kind: "border", value: "#4f46e5" } },
  { id: "brand-opacity", area: "Colour", bug: "Pay button brand colour at 90% opacity",
    edits: [css(".pay { margin-top: auto; height: 52px; border-radius: var(--radius-md); background: var(--color-brand);", ".pay { margin-top: auto; height: 52px; border-radius: var(--radius-md); background: rgba(75, 63, 214, 0.9);")],
    expect: { check: "tokens", kind: "background" } },

  // Spacing: values off the 4/8/12/16/24/32 scale
  { id: "page-padding-20", area: "Spacing", bug: "Page padding 20px instead of space/6 (24px)",
    edits: [css("padding: var(--space-6); display: flex; flex-direction: column; gap: var(--space-6);", "padding: 20px; display: flex; flex-direction: column; gap: var(--space-6);")],
    expect: { check: "tokens", kind: "spacing", value: "20px" } },
  { id: "summary-padding-14", area: "Spacing", bug: "Order summary padding 14px",
    edits: [css("border-radius: var(--radius-lg); padding: var(--space-4);", "border-radius: var(--radius-lg); padding: 14px;")],
    expect: { check: "tokens", kind: "spacing", value: "14px" } },
  { id: "summary-gap-10", area: "Spacing", bug: "Rows in the order summary 10px apart",
    edits: [css("flex-direction: column; gap: var(--space-3); }", "flex-direction: column; gap: 10px; }")],
    expect: { check: "tokens", kind: "spacing", value: "10px" } },
  { id: "methods-gap-6", area: "Spacing", bug: "Payment methods 6px apart",
    edits: [css(".methods { display: flex; gap: var(--space-2);", ".methods { display: flex; gap: 6px;")],
    expect: { check: "tokens", kind: "spacing", value: "6px" } },
  { id: "apply-padding-10", area: "Spacing", bug: "Apply button side padding 10px",
    edits: [css(".apply { height: 44px; padding: 0 var(--space-3);", ".apply { height: 44px; padding: 0 10px;")],
    expect: { check: "tokens", kind: "spacing", value: "10px" } },
  { id: "promo-gap-15", area: "Spacing", bug: "Promo row gap 15px",
    edits: [css("justify-content: space-between; gap: var(--space-3); }", "justify-content: space-between; gap: 15px; }")],
    expect: { check: "tokens", kind: "spacing", value: "15px" } },

  // Radius
  { id: "summary-radius-14", area: "Radius", bug: "Order summary corners 14px instead of radius/lg (16px)",
    edits: [css(".summary { background: var(--color-surface); border-radius: var(--radius-lg);", ".summary { background: var(--color-surface); border-radius: 14px;")],
    expect: { check: "tokens", kind: "radius", value: "14px" } },
  { id: "method-radius-10", area: "Radius", bug: "Payment method corners 10px",
    edits: [css("height: 48px; border-radius: var(--radius-md);", "height: 48px; border-radius: 10px;")],
    expect: { check: "tokens", kind: "radius", value: "10px" } },
  { id: "pay-radius-6", area: "Radius", bug: "Pay button corners 6px",
    edits: [css(".pay { margin-top: auto; height: 52px; border-radius: var(--radius-md);", ".pay { margin-top: auto; height: 52px; border-radius: 6px;")],
    expect: { check: "tokens", kind: "radius", value: "6px" } },

  // Type scale
  { id: "heading-22", area: "Type", bug: "Heading 22px instead of font-size/xl (24px)",
    edits: [css("h1 { font-size: var(--font-size-xl); }", "h1 { font-size: 22px; }")],
    expect: { check: "tokens", kind: "font-size", value: "22px" } },
  { id: "summary-text-14", area: "Type", bug: "Summary rows 14px, between two sizes on the scale",
    edits: [css("justify-content: space-between; font-size: var(--font-size-base); }", "justify-content: space-between; font-size: 14px; }")],
    expect: { check: "tokens", kind: "font-size", value: "14px" } },
  { id: "hint-text-12", area: "Type", bug: "Promo hint 12px instead of font-size/sm (13px)",
    edits: [css(".promo p { font-size: var(--font-size-sm);", ".promo p { font-size: 12px;")],
    expect: { check: "tokens", kind: "font-size", value: "12px" } },
  { id: "total-17", area: "Type", bug: "Total line 17px",
    edits: [css(".total { font-size: var(--font-size-lg) !important;", ".total { font-size: 17px !important;")],
    expect: { check: "tokens", kind: "font-size", value: "17px" } },

  // Accessibility
  { id: "close-no-label", area: "Accessibility", bug: "Close button is an SVG icon with no accessible name",
    edits: [css("<button class=\"close\" aria-label=\"Close checkout\">✕</button>", "<button class=\"close\"><svg width=\"14\" height=\"14\" viewBox=\"0 0 14 14\" aria-hidden=\"true\"><path d=\"M1 1l12 12M13 1L1 13\" stroke=\"currentColor\" stroke-width=\"2\"/></svg></button>")],
    expect: { check: "a11y" } },
  { id: "pay-is-div", area: "Accessibility", bug: "Pay button is a div with onclick, so a keyboard user can't pay",
    edits: [css("<button class=\"pay\">Pay $499.00</button>", "<div class=\"pay\" onclick=\"pay()\" style=\"display:grid;place-items:center;cursor:pointer\">Pay $499.00</div>")],
    expect: { check: "a11y" } },
  { id: "methods-are-divs", area: "Accessibility", bug: "Payment methods are clickable divs with no role",
    edits: [
      css("<div class=\"methods\" role=\"radiogroup\" aria-label=\"Payment method\">", "<div class=\"methods\">"),
      css("<button class=\"method\" role=\"radio\" aria-checked=\"true\">Card</button>", "<div class=\"method\" style=\"cursor:pointer\">Card</div>"),
      css("<button class=\"method\" role=\"radio\" aria-checked=\"false\">Apple Pay</button>", "<div class=\"method\" style=\"cursor:pointer\">Apple Pay</div>"),
      css("<button class=\"method\" role=\"radio\" aria-checked=\"false\">PayPal</button>", "<div class=\"method\" style=\"cursor:pointer\">PayPal</div>"),
    ],
    expect: { check: "a11y" } },
  { id: "hint-low-contrast", area: "Accessibility", bug: "Promo hint in light grey #a0a0a8, contrast about 2.6:1",
    edits: [css(".promo p { font-size: var(--font-size-sm); color: var(--color-muted); }", ".promo p { font-size: var(--font-size-sm); color: #a0a0a8; }")],
    expect: { check: "a11y" } },
  { id: "no-page-language", area: "Accessibility", bug: "Page has no lang attribute, so screen readers guess the language",
    edits: [css("<html lang=\"en\">", "<html>")],
    expect: { check: "a11y" } },
  { id: "close-is-span", area: "Accessibility", bug: "Close control is a span with onclick",
    edits: [css("<button class=\"close\" aria-label=\"Close checkout\">✕</button>", "<span class=\"close\" onclick=\"close()\" style=\"cursor:pointer\">✕</span>")],
    expect: { check: "a11y" } },
  { id: "radio-missing-state", area: "Accessibility", bug: "Payment options use role=radio but never say which one is selected",
    edits: [
      css("<button class=\"method\" role=\"radio\" aria-checked=\"true\">Card</button>", "<button class=\"method\" role=\"radio\">Card</button>"),
      css("<button class=\"method\" role=\"radio\" aria-checked=\"false\">Apple Pay</button>", "<button class=\"method\" role=\"radio\">Apple Pay</button>"),
      css("<button class=\"method\" role=\"radio\" aria-checked=\"false\">PayPal</button>", "<button class=\"method\" role=\"radio\">PayPal</button>"),
    ],
    expect: { check: "a11y" } },

  // Target size
  { id: "close-20px", area: "Target size", bug: "Close button shrunk to 20×20px",
    edits: [css(".close { width: 44px; height: 44px;", ".close { width: 20px; height: 20px;")],
    expect: { check: "targets", sel: "close" } },
  { id: "close-22px", area: "Target size", bug: "Close button 22×22px, just under the 24px WCAG minimum",
    edits: [css(".close { width: 44px; height: 44px;", ".close { width: 22px; height: 22px;")],
    expect: { check: "targets", sel: "close" } },
  { id: "apply-32px", area: "Target size", bug: "Apply button 32px tall, under the 44px guideline",
    edits: [css(".apply { height: 44px;", ".apply { height: 32px;")],
    expect: { check: "targets", sel: "apply" } },
  { id: "methods-36px", area: "Target size", bug: "Payment methods 36px tall",
    edits: [css(".method { flex: 1; height: 48px;", ".method { flex: 1; height: 36px;")],
    expect: { check: "targets", sel: "method" } },

  // Layout and content
  { id: "pay-not-pinned", area: "Layout", bug: "Pay button no longer sits at the bottom of the screen",
    edits: [css(".pay { margin-top: auto;", ".pay {")],
    expect: { check: "visual" } },
  { id: "rows-swapped", area: "Layout", bug: "Lab visit row shown above the membership row",
    edits: [css("<div><span>Annual membership</span><span>$499.00</span></div>\n    <div class=\"muted\"><span>Lab visit</span><span>Included</span></div>", "<div class=\"muted\"><span>Lab visit</span><span>Included</span></div>\n    <div><span>Annual membership</span><span>$499.00</span></div>")],
    expect: { check: "visual" }, gap: true },
  { id: "wrong-price", area: "Content", bug: "Pay button says $49.00 instead of $499.00",
    edits: [css("<button class=\"pay\">Pay $499.00</button>", "<button class=\"pay\">Pay $49.00</button>")],
    expect: { check: "visual" }, gap: true },

  // Known gaps: real handoff bugs that Handoff does not check today
  { id: "close-symbol-name", area: "Accessibility", bug: "Close button's only name is the ✕ symbol, which a screen reader reads as \"multiplication x\"",
    edits: [css("<button class=\"close\" aria-label=\"Close checkout\">", "<button class=\"close\">")],
    expect: { check: "a11y" }, gap: true },
  { id: "focus-ring-removed", area: "Accessibility", bug: "Focus ring removed, so keyboard users can't see where they are",
    edits: [css("button:focus-visible { outline: 2px solid var(--color-brand); outline-offset: 2px; }", "button:focus-visible { outline: none; }")],
    expect: { check: "a11y" }, gap: true },
];

// Clean variants: different code, same result. Handoff should pass all of these.
export const clean = [
  { id: "as-built", area: "Clean", bug: "The good build, unchanged", edits: [] },
  { id: "renamed-classes", area: "Clean", bug: "Class name changed from .summary to .order-summary",
    edits: [css(".summary {", ".order-summary {"), css(".summary dl, .summary div", ".order-summary dl, .order-summary div"), css("<section class=\"summary\"", "<section class=\"order-summary\"")] },
  { id: "hex-equals-token", area: "Clean", bug: "Brand colour typed as #4b3fd6, the exact token value",
    edits: [css(".pay { margin-top: auto; height: 52px; border-radius: var(--radius-md); background: var(--color-brand);", ".pay { margin-top: auto; height: 52px; border-radius: var(--radius-md); background: #4b3fd6;")] },
  { id: "rem-units", area: "Clean", bug: "Summary padding written as 1rem, which is 16px",
    edits: [css("border-radius: var(--radius-lg); padding: var(--space-4);", "border-radius: var(--radius-lg); padding: 1rem;")] },
  { id: "extra-wrapper", area: "Clean", bug: "Promo text wrapped in an extra div",
    edits: [css("<p id=\"promo-hint\">Have a promo code from your clinic?</p>", "<div><p id=\"promo-hint\">Have a promo code from your clinic?</p></div>")] },
  { id: "gap-as-margin", area: "Clean", bug: "Methods spaced with token margins on each item",
    edits: [css(".methods { display: flex; gap: var(--space-2);", ".methods { display: flex; gap: 0;"), css(".method { flex: 1;", ".method + .method { margin-left: var(--space-2); }\n  .method { flex: 1;")] },
  { id: "reordered-css", area: "Clean", bug: "Same rules, written in a different order",
    edits: [css("  .muted { color: var(--color-muted); }\n", ""), css("  button { font: inherit;", "  .muted { color: var(--color-muted); }\n  button { font: inherit;")] },
  { id: "named-shorthand", area: "Clean", bug: "Padding written as four separate properties with tokens",
    edits: [css("padding: var(--space-6); display: flex; flex-direction: column;", "padding-top: var(--space-6); padding-right: var(--space-6); padding-bottom: var(--space-6); padding-left: var(--space-6); display: flex; flex-direction: column;")] },
];
