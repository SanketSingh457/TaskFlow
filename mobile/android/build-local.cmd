@echo off
setlocal
set "JAVA_HOME=%~dp0..\..\.tools\jdk-17.0.20+8"
set "GRADLE_USER_HOME=%~dp0..\..\.gradle-cache"
if not exist "%JAVA_HOME%\bin\java.exe" (
  echo Portable JDK not found at %JAVA_HOME%
  exit /b 1
)
if not defined ANDROID_HOME set "ANDROID_HOME=%LOCALAPPDATA%\Android\Sdk"
call "%~dp0gradlew.bat" %*
set "BUILD_EXIT_CODE=%ERRORLEVEL%"
endlocal & exit /b %BUILD_EXIT_CODE%
