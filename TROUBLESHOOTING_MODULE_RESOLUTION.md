# Troubleshooting: UnableToResolveError - Module Resolution Issue

## Problem Summary
The Metro bundler is trying to resolve modules from an old project path (`CrashProject-main`) instead of the current project path (`CrashProject-1`). This is a classic Metro cache issue.

## Root Causes
1. **Stale Metro Bundler Cache**: Metro has cached module paths from a previous project location
2. **Dynamic Import Issue**: The dynamic `import()` in SplashScreen.tsx was causing additional resolution problems (now fixed)
3. **Path Mismatch**: The bundler is looking in `CrashProject-main` but the project is in `CrashProject-1`

## ✅ Solution Steps (In Order)

### Step 1: Fix the Code (Already Done)
- ✅ Changed dynamic import to static import in `SplashScreen.tsx`
- ✅ This prevents Metro from trying to resolve modules at runtime

### Step 2: Clear All Caches

#### Option A: Using the Provided Script (Windows)
```bash
# Run the batch file
clear-cache.bat

# Then start with cache clear flag
npm start -- --clear
```

#### Option B: Manual Cache Clearing (Windows PowerShell)
```powershell
# Stop the Metro bundler if running (Ctrl+C)

# Clear Metro cache
Remove-Item -Recurse -Force "$env:TEMP\metro-*" -ErrorAction SilentlyContinue
Remove-Item -Recurse -Force "$env:TEMP\haste-*" -ErrorAction SilentlyContinue

# Clear Expo cache
Remove-Item -Recurse -Force ".expo" -ErrorAction SilentlyContinue
Remove-Item -Recurse -Force "node_modules\.cache" -ErrorAction SilentlyContinue

# Clear npm cache (optional but recommended)
npm cache clean --force

# Reinstall dependencies
Remove-Item -Recurse -Force "node_modules"
npm install

# Start with cache clear
npm start -- --clear
```

#### Option C: Using Expo CLI Commands
```bash
# Stop Metro bundler (Ctrl+C)

# Clear Expo cache
npx expo start --clear

# Or more aggressive:
npx expo start -c
```

### Step 3: Verify File Structure
Ensure your project structure matches:
```
CrashProject-1/
├── app/
│   ├── _layout.tsx
│   ├── index.tsx
│   ├── screens/
│   │   └── SplashScreen/
│   │       └── SplashScreen.tsx
│   ├── contexts/
│   ├── utils/
│   │   └── storage.ts
│   └── ...
├── package.json
├── app.json
└── node_modules/
```

### Step 4: Check for Path References
Search for any hardcoded paths to `CrashProject-main`:
```bash
# Windows PowerShell
Select-String -Path . -Pattern "CrashProject-main" -Recurse
```

### Step 5: Restart Development Server
```bash
# Make sure to use the --clear flag
npm start -- --clear

# Or
npx expo start --clear
```

## 🔍 Additional Debugging Steps

### If the issue persists:

1. **Check Metro Config** (if you have a custom one):
   ```bash
   # Look for metro.config.js in root
   # Ensure watchFolders doesn't reference old paths
   ```

2. **Verify Node Modules**:
   ```bash
   # Delete and reinstall
   rm -rf node_modules
   npm install
   ```

3. **Check for Symlinks**:
   - Ensure there are no symlinks pointing to `CrashProject-main`
   - Windows: Check if OneDrive is creating symlinks

4. **Verify OneDrive Sync**:
   - OneDrive can sometimes cause path resolution issues
   - Try moving project outside OneDrive temporarily to test

5. **Check Environment Variables**:
   ```powershell
   # Check if any env vars point to old path
   Get-ChildItem Env: | Where-Object { $_.Value -like "*CrashProject-main*" }
   ```

## 📋 Best Practices to Prevent This Issue

1. **Always use static imports** instead of dynamic imports when possible
2. **Clear cache when moving projects**: Use `npm start -- --clear` after moving/copying projects
3. **Avoid hardcoded paths**: Use relative imports (`../../utils/storage`)
4. **Keep node_modules clean**: Delete and reinstall when switching branches or after major updates

## 🎯 Quick Fix Command (All-in-One)

For Windows PowerShell, run this complete sequence:

```powershell
# Stop any running Metro bundler first (Ctrl+C)

# Clear all caches
Remove-Item -Recurse -Force "$env:TEMP\metro-*","$env:TEMP\haste-*",".expo","node_modules\.cache" -ErrorAction SilentlyContinue
npm cache clean --force

# Reinstall dependencies
Remove-Item -Recurse -Force "node_modules"
npm install

# Start with cleared cache
npm start -- --clear
```

## ✅ Verification

After clearing caches, you should see:
- Metro bundler starts without errors
- No references to `CrashProject-main` in error messages
- SplashScreen loads correctly
- All imports resolve properly

## 📞 If Still Not Working

1. Check the exact error message - it should now reference `CrashProject-1` not `CrashProject-main`
2. Verify all file paths are correct (case-sensitive on some systems)
3. Try creating a fresh Expo project and copying your code over
4. Check Expo and React Native versions for compatibility issues

