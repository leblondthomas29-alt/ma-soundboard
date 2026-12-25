# Ma soundboard : ce que l'application demande a Windows pour se connecter a Discord (fichier sans accents : PowerShell 5 les lirait mal)
#   etat       une ligne : sortie et micro par defaut, et quel programme ecoute quel micro
#   surveiller la meme ligne a chaque changement, tant que l'application (-Parent) est ouverte
#   defaut     choisit la sortie (-Sortie) et le micro (-Entree) par defaut de Windows, d'apres leur nom
#   installer  verifie la signature de l'installateur de VB-CABLE (-Fichier), le lance (Windows demande l'accord), puis remet les appareils par defaut d'avant
param([string]$Faire='etat',[string]$Fichier='',[string]$Sortie='',[string]$Entree='',[int]$Parent=0,[long]$Fenetre=0,[switch]$Visible)
$ErrorActionPreference='Stop'
$ecrit=New-Object IO.StreamWriter([Console]::OpenStandardOutput(),(New-Object Text.UTF8Encoding($false)));$ecrit.AutoFlush=$true
function Dire($t){$ecrit.WriteLine($t)}
function Fini($p){try{$p.HasExited}catch{$false}}
trap{Dire (ConvertTo-Json -Compress @{err="$($_.Exception.Message)"});exit 1}
Add-Type -TypeDefinition @'
using System;using System.Collections.Generic;using System.Diagnostics;using System.Runtime.InteropServices;using System.Text;using System.Text.RegularExpressions;
public static class Son{
 [StructLayout(LayoutKind.Sequential)]public struct Propriete{public Guid g;public int n;}
 [StructLayout(LayoutKind.Explicit,Size=24)]public struct Valeur{[FieldOffset(0)]public ushort t;[FieldOffset(8)]public IntPtr p;}
 [ComImport,Guid("BCDE0395-E52F-467C-8E3D-C4579291692E")]public class Liste{}
 [ComImport,Guid("870AF99C-171D-4F9E-AF0D-E63DF40C2BC9")]public class Choix{}
 [ComImport,Guid("A95664D2-9614-4F35-A746-DE8DB63617E6"),InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]public interface IListe{
  [PreserveSig]int Tous(int sens,int etat,out IAppareils l);
  [PreserveSig]int Defaut(int sens,int role,out IAppareil a);}
 [ComImport,Guid("0BD7A1BE-7A1A-44DB-8397-CC5392387B5E"),InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]public interface IAppareils{
  [PreserveSig]int Nombre(out int n);
  [PreserveSig]int Un(int i,out IAppareil a);}
 [ComImport,Guid("D666063F-1587-4E43-81F1-B948E807363F"),InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]public interface IAppareil{
  [PreserveSig]int Ouvrir(ref Guid i,int c,IntPtr p,[MarshalAs(UnmanagedType.IUnknown)]out object o);
  [PreserveSig]int Proprietes(int acces,out IProprietes p);
  [PreserveSig]int Id([MarshalAs(UnmanagedType.LPWStr)]out string id);}
 [ComImport,Guid("886D8EEB-8CF2-4446-8D02-CDBA1DBDCF99"),InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]public interface IProprietes{
  [PreserveSig]int Nombre(out int n);
  [PreserveSig]int Nom(int i,out Propriete p);
  [PreserveSig]int Lire(ref Propriete p,out Valeur v);}
 [ComImport,Guid("77AA99A0-1BD6-484F-8BC7-2C654C9A9B6F"),InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]public interface IGestion{
  [PreserveSig]int a(IntPtr g,int f,out IntPtr c);
  [PreserveSig]int b(IntPtr g,int f,out IntPtr c);
  [PreserveSig]int Sessions(out ISessions s);}
 [ComImport,Guid("E2F5BB11-0570-40CA-ACDD-3AA01277DEE8"),InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]public interface ISessions{
  [PreserveSig]int Nombre(out int n);
  [PreserveSig]int Une(int i,[MarshalAs(UnmanagedType.IUnknown)]out object s);}
 [ComImport,Guid("BFB7FF88-7239-4FC9-8FA2-07C950BE9C6D"),InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]public interface ISession{
  [PreserveSig]int Etat(out int e);
  [PreserveSig]int c1(out IntPtr p);[PreserveSig]int c2(IntPtr a,IntPtr b);[PreserveSig]int c3(out IntPtr p);[PreserveSig]int c4(IntPtr a,IntPtr b);
  [PreserveSig]int c5(out Guid g);[PreserveSig]int c6(IntPtr a,IntPtr b);[PreserveSig]int c7(IntPtr n);[PreserveSig]int c8(IntPtr n);
  [PreserveSig]int c9(out IntPtr p);[PreserveSig]int c10(out IntPtr p);
  [PreserveSig]int Programme(out uint p);}
 [ComImport,Guid("F8679F50-850A-41CF-9C72-430F290290C8"),InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]public interface IChoix{
  [PreserveSig]int d0();[PreserveSig]int d1();[PreserveSig]int d2();[PreserveSig]int d3();[PreserveSig]int d4();[PreserveSig]int d5();[PreserveSig]int d6();[PreserveSig]int d7();[PreserveSig]int d8();[PreserveSig]int d9();
  [PreserveSig]int Defaut([MarshalAs(UnmanagedType.LPWStr)]string id,int role);}
 [DllImport("ole32.dll")]static extern int PropVariantClear(ref Valeur v);
 static string Nom(IAppareil a){
  IProprietes p;if(a==null||a.Proprietes(0,out p)!=0)return "";
  Propriete k=new Propriete();k.g=new Guid("a45c254e-df1c-4efd-8020-67d146a850e0");k.n=14;Valeur v;if(p.Lire(ref k,out v)!=0)return "";
  string s=v.t==31?Marshal.PtrToStringUni(v.p):"";PropVariantClear(ref v);return s??"";}
 static string J(string s){StringBuilder b=new StringBuilder("\"");foreach(char c in s??""){if(c=='"'||c=='\\')b.Append('\\').Append(c);else b.Append(c<32?' ':c);}return b.Append('"').ToString();}
 static IListe L(){return (IListe)new Liste();}
 // sens : 0 sortie, 1 micro
 static List<KeyValuePair<string,IAppareil>> Actifs(int sens){
  List<KeyValuePair<string,IAppareil>> r=new List<KeyValuePair<string,IAppareil>>();IAppareils l;int n;if(L().Tous(sens,1,out l)!=0||l.Nombre(out n)!=0)return r;
  for(int i=0;i<n;i++){IAppareil a;if(l.Un(i,out a)==0)r.Add(new KeyValuePair<string,IAppareil>(Nom(a),a));}return r;}
 public static string IdDefaut(int sens){IAppareil a;string i;return L().Defaut(sens,0,out a)==0&&a.Id(out i)==0?i:"";}
 public static string NomDefaut(int sens){IAppareil a;return L().Defaut(sens,0,out a)==0?Nom(a):"";}
 public static bool Cable(){foreach(KeyValuePair<string,IAppareil> x in Actifs(1))if(Regex.IsMatch(x.Key,"vb-audio (virtual |hi-fi )?cable|cable(-[a-d])? output",RegexOptions.IgnoreCase))return true;return false;}
 public static bool Mettre(string id){if(string.IsNullOrEmpty(id))return false;IChoix c=(IChoix)new Choix();bool ok=true;for(int r=0;r<3;r++)ok&=c.Defaut(id,r)==0;return ok;}
 // Le navigateur ajoute parfois un numero a la fin du nom : on prend l'appareil dont le nom est le debut le plus long
 public static bool MettreNom(int sens,string nom){string id="",mieux="";foreach(KeyValuePair<string,IAppareil> x in Actifs(sens))if(x.Key.Length>mieux.Length&&nom.StartsWith(x.Key,StringComparison.Ordinal)){string i;if(x.Value.Id(out i)==0){id=i;mieux=x.Key;}}return Mettre(id);}
 public static string Etat(){
  StringBuilder b=new StringBuilder("{\"sortie\":"+J(NomDefaut(0))+",\"micro\":"+J(NomDefaut(1))+",\"ecoute\":[");bool deja=false;Guid g=typeof(IGestion).GUID;
  foreach(KeyValuePair<string,IAppareil> x in Actifs(1)){
   object o;ISessions s;int n;if(x.Value.Ouvrir(ref g,23,IntPtr.Zero,out o)!=0||((IGestion)o).Sessions(out s)!=0||s.Nombre(out n)!=0)continue;
   for(int i=0;i<n;i++){
    object c;int e;uint p;if(s.Une(i,out c)!=0)continue;ISession q=(ISession)c;if(q.Etat(out e)!=0||e==2)continue;q.Programme(out p);if(p==0)continue;
    string nom;try{using(Process r=Process.GetProcessById((int)p))nom=r.ProcessName;}catch{continue;}
    if(deja)b.Append(',');deja=true;b.Append("{\"qui\":"+J(nom)+",\"micro\":"+J(x.Key)+",\"actif\":"+(e==1?"true":"false")+"}");}}
  return b.Append("]}").ToString();}
}
'@
switch($Faire){
 'etat'{Dire ([Son]::Etat())}
 'surveiller'{
  $avant='';$n=0
  while($true){
   $x=[Son]::Etat();if($x -ne $avant){Dire $x;$avant=$x}
   if($Parent -and -not (Get-Process -Id $Parent -ErrorAction SilentlyContinue)){break}
   if((++$n % 20) -eq 0){[GC]::Collect()};Start-Sleep -Milliseconds 800}}
 'defaut'{
  $a=(-not $Sortie) -or [Son]::MettreNom(0,$Sortie);$b=(-not $Entree) -or [Son]::MettreNom(1,$Entree)
  Dire (ConvertTo-Json -Compress @{ok=($a -and $b)})}
 'installer'{
  $sig=Get-AuthenticodeSignature -LiteralPath $Fichier;$qui='';if($sig.SignerCertificate){$qui=$sig.SignerCertificate.Subject}
  if("$($sig.Status)" -ne 'Valid' -or $qui -notmatch 'Burel|VB-?Audio'){Dire (ConvertTo-Json -Compress @{err='signature';detail="$($sig.Status) $qui"});exit 1}
  $so=[Son]::IdDefaut(0);$mi=[Son]::IdDefaut(1);$o=New-Object Diagnostics.ProcessStartInfo $Fichier;$o.WorkingDirectory=Split-Path $Fichier;$o.Verb='runas';$o.UseShellExecute=$true
  if(-not $Visible){$o.Arguments='-i -h'}
  # La demande d'accord de Windows s'ouvre devant la fenetre de l'application, pas cachee dans la barre des taches
  if($Fenetre){$o.ErrorDialog=$true;$o.ErrorDialogParentHandle=[IntPtr]$Fenetre}
  try{$p=[Diagnostics.Process]::Start($o)}catch{Dire (ConvertTo-Json -Compress @{err='refus';detail="$($_.Exception.Message)"});exit 1}
  # L'installateur peut rester ouvert : c'est l'arrivee du cable qui compte
  $t=[Diagnostics.Stopwatch]::StartNew();$fini=0
  while($t.Elapsed.TotalSeconds -lt 280 -and -not [Son]::Cable()){if(-not $fini -and (Fini $p)){$fini=$t.Elapsed.TotalSeconds};if($fini -and $t.Elapsed.TotalSeconds-$fini -gt 25){break};Start-Sleep -Milliseconds 400}
  $cable=[Son]::Cable();$remis=$false
  # Windows prend souvent le nouveau cable comme sortie et comme micro par defaut : on remet ceux d'avant. L'installateur renomme le cable juste avant de finir : on l'attend un peu
  $reste=6
  for($i=0;$cable -and $i -lt 50 -and $reste -gt 0;$i++){
   if(Fini $p){$reste--}
   if($so -and [Son]::IdDefaut(0) -ne $so){[void][Son]::Mettre($so);$remis=$true}
   if($mi -and [Son]::IdDefaut(1) -ne $mi){[void][Son]::Mettre($mi);$remis=$true}
   Start-Sleep -Milliseconds 400}
  $code=$null;try{if(Fini $p){$code=$p.ExitCode}}catch{}
  Dire (ConvertTo-Json -Compress @{ok=$true;cable=$cable;remis=$remis;code=$code;signe=$qui;sortie=[Son]::NomDefaut(0);duree=[int]$t.Elapsed.TotalSeconds})}
}
