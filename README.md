<p align="center"><img src="docs/avvio.png" width="640" alt="Schermata di avvio: una scatola di cartone da cui spunta un controller a molla"></p>

# Full-Box!

Client **non ufficiale** e gratuito per usare Xbox Cloud Gaming su SteamOS e Armada OS, con il pad e senza aprire un browser. Di Fabio Bisesti. Nasce da [Full-Luna!](https://github.com/fabioscrive/Full-Luna).

> **Versione di prova.** Non è ancora stata provata sulle console.

> Progetto indipendente: non è affiliato a Microsoft, né approvato o sponsorizzato da Microsoft. Xbox e Game Pass sono marchi del gruppo Microsoft. L'app non contiene giochi e non sblocca nulla: serve un account che possa usare il servizio, e valgono i suoi termini d'uso.

Installazione, comandi e problemi comuni sono in [dist-extra/LEGGIMI.txt](dist-extra/LEGGIMI.txt).

## Compilare

Servono Linux e Node.js 22 o successivo.

```bash
npm install
bash build.sh
npm test      # richiede xvfb
```

## Licenza

Codice sotto licenza [MIT](LICENSE). Componenti di terzi: [LICENZE-TERZI.md](LICENZE-TERZI.md).
