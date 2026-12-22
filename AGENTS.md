# Repository Guidelines

## Project Structure & Module Organization

This repository currently contains only `instruction.md`, the Russian-language specification for **AI Forecast 2027**, a personalized New Year website. No application, tests, or tooling have been created yet.

Follow the specification's planned layout:

- `index.html`: entry point and personalized experience selected by `?user=demo`.
- `data/[user].json`: greetings, track metadata, photos, interactive settings, achievements, special blocks, and final video references. Include a working `data/demo.json`.
- `assets/images/`, `assets/audio/`, and `assets/video/`: media assets.

Keep styles and scripts in clearly named, focused files as the implementation grows. Preserve the documented JSON field names.

## Build, Test, and Development Commands

No package manifest, build scripts, test runner, or lint commands exist. Do not assume `npm install`, `npm test`, or `npm run build` is available.

Once implemented, open `index.html` directly in a browser and check `index.html?user=demo`. Direct-file operation is an explicit requirement; verify that data loading works in that mode. Also verify deployment under a GitHub Pages project subdirectory. Document any tooling introduced later and its exact commands.

## Coding Style & Naming Conventions

Use small, modular functions and comments only where the logic needs explanation. Deliver working behavior without placeholders. Until tooling establishes another convention, use two-space indentation in HTML, CSS, JavaScript, and JSON; use `camelCase` for JavaScript identifiers and lowercase, hyphenated asset filenames.

Use relative paths throughout, including JSON media references. Preserve UTF-8 Russian content and implement mobile-first layouts.

## Testing Guidelines

No testing framework or coverage threshold is configured. Manually verify name entry, demo personalization, missing-user handling, responsive layouts, media playback, global mute, and saved progress as those features are added. Check browser console errors and asset loading. Record validation steps in each pull request. If automated tests are introduced, document their location, naming convention, and execution command.

## Commit & Pull Request Guidelines

No Git metadata or commit history is available to establish conventions. Use concise, imperative commit subjects, such as `Add demo profile loading`. Keep changes focused. Pull requests should explain behavior changes, reference relevant specification sections or issues, list validation performed, and include screenshots for visible changes.

## Configuration & Privacy

Keep the site static and backend-free. GitHub Pages publishes bundled profiles and media publicly; include only content approved for publication and never commit secrets.
