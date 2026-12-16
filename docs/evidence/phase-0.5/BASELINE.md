# Phase 0.5 baseline and tool inventory

Date: 2026-12-15. VERIFIED unless explicitly qualified.

The working tree was clean on phase-0/project-specification at 3dfff4c3c63c963e5d36f80c06df3f38920c8f64. Read AGENTS.md, PRD.md, DESIGN_SYSTEM.md, USER_EXPERIENCE.md and ROADMAP.md. Git fetch and remote refs confirmed main remains b74daede5310a11ce5c9d1c277df4b5f7f03be2a. GitHub PR #1 is open and merged=false. Created phase-0.5/visual-assets from the exact reviewed Phase 0 HEAD; review target is phase-0/project-specification. No merge or Phase 1 implementation is authorized.

Available: Node 24.20.0, pnpm 11.24.0, Python 3.13, Pillow 11.2.1, fontTools 4.58.1, NumPy 2.2.6, SciPy, imageio-ffmpeg, Chrome and Edge, local image viewer and image-generation tool. No global ffmpeg/magick command was found. Chosen workflow: original procedural SVG artwork with deliberately authored shapes, outlined typography, resvg raster exports, Pillow contact sheets and a local static review gallery. Image generation is available but was not used: this asset system benefits from editable vector geometry and deterministic identity across many variants. No downloaded illustration or franchise asset is used.

Development-only additions: @resvg/resvg-js 2.6.2 (MPL-2.0 binding; renderer upstream has permissive licensing), @playwright/test 1.66.0 (Apache-2.0). Engines checked through official npm registry. These are tool licenses, not licenses imposed on original artwork. Be Vietnam Pro font is sourced from the official Google Fonts repository with SIL OFL 1.1 text retained. Font is used for wordmark outlines and review typography; no remote font request is required by production SVG.

Tooling, art, preview generation and local tests do not activate cloud services or purchase credits. Actual incremental expenditure: 0 VND. Final evidence distinguishes original asset ownership, bundled font license, tool licenses and unresolved trademark clearance.
