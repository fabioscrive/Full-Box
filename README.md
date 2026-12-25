<p align="center"><img src="docs/avvio.png" width="640" alt="Schermata di avvio: una scatola di cartone da cui spunta un controller a molla"></p>

# Full-Box!

Client **non ufficiale** e gratuito per usare Xbox Cloud Gaming su SteamOS e Armada OS, con il pad e senza aprire un browser. Di Fabio Bisesti. Nasce da [Full-Luna!](https://github.com/fabioscrive/Full-Luna).

> Progetto indipendente: non è affiliato a Microsoft, né approvato o sponsorizzato da Microsoft. Xbox e Game Pass sono marchi del gruppo Microsoft. L'app non contiene giochi e non sblocca nulla: serve un account che possa usare il servizio, e valgono i suoi termini d'uso.

> ## ⚠️ Armada OS (Retroid Pocket): una sola app per accensione
>
> Su Retroid Pocket Mini con Armada OS, in modalità Gioco, la **prima** app aperta dopo l'accensione funziona e si chiude bene. Se poi ne apri una **seconda** (anche la stessa, o [Full-Luna!](https://github.com/fabioscrive/Full-Luna)), il caricamento può essere lentissimo e **alla chiusura la console può bloccarsi**.
>
> - **Prima di aprire un'altra app, o di riaprire questa, riavvia la console.**
> - Se si è già bloccata, tieni premuto il tasto di accensione per 10-15 secondi, poi riaccendi.
>
> La causa non è ancora chiara: può dipendere dalle app o da Armada OS. Su Steam Deck il problema non è stato segnalato.
>
> *English: on Armada OS, open only one app per boot. Launching a second one (or the same one again) may load very slowly and freeze the console on exit. Reboot before opening another app.*

## Stato

| Dispositivo | Pacchetto | Stato |
| --- | --- | --- |
| Steam Deck (SteamOS) | `SteamDeck-x86_64` | **Funziona**: provata con la 0.1.2 |
| Steam Machine (SteamOS) | `SteamDeck-x86_64` | Da provare |
| Retroid Pocket Mini (Armada OS) | `Retroid-ARM64` | **Funziona con un limite**: provata con la 0.1.2. Apri **una sola app per accensione** (vedi l'avviso sopra) |

**L3 e R3 su Armada OS:** la pressione degli analogici potrebbe non avere effetto in partita. Una correzione è inclusa, ma è ancora da confermare. Sulla Steam Deck il problema non c'è.

## Cosa fa

- Si avvia dalla libreria di Steam, a schermo intero.
- Passa a xCloud un solo pad, anche quando Steam Input ne mostra due, e in partita blocca i movimenti del mouse.
- Ha il **tasto Xbox** nel menu, perché quello vero lo usa Steam.
- Ha un piccolo browser con preferiti e tastiera da pad, utile per il Wi-Fi degli hotel.

<img src="docs/menu.png" width="640" alt="Menu di Full-Box!">

## Cosa serve

Un account Microsoft che possa usare Xbox Cloud Gaming, di solito con un abbonamento Game Pass.

## Installazione

Si fa una volta sola, in **modalità Desktop**.

1. Dalla pagina [Releases](https://github.com/fabioscrive/Full-Box/releases/latest) scarica il file per il tuo dispositivo.
2. Apri **Konsole**, incolla il comando e premi Invio.

   Steam Deck, Steam Machine o PC:

   ```bash
   cd "$(xdg-user-dir DOWNLOAD)" && tar -xzf Full-Box-0.1.2-SteamDeck-x86_64.tar.gz && bash Full-Box/installa.sh
   ```

   Retroid Pocket con Armada OS:

   ```bash
   cd "$(xdg-user-dir DOWNLOAD)" && tar -xzf Full-Box-0.1.2-Retroid-ARM64.tar.gz && bash Full-Box/installa.sh
   ```

3. In Steam: **Giochi > Aggiungi un gioco non di Steam > Sfoglia**, scegli **Tutti i file** e seleziona `Applications/Full-Box/full-box` nella tua cartella Home (non `full-box-bin`).
4. In modalità Gioco scegli il modello controller **Gamepad** e avvia l'app.

Per il primo accesso è più comodo collegare mouse e tastiera. Per aggiornare ripeti i passi 1 e 2.

**Disinstallare:** `rm -rf ~/Applications/Full-Box ~/.local/share/applications/full-box.desktop`. Per cancellare anche l'accesso a Microsoft: `rm -rf ~/.config/Full-Box`.

## Comandi

| Tasto | Azione |
| --- | --- |
| L3 + R3 tenuti mezzo secondo, o F10 | Menu di Full-Box! |
| L3 + R3 > Tasto Xbox | Menu di xCloud in partita |
| L3 + R3 tenuti tre secondi | Esce subito |
| Nella pagina di accesso: stick sinistro, A, Y | Muove il puntatore, clicca, tastiera di Steam |

## Se qualcosa non va

| Problema | Soluzione |
| --- | --- |
| Lo stick muove un puntatore | Menu > **Usa il controller come mouse: No**, e modello **Gamepad** in Steam |
| Il pad non risponde | Menu > **Prova pad** mostra che cosa arriva all'app |
| Armada OS: caricamento lentissimo o blocco alla chiusura | Riavvia e apri una sola app per accensione |
| Non si collega o si chiude | Apri una [segnalazione](https://github.com/fabioscrive/Full-Box/issues) con il contenuto di `~/.config/Full-Box/avvio.txt` |

## Privacy

L'accesso avviene sulle pagine di Microsoft. L'app non raccoglie e non invia dati all'autore. La sessione resta sul dispositivo.

*English: unofficial, free client to use Xbox Cloud Gaming on SteamOS with a gamepad. Interface in Italian. Install with the commands above, then add `Applications/Full-Box/full-box` as a Non-Steam Game.*

## Compilare

Servono Linux e Node.js 22 o successivo.

```bash
npm install
bash build.sh
npm test      # richiede xvfb
```

## Licenza

Codice sotto licenza [MIT](LICENSE). Componenti di terzi: [LICENZE-TERZI.md](LICENZE-TERZI.md).
