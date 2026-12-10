# Saves the TURN key copied to the clipboard as a secret of the FLUX Racing room server (flux-racing-api).
# Copy the value with its copy button in Cloudflare (Realtime > TURN Server), then run:
#   .\cloudflare\set-turn-secret.ps1 id      (the Turn Token ID, 32 characters)
#   .\cloudflare\set-turn-secret.ps1 token   (the API Token, longer than the ID)
# The value is never printed: only its length is shown.
param([Parameter(Mandatory = $true)][ValidateSet('id', 'token')][string]$What)

$value = (Get-Clipboard -Raw)
if ($null -eq $value) { $value = '' }
$value = $value.Trim()
if ($value.Length -eq 0) {
    # Nothing on the clipboard: paste it here instead (Ctrl+V or right click); the input stays hidden
    $secure = Read-Host -AsSecureString 'Pega aqui el valor (Ctrl+V o clic derecho) y pulsa Enter; no se vera'
    $value = [Runtime.InteropServices.Marshal]::PtrToStringBSTR([Runtime.InteropServices.Marshal]::SecureStringToBSTR($secure)).Trim()
}
$name = if ($What -eq 'id') { 'TURN_KEY_ID' } else { 'TURN_KEY_API_TOKEN' }
$ok = if ($What -eq 'id') { $value.Length -eq 32 } else { $value.Length -gt 32 -and $value.Length -le 300 }
$expected = if ($What -eq 'id') { '32' } else { 'mas de 32' }

if (-not $ok) {
    Write-Host "El portapapeles tiene $($value.Length) caracteres y se esperaban $expected. No se ha guardado nada." -ForegroundColor Red
    if ($What -eq 'token' -and $value.Length -eq 32) { Write-Host 'Parece el Turn Token ID: copia el API Token (la caja de abajo, mas larga).' -ForegroundColor Yellow }
    exit 1
}
if ($value -notmatch '^[A-Za-z0-9_.=+/-]+$') {
    Write-Host 'El portapapeles tiene caracteres que no parecen de una clave (espacios o saltos de linea en medio). No se ha guardado nada.' -ForegroundColor Red
    exit 1
}

Push-Location (Split-Path $PSScriptRoot -Parent)
try {
    $value | npx.cmd wrangler secret put $name --config cloudflare/flux-api.wrangler.jsonc
} finally {
    Pop-Location
}
Set-Clipboard -Value ' '
Write-Host "Guardado $name ($($value.Length) caracteres). Portapapeles vaciado." -ForegroundColor Green
