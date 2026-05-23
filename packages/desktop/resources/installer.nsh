!macro customInstall
  # Install opencode-daemon as a Windows Service using nssm
  # Path to nssm.exe in the installation directory
  ${NSInstallDir}\resources\nssm.exe install opencode-daemon "C:\Program Files\OpenCode\opencode-server.exe"
  ${NSInstallDir}\resources\nssm.exe set opencode-daemon AppDirectory "C:\Program Files\OpenCode"
  ${NSInstallDir}\resources\nssm.exe set opencode-daemon Start SERVICE_AUTO_START
  ${NSInstallDir}\resources\nssm.exe start opencode-daemon
!macroend
