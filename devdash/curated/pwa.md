## Installable app: icons, a daily icon, and widgets

Researched 2026-12-13 from official documentation. Every claim below carries its source link and a short verbatim
quote. Where a search found nothing, the text says "not found by <search>" instead of guessing.

### The short answer
- **The icon when someone installs Relish from a phone browser** comes from our web app manifest (Android) or from an
  `apple-touch-icon` tag or the manifest (iPhone). We control it fully at install time.
- **A different icon every day of the year, like Duolingo: not possible for a web app on any platform.** Android
  re-checks at most daily under strict conditions and asks the user before showing a big icon change; desktop Chrome
  now puts icon changes behind a "Review app update" menu item; iPhone has no documented update at all.
- **Home-screen widgets for a web app exist only on Windows 11** (Microsoft Edge, marked experimental). No widget
  support for web apps on Android or iPhone was found in the official docs.
- **What we can do now:** a daily icon inside the app and in the browser tab, and a badge dot or number.
- **What needs a native app later:** a real changing icon (iPhone, by user choice) and real widgets. That means store
  accounts, which are Amit's yes.

### Words used on this card
- **PWA (Progressive Web App):** an ordinary website that also ships a manifest and a service worker, so the phone
  or computer will let you "install" it with its own icon and window, with no app store.
- **Web app manifest:** a small JSON (JavaScript Object Notation, a plain-text data format) file the site links to.
  It lists the app's name, icons, colours, start page and how its window looks. The operating system reads it once,
  at install, to build the home-screen entry.
- **Service worker:** a script the browser runs in the background for the site, separate from the page. It can cache
  files for offline use and receive push messages.
- **APK (Android Package Kit):** the file format every Android app is installed from.
- **WebAPK:** an APK that Google builds for a website automatically, so an installed PWA appears in the Android app
  drawer and settings like a real app.
- **Minting server:** Google's server that builds and signs the WebAPK. "Minting" just means packaging and signing.
- **apple-touch-icon:** an HTML tag, `<link rel="apple-touch-icon" href="...">`, that tells iPhone and iPad which
  picture to use on the Home Screen.
- **Maskable icon:** an icon drawn with spare padding so each phone maker can crop it into its own shape (circle,
  squircle, teardrop) without cutting off the logo.
- **Badge:** the small dot or number on an app icon.
- **Widget:** a small live panel on the home screen or widgets board that shows data without opening the app.
- **Adaptive Cards:** Microsoft's JSON format for describing a small card layout; Windows draws it, not the browser.
- **TWA (Trusted Web Activity):** a way to wrap a PWA inside a real Android app for the Play Store, with Chrome
  drawing the web content.
- **Capacitor:** an open-source tool that wraps a web app in a native iOS and Android shell, with access to native
  features.
- **UI (user interface):** what you see and tap.

### How a phone actually turns our manifest into an icon (the mechanism)
1. A visitor opens the site. The page's `<link rel="manifest">` tells the browser where the manifest is, and the
   browser downloads it.
2. The visitor chooses "Install" (Android, desktop) or Share, then "Add to Home Screen" (iPhone).
3. **Android, Chrome:** Chrome sends the manifest to Google's minting server, which builds a WebAPK with our icon
   baked in as the launcher image, signs it, and Chrome installs it silently. From then on the launcher shows the
   picture stored inside that APK, not a live picture from our server. Changing the icon means building a new APK.
4. **iPhone:** iOS copies the chosen picture into the Home Screen entry at the moment of adding. No later refresh is
   documented.
5. **Desktop Chrome or Edge:** the browser saves the icon into the operating system's app shortcut. Later changes go
   through the browser's update check (below).

The general principle: **an installed icon is a copy, not a link.** The operating system draws the launcher
without starting our code, so it can only show what it stored. Any change has to be re-copied, and because an icon
is how people recognise which app they are tapping, platforms treat a changed icon as a security matter and slow it
down or ask the user. The same principle shows up with browser favicons in bookmarks and with app-store
screenshots: a cached copy, refreshed only on the platform's schedule.

