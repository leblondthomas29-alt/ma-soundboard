# Essai rapide de src/pc/audio.ps1 sur un vrai Windows : installation de VB-CABLE, appareils par defaut, programme qui ecoute, et le vrai Discord
$ErrorActionPreference='Continue';$R="$env:GITHUB_WORKSPACE\resultats";New-Item -ItemType Directory -Force $R|Out-Null
$F="$R\resultat.txt";function D($t){$t="$t".TrimEnd();Write-Host $t;Add-Content -Encoding UTF8 $F $t}
$aud="$env:GITHUB_WORKSPACE\pc\src\pc\audio.ps1";$PS="$env:SystemRoot\System32\WindowsPowerShell\v1.0\powershell.exe"
function Audio{$t=[Diagnostics.Stopwatch]::StartNew();$x=& $PS -NoProfile -NonInteractive -ExecutionPolicy Bypass -File $aud @args 2>&1|Out-String;"$($x.Trim())  ($([int]$t.ElapsedMilliseconds) ms)"}
Add-Type -AssemblyName System.Windows.Forms,System.Drawing
function Ecran($n){try{$b=[System.Windows.Forms.SystemInformation]::VirtualScreen;$i=New-Object System.Drawing.Bitmap $b.Width,$b.Height;$g=[System.Drawing.Graphics]::FromImage($i);$g.CopyFromScreen($b.Left,$b.Top,0,0,$i.Size);$i.Save("$R\$n.png")}catch{D "image impossible : $_"}}
$os=Get-CimInstance Win32_OperatingSystem;D "$($os.Caption) $($os.Version) $env:PROCESSOR_ARCHITECTURE"
try{Set-DisplayResolution -Width 1600 -Height 1000 -Force}catch{}
Start-Service audiosrv -ErrorAction SilentlyContinue
foreach($h in 'HKLM','HKCU'){foreach($s in '','\NonPackaged'){reg add "$h\SOFTWARE\Microsoft\Windows\CurrentVersion\CapabilityAccessManager\ConsentStore\microphone$s" /v Value /t REG_SZ /d Allow /f|Out-Null}}
D "== avant";D (Audio -Faire etat)
D "== pages officielles";$h=(Invoke-WebRequest -UseBasicParsing https://vb-audio.com/Cable/).Content;$l=[regex]::Matches($h,'https://download\.vb-audio\.com/Download_CABLE/VBCABLE_Driver_Pack\d+\.zip')|ForEach-Object{$_.Value}|Sort-Object -Unique;D ($l -join ' ');$u=$l|Select-Object -Last 1
New-Item -ItemType Directory -Force c:\cable|Out-Null;Invoke-WebRequest -UseBasicParsing $u -OutFile c:\cable\p.zip;& "$env:SystemRoot\System32\tar.exe" -xf c:\cable\p.zip -C c:\cable;D ((Get-ChildItem c:\cable|ForEach-Object{"$($_.Name) $($_.Length)"}) -join ' ; ')
foreach($e in Get-ChildItem c:\cable\*.exe,c:\cable\*.cat){$g=Get-AuthenticodeSignature $e.FullName;D "$($e.Name) : $($g.Status) : $($g.SignerCertificate.Subject)"}
D "== refus d'un fichier non signe";Set-Content c:\cable\faux.exe 'rien';D (Audio -Faire installer -Fichier c:\cable\faux.exe)
D "== installation";$j=Start-Job{param($a,$p)& $p -NoProfile -NonInteractive -ExecutionPolicy Bypass -File $a -Faire installer -Fichier c:\cable\VBCABLE_Setup_x64.exe 2>&1|Out-String} -ArgumentList $aud,$PS
$t=[Diagnostics.Stopwatch]::StartNew();$k=0;while($j.State -eq 'Running' -and $t.Elapsed.TotalSeconds -lt 75){Start-Sleep 5;$k++;if($k -in 1,3,8,14){Ecran "installation-$k"}}
D "$((Receive-Job $j|Out-String).Trim())  ($($j.State), $([int]$t.Elapsed.TotalSeconds) s)";D ((Get-Process|Where-Object{$_.MainWindowTitle}|ForEach-Object{"$($_.ProcessName) « $($_.MainWindowTitle) »"}) -join ' ; ')
D ((Get-PnpDevice -Class MEDIA,AudioEndpoint -ErrorAction SilentlyContinue|ForEach-Object{"$($_.Status) $($_.Class) $($_.FriendlyName)"}) -join "`n");D "== apres";D (Audio -Faire etat)
D "== un programme ecoute le cable"
$page='<script>onload=async()=>{(await navigator.mediaDevices.getUserMedia({audio:true})).getTracks().forEach(t=>t.stop());const d=(await navigator.mediaDevices.enumerateDevices()).filter(d=>d.kind=="audioinput");const c=d.find(x=>/cable output/i.test(x.label));window.s=await navigator.mediaDevices.getUserMedia({audio:{deviceId:{exact:c.deviceId}}});document.title="ecoute "+c.label}</script>'
Set-Content c:\cable\page.html $page;$srv=Start-Job{$l=New-Object Net.HttpListener;$l.Prefixes.Add('http://127.0.0.1:8099/');$l.Start();while($true){$c=$l.GetContext();$b=[IO.File]::ReadAllBytes('c:\cable\page.html');$c.Response.ContentType='text/html';$c.Response.OutputStream.Write($b,0,$b.Length);$c.Response.Close()}}
$nav=@('C:\Program Files\Google\Chrome\Application\chrome.exe','C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe')|Where-Object{Test-Path $_}|Select-Object -First 1
$c=Start-Process $nav -PassThru -ArgumentList '--use-fake-ui-for-media-stream','--no-first-run','--user-data-dir=c:\cable\nav','--new-window','http://127.0.0.1:8099/';Start-Sleep 9;D (Audio -Faire etat);Ecran 'ecoute'
D "== surveiller";$s=Start-Job{param($a,$p)& $p -NoProfile -NonInteractive -ExecutionPolicy Bypass -File $a -Faire surveiller -Parent $PID 2>&1} -ArgumentList $aud,$PS;Start-Sleep 5;Get-Process chrome,msedge -ErrorAction SilentlyContinue|Stop-Process -Force -ErrorAction SilentlyContinue;Start-Sleep 5;D ((Receive-Job $s) -join "`n");Stop-Job $s
D "== defaut";D ((Get-PnpDevice -Class AudioEndpoint -PresentOnly|ForEach-Object{$_.FriendlyName}) -join ' ; ');foreach($n in 'CABLE In 16ch (VB-Audio Virtual Cable) (0000:1111)','CABLE In 16 Ch (VB-Audio Virtual Cable)'){D (Audio -Faire defaut -Sortie $n)};D (Audio -Faire etat)
if($env:DISCORD -eq '1'){
 D "== le vrai Discord"
 Invoke-WebRequest -UseBasicParsing 'https://discord.com/api/downloads/distributions/app/installers/latest?channel=stable&platform=win&arch=x64' -OutFile c:\cable\DiscordSetup.exe;$g=Get-AuthenticodeSignature c:\cable\DiscordSetup.exe;D "$((Get-Item c:\cable\DiscordSetup.exe).Length) $($g.Status) $($g.SignerCertificate.Subject)"
 Start-Process c:\cable\DiscordSetup.exe -ArgumentList '-s';for($i=0;$i -lt 30 -and -not (Test-Path 'HKCU:\Software\Classes\Discord\shell\open\command');$i++){Start-Sleep 2};D "protocole : $((Get-ItemProperty 'HKCU:\Software\Classes\Discord\shell\open\command' -ErrorAction SilentlyContinue).'(default)')"
 for($i=0;$i -lt 40 -and (Get-Process DiscordSetup* -ErrorAction SilentlyContinue);$i++){Start-Sleep 2};Start-Sleep 12;Ecran 'discord-1';D "apres l'installateur : $((Get-Process Discord* -ErrorAction SilentlyContinue|Where-Object{$_.MainWindowTitle}|ForEach-Object{$_.MainWindowTitle}) -join ' ; ')"
 if(-not (Get-Process Discord -ErrorAction SilentlyContinue)){Start-Process 'discord://-/settings/voice';Start-Sleep 25};Ecran 'discord-2';Start-Process 'discord://-/settings/voice';Start-Sleep 8;Ecran 'discord-3';D ((Get-Process Discord* -ErrorAction SilentlyContinue|ForEach-Object{"$($_.ProcessName) « $($_.MainWindowTitle) »"}|Sort-Object -Unique) -join ' ; ');D (Audio -Faire etat)
}
D 'FINI'
