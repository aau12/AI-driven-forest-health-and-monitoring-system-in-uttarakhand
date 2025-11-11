# Fix import statements by removing version numbers
$files = Get-ChildItem -Path "src\components\ui" -Filter "*.tsx"
foreach ($file in $files) {
    $content = Get-Content $file.FullName -Raw
    $content = $content -replace '@[0-9]+\.[0-9]+\.[0-9]+', ''
    Set-Content -Path $file.FullName -Value $content
}
Write-Host "Fixed import statements in UI components"
