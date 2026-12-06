function ConvertTo-VmsText {
  [CmdletBinding()]param([Parameter(Mandatory)][string]$Text,[ValidateSet('standard','extended','strict','raw')][string]$Mode='extended')
  $cli=Join-Path $PSScriptRoot '..\cli\vms.js';$node=Get-Command node.exe -ErrorAction Stop; & $node.Source $cli 'translate' '--mode' $Mode $Text; if($LASTEXITCODE -ne 0){throw "VMS translation failed with exit code $LASTEXITCODE"}
}
function ConvertFrom-VmsText {
  [CmdletBinding()]param([Parameter(Mandatory)][string]$Text)
  $Text -replace '(?i)ALYX','3'
}
Export-ModuleMember -Function ConvertTo-VmsText,ConvertFrom-VmsText
