[CmdletBinding(SupportsShouldProcess=$true)] param([switch]$DryRun,[switch]$SystemWide,[string]$Source=(Split-Path -Parent $PSScriptRoot))
$ErrorActionPreference='Stop'
if($SystemWide){throw 'System-wide install is intentionally unsupported in this release; no administrator changes are made.'}
if($env:OS -ne 'Windows_NT'){throw 'VMS Windows adapters require Windows.'}
$arch=[System.Runtime.InteropServices.RuntimeInformation]::OSArchitecture.ToString()
if($arch -ne 'X64'){throw "Unsupported architecture: $arch"}
$dest=Join-Path $env:LOCALAPPDATA 'ValveMathStandard'
$manifest=Join-Path $dest 'install-manifest.json'
$components=@('cli','core','configuration-center','dictionaries','browsers','package.json')
$backup=$null
if((Test-Path $dest) -and !(Test-Path $manifest)){throw "Refusing to overwrite an unowned destination: $dest"}
if(Test-Path $manifest){$existing=Get-Content -Raw $manifest|ConvertFrom-Json;if($existing.scope -ne 'CurrentUser'){throw 'Existing install manifest has an unexpected scope.'};$backup="$dest.backup.$(Get-Date -Format yyyyMMddHHmmssfff)"}
$plan=[ordered]@{schemaVersion=1;installedAt=(Get-Date).ToUniversalTime().ToString('o');scope='CurrentUser';source=(Resolve-Path $Source).Path;components=$components;backup=$backup}
Write-Output "OS: $([System.Environment]::OSVersion.VersionString) / $arch"
Write-Output "Destination: $dest"
Write-Output 'Shells detected:'
foreach($name in @('powershell','pwsh','cmd','bash','zsh','fish','wsl','wt')){$found=Get-Command $name -ErrorAction SilentlyContinue;if($found){Write-Output " - $name : $($found.Source)"}}
if($DryRun){Write-Output 'Dry run: no files changed.';return}
if($PSCmdlet.ShouldProcess($dest,'Install VMS user files')){
  $staging="$dest.installing.$([guid]::NewGuid().ToString('N'))"
  try {
    New-Item -ItemType Directory -Force -Path $staging | Out-Null
    foreach($component in $components){$from=Join-Path $Source $component;if(Test-Path $from){Copy-Item -Path $from -Destination $staging -Recurse -Force}}
    $plan | ConvertTo-Json -Depth 8 | Set-Content -Encoding UTF8 (Join-Path $staging 'install-manifest.json')
    if($backup){Move-Item -LiteralPath $dest -Destination $backup}
    Move-Item -LiteralPath $staging -Destination $dest
    Write-Output 'VMS files installed for the current user. Add the cli folder to PATH manually if desired.'
  } catch {
    if((Test-Path $backup) -and !(Test-Path $dest)){Move-Item -LiteralPath $backup -Destination $dest}
    if(Test-Path $staging){Remove-Item -LiteralPath $staging -Recurse -Force}
    throw
  }
}
