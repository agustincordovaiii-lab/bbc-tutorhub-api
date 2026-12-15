@echo off
set PGBIN=C:\Program Files\PostgreSQL\18\bin
set OUT=C:\Users\ADMIN\Documents\bbc-tutorhub-api\backups
for /f %%i in ('powershell -nologo -command "Get-Date -Format yyyy-MM-dd"') do set D=%%i
"%PGBIN%\pg_dump.exe" -h 127.0.0.1 -p 5433 -U postgres -d bbc_tutorhub -F c -w -f "%OUT%\bbc_tutorhub_%D%.dump"
forfiles /p "%OUT%" /m *.dump /d -14 /c "cmd /c del @path"
set COPY2=C:\it108\backup_copy
robocopy "%OUT%" "%COPY2%" *.dump /R:1 /W:1 >nul