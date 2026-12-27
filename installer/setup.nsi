Unicode true
!ifndef VERSION
  !define VERSION "3.1.2"
!endif
!ifndef VERSION_DOTTED
  !define VERSION_DOTTED "${VERSION}.0"
!endif
!ifndef ROOT
  !define ROOT ".."
!endif
!ifndef STAGE
  !define STAGE "../build/installer"
!endif
!ifndef APP_EXE
  !define APP_EXE "../release/AlNaser-Windows.exe"
!endif
!ifndef OUTFILE
  !define OUTFILE "../artifacts/AlNaser-Setup-${VERSION}.exe"
!endif
!ifndef ESTIMATED_SIZE
  !define ESTIMATED_SIZE 82000
!endif

!define PRODUCT "آل ناصر | مدیریت فروش"
!define PUBLISHER "پخش مواد غذایی آل ناصر"
!define SHORTCUT "آل ناصر | مدیریت فروش"
!define MENU_FOLDER "آل ناصر"
!define REG_UNINSTALL "Software\Microsoft\Windows\CurrentVersion\Uninstall\AlNaser"

Name "${PRODUCT}"
OutFile "${OUTFILE}"
Caption "نصب آل ناصر | مدیریت فروش • ${VERSION}"
UninstallCaption "حذف آل ناصر | مدیریت فروش"
BrandingText "آل ناصر • پخش مواد غذایی"
InstallDir "$LOCALAPPDATA\Programs\AlNaser"
InstallDirRegKey HKCU "${REG_UNINSTALL}" "InstallLocation"
RequestExecutionLevel user
ManifestSupportedOS Win10
ManifestDPIAware true
SetCompressor /SOLID lzma
SetCompressorDictSize 16
SetDateSave off
SetOverwrite on
AllowSkipFiles off
ShowInstDetails hide
ShowUninstDetails hide
CRCCheck force

VIProductVersion ${VERSION_DOTTED}
VIFileVersion ${VERSION_DOTTED}
VIAddVersionKey /LANG=1033 "ProductName" "Al Naser Food Distribution"
VIAddVersionKey /LANG=1033 "CompanyName" "Al Naser Food Distribution"
VIAddVersionKey /LANG=1033 "FileDescription" "Al Naser Windows Setup"
VIAddVersionKey /LANG=1033 "FileVersion" "${VERSION}"
VIAddVersionKey /LANG=1033 "ProductVersion" "${VERSION}"
VIAddVersionKey /LANG=1033 "OriginalFilename" "AlNaser-Setup-${VERSION}.exe"
VIAddVersionKey /LANG=1033 "InternalName" "AlNaserSetup"
VIAddVersionKey /LANG=1033 "LegalCopyright" "Al Naser Food Distribution"
VIAddVersionKey /LANG=1065 "ProductName" "${PRODUCT}"
VIAddVersionKey /LANG=1065 "CompanyName" "${PUBLISHER}"
VIAddVersionKey /LANG=1065 "FileDescription" "نصب‌کنندهٔ آل ناصر برای ویندوز"
VIAddVersionKey /LANG=1065 "FileVersion" "${VERSION}"
VIAddVersionKey /LANG=1065 "ProductVersion" "${VERSION}"
VIAddVersionKey /LANG=1065 "OriginalFilename" "AlNaser-Setup-${VERSION}.exe"
VIAddVersionKey /LANG=1065 "InternalName" "AlNaserSetup"
VIAddVersionKey /LANG=1065 "LegalCopyright" "${PUBLISHER}"

!include "MUI2.nsh"
!include "LogicLib.nsh"
!include "WinVer.nsh"
!include "FileFunc.nsh"
!include "nsDialogs.nsh"
!insertmacro GetParameters
!insertmacro GetOptions

