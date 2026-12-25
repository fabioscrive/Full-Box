<p align="center"><img src="docs/splash.png" width="640" alt="Splash screen: a cardboard box with a controller springing out of it"></p>

# Full-Box!

**Unofficial**, free client to use Xbox Cloud Gaming on SteamOS and Armada OS, with a gamepad and without opening a browser. By Fabio Bisesti. Based on [Full-Luna!](https://github.com/fabioscrive/Full-Luna).

> Independent project: not affiliated with, endorsed or sponsored by Microsoft. Xbox and Game Pass are trademarks of the Microsoft group of companies. The app contains no games and unlocks nothing: you need an account that can use the service, and its terms of use apply.

> ## ⚠️ Armada OS (Retroid Pocket): one app per boot
>
> On a Retroid Pocket Mini with Armada OS, in Gaming Mode, the **first** app you open after turning the console on works and closes normally. If you then open a **second** one (even the same app, or [Full-Luna!](https://github.com/fabioscrive/Full-Luna)), it may load very slowly and **the console may freeze when it closes**.
>
> - **Reboot the console before opening another app, or before opening this one again.**
> - If it is already frozen, hold the power button for 10-15 seconds, then turn it back on.
>
> The cause is not known yet: it may be the apps or Armada OS. The problem has not been reported on Steam Deck.

## Status

| Device | Package | Status |
| --- | --- | --- |
| Steam Deck (SteamOS) | `SteamDeck-x86_64` | **Works**: tested with 0.1.2 |
| Steam Machine (SteamOS) | `SteamDeck-x86_64` | To be tested |
| Retroid Pocket Mini (Armada OS) | `Retroid-ARM64` | **Works with a limitation**: tested with 0.1.2. Open **only one app per boot** (see the warning above) |

Version 0.2.0 translates the app into English.

**L3 and R3 on Armada OS:** pressing the sticks may have no effect in game. A fix is included, but it still needs confirmation. Steam Deck does not have this problem.

## Features

- Launches from the Steam library, in full screen.
- Passes a single gamepad to xCloud, even when Steam Input shows two, and blocks mouse movements during a game.
- Has the **Xbox button** in its menu, because Steam uses the real one.
- Has a small browser with favorites and a gamepad keyboard, handy for hotel Wi-Fi.

<img src="docs/menu.png" width="640" alt="Full-Box! menu">

## Requirements

A Microsoft account that can use Xbox Cloud Gaming, usually with a Game Pass subscription.

## Installation

You only do this once, in **Desktop Mode**.

1. From the [Releases](https://github.com/fabioscrive/Full-Box/releases/latest) page, download the file for your device.
2. Open **Konsole**, paste the command and press Enter.

   Steam Deck, Steam Machine or PC:

   ```bash
   cd "$(xdg-user-dir DOWNLOAD)" && tar -xzf Full-Box-0.2.0-SteamDeck-x86_64.tar.gz && bash Full-Box/install.sh
   ```

   Retroid Pocket with Armada OS:

   ```bash
   cd "$(xdg-user-dir DOWNLOAD)" && tar -xzf Full-Box-0.2.0-Retroid-ARM64.tar.gz && bash Full-Box/install.sh
   ```

3. In Steam: **Games > Add a Non-Steam Game > Browse**, choose **All files** and select `Applications/Full-Box/full-box` in your home folder (not `full-box-bin`).
4. In Gaming Mode, choose the **Gamepad** controller layout and launch the app.

For the first sign-in, a mouse and keyboard make things easier. The country is taken from the system language on first launch; to change it: L3 + R3 > **Country**. To update, repeat steps 1 and 2.

**Uninstall:** `rm -rf ~/Applications/Full-Box ~/.local/share/applications/full-box.desktop`. To also delete your Microsoft sign-in: `rm -rf ~/.config/Full-Box`.

## Controls

| Button | Action |
| --- | --- |
| L3 + R3 held for half a second, or F10 | Full-Box! menu |
| L3 + R3 > Xbox button | xCloud in-game menu |
| L3 + R3 held for three seconds | Quits immediately |
| On the sign-in page: left stick, A, Y | Moves the pointer, clicks, Steam keyboard |

## Troubleshooting

| Problem | Solution |
| --- | --- |
| The stick moves a pointer | Menu > **Use controller as mouse: No**, and the **Gamepad** layout in Steam |
| The gamepad does not respond | Menu > **Gamepad test** shows what reaches the app |
| Armada OS: very slow loading or freeze on closing | Reboot and open only one app per boot |
| It does not connect, or it closes | Open an [issue](https://github.com/fabioscrive/Full-Box/issues) with the contents of `~/.config/Full-Box/startup.txt` |

## Privacy

You sign in on Microsoft's own pages. The app does not collect data or send any to the author. The session stays on the device.

## Building

You need Linux and Node.js 22 or later.

```bash
npm install
bash build.sh
npm test      # requires xvfb
```

## License

Code under the [MIT](LICENSE) license. Third-party components: [THIRD-PARTY-LICENSES.md](THIRD-PARTY-LICENSES.md).
