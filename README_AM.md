# መዝሙረ ዳዊት — React Native Offline App

An Expo / React Native starter project for an Amharic Ethiopian Orthodox audio library.

## Included
- Amharic-first interface and Noto Serif Ethiopic via `@expo-google-fonts/noto-serif-ethiopic`
- Custom app icon, native splash artwork and 3-step onboarding
- 17 section catalogue matching the supplied Mezmure Dawit file plan
- Offline MP3 import into app-private storage
- Playback controls (play/pause, previous/next, seek, volume)
- Favorites, share, light/dark theme, adjustable text size
- Settings and church-themed home artwork

## Important audio note
The MP3 files are not included in this ZIP because the files in your Google Drive are not attached to this chat. The app is designed to import your existing MP3s from the phone once, then play the copied files offline. No website connection is used by the app.

## Run on Windows / VS Code
1. Install Node.js LTS and Android platform tools.
2. Extract this ZIP.
3. Open the extracted `mezmure_dawit_mobile` folder in VS Code.
4. In the VS Code terminal:
   ```bash
   npm install
   npx expo install --fix
   npx expo start
   ```
5. Install Expo Go on your Android phone and scan the QR code, or press `a` if an Android emulator is configured.

## Import your audio
1. Copy the MP3 files from Google Drive to your Android phone (for example, Downloads/Mezmure_Dawit).
2. Open the app → Import.
3. Select the correct section, then select that section's MP3 files.
4. Repeat for each section. The app copies selected MP3 files into its private app storage; playback then works offline.
5. File names must match the source naming plan, including `118.1(1).mp3` through `118.1(22).mp3`.

### Section folder/file manifest
The app's catalogue expects these 17 sections:
- 01_Fikare: 1–10
- 02_Adihineni: 11–20
- 03_Amlakiye: 21–30
- 04_Bitsuan: 31–40
- 05_Kemeyafekir: 41–50
- 06_Lemnt_Yizehar: 51–60
- 07_Akonu: 61–70
- 08_Egzio_Kuneneke: 71–80
- 09_Egziabher_Kome: 81–90
- 10_Yiheys: 91–100
- 11_Simani: 101–110
- 12_Bitsue_Biesi: 111–117, 118.1(1)–118.1(22), 119–120
- 13_Tefesahiku: 121–130
- 14_Tezekero: 131–140
- 15_Kalye: 141–150
- 16_Mehalye_Selomon: 1–5
- 17_Nebiyat: 1.0.mp3 and 1–15.mp3

## Build an Android APK
For a cloud build with EAS:
```bash
npm install
npx expo install --fix
npx eas-cli@latest login
npx eas-cli@latest build:configure
npx eas-cli@latest build --platform android --profile preview
```
The first build requires internet. The installed app and imported audio can then work offline.

## Notes
- This ZIP is the complete starter source project, not a signed APK.
- The first launch uses a welcome/onboarding-style screen. A multi-step onboarding can be added in the next iteration.
- Test on a physical Android device; Expo Go's own splash can mask the configured native splash screen. Use a preview APK to test the real splash.