!define MUI_ICON "${ROOT}/build/icon.ico"
!define MUI_UNICON "${ROOT}/build/icon.ico"
!define MUI_HEADERIMAGE
!define MUI_HEADERIMAGE_RIGHT
!define MUI_HEADERIMAGE_BITMAP "${STAGE}/header.bmp"
!define MUI_HEADERIMAGE_BITMAP_RTL "${STAGE}/header.bmp"
!define MUI_HEADERIMAGE_UNBITMAP "${STAGE}/header.bmp"
!define MUI_HEADERIMAGE_UNBITMAP_RTL "${STAGE}/header.bmp"
!define MUI_WELCOMEFINISHPAGE_BITMAP "${STAGE}/wizard.bmp"
!define MUI_UNWELCOMEFINISHPAGE_BITMAP "${STAGE}/wizard.bmp"
!define MUI_BGCOLOR "101827"
!define MUI_TEXTCOLOR "DCE6F2"
!define MUI_INSTFILESPAGE_COLORS "DCE6F2 17243A"
!define MUI_INSTFILESPAGE_PROGRESSBAR "smooth colored"
!define MUI_FINISHPAGE_NOREBOOTSUPPORT
!define MUI_ABORTWARNING
!define MUI_ABORTWARNING_CANCEL_DEFAULT
!define MUI_ABORTWARNING_TEXT "نصب هنوز تمام نشده است. آیا می‌خواهید از نصب‌کننده خارج شوید؟"
!define MUI_UNABORTWARNING
!define MUI_UNABORTWARNING_CANCEL_DEFAULT
!define MUI_UNABORTWARNING_TEXT "آیا می‌خواهید از برنامهٔ حذف آل ناصر خارج شوید؟"
!define MUI_CUSTOMFUNCTION_GUIINIT CustomGuiInit
!define MUI_CUSTOMFUNCTION_UNGUIINIT un.CustomGuiInit

!define MUI_WELCOMEPAGE_TITLE "به آل ناصر خوش آمدید"
!define MUI_WELCOMEPAGE_TITLE_3LINES
!define MUI_WELCOMEPAGE_TEXT "نسخهٔ کامل و آفلاین مدیریت فروش$\r$\nپخش مواد غذایی آل ناصر • ${VERSION}$\r$\n$\r$\nفاکتور و چاپ، استعلام قیمت، انبار، خرید و سفارش، حساب مشتریان، گزارش و دستیار فارسی در یک برنامه.$\r$\n$\r$\nنصب برای حساب فعلی و بدون نیاز به دسترسی مدیر انجام می‌شود. اطلاعات و پشتیبان‌های قبلی حفظ می‌شوند.$\r$\n$\r$\nاگر برنامه باز است، پیش از ارتقا آن را از تنظیمات ببندید. برای ادامه روی «بعدی» بزنید."
!define MUI_PAGE_CUSTOMFUNCTION_SHOW StyleWelcome
!insertmacro MUI_PAGE_WELCOME

Page custom OptionsPage OptionsLeave

!define MUI_PAGE_HEADER_TEXT "انتخاب پوشهٔ نصب"
!define MUI_PAGE_HEADER_SUBTEXT "می‌توانید پوشهٔ پیشنهادی را نگه دارید یا مسیر دیگری انتخاب کنید."
!define MUI_DIRECTORYPAGE_TEXT_TOP "نسخهٔ کامل در پوشهٔ زیر نصب می‌شود. برای انتخاب مسیر دیگر روی «مرور» بزنید. اطلاعات برنامه در پوشهٔ کاربر نگهداری می‌شود."
!define MUI_DIRECTORYPAGE_TEXT_DESTINATION "پوشهٔ مقصد"
!define MUI_DIRECTORYPAGE_BGCOLOR "17243A"
!define MUI_DIRECTORYPAGE_TEXTCOLOR "DCE6F2"
!define MUI_DIRECTORYPAGE_VERIFYONLEAVE
!define MUI_PAGE_CUSTOMFUNCTION_SHOW StyleDirectory
!define MUI_PAGE_CUSTOMFUNCTION_LEAVE DirectoryLeave
!insertmacro MUI_PAGE_DIRECTORY

