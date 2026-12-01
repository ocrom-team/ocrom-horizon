; Ocrom Horizon Windows Browser Registration & Installer Hooks
; Hand-tailored NSIS script registering Ocrom Horizon's Windows Default Apps
; capabilities, URL protocols (http, https, horizon) and HTML associations.

!macro customInstall
  ; Clean up legacy Hinterland registry keys on upgrade
  DeleteRegKey HKCU "Software\Clients\StartMenuInternet\Hinterland"
  DeleteRegValue HKCU "Software\RegisteredApplications" "Hinterland"
  DeleteRegKey HKCU "Software\Classes\HinterlandHTML"
  DeleteRegKey HKCU "Software\Classes\hinterland"

  ; Remove the old display-name registration while keeping the legacy ProgID for default-app compatibility
  DeleteRegKey HKCU "Software\Clients\StartMenuInternet\Neocrom Horizon"
  DeleteRegValue HKCU "Software\RegisteredApplications" "Neocrom Horizon"

  ; Register Ocrom Horizon under RegisteredApplications so Windows Settings > Default Apps lists it cleanly
  WriteRegStr HKCU "Software\Clients\StartMenuInternet\Ocrom Horizon" "" "Ocrom Horizon"
  WriteRegStr HKCU "Software\Clients\StartMenuInternet\Ocrom Horizon\DefaultIcon" "" "$INSTDIR\Ocrom Horizon.exe,0"
  WriteRegStr HKCU "Software\Clients\StartMenuInternet\Ocrom Horizon\shell\open\command" "" '"$INSTDIR\Ocrom Horizon.exe"'

  ; Capabilities metadata for Windows Default Programs UI
  WriteRegStr HKCU "Software\Clients\StartMenuInternet\Ocrom Horizon\Capabilities" "ApplicationName" "Ocrom Horizon"
  WriteRegStr HKCU "Software\Clients\StartMenuInternet\Ocrom Horizon\Capabilities" "ApplicationDescription" "Ocrom Horizon - a private, customizable browser connected to Ocrom ID."
  WriteRegStr HKCU "Software\Clients\StartMenuInternet\Ocrom Horizon\Capabilities" "ApplicationIcon" "$INSTDIR\Ocrom Horizon.exe,0"

  ; Declare supported URL protocols
  WriteRegStr HKCU "Software\Clients\StartMenuInternet\Ocrom Horizon\Capabilities\URLAssociations" "http" "NeocromHorizonHTML"
  WriteRegStr HKCU "Software\Clients\StartMenuInternet\Ocrom Horizon\Capabilities\URLAssociations" "https" "NeocromHorizonHTML"
  WriteRegStr HKCU "Software\Clients\StartMenuInternet\Ocrom Horizon\Capabilities\URLAssociations" "horizon" "NeocromHorizonHTML"

  ; Declare supported HTML file associations
  WriteRegStr HKCU "Software\Clients\StartMenuInternet\Ocrom Horizon\Capabilities\FileAssociations" ".htm" "NeocromHorizonHTML"
  WriteRegStr HKCU "Software\Clients\StartMenuInternet\Ocrom Horizon\Capabilities\FileAssociations" ".html" "NeocromHorizonHTML"

  ; Expose Ocrom Horizon in RegisteredApplications
  WriteRegStr HKCU "Software\RegisteredApplications" "Ocrom Horizon" "Software\Clients\StartMenuInternet\Ocrom Horizon\Capabilities"

  ; Retain the legacy NeocromHorizonHTML ProgID so existing default-app settings keep working
  WriteRegStr HKCU "Software\Classes\NeocromHorizonHTML" "" "Ocrom HTML Document"
  WriteRegStr HKCU "Software\Classes\NeocromHorizonHTML\DefaultIcon" "" "$INSTDIR\Ocrom Horizon.exe,0"
  WriteRegStr HKCU "Software\Classes\NeocromHorizonHTML\shell\open\command" "" '"$INSTDIR\Ocrom Horizon.exe" "%1"'

  ; Register custom protocol handler for horizon://
  WriteRegStr HKCU "Software\Classes\horizon" "" "URL:Ocrom Browser Protocol"
  WriteRegStr HKCU "Software\Classes\horizon" "URL Protocol" ""
  WriteRegStr HKCU "Software\Classes\horizon\DefaultIcon" "" "$INSTDIR\Ocrom Horizon.exe,0"
  WriteRegStr HKCU "Software\Classes\horizon\shell\open\command" "" '"$INSTDIR\Ocrom Horizon.exe" "%1"'
!macroend

!macro customUnInstall
  DeleteRegKey HKCU "Software\Clients\StartMenuInternet\Ocrom Horizon"
  DeleteRegValue HKCU "Software\RegisteredApplications" "Ocrom Horizon"
  DeleteRegKey HKCU "Software\Classes\NeocromHorizonHTML"
  DeleteRegKey HKCU "Software\Classes\horizon"
  DeleteRegKey HKCU "Software\Clients\StartMenuInternet\Hinterland"
  DeleteRegValue HKCU "Software\RegisteredApplications" "Hinterland"
  DeleteRegKey HKCU "Software\Classes\HinterlandHTML"
  DeleteRegKey HKCU "Software\Classes\hinterland"
!macroend
