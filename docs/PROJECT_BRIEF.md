# Omnibook — Project Brief

> Stato: prototipo Electron 0.1.0 costruito in locale, 1 gennaio 2027.
> Francesco ha confermato: «Confermo Omnibook: Windows, repo pubblica, prototipo».
> Repository pubblica `sciascillo/Omnibook` da creare/popolare dopo la verifica locale.

## Idea

**Omnibook** è la terza app della famiglia Omni, dopo **OmniAI** (più account
muse.ai, Gemini e altre AI) e **OmniChat** (più account Telegram + WhatsApp).

Stesso progetto, applicato a **Facebook + Messenger**: più account Facebook e
più account Messenger gestiti in un'unica schermata su Windows, senza aprire
finestre di browser separate e senza uscire/entrare di continuo da un account
all'altro.

Parole di Francesco all'avvio: «vedi le chat di telegram+whatsapp e omniai?
Bene, scrivimi una chat nuova per lo stesso progetto ma più account
facebook+messenger. Si chiamerà Omnibook».

## Architettura comune (ereditata da OmniAI / OmniChat)

- App **Windows in Electron**.
- Dentro i pannelli girano solo le **interfacce web ufficiali** dei servizi.
- Ogni account vive in un **profilo isolato e persistente** (cookie e sessione
  separati dagli altri), così tutti gli account restano collegati insieme.
- Sidebar con nome account, colore, stato e badge notifiche/non letti.
- Layout area centrale: **1 / 2 / 4 pannelli** (singolo, affiancati, matrice 2×2).
- Notifiche di sistema e icona nella **tray** di Windows.
- Sessioni salvate **solo sul PC**, mai nella repository.
- L'app **non salva nessuna password**: il login avviene nelle pagine ufficiali.

## Punto d'accesso Messenger (verificato il 1 gennaio 2027)

Meta ha cambiato l'accesso web a Messenger, e questo incide sul design:

- Le app desktop Messenger per Windows/Mac sono state chiuse a dicembre 2025.
- Da **aprile 2026** il sito separato **messenger.com non è più disponibile**:
  reindirizza a **facebook.com/messages**.
- Sul computer Messenger si usa quindi dentro Facebook, all'indirizzo
  **facebook.com/messages**, con un account Facebook.
- Chi usava Messenger senza account Facebook può continuare solo dall'app mobile.

Conseguenza per Omnibook: il «pannello Messenger» non è un servizio separato,
ma la **vista messaggi dello stesso account Facebook** (facebook.com/messages)
aperta in un pannello dedicato. Il pannello Facebook apre invece facebook.com
(feed, Pagine, gruppi, notifiche). Tecnicamente è lo stesso profilo/sessione
con due viste diverse — da tenere presente nella scelta qui sotto.

Fonti: TechCrunch (19 febbraio 2026, chiusura messenger.com) e guide aggiornate
a fine 2026 che confermano il reindirizzamento a facebook.com/messages.

## Domanda chiave aperta: account accoppiati o liste indipendenti?

Da decidere con Francesco prima di concept definitivi e prototipo:

1. **Identità accoppiata** — ogni identità è un account: nella sidebar compare
   una voce sola, e da lì si aprono il suo pannello Facebook e il suo pannello
   Messenger. Più pulito, rispecchia come Meta ha unito i due servizi.
2. **Liste indipendenti** — due sezioni separate in sidebar, «Facebook» e
   «Messenger», ognuna con i propri account aggiunti uno a uno (come OmniChat
   con Telegram/WhatsApp). Più flessibile se si vogliono viste Messenger di
   account diversi dai pannelli Facebook aperti, ma lo stesso account può
   comparire due volte.

## Interfaccia da disegnare

Finestra **1920×1080, tema scuro**, coerente con OmniAI e OmniChat ma con
identità visiva propria.

### Barra superiore

- Logo **Omnibook** a sinistra.
- Selettore layout: 1 pannello / 2 pannelli / matrice 2×2.
- Ricerca account.
- Totale notifiche e messaggi non letti (somma di tutti gli account).
- Impostazioni; comportamento tray (minimizza in tray, avvio con Windows).

### Sidebar account

- Raggruppata per servizio: sezione **Facebook** e sezione **Messenger**
  (oppure per identità, se si sceglie il modello accoppiato).
- Ogni voce: avatar, **nome modificabile**, colore distintivo, stato
  (collegato / da ricollegare), badge con notifiche o non letti.
- Pulsanti **«Aggiungi Facebook»** e **«Aggiungi Messenger»**.
- Sidebar espansa e collassata (solo avatar + badge).

### Area centrale

- 1, 2 o 4 pannelli; ogni pannello ha una **testata** con servizio + nome
  account + colore, e azioni rapide (ricarica, apri in grande, chiudi pannello).
- **Pannello Facebook**: feed, Pagine, gruppi, notifiche — l'interfaccia
  ufficiale facebook.com dell'account scelto.
- **Pannello Messenger**: lista chat e conversazione — la vista
  facebook.com/messages dello stesso account.

## Direzione visiva e logo

- Logo **originale da inventare**, senza copiare i loghi Meta, Facebook o
  Messenger (niente «f» bianca su blu, niente bolla Messenger identica).
- Spunto: **pagine/libro + bolla chat** fusi in un segno unico — «Omni» +
  «book» — ad esempio un libro aperto le cui pagine formano una bolla di
  conversazione, o due pagine-pannello affiancate.
- Accenti **blu-violetto**, da distinguere da OmniAI (ciano-blu-viola su
  esagono/rete) e da OmniChat (doppia bolla blu/verde).
- Scritta «Omnibook» accanto al segno; versioni su fondo scuro e chiaro,
  icona app leggibile anche piccola (tray/taskbar).