!define MUI_PAGE_HEADER_TEXT "در حال نصب آل ناصر"
!define MUI_PAGE_HEADER_SUBTEXT "فایل‌های برنامه، راهنما و میان‌برهای انتخاب‌شده آماده می‌شوند."
!define MUI_PAGE_CUSTOMFUNCTION_SHOW StyleInstFiles
!insertmacro MUI_PAGE_INSTFILES

!define MUI_FINISHPAGE_TITLE "نصب آل ناصر کامل شد"
!define MUI_FINISHPAGE_TITLE_3LINES
!define MUI_FINISHPAGE_TEXT "نسخهٔ کامل آمادهٔ استفاده است.$\r$\nاطلاعات و پشتیبان‌های قبلی حفظ شدند. برای خروج کامل از برنامه از تنظیمات استفاده کنید."
!define MUI_FINISHPAGE_TEXT_LARGE
!define MUI_FINISHPAGE_RUN "$INSTDIR\AlNaser-Windows.exe"
!define MUI_FINISHPAGE_RUN_TEXT "اجرای آل ناصر اکنون"
!define MUI_FINISHPAGE_SHOWREADME "$INSTDIR\START-HERE.txt"
!define MUI_FINISHPAGE_SHOWREADME_TEXT "نمایش راهنمای فارسی"
!define MUI_FINISHPAGE_SHOWREADME_NOTCHECKED
!define MUI_FINISHPAGE_BUTTON "پایان"
!define MUI_PAGE_CUSTOMFUNCTION_SHOW StyleFinish
!insertmacro MUI_PAGE_FINISH

!define MUI_WELCOMEPAGE_TITLE "حذف آل ناصر"
!define MUI_WELCOMEPAGE_TITLE_3LINES
!define MUI_WELCOMEPAGE_TEXT "این برنامه فایل‌های نصب‌شده و میان‌برهای آل ناصر را حذف می‌کند.$\r$\n$\r$\nاطلاعات، رمز و پشتیبان‌های شما در %APPDATA%\AlNaser حفظ می‌شوند و حذف نخواهند شد.$\r$\n$\r$\nاگر برنامه باز است، پیش از ادامه آن را از تنظیمات ببندید."
!define MUI_PAGE_CUSTOMFUNCTION_SHOW un.StyleWelcome
!insertmacro MUI_UNPAGE_WELCOME

!define MUI_PAGE_HEADER_TEXT "تأیید حذف برنامه"
!define MUI_PAGE_HEADER_SUBTEXT "فقط فایل‌های برنامه و میان‌برهای آن حذف می‌شوند."
!define MUI_UNCONFIRMPAGE_TEXT_TOP "آل ناصر از پوشهٔ زیر حذف می‌شود. اطلاعات و پشتیبان‌های شما در %APPDATA%\AlNaser حفظ می‌شوند. برای ادامه روی «حذف برنامه» بزنید."
!define MUI_UNCONFIRMPAGE_TEXT_LOCATION "پوشهٔ برنامه"
!define MUI_PAGE_CUSTOMFUNCTION_SHOW un.StyleConfirm
!insertmacro MUI_UNPAGE_CONFIRM

!define MUI_PAGE_HEADER_TEXT "در حال حذف آل ناصر"
!define MUI_PAGE_HEADER_SUBTEXT "فایل‌ها و میان‌برهای برنامه حذف می‌شوند؛ اطلاعات شما حفظ می‌شوند."
!define MUI_PAGE_CUSTOMFUNCTION_SHOW un.StyleInstFiles
!insertmacro MUI_UNPAGE_INSTFILES

!define MUI_FINISHPAGE_TITLE "حذف برنامه پایان یافت"
!define MUI_FINISHPAGE_TITLE_3LINES
!define MUI_FINISHPAGE_TEXT "آل ناصر از این دستگاه حذف شد.$\r$\n$\r$\nاطلاعات و پشتیبان‌های شما در %APPDATA%\AlNaser حفظ شدند. در صورت نصب مجدد، همان اطلاعات در دسترس خواهند بود."
!define MUI_FINISHPAGE_BUTTON "پایان"
!define MUI_PAGE_CUSTOMFUNCTION_SHOW un.StyleFinish
!insertmacro MUI_UNPAGE_FINISH

