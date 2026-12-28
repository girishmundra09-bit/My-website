@echo off
cd /d "%~dp0"
set "runtime=java"
for /d %%J in (tools\jdk*) do set "runtime=%%J\bin\java.exe"
"%runtime%" backend\Mundra.java
pause
