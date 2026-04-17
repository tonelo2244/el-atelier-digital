# Design System Strategy: The Curated Workspace

## 1. Overview & Creative North Star
The North Star for this design system is **"The Digital Atelier."** 

Standard note-taking apps often feel like cold databases or cluttered spreadsheets. This system rejects that clinical utility in favor of an editorial, high-end workspace. We are not just building a "tool"; we are crafting a sanctuary for thought. The experience is defined by **intentional breathability**, **asymmetric balance**, and **tonal depth**. By utilizing a sophisticated layering of neutrals and a singular, high-vibrancy primary accent, we move away from "template-grade" UI and toward an interface that feels like a physical, premium stationery set.

## 2. Color & Atmospheric Depth
Our palette is rooted in a "Soft Neutral" foundation, punctuated by a deep, electric blue (`primary: #0050d4`) to signal intentionality.

### The "No-Line" Rule
To achieve a premium, editorial feel, **1px solid borders are strictly prohibited for sectioning.** Boundaries must be defined through background shifts.
*   **The Logic:** A `surface-container-low` sidebar sitting next to a `surface` main content area creates a cleaner, more sophisticated separation than any stroke could provide.

### Surface Hierarchy & Nesting
Treat the UI as a series of physical layers. Use the hierarchy below to define importance and "lift":
1.  **Base Layer:** `surface` (#f5f7f9) – The global canvas.
2.  **Structural Zones:** `surface-container-low` (#eef1f3) – For sidebars and navigation wrappers.
3.  **Active Workspace:** `surface-container-lowest` (#ffffff) – Reserved for the actual note content to maximize readability.
4.  **Floating Elements:** `surface-container-highest` (#d9dde0) – Use sparingly for temporary overlays or modals.

### The "Glass & Gradient" Rule
For hero actions (like the 'Create' button) or floating navigation, use the **Signature Glow**:
*   **CTA Background:** A linear gradient from `primary` (#0050d4) to `primary_container` (#7b9cff) at a 135° angle. This adds "soul" and prevents the button from looking flat or "web 1.0."
*   **Glassmorphism:** For search bars or pinned notes, use `surface_container_lowest` at 80% opacity with a `24px` backdrop-blur.

## 3. Typography: Editorial Authority
We use a dual-typeface system to balance personality with extreme legibility.

*   **The Display Voice (Manrope):** High-end and geometric. Used for `display`, `headline`, and `title` scales. This provides the "brand" character. 
    *   *Junior Note:* Use `display-lg` (3.5rem) with tighter letter-spacing (-0.02em) to create an authoritative, magazine-style header for "Daily Logs" or "Journaling."
*   **The Content Voice (Inter):** The workhorse. Used for `body` and `label` scales. 
    *   *Junior Note:* For the core note content, use `body-lg` (1.0rem) with a generous line-height (1.6) to ensure the eye never tires during long-form reading.

## 4. Elevation & Depth: The Layering Principle
We do not use shadows to create "pop"; we use them to mimic **Ambient Light.**

*   **Tonal Layering:** Instead of a shadow, place a `surface-container-lowest` (#ffffff) card on a `surface-container` (#e5e9eb) background. The contrast itself creates the "lift."
*   **Ambient Shadows:** If a card must float (e.g., a dragged note), use a diffused shadow: `box-shadow: 0 12px 32px rgba(44, 47, 49, 0.06)`. The color is a tinted version of `on-surface`, never pure black.
*   **The "Ghost Border":** If a container requires further definition (e.g., in dark mode or low-contrast screens), use the `outline_variant` (#abadaf) at **15% opacity**. It should be felt, not seen.

## 5. Components & Interface Elements

### Notes as Elevation Cards
*   **Architecture:** No borders. Use `surface-container-lowest` for the card body.
*   **Spacing:** Use a consistent `xl` (0.75rem) corner radius. Internal padding should be generous (24px - 32px) to frame the text.
*   **Separation:** Forbid dividers. Use 32px of vertical white space to separate card groups.

### Action Buttons
*   **Primary (The Signature):** Gradient fill (`primary` to `primary_container`), `full` roundedness, and `on_primary` (#f1f2ff) text.
*   **Secondary:** `surface-container-high` background with `primary` text. No border.
*   **States:** On hover, shift the gradient 10% darker using `primary_dim`.

### Search Bars
*   **Visual Style:** `surface-container-low` background. On focus, transition to `surface-container-lowest` with a "Ghost Border" of `primary` at 20% opacity. 
*   **Typography:** Use `label-md` for the placeholder to maintain a clean, professional look.

### Tag Badges
*   **Logic:** Use `secondary_container` (#cbceff) with `on_secondary_container` (#323aa2) text. 
*   **Shape:** `md` (0.375rem) radius. Avoid pills (full rounds) for tags to differentiate them from Action Buttons.

## 6. Do’s and Don’ts

### Do
*   **Do** embrace negative space. If a layout feels "empty," increase the font size of the headers rather than adding more boxes.
*   **Do** use `primary` sparingly. It is a laser, not a paint bucket. Only use it for the "Create," "Save," or "Active State."
*   **Do** nest containers. A `surface-container-lowest` note card inside a `surface-container-low` section creates an expensive-looking depth.

### Don’t
*   **Don’t** use a 1px solid border to separate the sidebar from the main content. Use a background color shift.
*   **Don’t** use pure black (#000) for text. Always use `on_surface` (#2c2f31) to maintain the "Soft Neutral" aesthetic.
*   **Don’t** use high-intensity shadows. If the shadow is the first thing you see, it’s too dark. It should be an "afterthought" of the light.