!insertmacro MUI_LANGUAGE "Farsi"
SetFont /LANG=1065 "Tahoma" 9
MiscButtonText "قبلی" "بعدی" "انصراف" "بستن"
InstallButtonText "نصب برنامه"
UninstallButtonText "حذف برنامه"
CompletedText "پایان یافت"

Var DesktopShortcut
Var StartMenuShortcut
Var OptionsDialog
Var DesktopControl
Var StartMenuControl
Var OptionsFont

!macro EnsureAppClosed
  ${If} ${FileExists} "$INSTDIR\AlNaser-Windows.exe"
    ClearErrors
    FileOpen $0 "$INSTDIR\AlNaser-Windows.exe" a
    ${If} ${Errors}
      MessageBox MB_OK|MB_ICONEXCLAMATION|MB_RTLREADING "فایل برنامه در دسترس نیست. اگر آل ناصر باز است، از تنظیمات ← خروج از برنامه استفاده کنید و دوباره تلاش کنید. همچنین دسترسی نوشتن به پوشهٔ برنامه را بررسی کنید." /SD IDOK
      SetErrorLevel 2
      Abort
    ${EndIf}
    FileClose $0
  ${EndIf}
!macroend

Function .onInit
  SetShellVarContext current
  ${IfNot} ${AtLeastWin10}
    MessageBox MB_OK|MB_ICONSTOP|MB_RTLREADING "این نسخه برای Windows 10 و جدیدتر ساخته شده است." /SD IDOK
    SetErrorLevel 2
    Abort
  ${EndIf}
  StrCpy $DesktopShortcut 1
  StrCpy $StartMenuShortcut 1
  ClearErrors
  ReadRegStr $0 HKCU "${REG_UNINSTALL}" "DesktopShortcut"
  ${IfNot} ${Errors}
    ${If} $0 != ""
      StrCpy $DesktopShortcut $0
    ${EndIf}
  ${EndIf}
  ClearErrors
  ReadRegStr $0 HKCU "${REG_UNINSTALL}" "StartMenuShortcut"
  ${IfNot} ${Errors}
    ${If} $0 != ""
      StrCpy $StartMenuShortcut $0
    ${EndIf}
  ${EndIf}
  ${GetParameters} $1
  ClearErrors
  ${GetOptions} $1 "/NODESKTOP" $0
  ${IfNot} ${Errors}
    StrCpy $DesktopShortcut 0
  ${EndIf}
  ClearErrors
  ${GetOptions} $1 "/NOSTARTMENU" $0
  ${IfNot} ${Errors}
    StrCpy $StartMenuShortcut 0
  ${EndIf}
FunctionEnd

Function CustomGuiInit
  SetCtlColors $mui.Header.Text "E8BC69" "101827"
  SetCtlColors $mui.Header.SubText "B8C8DC" "101827"
  SetCtlColors $mui.Branding.Background "" "101827"
  SetCtlColors $mui.Branding.Text "E8BC69" "101827"
  SendMessage $mui.Branding.Text ${WM_SETTEXT} 0 "STR:آل ناصر • پخش مواد غذایی"
FunctionEnd

Function un.CustomGuiInit
  SetCtlColors $mui.Header.Text "E8BC69" "101827"
  SetCtlColors $mui.Header.SubText "B8C8DC" "101827"
  SetCtlColors $mui.Branding.Background "" "101827"
  SetCtlColors $mui.Branding.Text "E8BC69" "101827"
  SendMessage $mui.Branding.Text ${WM_SETTEXT} 0 "STR:آل ناصر • پخش مواد غذایی"
FunctionEnd

Function StyleWelcome
  SetCtlColors $mui.WelcomePage.Title "E8BC69" "101827"
FunctionEnd