### 1. Android and Chrome: creation and updates
| Fact | Quote (verbatim, 25 words or fewer) | Source |
|---|---|---|
| Install builds a WebAPK | "Chrome automatically generates and installs a special APK of your app. We sometimes refer to this as a WebAPK." | [web.dev: WebAPKs on Android](https://web.dev/articles/webapks) (no date shown) |
| Minting is done by a trusted server | "the minting server "mints" (packages) and signs an APK for the PWA" | [web.dev Learn PWA: Installation](https://web.dev/learn/pwa/installation) (no date shown) |
| Who gets a WebAPK | "used by Google Chrome on devices with Google Mobile Services (GMS) installed, and by Samsung Internet browser, but only on Samsung-manufactured devices" | same page |
| Other browsers make a plain shortcut that never updates | Shortcut installs "Can't update their icons and app metadata." (Firefox, Edge, Opera, Brave on Android are named as making shortcuts) | same page |
| A manifest change means a new APK | "When an update to the manifest is detected, Chrome will need to generate a new APK." | [web.dev: WebAPKs on Android](https://web.dev/articles/webapks) |
| Google advises against frequent changes | "we recommend changing it only when necessary ... Frequently changing the manifest will increase the overall install time." | same page |
| How often Chrome checks | "If the manifest hasn't been checked in the last 24 hours, Chrome will schedule a network request for the manifest" | [web.dev: How Chrome handles updates to the web app manifest](https://web.dev/articles/manifest-updates) (no date shown) |
| When the update is applied | "after all windows of the PWA have been closed, the device is plugged in, and connected to WiFi, Chrome requests an updated WebAPK" | same page |
| Icons are honoured on Android | `icons` is in the Android list of properties that trigger an update; "Once updated, all fields from the new manifest are used." | same page |
| Back-off | "it may increase the time between checks to 30 days." | same page |
| Big icon changes ask the user | "a visual difference threshold was introduced ... user confirmation is only requested if the icon changes are significant." | [Chrome blog: A better way to update your web apps](https://developer.chrome.com/blog/improvements-to-web-app-updates), published 21 January 2026 |
| What the Android prompt looks like | Image caption: "A mobile alert showing the change to the icon, and a message warning the user with buttons to OK the change or uninstall the app." Labelled "Android (current)". | same post |

**Reading of the evidence.** On Android the earliest an icon change can land is: next launch after 24 hours since the
last check, then after the app is closed AND the phone is charging AND on Wi-Fi, then a fresh APK is minted. If the
new icon differs a lot, the user sees an alert offering OK or uninstall. A different icon every day would mean a new
APK most days and, for a visibly different design, an alert most days. Google says not to do this.

Note on dates: the web.dev page shows no date; the Chrome blog post of 21 January 2026 is newer and changes desktop
behaviour (next section). The two do not conflict on Android.

### 2. iPhone and iPad (Safari "Add to Home Screen")
| Fact | Quote | Source |
|---|---|---|
| Two ways to give the icon; the tag wins | "list the icons in the Manifest file ... supported since iOS and iPadOS 15.4 ... (If you do both, apple-touch-icon will take precedence over the Manifest-declared icons.)" (shortened with ...) | [WebKit blog: Web Push for Web Apps on iOS and iPadOS](https://webkit.org/blog/13878/web-push-for-web-apps-on-ios-and-ipados/), 16 February 2023 |
| No icon given (iOS 16.4 and later) | "iOS and iPadOS 16.4 will create and display a monogram icon using the first letter of the site's name along with a color from the site" | same post |
| Before 16.4 | "previously iOS and iPadOS would create an icon from a screenshot of the site." | same post |
| iOS 26: manifest icons still used | "If you define your icons in the manifest, they're used." | [WebKit blog: WebKit Features in Safari 26.0](https://webkit.org/blog/17333/webkit-features-in-safari-26-0/), 15 September 2025 |
| iOS 26: every added site opens as an app | "By default, every website added to the Home Screen opens as a web app." | same post |
| Google's own advice for iOS | "We recommend that you add the apple-touch-icon tag to your html." | [web.dev Learn PWA: Installation](https://web.dev/learn/pwa/installation) |

By version, then: iOS up to 15.3 uses `apple-touch-icon` only; 15.4 and later also read manifest icons, but an
`apple-touch-icon` still wins; with neither, 16.4 and later show a letter monogram (earlier: a screenshot).

**Does it ever update after install?** Not found by: a site-restricted web search of webkit.org,
developer.apple.com and bugs.webkit.org for "Home Screen web app icon update after installation manifest change",
plus reading the four WebKit posts above in full. No Apple or WebKit page we read says an added icon refreshes. A
third-party Apple Developer Forums thread (not official) says on Mac the user had to remove and re-add the app to see
a new icon. So: treat the iPhone icon as fixed at the moment of adding, unless the user deletes and re-adds.

### 3. Desktop (Chrome and Edge on Windows and Mac; Safari on Mac)
| Fact | Quote | Source |
|---|---|---|
| Older doc: desktop ignored icon changes | "Chrome on desktop doesn't yet support changes to `icons`." | [web.dev: manifest updates](https://web.dev/articles/manifest-updates) (no date) |
| Chrome 144 (2026): name and icon now optional, user-reviewed | "replaced by a more user-friendly suggestion accessed from an expanded 3-dot menu ... users now have the choice to completely ignore these identity changes" | [Chrome blog](https://developer.chrome.com/blog/improvements-to-web-app-updates), 21 January 2026 |
| Icons only re-checked if the URL changes | "To trigger an icon update, developers are now required to modify either the metadata or the icon URL." | same post |
| New URL guarantees a dialog | "Changing the icon URL guarantees that the user will see an update dialog to change the icon." | same post |
| Tiny changes go through, once a day | "Chrome now automatically applies icon updates that show less than a 10% difference in a pixel-by-pixel comparison." / "throttled to once per day" | same post |
| Safari on Mac: the user can set any icon | "A web app can have any name or icon that you want." (the user picks it in the app's Settings) | [Apple Support: Use Safari web apps on Mac](https://support.apple.com/en-us/104996), published 27 May 2026 |

Note: the Chrome blog post says icon updating "has remained disabled for Chrome on Desktop" under the old flow, then
describes the Chrome 144 review flow with desktop screenshots. Microsoft Edge is built on the same engine (Chromium);
we did not find an Edge-specific page on icon updates (not searched separately), so Edge behaviour is assumed to
follow Chrome and should be checked on a real machine.

### 4. Can a website change its installed icon every day?
| Platform | Icon set at install from | Updates later? | Daily change possible? | How, if at all |
|---|---|---|---|---|
| Android, Chrome (WebAPK) | Manifest `icons` (maskable preferred) | Yes: check at most every 24 h, applied when closed + charging + Wi-Fi; big changes prompt OK/uninstall | **No** in practice: new APK each time, an alert for visible changes, Google advises against | Change the manifest icon only for rare, deliberate rebrands |
| Android, other browsers (shortcut) | Manifest or page icon, with browser badge | No ("Can't update their icons") | **No** | None |
| iPhone / iPad, Safari | `apple-touch-icon`, else manifest icons, else monogram | Not documented; treat as never | **No** | User deletes and re-adds |
| Desktop Chrome / Edge | Manifest `icons` | Since Chrome 144: only if icon URL or metadata changes; user must accept via "Review app update" (tiny <10% changes auto, once a day) | **No** (each real change needs the user's click) | Rare rebrands only |
| Safari on Mac (Add to Dock) | Site icon at add time | User can change it in the web app's Settings | **No** from the site's side | User's choice |
| Native iOS app (later) | App bundle | Yes, `setAlternateIconName` to icons shipped inside the app | **Partly**: icons must ship in the app and pass App Review; see section 6 | Native wrapper |
| Native Android app (later) | App bundle | Yes, by switching between pre-declared `activity-alias` entries | **Partly**: unofficial technique, no Android guide found | Native wrapper |

**Why the intuitive guess fails.** It feels as if the icon "is" our picture on our server, so changing the file
should change the icon. It is not: the operating system stores its own copy, draws it without running our code, and
guards it because a swapped icon is a classic phishing trick (an app pretending to be another). The W3C (World Wide
Web Consortium, the web standards body) manifest specification calls name and icon "security-sensitive members", and
the Chrome post says "its name and icon must not be altered without explicit user approval."

### 5. Widgets for web apps
| Platform | Status | Quote | Source |
|---|---|---|---|
| Windows 11, Microsoft Edge | Experimental since Edge 108; uses the manifest `widgets` member and Adaptive Cards templates, updated by the service worker | "Microsoft Edge 108 introduces experimental support for Progressive Web Apps to define their own widgets in the Widgets Board in Windows 11." | [Microsoft Learn: What's new in PWAs](https://learn.microsoft.com/en-us/microsoft-edge/progressive-web-apps/whats-new/pwa) |
| Same: widgets are not HTML | | "The Windows 11 Widgets Board requires widgets to be built by using Adaptive Card templates instead of HTML and JavaScript" | [Microsoft Learn: Display a PWA widget in the Windows Widgets Board](https://learn.microsoft.com/en-us/microsoft-edge/progressive-web-apps/how-to/widgets) (page metadata: written 10 August 2023, updated 2 September 2026) |
| Same: only host today | | "the widget host, which currently is the Windows 11 Widgets Board. (There may be other widget hosts in the future.)" | same page |
| Same: shipping route | Package with PWABuilder and publish to the Microsoft Store; testing needs WinAppSDK (Windows App SDK) 1.2 and Developer Mode | "you can package the app by using PWABuilder.com and ship the app to the Microsoft Store without requiring any additional code." | same page |
| MDN reference for `widgets` | Not found: `developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Manifest/Reference/widgets` returned HTTP 404 on 2026-12-13 | | MDN (Mozilla Developer Network) |
| Android, PWA | Not found by: reading the web.dev WebAPK and installation pages and the Chrome manifest-update pages; none mentions widgets for installed web apps | | |
| iPhone, PWA | Not found by: reading the WebKit posts above (Safari 15.4 to 26); none mentions widgets for Home Screen web apps | | |
| Status after 2023 | No 2025 or 2026 statement that Edge PWA widgets left "experimental" was found (web search, Microsoft Learn results only) | | |

### 6. Native routes for the later phase
| Route | What it does | Quote | Source |
|---|---|---|---|
| iOS alternate icons | App switches between icons shipped inside it | "Use this method to change your app's icon to its primary icon or to one of its alternate icons." | [Apple: setAlternateIconName(_:completionHandler:)](https://developer.apple.com/documentation/uikit/uiapplication/setalternateiconname(_:completionhandler:)) (iOS 10.3 and later) |
| Apple's design rule | Icons are chosen by people, and reviewed | "it's possible to let people visit your app's settings to choose an alternate version of your app icon." / "all alternate and variant icons are subject to app review" | [Apple Human Interface Guidelines: App icons](https://developer.apple.com/design/human-interface-guidelines/app-icons) (change note dated 28 October 2026) |
| Apple sample | The user picks; the app calls the method | "People select an alternate icon in the app interface from a collection that you provide." | [Apple sample: Configuring your app to use alternate app icons](https://developer.apple.com/documentation/xcode/configuring-your-app-to-use-alternate-app-icons) |
| The system alert on change | Widely reported that iOS shows the user an alert each time the icon changes. **Not found in Apple's docs**: the method page, `supportsAlternateIcons`, the HIG page and the sample above were read and none mentions an alert. Test on a device before relying on either answer. | | |
| Android alternate icons | The usual technique enables one of several `<activity-alias>` launcher entries. The element exists; **no official Android guide to icon switching was found** (by reading the element page and searching developer.android.com) | "An alias for an activity ... The alias presents the target activity as an independent entity, and can have its own set of intent filters." | [Android: activity-alias element](https://developer.android.com/guide/topics/manifest/activity-alias-element) (last updated 1 December 2026) |
| Android widgets | Glance (Kotlin) or the older AppWidgetProvider | "Jetpack Glance is a framework built on top of the Jetpack Compose runtime that lets you develop and design app widgets using Kotlin APIs." | [Android: Glance](https://developer.android.com/develop/ui/compose/glance) (last updated 15 September 2026); [App widgets overview](https://developer.android.com/develop/ui/views/appwidgets/overview) |
| iOS widgets | WidgetKit (Swift) | "Extend the reach of your app by creating widgets, watch complications, Live Activities, and controls." | [Apple: WidgetKit](https://developer.apple.com/documentation/widgetkit) |
| TWA + Bubblewrap (Android store) | Wrap our PWA in a Play Store app; Chrome draws it | "Trusted Web Activity is a new way to open your web-app content such as your Progressive Web App (PWA) from your Android app" Needs Chrome 72+ and Digital Asset Links proof that we own the site. | [Chrome: Trusted Web Activity](https://developer.chrome.com/docs/android/trusted-web-activity/); [Bubblewrap](https://github.com/GoogleChromeLabs/bubblewrap) ("a set of tools and libraries designed to help developers to create, build and update" TWAs) |
| Capacitor (iOS and Android) | Same web code in a native shell; native plugins can add alternate icons and widgets | "Capacitor is a cross-platform native runtime that makes it easy to build performant mobile applications that run natively on iOS, Android" | [Capacitor docs](https://capacitorjs.com/docs) |

**How does Duolingo do it?** Duolingo is a native app, not a PWA, so it has the native routes above.
- Official: "we gave you four seasonal app icons: spooky, silly, sad, and glitched" ([Duolingo blog: 2025 highlights](https://blog.duolingo.com/product-highlights/), 10 December 2025).
- Official: its widget shows "Duo's mood at different parts of the day, depending on whether or not you'd done your lesson" ([Duolingo blog: widget](https://blog.duolingo.com/widget-feature/), 29 August 2023). So the "changes through the day" Duo most people remember is the **widget**, not the app icon.
- The "melting" (2023) and "sick" (2024) icons: reported by news sites quoting a Duolingo spokesperson; **not found on Duolingo's own domains** (site-restricted search of blog.duolingo.com, duolingo.com, support and investors pages). The mechanism Duolingo uses (alternate icons vs shipping a new app version) is **not stated by any official Duolingo source found**.

### 7. Manifest checklist we must ship
| Item | What to ship | Why / quote | Source |
|---|---|---|---|
| `name` or `short_name` | "Relish" | Required by Chrome's install criteria | [web.dev: install criteria](https://web.dev/articles/install-criteria) |
| `icons` 192 and 512 | PNG 192x192 and 512x512 (`purpose: "any"`) | "`icons` - must include a 192px and a 512px icon" | same page |
| Maskable icon | Separate 512x512 PNG with `purpose: "maskable"`, logo inside the safe zone | "must be within a circular area in the center of the icon with a radius equal to 40% of the icon width." | [web.dev: Maskable icons](https://web.dev/articles/maskable-icon) |
| Opaque icons | No transparency | "iOS, iPadOS, and Android 8 and later fill in the transparency with a background color out of your control." | [web.dev Learn PWA: manifest](https://web.dev/learn/pwa/web-app-manifest) |
| `apple-touch-icon` | 180x180 PNG in the page head. The 180 size is the common convention; **no Apple page stating 180x180 was read this session** | It overrides manifest icons on iOS (section 2) | WebKit blog 13878 |
| `start_url` | `/` | Required by install criteria | [web.dev: install criteria](https://web.dev/articles/install-criteria) |
| `display` | `standalone` | "must be one of `fullscreen`, `standalone`, `minimal-ui`, or `window-controls-overlay`" | same page |
| `scope` | `/` | Tells Android which links open in the app | [web.dev: WebAPKs](https://web.dev/articles/webapks) |
| `id` | `/` (set once, never change) | "If it's not set, the `start_url` will be used as a fallback value." Changing `start_url` without `id` can break update detection. | [web.dev Learn PWA: manifest](https://web.dev/learn/pwa/web-app-manifest) |
| `theme_color`, `background_color` | Brand colours from `--rl-*` tokens | Both trigger updates on Android; background fills the splash screen | [web.dev: manifest updates](https://web.dev/articles/manifest-updates) |
| Manifest file location | Fixed path, never renamed | "Don't change the name or location of your web app manifest file" | same page |

**Badging as a daily signal (`navigator.setAppBadge`).**
| Platform | Support | Quote | Source |
|---|---|---|---|
| Windows, macOS (Chrome, Edge 81+) | Yes | "The App Badging API works on Windows, and macOS, in Chrome 81 and Edge 81 or later." | [Chrome: Badging API](https://developer.chrome.com/docs/capabilities/web-apis/badging-api) |
| Android | No API; the OS shows a dot for unread notifications | "On Android, the Badging API is not supported." | same page |
| iPhone / iPad 16.4+ | Yes, Home Screen web apps only, and only after notification permission | "the badge will only appear if the user has granted notifications permission." | [WebKit: Badging for Home Screen Web Apps](https://webkit.org/blog/14112/badging-for-home-screen-web-apps/), 25 April 2023 |

Relish's health-safety rules forbid streaks, so a badge must never count missed days. A single dot meaning "today's
card is new" fits the rules; a number of days does not.

### 8. What we can do now vs later
**Now (web only, no accounts needed)**
- Ship the manifest above, one fixed on-brand icon set, maskable version and `apple-touch-icon`.
- A daily on-brand image **inside** the app: a 366-entry "icon of the day" picked by date, shown on the start screen
  and as the browser-tab favicon (the page can swap its own `<link rel="icon">` with script; this is ordinary
  page behaviour, not an install-time icon, and it does not change the home-screen icon).
- Optional badge dot for "today's card is new" on desktop and iPhone (after notification permission only).
- Default taken: no manifest icon rotation, because of the Android re-mint and the user alerts. To reverse: change the
  manifest icon URL; expect the prompts described above.

**Later (native wrapper)**
- Android: TWA via Bubblewrap for the Play Store, or Capacitor; widgets via Glance; icon variants via activity-alias.
- iPhone: Capacitor shell; WidgetKit widget (a Duo-style "mood of the day" widget is the closest legal match to the
  ask); alternate icons the user chooses (seasonal set), not a silent daily swap.
- Windows: optional Edge PWA widget (experimental) via PWABuilder and the Microsoft Store.
- **Needs Amit's yes (irreversible or paid, and the accounts should be Diya's):** a Google Play developer account, an
  Apple Developer Program membership, a Microsoft Store account, and any store listing.

### Sources read, and walls
- Read in full or in the relevant part: web.dev (manifest-updates, webapks, maskable-icon, install-criteria, Learn PWA
  manifest and installation), developer.chrome.com (2026 update blog, Badging API, TWA), webkit.org (posts 13878,
  13966, 14112, 16993, 17333), developer.apple.com (setAlternateIconName, supportsAlternateIcons, HIG app icons,
  alternate-icons sample, WidgetKit), support.apple.com (Mac web apps), learn.microsoft.com (widgets how-to, What's
  new in PWAs), developer.android.com (activity-alias, Glance, App widgets), MDN (manifest icons), capacitorjs.com,
  GitHub Bubblewrap README, blog.duolingo.com (two posts).
- Robots files checked for developer.chrome.com, web.dev, developer.apple.com, webkit.org, learn.microsoft.com,
  developer.mozilla.org, blog.duolingo.com: none bars AI reading. No 403s or walls met.
- Not found: MDN page for the `widgets` member (404); any Apple statement about the alternate-icon alert; any Apple
  statement about Home Screen icon refresh; any official Android icon-switching guide; any official Duolingo page on
  the melting or sick icon.
