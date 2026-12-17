# Cozy Cosmic Arcade design system

Source of truth for implemented prototype tokens: tools/asset-gallery/experience/style.css. Functional dark/light palette and declared role contrast are tested in docs/evidence/phase-0.6/validation/contrast.json. These are measured role pairs, not a full WCAG conformance claim. Direction alternatives use distinct exploratory palettes and are not the production accessibility baseline.

| Role | Dark | Light |
| --- | --- | --- |
| Canvas | #17162B | #FFF9EF |
| Surface | #24213D | #FFFFFF |
| Raised | #302B4C | #F0E8FC |
| Text | #FFF7E8 | #24213D |
| Muted text | #C2B9D5 | #645772 |
| Brand text | #B7A2FF | #6243B5 |
| Primary action | #B8F28B | #284C2F |
| Primary label | #14251B | #FFF9EF |
| Warning/error text | #FF927C | #B23B26 |
| Control boundary | #80718F | #927C9D |

Typography: locally bundled Be Vietnam Pro Regular/SemiBold under the existing SIL OFL notice. No runtime external font download. Display 34–76px with Vietnamese-safe leading; question headings grow to 68px on presentation layouts; body 14–16px/1.6–1.8, card titles 18–19px. Prototype tooling labels are intentionally smaller and are not production touch-target guidance. Quiz content and controls remain real HTML, never baked into screenshot art. Vietnamese samples include full diacritics, smart quotes and Đ/đ; capture review and font-load checks supplement automated strings.

Spacing uses the 8px rhythm with 4px substeps: 8/12/16/20/24/32/40/48. Cards use 20–28px radii, buttons 12px, pills fully rounded. Surfaces have restrained 1px boundaries; game tickets may use 2px contour and 4–8px hard offset shadows. Elevation uses warm ink rather than diffuse neon glow. Icons are 20/32/40/48px by context; character artwork is 96–440px. Avoid using dense mascot art as a tiny functional icon.

Interactive states include hover, visible 3px focus/4px offset, pressed, disabled, selected, sending, accepted, error and disconnected. Core answer targets remain 69px or higher on phones; ordinary controls are at least 44–46px. Compact reviewer-toolbar controls and footer documentation links are explicit exceptions, not proof that a future product meets all touch-target requirements. Colors are accompanied by letters, text, check/cross and receipt labels. A local selected answer is separate from a simulated accepted answer.

Breakpoints: <=700px phone layout; <=1000px tablet adaptation; >=1600px presentation enhancement. Required observed widths are 360,390,768,1280,1920. Main content max width is 1440px, host/presentation 1680px. Question/creator content remains prominent; decorative orbits occupy corners. Stable intrinsic image dimensions, non-shifting borders and transform/opacity effects avoid interaction-blocking layout changes.

Keyboard: semantic buttons/links/inputs, skip link, visible focus, label associations, state aria-pressed and native modal dialogs. In-place rerenders restore the triggering control when it still exists and is enabled. Native Escape and focus return are tested for author preview. Screen-reader sessions, high-contrast mode, 200% browser zoom, actual low-end phones, physical projector viewing and color-vision user testing remain NOT RUN; record these before claiming accessibility certification.