Function un.StyleWelcome
  SetCtlColors $mui.WelcomePage.Title "E8BC69" "101827"
FunctionEnd

Function StyleFinish
  SetCtlColors $mui.FinishPage.Title "E8BC69" "101827"
  System::Call 'UXTHEME::SetWindowTheme(p$mui.FinishPage.Run,w" ",w" ")'
  System::Call 'UXTHEME::SetWindowTheme(p$mui.FinishPage.ShowReadme,w" ",w" ")'
FunctionEnd

Function un.StyleFinish
  SetCtlColors $mui.FinishPage.Title "E8BC69" "101827"
FunctionEnd

Function StyleDirectory
  SetCtlColors $mui.DirectoryPage "" "101827"
  SetCtlColors $mui.DirectoryPage.Text "DCE6F2" "101827"
  SetCtlColors $mui.DirectoryPage.DirectoryBox "DCE6F2" "101827"
  SetCtlColors $mui.DirectoryPage.SpaceRequired "B8C8DC" "101827"
  SetCtlColors $mui.DirectoryPage.SpaceAvailable "B8C8DC" "101827"
FunctionEnd

Function StyleInstFiles
  SetCtlColors $mui.InstFilesPage "" "101827"
  SetCtlColors $mui.InstFilesPage.Text "DCE6F2" "101827"
FunctionEnd

Function un.StyleConfirm
  SetCtlColors $mui.UnConfirmPage "" "101827"
  SetCtlColors $mui.UnConfirmPage.Text "DCE6F2" "101827"
  SetCtlColors $mui.UnConfirmPage.DirectoryText "DCE6F2" "101827"
  SetCtlColors $mui.UnConfirmPage.Directory "DCE6F2" "17243A"
FunctionEnd

Function un.StyleInstFiles
  SetCtlColors $mui.InstFilesPage "" "101827"
  SetCtlColors $mui.InstFilesPage.Text "DCE6F2" "101827"
FunctionEnd

Function OptionsPage
  !insertmacro MUI_HEADER_TEXT "گزینه‌های نصب" "تمام امکانات برنامه نصب می‌شود؛ میان‌برها اختیاری‌اند."
  nsDialogs::Create 1018
  Pop $OptionsDialog
  ${If} $OptionsDialog == error
    Abort
  ${EndIf}
  nsDialogs::SetRTL 1
  SetCtlColors $OptionsDialog "" "101827"

  ${NSD_CreateLabel} 12u 8u 276u 19u "نسخهٔ کامل و آفلاین"
  Pop $0
  SetCtlColors $0 "E8BC69" "101827"
  CreateFont $OptionsFont "Tahoma" 12 700
  SendMessage $0 ${WM_SETFONT} $OptionsFont 0

  ${NSD_CreateLabel} 12u 33u 276u 23u "فاکتور و چاپ • استعلام قیمت • انبار و خرید • حساب مشتریان • گزارش و دستیار فارسی"
  Pop $0
  SetCtlColors $0 "DCE6F2" "101827"

  ${NSD_CreateCheckbox} 12u 65u 276u 15u "ایجاد میان‌بر روی دسکتاپ"
  Pop $DesktopControl
  SetCtlColors $DesktopControl "DCE6F2" "101827"
  System::Call 'UXTHEME::SetWindowTheme(p$DesktopControl,w" ",w" ")'
  ${If} $DesktopShortcut == 1
    ${NSD_Check} $DesktopControl
  ${EndIf}

  ${NSD_CreateCheckbox} 12u 85u 276u 15u "ایجاد میان‌بر در منوی Start"
  Pop $StartMenuControl
  SetCtlColors $StartMenuControl "DCE6F2" "101827"
  System::Call 'UXTHEME::SetWindowTheme(p$StartMenuControl,w" ",w" ")'
  ${If} $StartMenuShortcut == 1
    ${NSD_Check} $StartMenuControl
  ${EndIf}

  ${NSD_CreateLabel} 12u 114u 276u 15u "اطلاعات و پشتیبان‌های قبلی حفظ می‌شوند."
  Pop $0
  SetCtlColors $0 "E8BC69" "101827"
  nsDialogs::Show
