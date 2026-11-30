# Undersong: compile every extra language that is installed (TOOLCHAIN_REGISTRY.md has the paths).
#   powershell -ExecutionPolicy Bypass -File tools/build_wasm.ps1 [-NoParity]
# Each language DELETES its old output first, so a failure can never ship a stale module: a module that did not
# build this run is absent from live/polyitch/modules.json, the page never asks for it, and its JS twin plays.
# Prints BUILT / skip / FAILED per language. Rust (the heavy compile) runs through gentle.py with --release.
# Then tools/parity.mjs runs every module against its twin at scale and drops any that differ from modules.json.
param([switch]$NoParity)
$ErrorActionPreference = 'Continue'
$root   = Split-Path -Parent $PSScriptRoot
$out    = Join-Path $root 'live\polyitch'
$tc     = 'D:\toolchains'
$stage  = Join-Path $root 'tools\_stage'
$gentle = 'D:\dps phaser projects\tools\gentle.py'
$env:ZIG_GLOBAL_CACHE_DIR = Join-Path $stage 'zig-cache'
function Ensure($d) { if (-not (Test-Path $d)) { New-Item -ItemType Directory -Force -Path $d | Out-Null } }
Ensure $out; Ensure $stage; Ensure $env:ZIG_GLOBAL_CACHE_DIR
function Size($p) { if (Test-Path $p) { '{0:N1} KB' -f ((Get-Item $p).Length / 1KB) } else { 'missing' } }
function Show($lines) { foreach ($l in @($lines)) { if ($null -ne $l -and "$l".Trim() -ne '') { Write-Host ('      ' + "$l") } } }
$built = New-Object System.Collections.ArrayList
$tally = [ordered]@{}

