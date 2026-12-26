# Phantom Void

Android 8.0+ launcher. Use a current Android System WebView. The activity requests landscape in either direction. Some large-screen Android configurations can override this.

## Version 1.8 quick start

Install Phantom-Void-1.8.apk over 1.7 to keep local data. Both versions use the same signing certificate. Avoid uninstalling first.

- Tap HUB for Today, Focus, Analytics and the tracker catalog. Use Edit to change the widgets on each page.
- In HUB > Focus > + Manual entry, enter minutes, a category and a date. Tap a session to correct it. Old daily totals appear as Legacy total. Use the timer for automatic logging, or save elapsed time when ending early. Tap the duration to change minutes or set Pomodoro rounds and breaks. Start each break and the next round when ready.
- Try `focus 45 coding`, `log 30 reading`, `task finish portfolio`, `water 2`, `expense 150 coffee`, `today` or `report`. Use `quiet` for a distraction-free timer, `schedule` to switch three pages by hour, and `workspace` for Termux shortcuts and command snippets.
- Screen time estimates require optional Usage Access. Timer notifications are optional. Android may delay alerts in the background. Restart timers after a phone reboot.
- Type `backup` to export or preview a restore. Choose an encrypted backup and keep its password of at least 10 characters safe. Plain JSON and CSV files are readable by anyone with file access. The backup limit is 8 MB. Review before replacing local data. Reconnect Android widgets and permissions on a new phone. Clipboard snippets are stored locally without separate encryption.

## Install and try

Copy Phantom-Void.apk to the phone, open it from Files, and install. If prompted, allow installation from that app for this install and turn the permission off afterward. Open Phantom Void. Android will ask once to choose your Home app if Phantom Void is not already the default. Select Phantom Void or dismiss to try it first. Check the keyboard, app drawer and orientation on your phone.

Tap the Phantom Void title → Home app settings to change your selection. To switch back, open Android Settings → Apps → Default apps → Home app and select your previous launcher. Switch back before uninstalling.

## Appearance and alignment

Tap the title → Appearance & pet, or type theme. Text scale ranges from 80% to 130%. Choose Green, Ice, Amber, Lilac, Rose or White. Pip walks in the header, reacts to taps and rests in Low Power. Switch Pip off in the same menu.

In Edit, tap a widget → Text, color & style for overrides. For Android widgets, Terminal tints the rendered view, Invert suits light backgrounds and Original keeps provider colors. The app supplies its internal layout and text sizes. Host title size is adjustable. Save to apply. Some third-party images can lose contrast when tinted.

Snap aligns nearby edges and keeps adjacent sides together. Turn it off to leave a gap for another widget. Align rows distributes the page evenly. Cancel discards layout edits.

The app index loads from a local cache and refreshes in a worker after package changes. Repeated Home returns reuse the existing dashboard. The dark starting window and rotation handling reduce visible transitions.

## Dashboards

Home keeps the previous four widgets. Work starts with tasks, a focus timer, weekly review, daily priority and quick notes. Life starts with reading, habits, water, countdown, goal and streak. Select a tab to switch. The last selected page reopens.

Tap Edit to select one to three pages. Tap a widget and drag a bright corner to resize it. Drag the middle to move or swap it. Neighbors shrink when space allows. Save applies changes across pages. Cancel or Back discards them.

Long-press a dock icon or an app in Apps, choose Android widgets, and drag the grip onto the dashboard. Confirm replacement if needed. Approve binding or complete the provider’s configuration if prompted, then Save. Edit → Android app widgets lists all supported providers. Third-party widgets follow the provider’s sizing and update rules.

Tap the microphone beside the prompt to dictate into the current field using Android’s installed speech recognition activity. Check the text before pressing Enter. The recognizer may use an online service. The launcher does not record audio itself.

Tap the ASCII graphic for the space designs. The short charging effect plays while the launcher is visible and is disabled by Low Power or the setting under the title.

Tap a tracker to update it with the split keyboard. Press Enter at each step. Reading supports multiple titles. Select a book to make it active. Its starting page is excluded from the daily reading total. The weekly review shows completed focus minutes, pages and tasks across seven local dates. The bars represent focus time. Running countdowns and stopwatches use second-level updates while visible.

Widgets share the same tracker data across pages. Removing a block keeps the data. Tracker entries are stored in the app’s private preferences and are excluded from launcher command history. Uninstalling or clearing the app erases them.

## Controls

- Edit lets you place and resize widgets. Tap World Clock to replace individual cities. Tap the ASCII image for space and terminal templates.
- Controls includes media volume and launcher brightness. Auto follows Android brightness. The torch requests camera permission. Internet, Wi-Fi, Bluetooth and mobile network shortcuts open Android panels or settings.
- Alerts shows the system status bar for eight seconds. Swipe down to read notifications. Phantom Void has no notification listener.
- The countdown uses wall time. Optional completion alerts are subject to Android notification and power settings.

## Controls

- Tap All Apps to search. Enter launches the first result. Hold a favorite or use Settings → Edit favorites to change it.
- Tap the mountain scene to hide the split keyboard. Tap the upper-right keyboard control to restore it.
- Type help for commands. The prompt only runs launcher actions. History is saved locally and can be erased in settings.
- Tap System Monitor to refresh RAM, data partition usage, battery and connectivity. Standard refreshes metrics every two minutes, Low Power every fifteen minutes and Performance every fifteen seconds while visible.
- Weather is off initially. Entering a city sends it to Open-Meteo geocoding and uses the first match for an hourly cached forecast. Low Power only updates weather on explicit request. Data by [Open-Meteo](https://open-meteo.com/) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
- Agenda can show the next event after Android grants calendar access. Disable summaries in settings and revoke the permission through Android as desired.

## Build

The Java activity hosts the packaged HTML/CSS/JS interface. Run build.ps1 in PowerShell 7 with JDK 17 under work/compiler/<jdk folder>, Android 35 android.jar and build tools aapt2.exe, zipalign.exe, libwinpthread-1.dll, d8.jar and apksigner.jar in work. Preserve private/ securely for updates. Never distribute it. The script generates a new signing identity if missing.

UI smoke tests in work/test18.cjs and work/product18.cjs use simulated native data and Playwright with Edge. Real Android install, default Home behavior, device permissions, battery consumption and OEM compatibility require phone testing.

## Version 1.4

- Clear terminal & command history, clear and Ctrl+L wipe both the visible session log and stored commands. Turn off App launch logging to omit future app launches. New sessions still display startup messages.
- Tap the arrows next to Quick Commands to browse four banks. Tap the pencil to configure slots. Slots 01–06 share the dock. Slots 07–24 accept apps and built-in actions.
- Tap the focus timer digits or type focus to set 1–720 minutes. Completed sessions retain their actual configured duration. Old sessions count as 25 minutes.
- Type image or select Keyboard image in settings to pick or reset the keyboard scene. Only a small green center crop is saved. Original photos stay untouched.
- Add the stopwatch, flashcards, journal, seven-day focus goal and Linux terminal widgets from Edit. The linux command launches Termux if installed separately. No Linux distribution or persistent service ships in the APK.
- App requests use LauncherApps with a package launch fallback. The terminal records a request rather than claiming another app started.


## Google Search in 1.7

Tap the magnifier beside the prompt before or after typing, or enter g followed by a query. Results open in the Android app handling Google search links. The launcher does not store these queries in its command history. Google and your browser may keep their own history.

Under the launcher title, Google for unmatched text optionally sends unmatched main prompt submissions to Google. This starts off. App drawer filtering, explicit open commands, and tracker input remain local. Voice dictation still uses your Android speech provider.