## Concept richiesti (come per OmniChat)

1. **2 pannelli**: Facebook a sinistra, Messenger a destra, sidebar espansa.
2. **Matrice 2×2**: due account Facebook e due Messenger contemporaneamente.
3. **Sidebar espansa e collassata** a confronto.
4. **Aggiungi account**: scelta servizio e login ufficiale Meta, con eventuale
   passaggio 2FA/checkpoint mostrato nella pagina ufficiale.
5. **Logo** su fondo scuro e su fondo chiaro.

### Prompt pronto per il generatore immagini

```text
Concept art UI di un'app desktop Windows chiamata "Omnibook", finestra
1920x1080, tema scuro elegante con accenti blu-violetto. A sinistra una
sidebar con gli account raggruppati in due sezioni, "Facebook" e "Messenger":
ogni account ha avatar circolare, nome, pallino di stato verde e badge con il
numero di notifiche; in basso due pulsanti "Aggiungi Facebook" e "Aggiungi
Messenger". Barra superiore con logo originale Omnibook (libro aperto le cui
pagine formano una bolla chat, blu-violetto, senza copiare loghi Meta,
Facebook o Messenger), selettore layout 1/2/4 pannelli, ricerca account,
totale notifiche, impostazioni. Area centrale divisa in due pannelli
affiancati, ognuno con testata colorata con servizio e nome account: a
sinistra un feed social generico con post, storie e notifiche; a destra una
lista chat con conversazione aperta e bolle di messaggio. Interfaccia
pulita, moderna, professionale, testi in italiano, nessun logo reale di
marchi esistenti, nessun personaggio riconoscibile.
```

Varianti: per la matrice 2×2 chiedere quattro pannelli (due feed, due chat);
per la sidebar collassata chiedere solo avatar e badge; per il login chiedere
una finestra centrale «Aggiungi account» con scelta Facebook/Messenger e
schermata di accesso ufficiale generica con campo codice 2FA; per il logo
chiedere il solo segno Omnibook su fondo scuro e chiaro.

## Limiti onesti

- Solo interfacce web ufficiali affiancate: **niente inbox fusa** tra account,
  niente automazioni, scraping o azioni di massa.
- Facebook può chiedere **checkpoint, captcha o 2FA**; gli account multipli
  restano soggetti alle regole Meta. L'app serve per account che Francesco
  gestisce legittimamente (personali, Pagine, lavoro).
- Messenger sul web oggi è facebook.com/messages: niente pannello Messenger
  «senza Facebook», e se Meta cambia ancora l'accesso andrà adattato.
- Conteggi di badge/notifiche per account: **da verificare nel prototipo**
  (dipende da cosa l'interfaccia ufficiale espone nel titolo/notifiche).
- Chiamate/videochiamate Messenger nel pannello: da verificare nel prototipo.

## Concept ricevuti

- **Concept 1 — 2 pannelli** (`assets/concept-01-2-pannelli.png`, fornito da
  Francesco il 1 gennaio 2027, salvato intatto): sidebar con sezioni Facebook
  (Francesco — Personale badge 3, Studio Creativo badge 5) e Messenger
  (Francesco — Personale badge 4, Assistenza Clienti badge 6), totale in alto
  18 — i conti tornano. Logo libro aperto blu-viola originale, tema scuro,
  testi italiani leggibili, pannello Facebook con storie e feed, pannello
  Messenger con lista chat e conversazione. Da correggere in produzione: le
  testate dei pannelli usano i loghi reali Facebook/Messenger (nel concept va
  bene come riferimento, nell'app servono icone generiche o l'uso consentito
  dei marchi).
- **Set completo ricevuto** il 1 gennaio 2027, salvato intatto in `assets/`:
  `concept-01-2-pannelli-v2.png` (variante più pulita del 2 pannelli, avatar a
  iniziali), `concept-02-matrice-2x2.png` (due Facebook + due Messenger,
  badge e totale 18 coerenti; difetti minori: codici colore esadecimali nelle
  testate e qualche micro-testo deformato, da non replicare),
  `concept-03-sidebar.png` (espansa/collassata a confronto, contenuti chat a
  segnaposto), `concept-04-aggiungi-account.png` (modale scelta
  Facebook/Messenger, nome e colore, nota «non salva la tua password»;
  attenzione: il riquadro «Accesso sicuro (OAuth2)» con campi password/2FA è
  solo concept — nell'app il login avviene esclusivamente nella pagina
  ufficiale Meta, nessun campo password nella nostra interfaccia, e non è
  OAuth2), `concept-05-logo.png` (libro aperto con tre puntini chat,
  gradiente blu-viola-rosa, su scuro e chiaro, leggibile anche piccolo:
  direzione logo approvata come riferimento).
- I concept mostrano **sezioni separate Facebook/Messenger** con gli stessi
  account ripetuti nelle due liste: modello a liste indipendenti, in attesa
  di conferma esplicita di Francesco.

## Decisioni confermate da Francesco (1 gennaio 2027)

- [x] **Liste indipendenti** Facebook / Messenger (dai concept confermati).
- [x] Piattaforma: **Windows**.
- [x] Repository `sciascillo/Omnibook`: **pubblica**.
- [x] Partire dal **prototipo** (Electron 0.1.0, base OmniChat).

## Riferimenti famiglia Omni

- OmniAI: `workspace/omniai/PROJECT_BRIEF.md`, repository `sciascillo/OmniAi`,
  scelta di Francesco «Repo pubblica, parti dal prototipo».
- OmniChat: `workspace/aggregatore-telegram-whatsapp/PROJECT_BRIEF.md`,
  concept forniti da Francesco; conferma nome/logo, Windows e visibilità repo
  ancora in attesa in quella chat.