# Build one language: delete its output, run the body, then BUILT only if the output exists and is non-empty.
function Try-Build($lang, $rel, [scriptblock]$body) {
  $file = Join-Path $out $rel
  if (Test-Path $file) { Remove-Item -Force $file }
  Ensure (Split-Path -Parent $file)
  try { & $body $file } catch {
    if (Test-Path $file) { Remove-Item -Force $file }
    Write-Host ("  FAILED {0,-15} {1}" -f $lang, $_.Exception.Message); $script:tally[$lang] = 'FAILED'; return
  }
  if ((Test-Path $file) -and (Get-Item $file).Length -gt 0) {
    Write-Host ("  BUILT  {0,-15} {1}  {2}" -f $lang, $rel.Replace('\', '/'), (Size $file))
    [void]$script:built.Add($rel.Replace('\', '/')); $script:tally[$lang] = 'BUILT'
  } else {
    Write-Host ("  FAILED {0,-15} no output" -f $lang); $script:tally[$lang] = 'FAILED'
  }
}
function Skip($lang, $why) { Write-Host ("  skip   {0,-15} {1}" -f $lang, $why); $script:tally[$lang] = 'skip' }
function Check($what) { if ($LASTEXITCODE -ne 0) { throw "$what exit $LASTEXITCODE" } }

Write-Host 'POLYITCH BUILD -- UNDERSONG'
Write-Host ('=' * 72)

$clang   = 'C:\Program Files\LLVM\bin\clang.exe'
$clangxx = 'C:\Program Files\LLVM\bin\clang++.exe'
$cflags  = @('--target=wasm32', '-O2', '-nostdlib', '-ffreestanding', '-Wall', '-Werror', '-Wl,--no-entry', '-Wl,--export-dynamic', '-Wl,--strip-all')

# C: carve (c/undersong_kernel.c)
if (Test-Path $clang) { Try-Build 'C' 'pkg-c\undersong_kernel.wasm' { param($f)
  Show (& $clang @cflags '-std=c11' '-fno-builtin' '-o' $f (Join-Path $root 'c\undersong_kernel.c') 2>&1); Check 'clang' } } else { Skip 'C' 'clang not found' }

# Zig: makeRng (zig/seed.zig)
$zig = Join-Path $tc 'zig\zig.exe'
if (Test-Path $zig) { Try-Build 'Zig' 'pkg-zig\seed.wasm' { param($f)
  Push-Location $stage
  try { Show (& $zig build-exe (Join-Path $root 'zig\seed.zig') -target wasm32-freestanding -O ReleaseSmall -fno-entry -rdynamic '-femit-bin=seed.wasm' 2>&1); Check 'zig' } finally { Pop-Location }
  Move-Item -Force (Join-Path $stage 'seed.wasm') $f } } else { Skip 'Zig' 'zig not found' }

# WAT: attune (kernels/attune.wat), by hand
$wat2wasm = Join-Path $tc 'wabt\wabt-1.0.41\bin\wat2wasm.exe'
if (-not (Test-Path $wat2wasm)) { $w = Get-ChildItem (Join-Path $tc 'wabt') -Recurse -Filter wat2wasm.exe -ErrorAction SilentlyContinue | Select-Object -First 1; if ($w) { $wat2wasm = $w.FullName } }
if (Test-Path $wat2wasm) { Try-Build 'WAT' 'pkg-wat\attune.wasm' { param($f)
  Show (& $wat2wasm (Join-Path $root 'kernels\attune.wat') '-o' $f 2>&1); Check 'wat2wasm' } } else { Skip 'WAT' 'wat2wasm not found' }

# Rust: fov (rust/), the heavy one: through gentle --release, retried while another job holds the lock (code 9)
$cargo = Join-Path $env:USERPROFILE '.cargo\bin\cargo.exe'
if (Test-Path $cargo) { Try-Build 'Rust' 'pkg-rust\fov.wasm' { param($f)
  $tdir = Join-Path $stage 'rust-target'
  $cargoArgs = @('build', '--release', '--quiet', '--target', 'wasm32-unknown-unknown', '--manifest-path', (Join-Path $root 'rust\Cargo.toml'), '--target-dir', $tdir)
  $code = 1
  for ($try = 1; $try -le 4; $try++) {
    if (Test-Path $gentle) { Show (& python $gentle run --preset encode --release -- $cargo @cargoArgs 2>&1) } else { Show (& $cargo @cargoArgs 2>&1) }
    $code = $LASTEXITCODE
    if ($code -ne 9) { break }
    Write-Host '      gentle refused (lock held): waiting 45 s and retrying'; Start-Sleep -Seconds 45
  }
  if ($code -ne 0) { throw "cargo (via gentle) exit $code" }
  Copy-Item -Force (Join-Path $tdir 'wasm32-unknown-unknown\release\undersong_fov.wasm') $f } } else { Skip 'Rust' 'cargo not found' }

# AssemblyScript: flow (assembly/index.ts, asconfig.json). A project-local asc first, else the global one.
$ascJs = Join-Path $root 'node_modules\assemblyscript\bin\asc.js'
if (-not (Test-Path $ascJs)) { $ascJs = Join-Path $env:APPDATA 'npm\node_modules\assemblyscript\bin\asc.js' }
if (Test-Path $ascJs) { Try-Build 'AssemblyScript' 'pkg-as\flow.wasm' { param($f)
  Push-Location $root
  try { Show (& node $ascJs 'assembly/index.ts' --config asconfig.json --target release -o $f 2>&1); Check 'asc' } finally { Pop-Location } } } else { Skip 'AssemblyScript' 'asc not found' }

# Go (TinyGo, wasm-unknown: no imports): pickSyllables (go/main.go)
$tinygo = Join-Path $tc 'tinygo\bin\tinygo.exe'
if (Test-Path $tinygo) { Try-Build 'Go (TinyGo)' 'pkg-go\syllables.wasm' { param($f)
  $env:GOROOT = Join-Path $tc 'go'; $env:TINYGOROOT = Join-Path $tc 'tinygo'; $env:GOCACHE = Join-Path $stage 'go-cache'
  $env:PATH = (Join-Path $tc 'go\bin') + ';' + $env:PATH
  Push-Location (Join-Path $root 'go')
  try { Show (& $tinygo build -o $f -target=wasm-unknown -no-debug -opt=z -panic=trap main.go 2>&1); Check 'tinygo' } finally { Pop-Location } } } else { Skip 'Go (TinyGo)' 'tinygo not found' }

# D (ldc2 -betterC, CTFE): consonance (d/consonance.d)
$ldc = Join-Path $tc 'ldc2-1.42.0-windows-x64\bin\ldc2.exe'
if (Test-Path $ldc) { Try-Build 'D' 'pkg-d\consonance.wasm' { param($f)
  Push-Location $stage
  try { Show (& $ldc '-mtriple=wasm32-unknown-unknown-wasm' -betterC -O3 '-L--no-entry' '-L--export-dynamic' '-L--strip-all' (Join-Path $root 'd\consonance.d') ('-of=' + $f) 2>&1); Check 'ldc2' } finally { Pop-Location } } } else { Skip 'D' 'ldc2 not found' }

# Grain: price (grain/price.gr). Grain writes NOTHING to an absolute -o path with spaces: compile in place, then
# wasm-opt -Oz into live, then remove the in-place file.
$grain = Join-Path $tc 'grain\bin\grain.exe'
$wopt  = Join-Path $tc 'binaryen\binaryen-version_131\bin\wasm-opt.exe'
if (Test-Path $grain) { Try-Build 'Grain' 'pkg-grain\price.wasm' { param($f)
  $src = Join-Path $root 'grain\price.wasm'
  if (Test-Path $src) { Remove-Item -Force $src }
  Push-Location (Join-Path $root 'grain')
  try { Show (& $grain compile price.gr -o price.wasm 2>&1); Check 'grain' } finally { Pop-Location }
  if (-not (Test-Path $src)) { throw 'grain wrote no price.wasm' }
  if (Test-Path $wopt) { Show (& $wopt $src -Oz --enable-tail-call --enable-bulk-memory --enable-multivalue --enable-sign-ext --enable-mutable-globals --enable-nontrapping-float-to-int -o $f 2>&1) }
  if (-not (Test-Path $f)) { Copy-Item $src $f }
  Remove-Item -Force $src } } else { Skip 'Grain' 'grain not found' }

# Odin (#soa): stepMotes (odin/motes.odin)
$odin = Join-Path $tc 'odin\dist\odin.exe'
if (Test-Path $odin) { Try-Build 'Odin' 'pkg-odin\motes.wasm' { param($f)
  Show (& $odin build (Join-Path $root 'odin') -target:freestanding_wasm32 -no-entry-point -o:speed ('-out:' + $f) 2>&1); Check 'odin' } } else { Skip 'Odin' 'odin not found' }

# C++ (clang++, freestanding wasm32, no exceptions / RTTI / library): planChambers (cpp/chambers.cpp)
if (Test-Path $clangxx) { Try-Build 'C++' 'pkg-cpp\chambers.wasm' { param($f)
  Show (& $clangxx @cflags '-std=c++17' '-fno-exceptions' '-fno-rtti' '-o' $f (Join-Path $root 'cpp\chambers.cpp') 2>&1); Check 'clang++' } } else { Skip 'C++' 'clang++ not found' }

# Malbolge: tools/gen_malbolge.py WRITES and verifies malbolge/word.mal (it prints the twin's '27'); our C VM
# (malbolge/vm.c) runs it in the page. Both files ship together or neither does.
$wordOut = Join-Path $out 'pkg-malbolge\word.mal'
if (Test-Path $clang) { Try-Build 'Malbolge' 'pkg-malbolge\vm.wasm' { param($f)
  if (Test-Path $wordOut) { Remove-Item -Force $wordOut }
  Show (& python (Join-Path $root 'tools\gen_malbolge.py') --selftest 2>&1); Check 'gen_malbolge'
  if (-not (Test-Path $wordOut)) { throw 'gen_malbolge wrote no word.mal' }
  Show (& $clang @cflags '-std=c11' '-fno-builtin' '-o' $f (Join-Path $root 'malbolge\vm.c') 2>&1); Check 'clang (malbolge vm)' } } else { Skip 'Malbolge' 'clang not found' }
if ($tally['Malbolge'] -eq 'BUILT') { [void]$built.Add('pkg-malbolge/word.mal') } elseif (Test-Path $wordOut) { Remove-Item -Force $wordOut }

# C#: the .NET browser-wasm workload would install on C:. Not allowed (MUST 11); no C# job in this game.
Skip 'C#' 'browser-wasm would install on C: (MUST 11); not attempted'

# no compiler leavings in the web root (POLYGLOT_ITCH_PLAYBOOK gate 3)
Get-ChildItem $out -Recurse -Include *.o, *.obj, *.pdb, *.wasm.o, *.map -ErrorAction SilentlyContinue | Remove-Item -Force
# the list the page reads before asking for any module: only what built THIS run
$mods = @($built | Sort-Object)
$json = if ($mods.Count -eq 0) { '[]' } else { ConvertTo-Json -InputObject @($mods) -Compress }
[System.IO.File]::WriteAllText((Join-Path $out 'modules.json'), $json, (New-Object System.Text.UTF8Encoding($false)))
Write-Host ('=' * 72)
$nb = @($tally.Values | Where-Object { $_ -eq 'BUILT' }).Count
Write-Host ("  modules.json  {0} files  ({1} languages BUILT, {2} FAILED, {3} skipped)" -f $mods.Count, $nb, @($tally.Values | Where-Object { $_ -eq 'FAILED' }).Count, @($tally.Values | Where-Object { $_ -eq 'skip' }).Count)

if (-not $NoParity) {
  Write-Host ''
  & node (Join-Path $root 'tools\parity.mjs') --prune
  $p = $LASTEXITCODE
  if ($p -ne 0) { Write-Host "  PARITY exit $p (any module that differed was removed from modules.json)"; exit $p }
}
