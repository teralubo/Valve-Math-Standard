# Supported components

## Working in this release

- Cross-platform JavaScript translation engine and command line.
- Unicode decimal digit replacement for common scripts, plus an extensible word dictionary in `dictionaries/words.json`.
- Gecko and Chromium source extension packages with local settings, mutation handling, domain exclusions and protected-field exclusions.
- Browser-local configuration center with import, export, settings and translation preview.
- Current-user PowerShell install, detection, dry run and manifest based uninstall scripts.

CLI mode names are text-processing presets only. The shell preset is an explicit CLI translation mode, not shell interception. Developer mode uses numeric presentation replacement and does not discover or filter programming applications.

## Not implemented

- Native Windows overlay for Explorer, taskbar, Start, Settings, Task Manager, Steam or arbitrary Win32/WPF/WinUI applications.
- Transparent shell input rewriting, ConPTY terminal frontend or shell adapters. These would alter command semantics, scripts, pipes or redirected bytes without a stronger, tested boundary.
- WPF Configuration Center, native setup executable, signed XPI/CRX, automatic browser deployment, system-wide installation, or Windows Server integration tests.
- Windows compatibility certification for the requested OS releases.

Browser extensions are unsigned development packages. Browser vendors may require signing for normal installation. Chromium store or managed policy installation is not automated. Firefox policy installation is not automated.
