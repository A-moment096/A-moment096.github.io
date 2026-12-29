# A Windows directory cannot represent both PF_Tutorial and pf_tutorial.
# Assemble a case-sensitive ZIP without changing the running site.
param([string]$Destination = "$PSScriptRoot/../.audit/astro-site.zip")
$ErrorActionPreference='Stop'
Add-Type -AssemblyName System.IO.Compression.FileSystem
$root=(Resolve-Path -LiteralPath "$PSScriptRoot/../dist").Path
$aliases=Get-Content -Raw -Encoding UTF8 "$PSScriptRoot/../legacy-case.json" | ConvertFrom-Json
$path=[IO.Path]::GetFullPath($Destination)
if ($path.StartsWith($root+[IO.Path]::DirectorySeparatorChar,[StringComparison]::OrdinalIgnoreCase)) {throw 'Output must be outside dist'}
[void][IO.Directory]::CreateDirectory([IO.Path]::GetDirectoryName($path))
$tmp=$path+'.'+[guid]::NewGuid()+'.tmp'
$zip=[IO.Compression.ZipFile]::Open($tmp,[IO.Compression.ZipArchiveMode]::Create)
$names=[Collections.Generic.HashSet[string]]::new([StringComparer]::Ordinal)
function Add-SiteEntry([string]$File,[string]$Name) {
 if ($names.Add($Name)) {
  [void][IO.Compression.ZipFileExtensions]::CreateEntryFromFile($zip,$File,$Name,[IO.Compression.CompressionLevel]::Fastest)
 }
}
try {
 foreach($file in Get-ChildItem -LiteralPath $root -Recurse -File -Force){
  Add-SiteEntry $file.FullName ($file.FullName.Substring($root.Length+1).Replace('\','/'))
 }
 foreach($alias in $aliases.PSObject.Properties){
  Add-SiteEntry (Join-Path $root $alias.Value) $alias.Name
 }
} finally { $zip.Dispose() }
Move-Item -LiteralPath $tmp -Destination $path -Force
$archive=[IO.Compression.ZipFile]::OpenRead($path)
try {
 $archive.Entries.FullName | Set-Content -LiteralPath ($path+'.paths.txt') -Encoding utf8
} finally { $archive.Dispose() }
Write-Output "$($names.Count) entries in $path"
