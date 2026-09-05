!macro customInstall
  # Install demug-daemon as a Windows Service using nssm
  # Path to nssm.exe in the installation directory
  ${NSInstallDir}\resources\nssm.exe install demug-daemon "C:\Program Files\deMug\demug-server.exe"
  ${NSInstallDir}\resources\nssm.exe set demug-daemon AppDirectory "C:\Program Files\deMug"
  ${NSInstallDir}\resources\nssm.exe set demug-daemon Start SERVICE_AUTO_START
  ${NSInstallDir}\resources\nssm.exe start demug-daemon
!macroend