FunctionEnd

Function OptionsLeave
  ${NSD_GetState} $DesktopControl $DesktopShortcut
  ${NSD_GetState} $StartMenuControl $StartMenuShortcut
FunctionEnd

Function DirectoryLeave
  !insertmacro EnsureAppClosed
FunctionEnd

Section "-Core"
  !insertmacro EnsureAppClosed
  SetOutPath "$INSTDIR"
  File "/oname=AlNaser-Windows.exe" "${APP_EXE}"
  File "/oname=START-HERE.txt" "${STAGE}/START-HERE.txt"
  File "/oname=THIRD-PARTY-NOTICES.txt" "${STAGE}/THIRD-PARTY-NOTICES.txt"
  File "/oname=SHA256SUMS.txt" "${STAGE}/SHA256SUMS.txt"
  File "/oname=logo.svg" "${ROOT}/public/logo.svg"
  File "/oname=AlNaser-Diagnostic.cmd" "${ROOT}/windows/AlNaser-Diagnostic.cmd"
  SetOutPath "$INSTDIR\licenses"
  File "/oname=Node.txt" "${STAGE}/licenses/Node.txt"
  File "/oname=NSIS.txt" "${STAGE}/licenses/NSIS.txt"
  File "/oname=ExcelJS.txt" "${STAGE}/licenses/ExcelJS.txt"
  File "/oname=Jalaali-JS.txt" "${STAGE}/licenses/Jalaali-JS.txt"
  File "/oname=Lucide.txt" "${STAGE}/licenses/Lucide.txt"
  File "/oname=React.txt" "${STAGE}/licenses/React.txt"
  File "/oname=ReactDOM.txt" "${STAGE}/licenses/ReactDOM.txt"
  File "/oname=Vazirmatn.txt" "${STAGE}/licenses/Vazirmatn.txt"
  SetOutPath "$INSTDIR"
  WriteUninstaller "$INSTDIR\Uninstall.exe"

  WriteRegStr HKCU "${REG_UNINSTALL}" "DisplayName" "${PRODUCT}"
  WriteRegStr HKCU "${REG_UNINSTALL}" "DisplayVersion" "${VERSION}"
  WriteRegStr HKCU "${REG_UNINSTALL}" "Publisher" "${PUBLISHER}"
  WriteRegStr HKCU "${REG_UNINSTALL}" "DisplayIcon" "$INSTDIR\AlNaser-Windows.exe,0"
  WriteRegStr HKCU "${REG_UNINSTALL}" "InstallLocation" "$INSTDIR"
  WriteRegStr HKCU "${REG_UNINSTALL}" "UninstallString" '"$INSTDIR\Uninstall.exe"'
  WriteRegStr HKCU "${REG_UNINSTALL}" "QuietUninstallString" '"$INSTDIR\Uninstall.exe" /S'
  WriteRegStr HKCU "${REG_UNINSTALL}" "DesktopShortcut" "$DesktopShortcut"
  WriteRegStr HKCU "${REG_UNINSTALL}" "StartMenuShortcut" "$StartMenuShortcut"
  WriteRegDWORD HKCU "${REG_UNINSTALL}" "NoModify" 1
  WriteRegDWORD HKCU "${REG_UNINSTALL}" "NoRepair" 1
  WriteRegDWORD HKCU "${REG_UNINSTALL}" "EstimatedSize" ${ESTIMATED_SIZE}

  ${If} $DesktopShortcut == 1
    CreateShortcut "$DESKTOP\${SHORTCUT}.lnk" "$INSTDIR\AlNaser-Windows.exe" "" "$INSTDIR\AlNaser-Windows.exe" 0
  ${Else}
    Delete "$DESKTOP\${SHORTCUT}.lnk"
  ${EndIf}
  ${If} $StartMenuShortcut == 1
    CreateDirectory "$SMPROGRAMS\${MENU_FOLDER}"
    CreateShortcut "$SMPROGRAMS\${MENU_FOLDER}\${SHORTCUT}.lnk" "$INSTDIR\AlNaser-Windows.exe" "" "$INSTDIR\AlNaser-Windows.exe" 0
    CreateShortcut "$SMPROGRAMS\${MENU_FOLDER}\راهنمای استفاده.lnk" "$INSTDIR\START-HERE.txt" "" "$INSTDIR\AlNaser-Windows.exe" 0
    CreateShortcut "$SMPROGRAMS\${MENU_FOLDER}\تشخیص خطای شروع.lnk" "$INSTDIR\AlNaser-Diagnostic.cmd" "" "$INSTDIR\AlNaser-Windows.exe" 0
    CreateShortcut "$SMPROGRAMS\${MENU_FOLDER}\حذف آل ناصر.lnk" "$INSTDIR\Uninstall.exe" "" "$INSTDIR\AlNaser-Windows.exe" 0
  ${Else}
    Delete "$SMPROGRAMS\${MENU_FOLDER}\${SHORTCUT}.lnk"
    Delete "$SMPROGRAMS\${MENU_FOLDER}\راهنمای استفاده.lnk"
    Delete "$SMPROGRAMS\${MENU_FOLDER}\تشخیص خطای شروع.lnk"
    Delete "$SMPROGRAMS\${MENU_FOLDER}\حذف آل ناصر.lnk"
    RMDir "$SMPROGRAMS\${MENU_FOLDER}"
  ${EndIf}
