param(
  [Parameter(Mandatory = $true)]
  [string]$ZipPath,

  [Parameter(Mandatory = $true)]
  [string]$OutPath
)

Add-Type -AssemblyName System.IO.Compression.FileSystem

$slugMap = @{
  abs = "abs"
  adductors = "adductors"
  ankles = "ankles"
  biceps = "biceps"
  calves = "calves"
  chest = "chest"
  deltoids = "deltoids"
  feet = "feet"
  forearm = "forearm"
  gluteal = "gluteal"
  hamstring = "hamstring"
  hands = "hands"
  hair = "hair"
  head = "head"
  knees = "knees"
  lowerBack = "lower-back"
  neck = "neck"
  obliques = "obliques"
  quadriceps = "quadriceps"
  tibialis = "tibialis"
  trapezius = "trapezius"
  triceps = "triceps"
  upperBack = "upper-back"
  rotatorCuff = "rotator-cuff"
  hipFlexors = "hip-flexors"
  serratus = "serratus"
  rhomboids = "rhomboids"
  upperChest = "upper-chest"
  lowerChest = "lower-chest"
  innerQuad = "inner-quad"
  outerQuad = "outer-quad"
  upperAbs = "upper-abs"
  lowerAbs = "lower-abs"
  frontDeltoid = "front-deltoid"
  rearDeltoid = "rear-deltoid"
  upperTrapezius = "upper-trapezius"
  lowerTrapezius = "lower-trapezius"
}

$sourceFiles = @(
  @{ key = "femaleFront"; entry = "MuscleMap-main/Sources/MuscleMap/Data/FemaleFrontPaths.swift"; gender = "female"; view = "front"; viewBox = "0 0 650 1450" },
  @{ key = "femaleBack"; entry = "MuscleMap-main/Sources/MuscleMap/Data/FemaleBackPaths.swift"; gender = "female"; view = "back"; viewBox = "823 0 650 1450" },
  @{ key = "maleFront"; entry = "MuscleMap-main/Sources/MuscleMap/Data/MaleFrontPaths.swift"; gender = "male"; view = "front"; viewBox = "0 95 727 1280" },
  @{ key = "maleBack"; entry = "MuscleMap-main/Sources/MuscleMap/Data/MaleBackPaths.swift"; gender = "male"; view = "back"; viewBox = "718 95 727 1280" }
)

function Read-ZipEntryText($zip, [string]$entryName) {
  $entry = $zip.GetEntry($entryName)
  if ($null -eq $entry) {
    throw "Missing zip entry: $entryName"
  }

  $reader = [System.IO.StreamReader]::new($entry.Open())
  try {
    return $reader.ReadToEnd()
  }
  finally {
    $reader.Dispose()
  }
}

function Get-BalancedCalls([string]$text, [string]$needle) {
  $calls = [System.Collections.Generic.List[string]]::new()
  $index = 0

  while ($true) {
    $start = $text.IndexOf($needle, $index, [System.StringComparison]::Ordinal)
    if ($start -lt 0) {
      break
    }

    $position = $start + $needle.Length
    $depth = 1
    $inString = $false
    $escaped = $false

    while ($position -lt $text.Length -and $depth -gt 0) {
      $char = $text[$position]

      if ($inString) {
        if ($escaped) {
          $escaped = $false
        }
        elseif ($char -eq "\") {
          $escaped = $true
        }
        elseif ($char -eq '"') {
          $inString = $false
        }
      }
      else {
        if ($char -eq '"') {
          $inString = $true
        }
        elseif ($char -eq '(') {
          $depth++
        }
        elseif ($char -eq ')') {
          $depth--
        }
      }

      $position++
    }

    $calls.Add($text.Substring($start, $position - $start))
    $index = $position
  }

  return $calls
}

function Get-StringArray([string]$call, [string]$label) {
  $match = [regex]::Match($call, "$label\s*:\s*\[(.*?)\]", [System.Text.RegularExpressions.RegexOptions]::Singleline)
  $items = [System.Collections.Generic.List[string]]::new()

  if (!$match.Success) {
    return $items
  }

  foreach ($stringMatch in [regex]::Matches($match.Groups[1].Value, '"((?:[^"\\]|\\.)*)"')) {
    $items.Add($stringMatch.Groups[1].Value)
  }

  return $items
}

