; Installateur de « Ma soundboard » : pour l'utilisateur seulement, sans droits administrateur
Unicode true
!include MUI2.nsh
!include LogicLib.nsh
!include WinVer.nsh
!include x64.nsh
!include FileFunc.nsh
!ifndef V
  !define V "2.2.2"
!endif
!define NOM "Ma soundboard"
!define EXE "Ma soundboard.exe"
!define DES "Software\Microsoft\Windows\CurrentVersion\Uninstall\MaSoundboard"
Name "${NOM}"
OutFile "${SORTIE}"
RequestExecutionLevel user
InstallDir "$LOCALAPPDATA\Programs\${NOM}"
SetCompressor lzma
SetCompressorDictSize 32
ManifestDPIAware true
BrandingText "${NOM} ${V}"
VIProductVersion "${V}.0"
VIAddVersionKey /LANG=1036 "ProductName" "${NOM}"
VIAddVersionKey /LANG=1036 "FileDescription" "Installation de ${NOM}"
VIAddVersionKey /LANG=1036 "FileVersion" "${V}"
VIAddVersionKey /LANG=1036 "ProductVersion" "${V}"
VIAddVersionKey /LANG=1036 "LegalCopyright" "Usage personnel"
!define MUI_ICON "${RACINE}/icon.ico"
!define MUI_UNICON "${RACINE}/icon.ico"
!define MUI_WELCOMEFINISHPAGE_BITMAP "${RACINE}/outils/installateur.bmp"
!define MUI_WELCOMEPAGE_TITLE "Bienvenue dans ${NOM} ${V}"
!define MUI_WELCOMEPAGE_TEXT "Cliquez sur Installer.$\r$\n$\r$\nVos sons, vos favoris et vos réglages des versions précédentes sont gardés.$\r$\n$\r$\nVous pourrez ensuite supprimer les dossiers des anciennes versions."
!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_INSTFILES
!define MUI_FINISHPAGE_TITLE "C'est installé"
!define MUI_FINISHPAGE_TEXT "${NOM} est sur votre Bureau et dans le menu Démarrer."
!define MUI_FINISHPAGE_RUN "$INSTDIR\${EXE}"
!define MUI_FINISHPAGE_RUN_TEXT "Ouvrir ${NOM}"
!define MUI_FINISHPAGE_SHOWREADME "$INSTDIR\LISEZ-MOI.txt"
!define MUI_FINISHPAGE_SHOWREADME_TEXT "Lire le mode d'emploi"
!define MUI_FINISHPAGE_SHOWREADME_NOTCHECKED
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "French"

; Ferme l'application si elle est ouverte (même une ancienne version, qui bloquerait la nouvelle)
!macro FERMER un
Function ${un}fermer
  StrCpy $1 0
  boucle:
  FindWindow $0 "Chrome_WidgetWin_1" "${NOM}"
  ${If} $0 <> 0
  ${AndIf} $1 < 5
    MessageBox MB_OKCANCEL|MB_ICONINFORMATION "${NOM} est ouverte.$\r$\nCliquez sur OK pour la fermer et continuer." /SD IDOK IDOK ferme
    Abort
    ferme:
    SendMessage $0 ${WM_CLOSE} 0 0 /TIMEOUT=4000
    Sleep 1500
    IntOp $1 $1 + 1
    Goto boucle
  ${EndIf}
  ; Le programme peut mettre un moment à se terminer
  StrCpy $1 0
  libre:
  ${If} ${FileExists} "$INSTDIR\${EXE}"
    ClearErrors
    FileOpen $0 "$INSTDIR\${EXE}" a
    ${If} ${Errors}
      IntOp $1 $1 + 1
      Sleep 700
      ${If} $1 < 8
        Goto libre
      ${EndIf}
      MessageBox MB_RETRYCANCEL|MB_ICONEXCLAMATION "${NOM} est encore ouverte. Fermez-la, puis cliquez sur Réessayer." /SD IDCANCEL IDRETRY libre
      Abort
    ${EndIf}
    FileClose $0
  ${EndIf}
FunctionEnd
!macroend
!insertmacro FERMER ""
!insertmacro FERMER "un."

; Retire seulement les fichiers du programme : ce que l'utilisateur aurait ajouté reste
!macro RETIRER
  RMDir /r "$INSTDIR\resources"
  RMDir /r "$INSTDIR\locales"
  Delete "$INSTDIR\*.dll"
  Delete "$INSTDIR\*.pak"
  Delete "$INSTDIR\*.bin"
  Delete "$INSTDIR\icudtl.dat"
  Delete "$INSTDIR\vk_swiftshader_icd.json"
  Delete "$INSTDIR\version"
  Delete "$INSTDIR\LICENSE"
  Delete "$INSTDIR\LICENSES.chromium.html"
  Delete "$INSTDIR\LISEZ-MOI.txt"
  Delete "$INSTDIR\${EXE}"
!macroend

Function .onInit
  ${IfNot} ${RunningX64}
  ${OrIfNot} ${AtLeastWin10}
    MessageBox MB_OK|MB_ICONSTOP "${NOM} a besoin de Windows 10 ou 11 en 64 bits." /SD IDOK
    Abort
  ${EndIf}
FunctionEnd

Section
  Call fermer
  ${If} ${FileExists} "$INSTDIR\${EXE}"
    !insertmacro RETIRER
  ${EndIf}
  SetOutPath "$INSTDIR"
  ; Les musiques sont déjà compressées : elles sont copiées telles quelles
  SetCompress off
  File /r "${PAQUET}/resources"
  SetCompress auto
  File /r /x resources "${PAQUET}/*.*"
  WriteUninstaller "$INSTDIR\Desinstaller.exe"
  CreateShortcut "$DESKTOP\${NOM}.lnk" "$INSTDIR\${EXE}"
  CreateShortcut "$SMPROGRAMS\${NOM}.lnk" "$INSTDIR\${EXE}"
  WriteRegStr HKCU "${DES}" "DisplayName" "${NOM}"
  WriteRegStr HKCU "${DES}" "DisplayVersion" "${V}"
  WriteRegStr HKCU "${DES}" "Publisher" "${NOM}"
  WriteRegStr HKCU "${DES}" "DisplayIcon" "$INSTDIR\${EXE}"
  WriteRegStr HKCU "${DES}" "InstallLocation" "$INSTDIR"
  WriteRegStr HKCU "${DES}" "UninstallString" '"$INSTDIR\Desinstaller.exe"'
  WriteRegStr HKCU "${DES}" "QuietUninstallString" '"$INSTDIR\Desinstaller.exe" /S'
  WriteRegDWORD HKCU "${DES}" "NoModify" 1
  WriteRegDWORD HKCU "${DES}" "NoRepair" 1
  ${GetSize} "$INSTDIR" "/S=0K" $0 $1 $2
  IntFmt $0 "0x%08X" $0
  WriteRegDWORD HKCU "${DES}" "EstimatedSize" "$0"
SectionEnd

Section "Uninstall"
  Call un.fermer
  !insertmacro RETIRER
  Delete "$INSTDIR\Desinstaller.exe"
  RMDir "$INSTDIR"
  Delete "$DESKTOP\${NOM}.lnk"
  Delete "$SMPROGRAMS\${NOM}.lnk"
  DeleteRegKey HKCU "${DES}"
  MessageBox MB_YESNO|MB_ICONQUESTION|MB_DEFBUTTON2 "Supprimer aussi vos sons ajoutés, vos favoris et vos réglages ?$\r$\nIls ne pourront pas être récupérés." /SD IDNO IDNO garder
  RMDir /r "$APPDATA\${NOM}"
  garder:
SectionEnd
