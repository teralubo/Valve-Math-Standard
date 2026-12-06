[CmdletBinding(SupportsShouldProcess=$true)] param([switch]$DryRun)
$ErrorActionPreference='Stop';$dest=Join-Path $env:LOCALAPPDATA 'ValveMathStandard';$manifest=Join-Path $dest 'install-manifest.json'
if(!(Test-Path $manifest)){Write-Output 'No VMS install manifest found.';return}
$data=Get-Content -Raw $manifest|ConvertFrom-Json
if($data.scope -ne 'CurrentUser'){throw 'Refusing to remove files not marked as a current-user install.'}
if(@($data.components|Where-Object{$_ -notin @('cli','core','configuration-center','dictionaries','browsers','package.json')}).Count -gt 0){throw 'Manifest contains an unrecognized component; no files were removed.'}
if($DryRun){Write-Output "Dry run: would remove $dest";return}
if($PSCmdlet.ShouldProcess($dest,'Remove VMS-owned files')){foreach($component in $data.components){$target=Join-Path $dest $component;if(Test-Path $target){Remove-Item -LiteralPath $target -Recurse -Force}};Remove-Item -LiteralPath $manifest -Force;if(!(Get-ChildItem -LiteralPath $dest -Force)){Remove-Item -LiteralPath $dest -Force};if($data.backup){Write-Output "A prior VMS copy is preserved at $($data.backup) for manual rollback."};Write-Output 'VMS-owned files removed.'}
