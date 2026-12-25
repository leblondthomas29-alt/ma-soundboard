# Outils Windows pour l'essai : écran, vraies touches, vraie souris. Une commande par ligne sur l'entrée
[Console]::OutputEncoding=[Text.Encoding]::UTF8;[Console]::InputEncoding=[Text.Encoding]::UTF8
Add-Type -AssemblyName System.Windows.Forms,System.Drawing
Add-Type @'
using System;using System.Text;using System.Runtime.InteropServices;
public class W{
 [DllImport("user32.dll")]public static extern void keybd_event(byte k,byte s,uint f,UIntPtr e);
 [DllImport("user32.dll")]public static extern void mouse_event(uint f,uint x,uint y,uint d,UIntPtr e);
 [DllImport("user32.dll")]public static extern bool SetCursorPos(int x,int y);
 [DllImport("user32.dll")]public static extern bool SetForegroundWindow(IntPtr h);
 [DllImport("user32.dll")]public static extern bool ShowWindow(IntPtr h,int n);
 [DllImport("user32.dll")]public static extern bool IsIconic(IntPtr h);
 [DllImport("user32.dll")]public static extern IntPtr GetForegroundWindow();
 [DllImport("user32.dll",CharSet=CharSet.Unicode)]public static extern int GetWindowText(IntPtr h,StringBuilder s,int n);
 [DllImport("user32.dll")]public static extern bool SetProcessDPIAware();
}
'@
[void][W]::SetProcessDPIAware()
$z=[UIntPtr]::Zero
function Ecran($f){$b=[System.Windows.Forms.SystemInformation]::VirtualScreen;$i=New-Object System.Drawing.Bitmap $b.Width,$b.Height;$g=[System.Drawing.Graphics]::FromImage($i);$g.CopyFromScreen($b.Left,$b.Top,0,0,$i.Size);$i.Save($f);$g.Dispose();$i.Dispose();"$($b.Width)x$($b.Height)"}
function Touches([byte[]]$k){foreach($x in $k){[W]::keybd_event($x,0,0,$z);Start-Sleep -Milliseconds 25};[array]::Reverse($k);foreach($x in $k){[W]::keybd_event($x,0,2,$z);Start-Sleep -Milliseconds 15}}
function Souris($x,$y){[void][W]::SetCursorPos($x,$y);Start-Sleep -Milliseconds 80;[W]::mouse_event(2,0,0,0,$z);Start-Sleep -Milliseconds 70;[W]::mouse_event(4,0,0,0,$z)}
function Devant(){$s=New-Object Text.StringBuilder 300;[void][W]::GetWindowText([W]::GetForegroundWindow(),$s,300);$s.ToString()}
function Amener($t){$p=Get-Process|Where-Object{$_.MainWindowTitle -like $t}|Select-Object -First 1;if(!$p){return 'fenetre absente'};if([W]::GetForegroundWindow() -eq $p.MainWindowHandle){return Devant};[W]::keybd_event(0x87,0,0,$z);[W]::keybd_event(0x87,0,2,$z);if([W]::IsIconic($p.MainWindowHandle)){[void][W]::ShowWindow($p.MainWindowHandle,9)};[void][W]::SetForegroundWindow($p.MainWindowHandle);Start-Sleep -Milliseconds 300;Devant}
function Appareils(){Get-PnpDevice -Class AudioEndpoint -PresentOnly -ErrorAction SilentlyContinue|ForEach-Object{"$($_.Status) $($_.FriendlyName)"}}
while($null -ne ($l=[Console]::In.ReadLine())){
 try{$r=(Invoke-Expression $l 2>&1|Out-String -Width 400).TrimEnd();if($r){[Console]::Out.WriteLine($r)}}catch{[Console]::Out.WriteLine('ERREUR '+$_)}
 [Console]::Out.WriteLine('<<fin>>');[Console]::Out.Flush()
}
