# Phantom Void

Android 8.0+ launcher. Use a current Android System WebView. The activity requests landscape in either direction. Some large-screen Android configurations can override this.

## Install and try

Copy Phantom-Void.apk to the phone, open it from Files, and install. If prompted, allow installation from that app for this install and turn the permission off afterward. Open Phantom Void. Android will ask once to choose your Home app if Phantom Void is not already the default. Select Phantom Void or dismiss to try it first. Check the keyboard, app drawer and orientation on your phone.

Tap the Phantom Void title → Home app settings to change your selection. To switch back, open Android Settings → Apps → Default apps → Home app and select your previous launcher. Switch back before uninstalling.

## Dashboards in 1.3

Home keeps the previous four widgets. Work starts with tasks, a focus timer, weekly review, daily priority and quick notes. Life starts with reading, habits, water, countdown, goal and streak. Select a tab to switch. The last selected page reopens.

Tap Edit to select one to three pages. Tap a widget and drag a bright corner to resize it. Drag the middle to move or swap it. Neighbors shrink when space allows. Save applies changes across pages. Cancel or Back discards them.

Long-press a dock icon or an app in Apps, choose Android widgets, and drag the grip onto the dashboard. Confirm replacement if needed. Approve binding or complete the provider’s configuration if prompted, then Save. Edit → Android app widgets lists all supported providers. Third-party widgets follow the provider’s sizing and update rules.

Tap the microphone beside the prompt to dictate into the current field using Android’s installed speech recognition activity. Check the text before pressing Enter. The recognizer may use an online service. The launcher does not record audio itself.

Tap the ASCII graphic for the space designs. The short charging effect plays while the launcher is visible and is disabled by Low Power or the setting under the title.

Tap a tracker to update it with the split keyboard. Press Enter at each step. Reading supports multiple titles. Select a book to make it active. Its starting page is excluded from the daily reading total. The weekly review shows completed focus minutes, pages and tasks across seven local dates. The bars represent focus sessions. Low Power updates the visible countdown once per minute. There is no background alarm.

Widgets share the same tracker data across pages. Removing a block keeps the data. Tracker entries are stored in the app’s private preferences and are excluded from launcher command history. Uninstalling or clearing the app erases them.

## Controls

- Widgets lets you assign or swap four panels. Tap World Clock to replace individual cities. Tap the ASCII image for seven templates.
- Controls includes media volume and launcher brightness. Auto follows Android brightness. The torch requests camera permission. Internet, Wi-Fi, Bluetooth and mobile network shortcuts open Android panels or settings.
- Alerts shows the system status bar for eight seconds. Swipe down to read notifications. Phantom Void has no notification listener in v1.2.
- The visual focus timer follows elapsed wall time on return. It does not sound a background alarm.

## Controls

- Tap All Apps to search. Enter launches the first result. Hold a favorite or use Settings → Edit favorites to change it.
- Tap the mountain scene to hide the split keyboard. Tap the upper-right keyboard control to restore it.
- Type help for commands. The prompt only runs launcher actions. History is saved locally and can be erased in settings.
- Tap System Monitor to refresh RAM, data partition usage, battery and connectivity. Standard refreshes metrics every two minutes, Low Power every fifteen minutes and Performance every fifteen seconds while visible.
- Weather is off initially. Entering a city sends it to Open-Meteo geocoding and uses the first match for an hourly cached forecast. Low Power only updates weather on explicit request. Data by [Open-Meteo](https://open-meteo.com/) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
- Agenda can show the next event after Android grants calendar access. Disable summaries in settings and revoke the permission through Android as desired.

## Build

The Java activity hosts the packaged HTML/CSS/JS interface. Run build.ps1 in PowerShell 7 with JDK 17 under work/compiler/<jdk folder>, Android 35 android.jar and build tools aapt2.exe, zipalign.exe, libwinpthread-1.dll, d8.jar and apksigner.jar in work. Preserve private/ securely for updates. Never distribute it. The script generates a new signing identity if missing.

UI smoke tests in work/test15.cjs use simulated native data and Playwright with Edge. Real Android install, default Home behavior, device permissions, battery consumption and OEM compatibility require phone testing.

## Version 1.4

- Clear terminal & command history, clear and Ctrl+L wipe both the visible session log and stored commands. Turn off App launch logging to omit future app launches. New sessions still display startup messages.
- Tap the arrows next to Quick Commands to browse four banks. Tap the pencil to configure slots. Slots 01–06 share the dock. Slots 07–24 accept apps and built-in actions.
- Tap the focus timer digits or type focus to set 1–720 minutes. Completed sessions retain their actual configured duration. Old sessions count as 25 minutes.
- Type image or select Keyboard image in settings to pick or reset the keyboard scene. Only a small green center crop is saved. Original photos stay untouched.
- Add the stopwatch, flashcards, journal, seven-day focus goal and Linux terminal widgets from Edit. The linux command launches Termux if installed separately. No Linux distribution or persistent service ships in the APK.
- App requests use LauncherApps with a package launch fallback. The terminal records a request rather than claiming another app started.

