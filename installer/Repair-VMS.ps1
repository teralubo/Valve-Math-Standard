[CmdletBinding()] param([switch]$DryRun)
$install=Join-Path $PSScriptRoot 'Install-VMS.ps1'
& $install -DryRun:$DryRun
