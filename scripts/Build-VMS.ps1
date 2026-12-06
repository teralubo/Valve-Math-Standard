[CmdletBinding()]param([switch]$SkipTests)
$ErrorActionPreference='Stop';$root=Split-Path -Parent $PSScriptRoot;$art=Join-Path $root 'artifacts';New-Item -ItemType Directory -Force $art|Out-Null
Push-Location $root
try {
  node.exe scripts/generate-dictionary.js;if($LASTEXITCODE -ne 0){throw 'Dictionary generation failed'}
  if(!$SkipTests){$testOutput=& node.exe --test tests/*.test.js 2>&1;$testExit=$LASTEXITCODE;$testOutput|Set-Content (Join-Path $art 'test-report.txt');$testOutput;if($testExit -ne 0){throw 'Tests failed'};$integrationOutput=& (Join-Path $root 'tests/installer.integration.ps1') 2>&1;$integrationSucceeded=$?;$integrationOutput|Add-Content (Join-Path $art 'test-report.txt');$integrationOutput;if(!$integrationSucceeded){throw 'Installer integration test failed'};node.exe scripts/gaben-compliance.js;if($LASTEXITCODE -ne 0){throw 'Compliance check failed'};node.exe benchmarks/engine.bench.js|Set-Content (Join-Path $art 'benchmark-report.json')}
  node scripts/build.js;if($LASTEXITCODE -ne 0){throw 'Portable build failed'}
  foreach($name in @('chromium','gecko')){$src=Join-Path $root "browsers\$name";$dest=Join-Path $art "VMS-$name";if(Test-Path $dest){Remove-Item $dest -Recurse -Force};New-Item -ItemType Directory $dest|Out-Null;Copy-Item (Join-Path $src '*') $dest -Recurse;New-Item -ItemType Directory (Join-Path $dest 'shared')|Out-Null;Copy-Item (Join-Path $root 'browsers\shared\*') (Join-Path $dest 'shared') -Recurse;Compress-Archive -Path (Join-Path $dest '*') -DestinationPath (Join-Path $art "VMS-$name.zip") -Force}
  Compress-Archive -Path (Join-Path $art 'PortableCLI') -DestinationPath (Join-Path $art 'VMS-PortableCLI.zip') -Force
  $sourceItems=Get-ChildItem $root -Force|Where-Object{$_.Name -notin @('.git','artifacts','node_modules')}|ForEach-Object{$_.FullName}
  Compress-Archive -Path $sourceItems -DestinationPath (Join-Path $art 'ValveMathStandard-Source.zip') -Force
  $release=Join-Path $art 'ValveMathStandard-Release';if(Test-Path $release){Remove-Item -LiteralPath $release -Recurse -Force};New-Item -ItemType Directory $release|Out-Null
  foreach($file in @('VMS-PortableCLI.zip','VMS-chromium.zip','VMS-gecko.zip','ValveMathStandard-Source.zip','test-report.txt','benchmark-report.json','BUILD-NOTES.txt')){Copy-Item (Join-Path $art $file) $release}
  Compress-Archive -Path (Join-Path $release '*') -DestinationPath (Join-Path $art 'ValveMathStandard-Release.zip') -Force
  Write-Output "Artifacts staged in $art"
} finally {Pop-Location}
