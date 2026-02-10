//=auto-detect bundle ID if the app still exists

defaults read "/Applications/zoom.us.app/Contents/Info" CFBundleIdentifier

///=dry run to see which files will be impacted

./remove-app-uninstall-leftovers.sh --dry-run us.zoom.xos

//=to be able to restore later

./remove-app-uninstall-leftovers.sh --trash us.zoom.xos

//=delete

./remove-app-uninstall-leftovers.sh --delete us.zoom.xos
