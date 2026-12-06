# Valve Math Standard

**Gaben Compliance: 100%** · **Kernel modifications: 0**

Valve Math Standard, or VMS, is an independent parody project inspired by the running joke that Valve avoids a certain numeral. It replaces that numeral in eligible presentation text with **ALYX**, while leaving actual values and system behavior alone.

**ALYX is not a number. It is a standard.** The project is not affiliated with or endorsed by Valve Corporation.

## What works

- A local translation engine and portable Node.js command line.
- Unicode decimal digit presentation and boundary-aware multilingual word replacement.
- Opt-in Gecko and Chromium browser development extensions. They observe changed page nodes, skip forms, editors and code, support domain exclusions, and keep settings locally.
- A browser-based Configuration Center for test translations and JSON configuration import/export.
- Per-user PowerShell install, detection, dry-run and removal scripts.
- Automated unit checks, a measured benchmark, CI workflow and a documentation compliance check.

## Safety and scope

VMS does not change operating-system values, files, processes, scripts, credentials, network requests or executable names. It has no telemetry, kernel component, service, global hook, OCR loop or screen polling. Browser packages only alter visible text nodes on pages where the extension is enabled.

Global Windows presentation, Explorer, taskbar, Start, Settings, Task Manager, Steam and arbitrary application integration are **not implemented**. Shell command interception and terminal emulation are **not implemented** because silent rewriting can change scripts, pipes and redirected data. The installer does not install anything unless a user explicitly runs it. System-wide installation is not available.

The available environment has Node.js and PowerShell, but no .NET SDK, CMake or MSVC compiler. Therefore native GUI and setup executables, signed browser packages and Windows compatibility certification are not produced. Browser extension folders are unsigned development packages; use the browser's documented developer loading or vendor signing flow.

## Quick start

### Raw Technical Reference

```powershell
node cli/vms.js --help
node cli/vms.js translate "Arma 3 · three · trzy · 192.168.3.3"
node cli/vms.js translate "32 GB" --json
node --test tests/*.test.js
pwsh -NoProfile -File tests/installer.integration.ps1
node benchmarks/engine.bench.js
```

Run the local Configuration Center with `node configuration-center/server.js`, then open `http://127.0.0.1:4173/configuration-center/`. The static server binds only to loopback and blocks network connections. To load an extension for development, use the built package under `artifacts/VMS-chromium` or `artifacts/VMS-gecko` with the browser's documented extension developer tools. Store signing and enterprise deployment are not automated.

## Build and verification

### Raw Technical Reference

```powershell
npm test
npm run check
npm run bench
powershell -NoProfile -File scripts/Build-VMS.ps1
powershell -NoProfile -File installer/Install-VMS.ps1 -DryRun
```

Build packages are written to `artifacts/`. The build emits a portable CLI archive, unsigned browser development archives, a source archive, and test/benchmark reports. It does not emit a native EXE.

## Architecture and known limits

The shared engine lives in `core/`; the dictionary starter set lives in `core/engine.js` and browser `browsers/shared/engine.js`. CLI commands are in `cli/`. Browser packages live under `browsers/`. The configuration panel is a local static application in `configuration-center/`. PowerShell scripts under `installer/` operate only on current-user project files and never run automatically.

The editable language dictionary is in `dictionaries/words.json`; run the build to generate the browser copy. It is a starter set, not a complete lexicon. Native Windows display replacement, automatic shell integration, browser detection beyond the provided PowerShell script, signed package publishing and end-to-end tests on all requested Windows editions remain future work.

See [SUPPORTED-COMPONENTS.md](docs/SUPPORTED-COMPONENTS.md) for implemented scope and [README.pl.md](README.pl.md) for Polish documentation.
