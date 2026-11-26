param([switch]$ExpoGo, [switch]$Reparar)
$ErrorActionPreference = 'Stop'
$PSNativeCommandUseErrorActionPreference = $false
$projeto = $PSScriptRoot
$mobile = Join-Path $projeto 'Synple\mobile'
$backend = Join-Path $projeto 'Synple\backend'
$composeArgs = @('--project-directory', $projeto, '-f', (Join-Path $projeto 'docker-compose.yml'))
function Test-PortaLivre([int]$Porta) {
    $listener = [System.Net.Sockets.TcpListener]::new([System.Net.IPAddress]::Any, $Porta)
    $listener.Server.ExclusiveAddressUse = $true
    try { $listener.Start(); return $true } catch { return $false } finally { $listener.Stop() }
}
function Test-Mobile {
    # Windows PowerShell 5 trata stderr redirecionado como ErrorRecord.
    $ErrorActionPreference = 'Continue'
    & node -e "require('@expo/config'); require('expo/metro-config'); require('@babel/traverse');" 2>&1 | Out-Host
    if ($LASTEXITCODE -ne 0) { return $false }
    & node ./node_modules/expo/bin/cli config --type public --json > $null
    return ($LASTEXITCODE -eq 0)
}
if (-not (Get-Command node -ErrorAction SilentlyContinue)) { throw 'Instale Node.js 22.13 ou superior.' }
$nodeVersion = [version]((& node --version).TrimStart('v'))
if ($nodeVersion -lt [version]'22.13.0') { throw 'Este projeto requer Node.js 22.13 ou superior.' }
if (-not (Get-Command docker -ErrorAction SilentlyContinue)) { throw 'Instale o Docker Desktop e abra novamente o PowerShell.' }
cmd /c "docker info >nul 2>&1"
if ($LASTEXITCODE -ne 0) {
    $dockerDesktop = Join-Path $env:ProgramFiles 'Docker\Docker\Docker Desktop.exe'
    if (-not (Test-Path -LiteralPath $dockerDesktop)) { throw 'Abra o Docker Desktop antes de iniciar.' }
    Start-Process -FilePath $dockerDesktop -WindowStyle Hidden
    $pronto = $false
    for ($tentativa = 0; $tentativa -lt 60; $tentativa++) {
        Start-Sleep -Seconds 2
        cmd /c "docker info >nul 2>&1"
        if ($LASTEXITCODE -eq 0) { $pronto = $true; break }
    }
    if (-not $pronto) { throw 'Docker não iniciou. Confira o Docker Desktop/WSL.' }
}
# Não encerra processos de outros projetos para liberar portas.
if (-not (Test-PortaLivre 8081)) { throw 'Porta 8081 ocupada. Encerre o Expo anterior com Ctrl+C e execute novamente.' }
$composeJson = & docker compose @composeArgs config --format json
if ($LASTEXITCODE -ne 0) { throw 'Configuração do Docker inválida. Confira o erro acima.' }
$composeConfig = ($composeJson -join "`n") | ConvertFrom-Json
$portaBanco = [int]($composeConfig.services.postgres.ports | Where-Object target -eq 5432 | Select-Object -First 1).published
$bancoAtivo = & docker compose @composeArgs ps --status running -q postgres
$apiAtiva = & docker compose @composeArgs ps --status running -q backend
if (-not $apiAtiva -and -not (Test-PortaLivre 3001)) {
    throw 'Porta 3001 ocupada por outro processo. Encerre o backend local anterior antes de usar o backend Docker.'
}
if (-not $bancoAtivo -and -not (Test-PortaLivre $portaBanco)) {
    $novaPorta = 5433..5443 | Where-Object { Test-PortaLivre $_ } | Select-Object -First 1
    if (-not $novaPorta) { throw 'Nenhuma porta livre entre 5433 e 5443 para o banco. Libere uma porta e tente novamente.' }
    $envRaiz = Join-Path $projeto '.env'
    $textoEnv = if (Test-Path -LiteralPath $envRaiz) { [IO.File]::ReadAllText($envRaiz) } else { '' }
    if ($textoEnv -match '(?m)^\s*SYNPLE_DB_PORT\s*=') {
        $textoEnv = [regex]::Replace($textoEnv, '(?m)^\s*SYNPLE_DB_PORT\s*=.*$', "SYNPLE_DB_PORT=$novaPorta")
    } else { $textoEnv += "`r`nSYNPLE_DB_PORT=$novaPorta`r`n" }
    [IO.File]::WriteAllText($envRaiz, $textoEnv, [Text.UTF8Encoding]::new($false))
    $env:SYNPLE_DB_PORT = "$novaPorta"
    Write-Host "Porta $portaBanco ocupada. Banco configurado na porta $novaPorta; configuração salva no .env da raiz."
}
foreach ($pasta in @($mobile, $backend)) {
    $config = Join-Path $pasta '.env'
    if (-not (Test-Path -LiteralPath $config)) {
        Copy-Item -LiteralPath (Join-Path $pasta '.env.example') -Destination $config
        Write-Warning "Criado $config. Preencha os valores reais de OAuth/SMTP; exemplos não habilitam esses serviços."
    }
}
# Reinstala a partir do lockfile quando a instalação muda ou está incompleta.
Push-Location -LiteralPath $mobile
try {
    $lock = Join-Path $mobile 'package-lock.json'
    if (-not (Test-Path -LiteralPath $lock)) { throw 'package-lock.json do mobile ausente. Restaure o arquivo do projeto antes de instalar.' }
    $marca = Join-Path $mobile 'node_modules/.synple-install'
    $assinatura = (Get-FileHash $lock -Algorithm SHA256).Hash + ':' + (Get-FileHash (Join-Path $mobile 'package.json') -Algorithm SHA256).Hash + ':' + $nodeVersion
    $instalar = $Reparar -or -not (Test-Path -LiteralPath $marca)
    if (-not $instalar) { $instalar = ([IO.File]::ReadAllText($marca) -ne $assinatura) }
    if (-not $instalar) { $instalar = -not (Test-Mobile) }
    if ($instalar) {
        Write-Host 'Instalando/reparando dependências do aplicativo com npm ci...'
        & npm.cmd ci --no-audit --no-fund
        if ($LASTEXITCODE -ne 0) { throw 'npm ci falhou. Confira o erro acima (rede, arquivo em uso ou lockfile incompatível). Corrija a causa e execute iniciar.ps1 novamente.' }
        if (-not (Test-Mobile)) { throw 'A instalação terminou, mas a verificação do Expo falhou. Confira o erro acima; o aplicativo não será iniciado.' }
        [IO.File]::WriteAllText($marca, $assinatura)
    }
} finally { Pop-Location }
$pastaTunnel = Join-Path $env:LOCALAPPDATA 'Synple'
$executavelTunnel = Join-Path $pastaTunnel 'cloudflared.exe'
if (-not (Test-Path -LiteralPath $executavelTunnel)) {
    if (-not (Get-Command cloudflared.exe -ErrorAction SilentlyContinue)) {
        New-Item -ItemType Directory -Path $pastaTunnel -Force | Out-Null
        Invoke-WebRequest -Uri 'https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-windows-amd64.exe' -OutFile $executavelTunnel
    }
}
docker compose @composeArgs up -d --build
if ($LASTEXITCODE -ne 0) { throw 'Falha ao subir banco/API. Confira a mensagem do Docker acima. Se houver conflito na porta do banco, configure SYNPLE_DB_PORT no .env da raiz; a API utiliza a porta 3001.' }
$apiPronta = $false
for ($tentativa = 0; $tentativa -lt 60; $tentativa++) {
    try {
        $health = Invoke-RestMethod -Uri 'http://127.0.0.1:3001/api/health' -TimeoutSec 2
        if ($health.status -eq 'OK') { $apiPronta = $true; break }
    } catch { }
    Start-Sleep -Seconds 2
}
if (-not $apiPronta) {
    docker compose @composeArgs logs --tail 60 backend postgres
    throw 'A API não ficou disponível. Confira os logs acima.'
}
# Carrega somente dados fictícios em uma instalação sem usuários.
docker compose @composeArgs exec -T backend node src/db/init-db.js --if-empty
if ($LASTEXITCODE -ne 0) { throw 'Falha ao preparar os dados de demonstração. Confira os logs; o aplicativo não será iniciado.' }
Push-Location -LiteralPath $mobile
try {
    if ($ExpoGo) { npm.cmd run tunnel:go } else { npm.cmd run tunnel }
    if ($LASTEXITCODE -ne 0) { throw 'O Expo ou o túnel foi encerrado com erro. Confira a mensagem acima; use -Reparar para forçar a reinstalação das dependências.' }
} finally { Pop-Location }
