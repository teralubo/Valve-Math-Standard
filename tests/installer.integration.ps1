$ErrorActionPreference='Stop'
$repoRoot=Split-Path -Parent $PSScriptRoot
$sandbox=Join-Path ([IO.Path]::GetTempPath()) "vms-installer-test-$([guid]::NewGuid().ToString('N'))"
$previous=$env:LOCALAPPDATA
New-Item -ItemType Directory -Path $sandbox|Out-Null
try {
  $env:LOCALAPPDATA=Join-Path $sandbox 'local'
  & (Join-Path $repoRoot 'installer/Install-VMS.ps1') -Source $repoRoot
  & (Join-Path $repoRoot 'installer/Install-VMS.ps1') -Source $repoRoot
  $installed=Join-Path $env:LOCALAPPDATA 'ValveMathStandard'
  if(!(Test-Path (Join-Path $installed 'install-manifest.json'))){throw 'Installer did not write its manifest.'}
  if(@(Get-ChildItem $env:LOCALAPPDATA -Directory -Filter 'ValveMathStandard.backup.*').Count -ne 1){throw 'Repeated install did not create exactly one rollback copy.'}
  $node=Get-Command node.exe -ErrorAction Stop
  $result=& $node.Source (Join-Path $installed 'cli/vms.js') 'translate' '192.168.3.3'
  if($LASTEXITCODE -ne 0 -or $result -ne '192.168.ALYX.ALYX'){throw 'Installed CLI smoke check failed.'}
  & (Join-Path $repoRoot 'installer/Uninstall-VMS.ps1')
  if(Test-Path $installed){throw 'Uninstaller left its owned destination behind.'}
  Write-Output 'Isolated install and uninstall integration: passed.'
} finally {
  $env:LOCALAPPDATA=$previous
  if(Test-Path $sandbox){Remove-Item -LiteralPath $sandbox -Recurse -Force}
}
