# Phantom Void

**A landscape home screen for Android 8.0 and newer.** Open apps, search Google, control your phone and track daily routines from a terminal-style dashboard. You can use the buttons for everyday tasks without learning any commands.

[Install](#install-or-update) · [First steps](#first-steps) · [Customize](#customize-your-dashboard) · [Focus](#focus-and-time-tracking) · [Widgets](#widget-guide) · [Commands](#command-reference) · [Backups](#back-up-and-restore) · [Troubleshooting](#troubleshooting) · [Updates](#whats-new)

**Green**

![Phantom Void 1.8 Home page in Green with quick commands on the left, four widgets on the right and a split keyboard below](docs/images/home-v1.8.png)

**Amber** · To try it, open **Phantom Void → Appearance & pet → Amber**.

![Phantom Void 1.8 Home page in Amber with golden text, widget borders and a matching mountain scene](docs/images/amber-v1.8.png)

## Install or update

**[Get Phantom Void v1.8 for Android](Phantom-Void.apk)** · [Previous versions](https://github.com/Curious-Eagle/Phantom-Void-Launcher/releases)

1. Save the APK on your phone. If you're viewing the project on GitHub, open the APK link and choose **Download raw file**.
2. Open **Files** or **My Files** and tap `Phantom-Void.apk`. You can use Android's built-in installer.
3. If Android asks whether this file manager may install apps, allow it only if you trust the source. Turn the permission off again after installation. If Play Protect blocks the file, leave protection enabled and check with the project maintainer.
4. Open **Phantom Void**. Choose it as your Home app when prompted, or dismiss the prompt to try it first.
5. Press Home to check your selection. To choose later, tap the **Phantom Void** title and select **Home app settings**. You can also type `home` and press **Enter**.

**Updating from v1.7?** Install v1.8 over the existing app and choose **Update**. The supplied builds share a signing certificate. Uninstalling first or clearing app storage erases your local data.

**Want your previous launcher back?** Open Android **Settings → Apps → Default apps → Home app**. On Samsung, look for **Choose default apps** and select **One UI Home**. Switch back before uninstalling Phantom Void.

## First steps

| I want to… | What to do |
| --- | --- |
| Open an app | Tap **Apps**, type part of its name and press **Enter** for the first result. You can also type `open YouTube` at the main prompt. |
| Search the web | Type `g best books on astronomy` and press **Enter**, or use the magnifying glass beside the prompt. |
| Dictate | Tap the microphone, speak, check the text and press **Enter**. Android chooses the available speech service. |
| Get more screen space | Tap the landscape image between the keyboard halves. Tap the keyboard icon at the top right to bring the keys back. |
| Find a setting | Tap the **Phantom Void** title at the top left or enter `settings`. |
| Check my day | Tap **HUB → Today** for your priority, focus, reading, water, spending, habits and due tasks. |
| Change a widget | Tap **EDIT**, select the widget, make changes and tap **Save**. |
| See notifications | Tap **ALERTS**, then swipe down from the top within eight seconds. |
| Find commands | Enter `help` or tap **HUB → Commands**. |

The typing area is a launcher prompt. When a tracker asks for a title, date or number, type your answer there and press **Enter** after each step. Use **YYYY-MM-DD** for dates, for example `2026-10-11`. Close the panel to return to the main prompt.

### Favorites and quick commands

The six icons along the bottom of the dashboard are your favorites. Hold an icon to change it, or open **Phantom Void → Edit favorites & quick commands**.

- **01–06** mirror your favorites. Typing `01` opens the first one.
- **07–24** can run other apps or built-in actions.
- Use the arrows beside **Quick Commands** to browse four groups of six. Tap the pencil to edit them.

### Phone controls

Tap **CONTROLS** for internet, Wi-Fi, Bluetooth, mobile network, torch, media volume and display brightness. Network shortcuts open Android panels or settings where you make the change. Brightness applies to the launcher. Choose **Auto** to follow your phone's setting.

**ALERTS** briefly reveals the system status bar. Phantom Void doesn't read or store your notifications. The optional timer alerts described below are notifications it sends itself.

## Customize your dashboard

### Pages and layout

Start with **Home** for phone controls, **Work** for tasks and focus, and **Life** for personal trackers. Tap a page name to switch. Phantom Void remembers the last page you selected.

1. Tap **EDIT** and choose one, two or three pages.
2. Select a page. Tap **+ Add widget** to fill a free space, or tap an existing widget and choose **Replace**.
3. Drag the middle of a widget to move or swap it. Drag a bright corner to resize it. Nearby widgets can shrink to make room.
4. Keep **Snap** on to line up edges. Use **Align rows** to distribute the page evenly. If there's no free space, turn Snap off and shrink a widget.
5. Tap **Save** to keep your edits across pages. **Cancel** or Back discards unsaved layout changes.

To start over on one page, use **Restore this page’s layout**. Removing a built-in tracker from a page keeps its entries. The same tracker on two pages shares the same data.

**Automatic page switching** works with three pages. Enter `schedule` and set the hours when Home, Work and Life should begin, in that order. For example, use 6, 9 and 18 for mornings, workdays and evenings. The launcher checks local time while active. Open `schedule` again to turn it off.

### Widgets from installed apps

Hold an app in **Apps** or the favorites row, choose **Android widgets** and drag the grip onto the dashboard. You can also use **EDIT → + Android app widgets**. Approve Android's request, complete any setup from the app and tap **Save**.

Only apps that publish Android widgets appear. Their developers control the contents, internal text size, updates and minimum dimensions. To change the look, select the widget in Edit mode and open **Text, color & style**. Try **Terminal** for a tint, **Invert** for a bright background or **Original** if the text or photos lose contrast.

### Themes, art and pets

- **Appearance & pet** or `theme` changes the global text scale from 80% to 130%. Choose Green, Ice, Amber, Lilac, Rose, White, CRT, Arctic, Cyber or Mono.
- For one widget, choose **EDIT → widget → Text, color & style**. Select **Use global style** to undo its custom styling.
- Tap the top-left ASCII graphic or enter `art` to choose a space or terminal design.
- Enter `image` to choose or reset the keyboard picture. Phantom Void saves a green, center-cropped copy and leaves the original alone.
- Enter `pets` to name, change or hide your companion. Choose Cat, Ghost, Fox, Astronaut or Robot. Tap your pet to interact with it.
- **Charging animation** plays when you plug in while the launcher is visible. Switch it off in the title menu. Low Power also disables it and lets the pet rest.

## Focus and time tracking

**Focus Log counts recorded work sessions.** A completed 12-minute timer adds 12 minutes on the local date it finished. Pausing preserves the remaining time. Breaks and discarded sessions add nothing. Opening another app doesn't pause the countdown.

| Situation | What to do |
| --- | --- |
| Start a timer | Enter `focus 45 coding` to begin immediately, or tap the timer digits to choose a category and 1–720 minutes, then press **Start**. |
| Finish early | Open `focus` → **End session → Save partial session** to keep the elapsed work time. |
| Add time you worked away from your phone | Enter `log 30 reading` to add 30 minutes today. For another date, choose **HUB → Focus → + Manual entry** and enter minutes, category and date. |
| Correct a mistake | Tap an entry in **HUB → Focus** to change its duration, date or category, or delete it. Manual entries accept 1–1,440 minutes. |
| Work without a time limit | Open **Stopwatch**, start it and record laps if needed. Choose **Log elapsed as focus** to transfer elapsed time to Focus Log when finished. |
| Check progress | Open **HUB → Analytics** or enter `report`. Choose Today, 7 days, Month or 30 days. Use **Focus goal** for a rolling seven-day target. |
| Hide distractions | Enter `quiet` for a simplified timer view. Use **Exit focus mode** to return to the dashboard. |

**Pomodoro** divides work into timed rounds. Enter `focus`, choose your work duration, turn on **Pomodoro**, then select 1–24 rounds and 1–120 minutes per break. Tap to start each break and the next work round.

**Completion alerts** start off. In `focus`, choose **Completion alert** and select sound, vibration, both or silent. Allow notifications if Android asks. Battery settings can delay background alerts. Check the timer after restarting your phone.

**Upgrading older logs** preserves daily totals as **Legacy total** entries. Avoid adding those minutes a second time.

## Widget guide

There are **41 built-in widgets**. Use **EDIT → + Add widget** to place one. You can also open trackers directly from **HUB** without putting them on a page.

![Productivity Hub with Today, Focus and Analytics beside expense, project, learning and network widgets](docs/images/hub-v1.8.png)

*All screenshots use sample data. Your apps, dates and readings will differ.*

### Planning and productivity

| Widget | How to use it |
| --- | --- |
| Tasks | Add items, edit their text, set due dates and mark them done. |
| Daily priority | Pick one thing to finish today. |
| Quick notes | Keep a short note on your dashboard. |
| Projects | Add milestones, check off completed steps and pin a project to the widget. |
| Learning | Break a course into lessons and track completion. |
| Goal | Set a numeric target and update your progress. Switch between goals by selecting one. |
| Focus timer | Start, pause or reset a timed session. Tap the digits for options. |
| Focus log | Review, add or correct recorded work. |
| Focus goal | Compare the last seven days of focus time with your target. |
| Stopwatch | Count upward, record laps and save time to Focus Log. |
| Weekly review | Compare focus time, pages read and tasks completed across seven local dates. Bar height represents focus time. |

### Everyday life

| Widget | How to use it |
| --- | --- |
| Reading | Add books and select the active title. Enter your starting page, then update your current page as you read. |
| Pages read | Check today's reading progress. Starting a book on page 80 and reaching page 95 adds 15 pages. |
| Flashcards | Add a question and answer, reveal the answer and rate your recall to schedule reviews. |
| Habits | Check off routines and use the habit calendar to correct earlier dates. |
| Habit streak | See how consistently you've kept up your habits. |
| Water | Log glasses throughout the day. The daily total starts over at midnight. |
| Sleep | Enter bedtime and wake time manually and review your seven-day average. |
| Daily journal | Save multiple entries per day and revisit previous entries. |
| Shopping | Keep a checklist and mark purchases complete. |
| Counter | Count repetitions or other items with the plus and minus controls. |
| Expenses | Log spending in Indian rupees, group it by category and set a monthly budget. |
| Subscriptions | Add recurring monthly costs to see their combined total. |

### Time, dates and weather

| Widget | How to use it |
| --- | --- |
| World clock | Tap to replace a city or time zone. |
| Calendar | Browse months and optionally show the next event from your phone. |
| Next alarm | Check your next Android alarm and open the clock app. |
| Countdown | Track one important date. |
| Events | Keep several named countdowns together. |
| Day progress | See how much of today has passed. |
| Year progress | See how far through the year you are. |
| Weather | Enter a city to enable forecasts. Refresh manually in Low Power. |

### Phone and tools

| Widget | How to use it |
| --- | --- |
| Quick controls | Reach connection settings, torch, volume and display controls. |
| Android notifications | Reveal the status bar and swipe down for the notification shade. |
| System monitor | Tap to refresh RAM, storage, battery and connection details. |
| Screen time | Grant Usage Access to estimate app use since midnight and see your most-used apps. |
| Music | Start playback in a music app, then use previous, play/pause and next. |
| Battery | Check temperature and recent battery readings collected while the launcher is visible. |
| Network | Check connection type and data sent and received since the phone last started. |
| Calculator | Enter arithmetic expressions, including percentages. |
| Clipboard vault | Save snippets manually and copy them later. Keep passwords and sensitive keys elsewhere. |
| Linux terminal | Open the Termux workspace and reusable command snippets. Termux is a separate app. |

## Command reference

Type one command at the main prompt and press **Enter**. If an app has the same name as a command, use `open` before its name.

### Commands that take an input

| Try this | Result |
| --- | --- |
| `open Chrome` | Look for Chrome among installed apps. |
| `g how to grow mint` or `google how to grow mint` | Open Google results in the app that handles web links. |
| `focus 45 coding` | Start 45 minutes of coding. |
| `log 30 reading` | Add 30 minutes of reading to today's Focus Log immediately. |
| `task finish portfolio` | Create a task called “finish portfolio”. |
| `water 2` | Add two glasses to today's count. |
| `expense 150 coffee` | Record ₹150 against coffee today. |
| `calc 1250*18%` | Calculate 18% of 1,250. |
| `01` through `24` | Run the corresponding quick command. |

### Commands that open tools or run actions

Each word in the right column is a separate command.

| Purpose | Commands |
| --- | --- |
| Help, launcher settings, default Home selection | `help` · `settings` · `home` |
| Apps and shortcuts | `apps` · `favorites` |
| Layout and appearance | `widgets` · `theme` · `art` · `image` · `pets` · `schedule` |
| Phone and media | `controls` · `alerts` · `music` · `network` · `battery` |
| Time and forecast | `time` · `clocks` · `calendar` · `weather` |
| Refresh system details or show device information | `monitor` · `neofetch` |
| Daily overview and reports | `hub` · `today` · `report` |
| Focus settings, session history and distraction-free view | `focus` · `log` · `quiet` |
| Planning and study | `tasks` or `task` · `projects` · `courses` · `book` |
| Personal tracking | `water` · `sleep` · `journal` |
| Money | `expenses` or `expense` · `subscriptions` |
| Calculator and saved text | `calc` · `snippets` |
| Open Termux or its workspace | `linux` · `workspace` |
| Export or restore data | `backup` |
| Erase the terminal display and command history | `clear` |

### Keyboard shortcuts

| Key | Action |
| --- | --- |
| Tab | Complete a name. |
| ↑ / ↓ | Recall previous commands. |
| Fn | Switch to symbols. |
| Ctrl+A / Ctrl+U | Select all text / clear the current input. |
| Ctrl+L | Clear visible logs and saved commands. |
| Alt+1 through Alt+6 | Open a favorite. |

### Using Termux

Install Termux separately if you want a Linux command line. Type `linux` to open it or `workspace` to browse available shortcuts and reusable snippets. Copy a snippet, review it and paste it into Termux yourself. Published shortcuts depend on Android launcher access. Phantom Void doesn't bundle a Linux distribution or keep Linux services running in the background.

## Back up and restore

Your trackers and layouts live on this phone. **Make a backup before switching devices, clearing storage or uninstalling.** Keep a copy somewhere you can reach if you lose the phone.

1. Open **HUB → Backups & CSV** or type `backup`.
2. Choose **Export encrypted backup**. Enter and confirm a password of at least 10 characters. Keep the password safe and separate from the file.
3. Choose a location in Android's file picker. The backup size limit is 8 MB.
4. To recover your data, select **Restore encrypted backup**, enter the password and choose your file. Check the preview counts for sessions, tasks and books.
5. Select **Replace local data** only if you're ready to overwrite the current trackers, preferences and layouts. Use **Cancel** to leave them alone.

| Included | Set up again after a move |
| --- | --- |
| Tracker entries, layouts, shortcuts, appearance, keyboard image and selected preferences | Permissions, weather city and any Android widgets without a matching local connection. Running timers and command history aren't in the backup. |

**Other export formats**

- **Export unencrypted JSON** makes a readable backup that can be loaded with **Restore JSON**. Anyone with the file can read personal entries, snippets and the keyboard image.
- **Export productivity CSV** creates a spreadsheet report with daily totals and individual focus sessions. Filter the `Record` column to `Daily` before summing focus seconds to avoid counting sessions twice. CSV cannot restore your dashboard.

## Privacy and permissions

You can use the core dashboard without granting every optional permission. Android may use different names for these settings on different phones.

| Feature | Access and data use |
| --- | --- |
| Torch | Uses camera permission for the flashlight. |
| Calendar | Read access allows the next event summary. Turn off **Calendar events** and revoke permission in Android if desired. |
| Screen time | Optional Usage Access lets the launcher estimate foreground app activity. Results are held in memory. |
| Focus alerts | Notification permission and vibration support timer reminders. No notification-reading service is included. |
| Android widgets | Android may ask you to approve each widget and configure it with its provider. |
| Dictation | Your installed speech recognition service handles audio and may use the internet. The launcher doesn't record audio itself. |
| Google search | Explicit searches go to Google. **Google for unmatched text** is off by default. Turning it on sends unmatched main-prompt text to Google. Use **Apps** or `open` to keep an app lookup local. |
| Weather | Off by default. Enabling it sends the city to Open-Meteo for a location match and uses the resulting coordinates for forecasts. It doesn't use GPS. |

**History** stores up to 40 recent commands locally. Google queries are excluded from launcher history, although your browser and Google may retain them. Use `clear` to erase the terminal log and saved commands. To prevent future app launch messages, turn off **App launch logging** in the title menu. Startup messages can reappear in a new session. Clearing history leaves tracker data intact.

Weather data comes from [Open-Meteo](https://open-meteo.com/) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

## Troubleshooting

| Problem | Try this |
| --- | --- |
| Home still opens another launcher | Type `home` and select Phantom Void. The first-launch prompt only appears once. |
| An app name opens the wrong tool | Try `open` followed by the full app name, or choose the result from **Apps**. Check the favorite assignment if a shortcut stopped working. |
| I can't move a widget | Open **EDIT** first. If there's no room, turn Snap off, resize a neighbor or replace an existing widget. |
| My app widget is missing after restore | Add it again through **EDIT → + Android app widgets** and complete the provider's setup. |
| My focus minutes look wrong | Check **HUB → Focus** for duplicate manual or legacy entries. Save partial sessions before resetting. Check the finish date for timers crossing midnight. |
| My timer finished without a sound | Check **Completion alert**, Android notification permissions, sound settings and battery restrictions. |
| The microphone doesn't open | Check that a speech recognition service is installed and enabled. You can still type into the same field. |
| Weather shows the wrong place | Enter a more specific city name. The first location match is used. Forecasts are cached for about an hour. |
| The screen looks blank or gray when returning Home | Update Android System WebView and reopen the launcher. If it persists, record the phone model, Android version and steps that reproduce it. Switch Home apps if needed before troubleshooting. |
| The launcher stays sideways | Phantom Void requests landscape in either direction. Some large-screen Android configurations can override it. |

**Power settings** are under the title menu → **Mode**. While the launcher is visible, System Monitor refreshes every two minutes in Standard, every 15 minutes in Low Power and every 15 seconds in Performance. Tap the widget for an immediate refresh. Low Power uses cached weather until you refresh it manually. Active countdowns and stopwatches still update every second on screen.

## What's new

### v1.8

- Added the Productivity Hub, daily summary, category reports, manual and partial focus entries, Pomodoro rounds, optional completion alerts and stopwatch laps.
- Added 12 widgets for expenses, subscriptions, screen time, music, battery, sleep, projects, learning, events, network, clipboard snippets and calculations.
- Added page scheduling, Focus mode, four themes, five pet choices, Termux workspace shortcuts, encrypted backups and CSV exports.
- Improved daily resets, reading progress, habit corrections, task deadlines, journal entries, flashcard reviews and handling of older focus totals.

### Earlier releases

- **v1.7** added Google search from the prompt and optional search for unmatched text.
- **v1.6** expanded appearance controls, widget alignment, pet customization and Android widget styling. Dashboard reuse and a dark starting window help reduce flashes on Home returns.
- **v1.5** introduced the Phantom Void name and pixel ghost branding, drag resizing, Android app widgets, dictation, space artwork and charging effects.
- **v1.4** expanded quick commands to 24 slots, added custom timer lengths and keyboard images, improved app launching and history clearing, and added the stopwatch, journal, flashcards, focus goal and Linux terminal.
- **Earlier versions** established the terminal dashboard, default Home selection, phone controls, customizable pages and built-in trackers. The original project name was Nexus Terminal.

## Build from source

This section is for developers. Phone users only need the signed APK.

The Java activity in [src](src/) hosts a local HTML, CSS and JavaScript interface in [assets](assets/). The Android package ID remains `com.nexus.terminal` for update compatibility. The [manifest](AndroidManifest.xml) specifies Android API 26 minimum and API 35 target.

1. On Windows, use PowerShell 7. Put JDK 17 inside `work/compiler/<jdk-folder>/`.
2. Place the Android 35 platform `android.jar` and the build tools `aapt2.exe`, `zipalign.exe`, `libwinpthread-1.dll`, `d8.jar` and `apksigner.jar` in `work/`. This directory is excluded from version control.
3. From the project root, run the [build script](build.ps1).

```powershell
./build.ps1
```

The script creates and verifies `Phantom-Void.apk`. If the signing key is missing, it creates a new one. Keep the entire `private/` directory secure and out of public releases. A newly signed build cannot update an installation signed with a different key.

**Testing.** The local UI checks in `work/test18.cjs` and `work/product18.cjs` use Playwright, Edge and simulated Android data. They are outside version control. Test installation, default Home selection, permissions, widget setup, background alerts and battery use on a physical phone before distributing a new build.
