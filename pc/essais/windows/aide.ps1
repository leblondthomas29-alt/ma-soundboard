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
# Ou va vraiment le son : les niveaux de chaque appareil et de chaque programme (API Core Audio de Windows)
Add-Type -TypeDefinition @'
using System;using System.Collections.Generic;using System.Diagnostics;using System.Globalization;using System.Runtime.InteropServices;using System.Text;using System.Threading;
public static class Regard{
 [StructLayout(LayoutKind.Sequential)]public struct Propriete{public Guid g;public int n;}
 [StructLayout(LayoutKind.Explicit,Size=24)]public struct Valeur{[FieldOffset(0)]public ushort t;[FieldOffset(8)]public IntPtr p;}
 [ComImport,Guid("BCDE0395-E52F-467C-8E3D-C4579291692E")]public class Liste{}
 [ComImport,Guid("A95664D2-9614-4F35-A746-DE8DB63617E6"),InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]public interface IListe{
  [PreserveSig]int Tous(int sens,int etat,out IAppareils l);[PreserveSig]int Defaut(int sens,int role,out IAppareil a);}
 [ComImport,Guid("0BD7A1BE-7A1A-44DB-8397-CC5392387B5E"),InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]public interface IAppareils{
  [PreserveSig]int Nombre(out int n);[PreserveSig]int Un(int i,out IAppareil a);}
 [ComImport,Guid("D666063F-1587-4E43-81F1-B948E807363F"),InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]public interface IAppareil{
  [PreserveSig]int Ouvrir(ref Guid i,int c,IntPtr p,[MarshalAs(UnmanagedType.IUnknown)]out object o);[PreserveSig]int Proprietes(int acces,out IProprietes p);[PreserveSig]int Id([MarshalAs(UnmanagedType.LPWStr)]out string id);}
 [ComImport,Guid("886D8EEB-8CF2-4446-8D02-CDBA1DBDCF99"),InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]public interface IProprietes{
  [PreserveSig]int Nombre(out int n);[PreserveSig]int Nom(int i,out Propriete p);[PreserveSig]int Lire(ref Propriete p,out Valeur v);}
 [ComImport,Guid("77AA99A0-1BD6-484F-8BC7-2C654C9A9B6F"),InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]public interface IGestion{
  [PreserveSig]int a(IntPtr g,int f,out IntPtr c);[PreserveSig]int b(IntPtr g,int f,out IntPtr c);[PreserveSig]int Sessions(out ISessions s);}
 [ComImport,Guid("E2F5BB11-0570-40CA-ACDD-3AA01277DEE8"),InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]public interface ISessions{
  [PreserveSig]int Nombre(out int n);[PreserveSig]int Une(int i,[MarshalAs(UnmanagedType.IUnknown)]out object s);}
 [ComImport,Guid("BFB7FF88-7239-4FC9-8FA2-07C950BE9C6D"),InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]public interface ISession{
  [PreserveSig]int Etat(out int e);
  [PreserveSig]int c1(out IntPtr p);[PreserveSig]int c2(IntPtr a,IntPtr b);[PreserveSig]int c3(out IntPtr p);[PreserveSig]int c4(IntPtr a,IntPtr b);
  [PreserveSig]int c5(out Guid g);[PreserveSig]int c6(IntPtr a,IntPtr b);[PreserveSig]int c7(IntPtr n);[PreserveSig]int c8(IntPtr n);
  [PreserveSig]int c9([MarshalAs(UnmanagedType.LPWStr)]out string p);[PreserveSig]int c10([MarshalAs(UnmanagedType.LPWStr)]out string p);[PreserveSig]int Programme(out uint p);}
 [ComImport,Guid("C02216F6-8C67-4B5B-9D00-D008E73E0064"),InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]public interface IMetre{[PreserveSig]int Crete(out float f);}
 [ComImport,Guid("87CE5498-68D6-44E5-9215-6DA47EF883D8"),InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]public interface IVol{
  [PreserveSig]int sv(float f,IntPtr g);[PreserveSig]int Lire(out float f);[PreserveSig]int sm(int b,IntPtr g);[PreserveSig]int Muet(out int b);}
 [ComImport,Guid("5CDF2C82-841E-4546-9722-0CF74078229A"),InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]public interface IVolE{
  [PreserveSig]int a1(IntPtr p);[PreserveSig]int a2(IntPtr p);[PreserveSig]int a3(out int n);[PreserveSig]int a4(float f,IntPtr g);[PreserveSig]int a5(float f,IntPtr g);[PreserveSig]int a6(out float f);
  [PreserveSig]int Lire(out float f);[PreserveSig]int a8(int c,float f,IntPtr g);[PreserveSig]int a9(int c,float f,IntPtr g);[PreserveSig]int a10(int c,out float f);[PreserveSig]int a11(int c,out float f);
  [PreserveSig]int a12(int b,IntPtr g);[PreserveSig]int Muet(out int b);}
 [DllImport("ole32.dll")]static extern int PropVariantClear(ref Valeur v);
 static string Nom(IAppareil a){IProprietes p;if(a==null||a.Proprietes(0,out p)!=0)return "";Propriete k=new Propriete();k.g=new Guid("a45c254e-df1c-4efd-8020-67d146a850e0");k.n=14;Valeur v;if(p.Lire(ref k,out v)!=0)return "";string s=v.t==31?Marshal.PtrToStringUni(v.p):"";PropVariantClear(ref v);return s??"";}
 class S{public string t;public IMetre m;public float x;}
 static string F(float f){return f.ToString("0.0000",CultureInfo.InvariantCulture);}
 static string Q(string s){return "\""+(s??"").Replace("\\"," ").Replace("\"","'")+"\"";}
 // Pendant ms : la crete de chaque appareil, et de chaque programme qui y joue ou y ecoute
 public static string Voir(int ms){
  List<S> l=new List<S>();Guid gm=typeof(IMetre).GUID,gv=typeof(IVolE).GUID,gs=typeof(IGestion).GUID;IListe L=(IListe)new Liste();
  for(int sens=0;sens<2;sens++){
   IAppareil d;string dn=L.Defaut(sens,0,out d)==0?Nom(d):"";IAppareils t;int n;if(L.Tous(sens,1,out t)!=0||t.Nombre(out n)!=0)continue;
   for(int i=0;i<n;i++){IAppareil a;if(t.Un(i,out a)!=0)continue;object o;float f=-1;int b=-1;string nom=Nom(a),tete="\"sens\":"+sens+",\"nom\":"+Q(nom)+",\"defaut\":"+(nom==dn?"true":"false");if(a.Ouvrir(ref gv,23,IntPtr.Zero,out o)==0){((IVolE)o).Lire(out f);((IVolE)o).Muet(out b);}
    S x=new S();x.t="{"+tete+",\"qui\":\"\",\"vol\":"+F(f)+",\"coupe\":"+b;if(a.Ouvrir(ref gm,23,IntPtr.Zero,out o)==0)x.m=(IMetre)o;l.Add(x);
    ISessions s;int k;if(a.Ouvrir(ref gs,23,IntPtr.Zero,out o)!=0||((IGestion)o).Sessions(out s)!=0||s.Nombre(out k)!=0)continue;
    for(int j=0;j<k;j++){object c;int e;uint p;if(s.Une(j,out c)!=0)continue;ISession q=(ISession)c;q.Etat(out e);if(e==2)continue;q.Programme(out p);if(p==0)continue;string r;try{using(Process w=Process.GetProcessById((int)p))r=w.ProcessName;}catch{r="?";}
     float sv=-1;int sm=-1;try{((IVol)c).Lire(out sv);((IVol)c).Muet(out sm);}catch{}
     S y=new S();y.t="{"+tete+",\"qui\":"+Q(r)+",\"pid\":"+p+",\"actif\":"+(e==1?"true":"false")+",\"vol\":"+F(sv)+",\"coupe\":"+sm;try{y.m=(IMetre)c;}catch{}l.Add(y);}}}
  Stopwatch h=Stopwatch.StartNew();while(h.ElapsedMilliseconds<ms){foreach(S x in l){float f;if(x.m!=null&&x.m.Crete(out f)==0&&f>x.x)x.x=f;}Thread.Sleep(15);}
  StringBuilder z=new StringBuilder("[");foreach(S x in l)z.Append((z.Length>1?",":"")+x.t+",\"crete\":"+F(x.x)+"}");return z.Append("]").ToString();}
}
'@
function Ou([int]$ms){[Regard]::Voir($ms)}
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