function Add-Regions($regions, [string]$slug, [string]$side, $paths, [string]$sourceKey) {
  $pathIndex = 0
  foreach ($path in $paths) {
    $escapedPath = $path.Replace("\", "\\").Replace('"', '\"')
    $id = "$sourceKey-$slug-$side-$pathIndex"
    $regions.Add("  { d: `"$escapedPath`", id: `"$id`", muscle: `"$slug`", side: `"$side`" }")
    $pathIndex++
  }
}

$zip = [System.IO.Compression.ZipFile]::OpenRead($ZipPath)
try {
  $sets = @{}

  foreach ($source in $sourceFiles) {
    $text = Read-ZipEntryText $zip $source.entry
    $calls = Get-BalancedCalls $text "BodyPartPathData("
    $regions = [System.Collections.Generic.List[string]]::new()

    foreach ($call in $calls) {
      $slugMatch = [regex]::Match($call, 'slug:\s*\.([A-Za-z][A-Za-z0-9]*)')
      if (!$slugMatch.Success) {
        continue
      }

      $swiftSlug = $slugMatch.Groups[1].Value
      $slug = $slugMap[$swiftSlug]

      if ([string]::IsNullOrWhiteSpace($slug)) {
        throw "No slug mapping for .$swiftSlug"
      }

      Add-Regions $regions $slug "both" (Get-StringArray $call "common") $source.key
      Add-Regions $regions $slug "left" (Get-StringArray $call "left") $source.key
      Add-Regions $regions $slug "right" (Get-StringArray $call "right") $source.key
    }

    $sets[$source.key] = @{
      gender = $source.gender
      view = $source.view
      viewBox = $source.viewBox
      regions = $regions
    }
  }
}
finally {
  $zip.Dispose()
}

$output = [System.Collections.Generic.List[string]]::new()
$output.Add('import type { BodyMapGender, BodyMapView, MuscleKey, MuscleSide } from "@/lib/fitnessRealmData";')
$output.Add("")
$output.Add('export type FitnessMuscleMapBodyPartKey = MuscleKey | "hair";')
$output.Add("")
$output.Add("export type FitnessMuscleMapRegion = {")
$output.Add("  d: string;")
$output.Add("  id: string;")
$output.Add("  muscle: FitnessMuscleMapBodyPartKey;")
$output.Add("  side: MuscleSide;")
$output.Add("};")
$output.Add("")
$output.Add("export type FitnessMuscleMapPathSet = {")
$output.Add("  regions: FitnessMuscleMapRegion[];")
$output.Add("  viewBox: string;")
$output.Add("};")
$output.Add("")

foreach ($source in $sourceFiles) {
  $set = $sets[$source.key]
  $output.Add("const $($source.key)Regions: FitnessMuscleMapRegion[] = [")
  foreach ($line in $set.regions) {
    $output.Add("$line,")
  }
  $output.Add("];")
  $output.Add("")
}

$output.Add("const pathSets: Record<BodyMapGender, Record<BodyMapView, FitnessMuscleMapPathSet>> = {")
$output.Add("  female: {")
$output.Add("    back: { regions: femaleBackRegions, viewBox: `"823 0 650 1450`" },")
$output.Add("    front: { regions: femaleFrontRegions, viewBox: `"0 0 650 1450`" },")
$output.Add("  },")
$output.Add("  male: {")
$output.Add("    back: { regions: maleBackRegions, viewBox: `"718 95 727 1280`" },")
$output.Add("    front: { regions: maleFrontRegions, viewBox: `"0 95 727 1280`" },")
$output.Add("  },")
$output.Add("};")
$output.Add("")
$output.Add("export function getFitnessMuscleMapPathSet(gender: BodyMapGender, view: BodyMapView): FitnessMuscleMapPathSet {")
$output.Add("  return pathSets[gender]?.[view] ?? pathSets.female.front;")
$output.Add("}")

$utf8NoBom = [System.Text.UTF8Encoding]::new($false)
[System.IO.File]::WriteAllText($OutPath, ($output -join [Environment]::NewLine), $utf8NoBom)
