@echo off
REM Clear all Expo/Metro caches on Windows

echo 🧹 Clearing Expo and Metro caches...

REM Clear Metro bundler cache
if exist "%TEMP%\metro-*" rmdir /s /q "%TEMP%\metro-*"
if exist "%TEMP%\haste-*" rmdir /s /q "%TEMP%\haste-*"

REM Clear Expo cache
if exist ".expo" rmdir /s /q ".expo"
if exist "node_modules\.cache" rmdir /s /q "node_modules\.cache"

REM Clear npm cache (optional)
REM call npm cache clean --force

echo ✅ Cache cleared! Now run: npm start -- --clear
pause

