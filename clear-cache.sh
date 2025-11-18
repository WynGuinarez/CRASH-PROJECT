#!/bin/bash
# Clear all Expo/Metro caches and restart

echo "🧹 Clearing Expo and Metro caches..."

# Clear Metro bundler cache
rm -rf $TMPDIR/metro-*
rm -rf $TMPDIR/haste-*

# Clear Expo cache
rm -rf .expo
rm -rf node_modules/.cache

# Clear watchman (if installed)
watchman watch-del-all 2>/dev/null || true

# Clear npm/yarn cache (optional, uncomment if needed)
# npm cache clean --force
# yarn cache clean

echo "✅ Cache cleared! Now run: npm start -- --clear"

