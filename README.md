# Omnibook

**Tutti i tuoi account Facebook e Messenger in un'unica app Windows.**
Una sola finestra, profili isolati.

Omnibook gestisce **più account Facebook e più account Messenger**
contemporaneamente, in liste indipendenti: lo stesso account può stare in
entrambe le liste, con profili separati. Dentro l'app vivono solo le
interfacce web ufficiali Meta — il pannello Facebook apre
[facebook.com](https://www.facebook.com/), il pannello Messenger apre la vista
chat ufficiale [facebook.com/messages](https://www.facebook.com/messages/)
(messenger.com è stato chiuso da Meta ad aprile 2026). Ogni account ha un
profilo isolato e persistente, così le sessioni restano collegate senza
scollegarsi a vicenda.

> Progetto non ufficiale, non affiliato a Meta. Omnibook affianca e organizza
> le interfacce ufficiali: non le mescola in un'inbox unica e non automatizza
> nulla.

![Screenshot reale del prototipo Omnibook](docs/prototype-screenshot.png)

## Funzioni del prototipo (0.1.0)

- Sidebar con sezioni **Facebook** e **Messenger**, account con nome e colore
  personalizzabili, badge notifiche/non letti quando il servizio li espone
  nel titolo della pagina (conteggio da verificare con account reali).
- Vista a **1, 2 o 4 pannelli** in qualsiasi combinazione: Facebook +
  Messenger, due Facebook, due Messenger, o misti.
- **Profili isolati e persistenti**: ogni account ha cookie e sessione propri,
  salvati solo sul tuo PC. Rimozione account con cancellazione della sessione.
- Login nelle pagine ufficiali Meta, dentro il pannello dell'account:
  Omnibook non raccoglie né memorizza password o codici 2FA.
- Account sospendibili per liberare risorse, sidebar collassabile, ricerca
  account (Ctrl+K), totale non letti, icona nella tray.

## Limiti onesti

- Solo interfacce web ufficiali affiancate: niente inbox fusa tra account,
  niente automazioni, scraping o azioni di massa.
- Facebook può chiedere checkpoint, captcha o 2FA; gli account multipli
  restano soggetti alle regole Meta. L'app serve per account che gestisci
  legittimamente.
- Il pannello Messenger è la vista messaggi di un account Facebook: non
  esiste un accesso Messenger web senza account Facebook.
- Badge e chiamate nei pannelli sono da verificare con account reali.

## Sviluppo

Richiede [Node.js](https://nodejs.org/) 18 o superiore.

```bash
npm install
npm start        # avvia l'app in sviluppo
npm run check    # controllo sintassi
npm run dist     # installer Windows (NSIS) in dist/
```

L'installer Windows viene costruito anche dalla GitHub Action
`.github/workflows/build-windows.yml` (avvio manuale o tag `v*`).

## Aggiornamenti automatici

L'app installata si aggiorna da sola dalle
[GitHub Release](https://github.com/sciascillo/Omnibook/releases) di questo
repository: controllo all'avvio e ogni 4 ore, download in background e
installazione al riavvio (con avviso) o alla chiusura. Dal menu nella tray
puoi anche forzare «Controlla aggiornamenti». Ogni nuova versione viene
pubblicata creando un tag `v*` (es. `v0.1.1`): la GitHub Action costruisce
l'installer e lo allega alla release insieme a `latest.yml`, che è il file
che l'app consulta per sapere se c'è una versione nuova.

## Privacy

Le sessioni degli account restano sul tuo computer, in profili Electron
separati. Nel repository c'è solo il codice: nessun dato personale, nessuna
credenziale, nessun tracciamento.

## Stato

Prototipo in costruzione, terza app della famiglia Omni (OmniAI, OmniChat).
Direzione visiva e specifiche in
[`docs/PROJECT_BRIEF.md`](docs/PROJECT_BRIEF.md).

## Code signing policy

Free code signing provided by SignPath.io, certificate by SignPath Foundation.

Omnibook è software open source con licenza [MIT](LICENSE). Gli installer
Windows delle release ufficiali sono costruiti automaticamente da GitHub
Actions dal codice di questa repository e firmati tramite SignPath
Foundation dopo approvazione manuale del manutentore.

- Autore, revisore e approvatore delle release: **sciascillo**
- Repository e build: https://github.com/sciascillo/Omnibook
- Dettagli e procedura: [`docs/SIGNING.md`](docs/SIGNING.md)

## Licenza

MIT — vedi [`LICENSE`](LICENSE).
