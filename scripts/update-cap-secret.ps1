<#
.SYNOPSIS
Stores a new Cap secret in Infisical. Coolify reads it from there on the next deployment.

.DESCRIPTION
Run this after resetting the secret of the site key in the Cap dashboard.
The secret is checked against Cap first, so a typo never reaches the site.
Use -WhatIf to only run the check.

.EXAMPLE
pwsh scripts/update-cap-secret.ps1
#>
[CmdletBinding(SupportsShouldProcess)]
param(
	[string]$CapVerifyUrl = "https://challenge.cloud.thedannicraft.de/03d619b86e/siteverify",
	[string[]]$Environments = @("dev", "staging", "prod")
)

$ErrorActionPreference = "Stop"

$secret = if ($env:CAP_SECRET_NEW) { $env:CAP_SECRET_NEW } else { (Read-Host "New Cap secret" -MaskInput).Trim() }
if (-not $secret) { throw "No secret entered." }

# Cap answers "Token not found" only when the secret is right.
$siteKey = ([Uri]$CapVerifyUrl).Segments[-2].Trim("/")
$check = Invoke-RestMethod -Method Post -Uri $CapVerifyUrl -ContentType "application/json" -SkipHttpErrorCheck -TimeoutSec 15 `
	-Body (@{ secret = $secret; response = "${siteKey}:check:check" } | ConvertTo-Json)
if ($check.error -ne "Token not found") { throw "Cap did not accept this secret: $($check.error). Nothing was changed." }
Write-Host "Cap accepts the secret."

foreach ($environment in $Environments) {
	if (-not $PSCmdlet.ShouldProcess("Infisical ($environment)", "Update CAP_SECRET")) { continue }
	$file = New-Item -ItemType File -Path (Join-Path ([IO.Path]::GetTempPath()) "$([Guid]::NewGuid()).env")
	try {
		Set-Content -Path $file -Value "CAP_SECRET=$secret"
		# The command prints the stored values, so its output is dropped.
		infisical secrets set --file $file.FullName --env $environment --silent *> $null
		if ($LASTEXITCODE -ne 0) { throw "Infisical could not update '$environment'. Run 'infisical login' and try again." }
		$stored = "$(infisical secrets get CAP_SECRET --env $environment --plain --silent 2> $null)".Trim()
		if ($stored -cne $secret) { throw "Infisical ($environment) still has the old value." }
	} finally {
		Remove-Item $file -Force -WhatIf:$false
	}
	Write-Host "Infisical ($environment) updated."
}

if (-not $WhatIfPreference) { Write-Host "Done. Redeploy the portfolio in Coolify to load the new secret. A restart is not enough." }
