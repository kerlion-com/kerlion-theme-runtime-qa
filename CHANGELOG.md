# Changelog

## [0.7.0] - In development

- Added a bilingual KERLION attribution reminder when the footer credit or official website link is missing or changed.
- Added a lightweight DOM mutation check to detect common footer edits during the current page session.
- Kept the MIT License and existing permission to use, host, share, customize, and improve the tool.
- Refined the bilingual notice layout and Arabic wording, with a clearly separated official URL and attribution line.
- Removed the technical disclaimer and added a 60-second countdown before enabling the continue button.


## [0.6.0] - In development

- Added source-code context below each finding, with the reported line highlighted and a copy button for the displayed snippet.
- Added responsive code panels and Arabic/English labels for the new source context controls.
- Updated the analyzer report version to 0.6.0.


## [0.5.1] - In development

- Fixed a JavaScript syntax error in the demo XML string that prevented the application script from loading and disabled all interface interactions.
- Added JavaScript syntax validation to CI so parse errors are caught before merge.
- Refined typography with larger, more readable text across the interface.
- Redesigned the four capability cards with inline icon/title alignment, clearer descriptions, and compact content-driven height.
- Simplified the footer to one linked “Designed & developed by KERLION” credit.


## [0.5.0] - 2026-12-18

- Added an accessibility review signal for images missing an `alt` attribute, while respecting empty alt text for decorative images and explicitly hidden/presentational images.
- Added Arabic localization, image summary counts, and regression tests.


## [0.4.0] - 2026-12-18

- Added informational checks for widgets outside detected `b:section` elements and sections without detected widgets.
- Added section relationship counts to the analysis summary and regression tests for nested and empty structures.


## [0.3.0] - Development

- Added informational review findings for relative `href`, `src`, and `poster` resource paths.
- Explicitly skips remote URLs, fragments, data URLs, and dynamic/template-like values; no network requests are made.
- Added Arabic localization and automated tests for local resource diagnostics.


## [0.2.0] - Development

- Improved XML source line mapping by tracking opening tags in document order and skipping comments, CDATA, and declarations.
- Corrected includable duplicate detection to respect widget scope; repeated names across different widgets are no longer flagged as duplicates.
- Added Arabic translations for analyzer findings.
- Added a built-in demo Blogger theme for first-time users.
- Removed remote Google Fonts loading to keep the tool fully local and reduce third-party requests.
- Expanded analyzer and UI smoke tests for the new behavior.


## [0.1.0] - Initial development release

- Added browser-based Blogger XML theme analyzer.
- Added widget and includable structure diagnostics.
- Added duplicate ID and include target checks.
- Added informational Blogger data-reference review signals.
- Added English and Arabic interfaces with RTL support.
- Added JSON and standalone HTML report export.
- Added Node.js built-in test scripts and GitHub Actions CI.
- Documented static-analysis scope and known limitations.
