# SkaterR Play 9.4 for Android

[Download APK](downloads/SkaterR-9.4-Android.apk?raw=true) · [SHA-256](downloads/SHA256SUMS)

## Nederlands

Offline Android-versie van de bestaande Scheveningen Edition. De game, bestaande afbeeldingen, physics en alle tien aangeleverde originele soundtracknummers zitten in de APK. Het buildscript kopieert deze bestanden ongewijzigd uit deze repository; er wordt geen nieuwe muziek toegevoegd.

Download de APK en open hem vanuit Bestanden op je telefoon. Geef die app zo nodig toestemming om de APK te installeren. Vereist Android 8 of nieuwer, OpenGL ES 3 en een recente Android System WebView. De APK is lokaal met een ontwikkelsleutel ondertekend en is niet via de Play Store uitgegeven.

De game opent liggend. Tik op **Start riding**, houd **Push** ingedrukt, stuur met **◀ / ▶** en spring met **Ollie**. Flip, Shuv, Grind, Brake en Reset zijn ook beschikbaar. De bestaande graphics-, rit- en geluidsinstellingen blijven beschikbaar; probeer Low of Auto als de game traag draait. Game en soundtrack pauzeren wanneer je de app verlaat. Terug brengt je tijdens het rijden naar het menu; vanuit het menu sluit Terug de app.

De app heeft geen internet-, microfoon- of opslagtoestemming en geen JavaScript/native bridge. Het scherm blijft aan zolang de app zichtbaar is. De app verandert je systeemvolume niet. Scores en instellingen staan lokaal in WebView-opslag; de Android-backup is uitgeschakeld.

## English

The Android APK bundles the existing browser game, artwork, physics and all ten supplied original tracks for offline play. It opens in landscape and uses the existing touch controls. Start a ride, hold Push, steer left/right and tap Ollie to jump. Leaving the app pauses the game and soundtrack. Back pauses an active ride or exits from the menu.

Requires Android 8+, OpenGL ES 3 and a recent Android System WebView. The app requests no network, microphone or storage permission. Graphics settings remain available. This is a locally signed development build, not a Play Store release.

## Build on Windows

Install a JDK (11 or newer) plus Android SDK platform 34 and build-tools 34.0.0. No Gradle or npm download is required.

```powershell
powershell -ExecutionPolicy Bypass -File android/build.ps1
# Different local tool locations:
powershell -ExecutionPolicy Bypass -File android/build.ps1 -Sdk C:\Android\Sdk -Java C:\Java\jdk-17
```

Output: `android/build/SkaterR-9.4-Android.apk`. The script copies only runtime game files, artwork, audio and physics, plus the existing license notice. Generated assets and intermediate output are excluded from Git. MP3 files stay uncompressed inside the APK so the local asset server can support byte-range media requests.

Keep `android/build/local-debug.keystore` private and retain it for updates. Keys are not published. An app signed with a different key cannot update the existing installation without uninstalling it first. The checked-in APK is the same build installed and tested on the Pixel.

## Device checks

The test on the Pixel passed offline startup, WebGL initialization, all ten soundtrack entries, a local MP3 byte-range request, touch mode, movement from Push, an Ollie input and pause on background. The movement test exercises the game's touch input state; a full manual playthrough and controller test are still useful for other devices and levels. The test does not alter system volume.

With adb on PATH and an authorized device:

```powershell
powershell -ExecutionPolicy Bypass -File android/build.ps1
powershell -ExecutionPolicy Bypass -File android/tests/build.ps1
adb install -r android/build/SkaterR-9.4-Android.apk
adb install -r android/tests/build/SkaterTests.apk
adb shell am instrument -w nl.rpg86x.skaterrplay.tests/.GameTest
adb uninstall nl.rpg86x.skaterrplay.tests
```

The test builder uses the local app-signing key. Run tests outside a session you want to keep: instrumentation restarts the app, changes test settings and returns it to the menu.

## Attribution

The game, soundtrack and artwork are the existing material supplied in this repository. OpenStreetMap route attribution and ODbL links remain in the game and root README. Rapier's license is bundled with its physics files. The existing GodotSkate MIT license is included under the APK's `assets/licenses` directory. No external soundtrack is downloaded.
