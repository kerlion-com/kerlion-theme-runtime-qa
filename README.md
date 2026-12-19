# KERLION Theme Runtime QA

![KERLION Theme Runtime QA — Project Banner](assets/KERLION%20Theme%20Runtime%20QA.png)

A privacy-first static analyzer for Blogger XML themes. It inspects widget identifiers, widget-scoped includables, include references, repeated markup IDs, and selected Blogger data references — entirely in your browser.

**Current stable release:** [v0.7.0](https://github.com/kerlion-com/kerlion-theme-runtime-qa/releases/tag/v0.7.0)

## Features

- Analyze an XML theme from a local file or pasted source.
- Load a built-in demo theme to explore the checks without preparing a file.
- Parse XML and validate the expected HTML root.
- Count Blogger widgets, includable declarations, and include calls.
- Detect repeated widget IDs and non-widget markup IDs.
- Flag widgets outside detected `b:section` elements and sections with no detected widgets for manual review.
- Flag content images missing an `alt` attribute; empty `alt` remains valid for decorative images.
- Flag include references whose target does not appear in the theme.
- List relative resource paths (`href`, `src`, and `poster`) for manual review without making network requests.
- Provide cautious review signals for Blogger data references outside a small common-root list.
- Show the related XML source lines under each finding, highlight the reported line, and copy the snippet with one click.
- Filter findings by severity.
- Export the report as JSON or standalone HTML.
- English and Arabic UI, including RTL layout.
- Local-only file handling; the theme is not uploaded to a server.
- No runtime dependencies or package installation.

## KERLION attribution reminder

The tool displays an attribution reminder when its official KERLION footer link or credit appears to be missing or changed. The reminder includes a 60-second countdown before the **Continue to the tool** button becomes available.

You are welcome to use, host, share, customize, and improve the tool. KERLION requests that the official website link and the original **Designed & developed by KERLION** credit remain visible in the tool's footer.

The project remains licensed under the MIT License. See [LICENSE](LICENSE) for the license terms.

## Arabic developer guide

Our Arabic developer guide explains how we use and maintain KERLION Theme Runtime QA. It covers the tool's workflow, diagnostic categories, report exports, release history, and known limitations.

- [Read our Arabic developer guide in this repository](docs/README.ar.md)

## Run

Extract the complete ZIP archive before opening `index.html`. Keep `styles.css`, the `js/` folder, and `assets/` beside it. Open `index.html` in a modern browser. If local file restrictions interfere, use a local web server.

Example:

```bash
python -m http.server 8000
```

Then open `http://localhost:8000`.

## Tests

Requires Node.js 22 or later. No third-party test packages are required.

```bash
node tests/analyzer.test.js
node tests/ui-smoke.test.js
```

## Current diagnostic checks

| Check | Meaning |
| --- | --- |
| XML parser | Detects malformed XML and non-HTML roots |
| Widget IDs | Reports duplicate IDs and missing IDs |
| Widget types | Flags widgets without a type for manual review |
| Includables | Checks missing IDs and repeated declarations within the same widget scope |
| Include calls | Flags names not declared in the theme and scope cases for review |
| Markup IDs | Flags duplicate IDs on non-widget elements |
| Section structure | Flags widgets outside sections and sections without widgets as informational review signals |
| Image alternatives | Flags images missing an `alt` attribute; does not reject intentionally empty alt text |
| Data references | Emits informational review signals for roots outside a small common list |
| Local resources | Lists relative `href`, `src`, and `poster` paths for manual review; does not fetch remote resources |

Findings are sorted by severity and source line. The analyzer maps parsed elements to XML start tags in document order, while ignoring comments, CDATA blocks, and declarations. This improves line reporting for repeated tag names; line locations remain best-effort when a browser parser normalizes unusual markup.

## Project layout

```text
.
├── assets/
│   ├── favicon.svg
│   └── KERLION Theme Runtime QA.png
├── js/
│   ├── analyzer.js
│   ├── app.js
│   └── rights-guard.js
├── tests/
│   ├── analyzer.test.js
│   └── ui-smoke.test.js
├── docs/
│   └── README.ar.md
├── .github/workflows/ci.yml
├── index.html
├── styles.css
├── README.md
├── LICENSE
└── .gitignore
```

## Privacy

The XML file is processed in the browser. Theme contents are not uploaded or sent to a remote service. The interface uses system font stacks and does not request third-party web fonts. Exported reports are generated locally from the analysis results.

## License

MIT. See [LICENSE](LICENSE).

## Maintainer

KERLION Team — [Official Website](https://www.kerlionvip.com)