SectionEnd

Function un.onInit
  SetShellVarContext current
  !insertmacro EnsureAppClosed
FunctionEnd

Section "Uninstall"
  !insertmacro EnsureAppClosed
  SetOutPath "$TEMP"
  ClearErrors
  Delete "$INSTDIR\AlNaser-Windows.exe"
  ${If} ${Errors}
    MessageBox MB_OK|MB_ICONEXCLAMATION|MB_RTLREADING "حذف فایل برنامه ممکن نشد. اگر آل ناصر باز است، از تنظیمات ← خروج از برنامه استفاده کنید و دوباره تلاش کنید." /SD IDOK
    SetErrorLevel 2
    Abort
  ${EndIf}
  Delete "$DESKTOP\${SHORTCUT}.lnk"
  Delete "$SMPROGRAMS\${MENU_FOLDER}\${SHORTCUT}.lnk"
  Delete "$SMPROGRAMS\${MENU_FOLDER}\راهنمای استفاده.lnk"
  Delete "$SMPROGRAMS\${MENU_FOLDER}\تشخیص خطای شروع.lnk"
  Delete "$SMPROGRAMS\${MENU_FOLDER}\حذف آل ناصر.lnk"
  RMDir "$SMPROGRAMS\${MENU_FOLDER}"
  Delete "$INSTDIR\START-HERE.txt"
  Delete "$INSTDIR\THIRD-PARTY-NOTICES.txt"
  Delete "$INSTDIR\SHA256SUMS.txt"
  Delete "$INSTDIR\logo.svg"
  Delete "$INSTDIR\AlNaser-Diagnostic.cmd"
  Delete "$INSTDIR\licenses\Node.txt"
  Delete "$INSTDIR\licenses\NSIS.txt"
  Delete "$INSTDIR\licenses\ExcelJS.txt"
  Delete "$INSTDIR\licenses\Jalaali-JS.txt"
  Delete "$INSTDIR\licenses\Lucide.txt"
  Delete "$INSTDIR\licenses\React.txt"
  Delete "$INSTDIR\licenses\ReactDOM.txt"
  Delete "$INSTDIR\licenses\Vazirmatn.txt"
  RMDir "$INSTDIR\licenses"
  Delete "$INSTDIR\Uninstall.exe"
  RMDir "$INSTDIR"
  DeleteRegKey HKCU "${REG_UNINSTALL}"
SectionEnd
