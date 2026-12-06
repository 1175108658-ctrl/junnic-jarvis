# junnicjarvis

Jarvis is an iPhone Capacitor wrapper for the existing GDDXX-Jarvis web HUD, built on a cloud Mac with GitHub Actions into an unsigned IPA for owner-managed signing and installation with SideStore.

This project contains a single iOS app target only: it adds no widgets or app extensions.

The placeholder icon is at `resources/icon.png`; replace that file with a designed Jarvis icon before the final build.

## Build & install

1. Push this repository to GitHub.
2. In the **Actions** tab, run the **Build unsigned IPA** workflow.
3. Download the `jarvis-unsigned-ipa` artifact and unzip it to get `Jarvis-unsigned.ipa`.
4. On the iPhone, sign and install it with SideStore.
5. Refresh the free signing every 7 days through SideStore.

## Known iOS limits

- There is no background or lock-screen always-on “Hey Jarvis” wake word. iOS does not allow ordinary apps to listen continuously in the background.
- The wake word only works while the app is in the foreground.
- A Siri Shortcut can be used to open Jarvis from the lock screen.
