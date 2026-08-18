' Starts both the backend and frontend dev servers completely in the
' background (no console windows), then opens the site in the
' browser once it's had a few seconds to come up.
' This is what runs automatically at Windows login — see the
' shortcut in the Startup folder.

Set objShell = CreateObject("WScript.Shell")

objShell.Run """C:\Users\abdel\OneDrive\Desktop\Code\CONSTRUCTION-PLATFORM\start-backend.bat""", 0, False
objShell.Run """C:\Users\abdel\OneDrive\Desktop\Code\CONSTRUCTION-PLATFORM\start-frontend.bat""", 0, False

WScript.Sleep 8000

objShell.Run "http://localhost:3000", 1, False
