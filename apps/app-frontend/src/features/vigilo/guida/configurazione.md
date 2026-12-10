La Configurazione decide con che cosa Vigilo segue le scadenze: le categorie dei soggetti, i controlli con le loro cadenze, chi riceve gli avvisi e le regole che valgono per tutta l'azienda. La apre e la cambia chi ha il permesso di configurazione.

## Leggere la configurazione

Apri **Configurazione** nel menu di Vigilo.

- In alto: i **Settori applicati**, i valori **Per i controlli nuovi** e le regole degli **Avvisi** e degli **Interventi**.
- Sotto, una scheda per tipo di soggetto con le sue **Categorie** e i suoi **Controlli**, ognuno descritto a parole (ogni quanto, con che preavviso, che cosa si chiede quando si registra).
- **Mostra disattivati** fa vedere anche le voci spente.

Con **Esporta** scarichi il **Piano dei controlli** o l'elenco dei **Controlli non seguiti** (anche con lo storico delle decisioni).

## Creare o modificare un controllo

1. Nella scheda del tipo premi **Nuovo controllo**, oppure dal menu della riga scegli **Modifica** o **Duplica**.
2. **Che cosa**: il nome, la natura, la descrizione, il riferimento normativo e le **Categorie** a cui vale (nessuna scelta = tutti i soggetti del tipo).
3. **Quando**: la cadenza (vedi sotto), la tolleranza e se si può rinviare.
4. **Avvisi**: i **Preavvisi**, per esempio 32, 8 e 1 giorno prima.
5. **Registrazione e funzionamento**: per ogni dato (documento, fornitore, importo, riferimento, lettura del contatore, manodopera interna) se *Non si chiede*, è *Facoltativo* o *Obbligatorio*. Con **Automatico** il controllo nasce da solo per ogni soggetto.
6. Prima di salvare, **Cosa cambia** dice quante scadenze nasceranno o che cosa cambia per quelle aperte; quelle già registrate restano come sono. Premi **Salva**.

## Impostare la cadenza

Il **Tipo di cadenza** può essere:

| Tipo | Esempio |
|---|---|
| **A tempo** | La revisione ogni anno. |
| **A uso** | Il tagliando ogni 32.000 km, o ogni 512 ore di motore. |
| **Tempo e uso** | Ogni 2 anni o 64.000 km: vale la prima che arriva. |
| **Una tantum** | Una verifica da fare una volta sola. |

Poi scegli da dove si conta: **Dalla scadenza precedente**, **Dalla data in cui è fatto**, oppure **Dalla scadenza, se fatto entro una finestra**. Con **Rinnovo** *Si rinnova da sé (tacito)* la scadenza si rinnova senza registrazione (per esempio un abbonamento).

Per i casi particolari:

- **La durata cambia con l'età**: per esempio la patente, ogni 10 anni e poi ogni 5 oltre una certa età;
- **Prima scadenza da una data del soggetto**: per esempio la prima revisione dopo 4 anni dall'immatricolazione, poi con la cadenza normale;
- **A fine mese**: la scadenza cade l'ultimo giorno del mese.

## Creare o modificare una categoria

1. Premi **Nuova categoria**, oppure **Modifica** dal menu della categoria.
2. Scrivi nome e descrizione, scegli l'icona e, per veicoli e macchine, il contatore: **Chilometri (km)** o **Ore (contaore)**.
3. In **Campi in più per i soggetti** aggiungi i dati da chiedere ai soggetti della categoria (per esempio *Portata*), anche obbligatori o con un elenco di opzioni.
4. Salva.

## Disattivare o eliminare una voce

Dal menu della riga:

- **Disattiva** un controllo: le sue scadenze aperte si chiudono e non ne nascono altre; lo storico resta. Una categoria disattivata resta sui soggetti che la usano ma non si propone più per quelli nuovi. **Riattiva** le rimette.
- **Elimina** c'è solo per le voci senza storico (e, per le categorie, senza soggetti): l'eliminazione è definitiva. Le altre si possono solo disattivare.

## Scegliere chi riceve gli avvisi di un controllo

1. Dal menu del controllo scegli **Destinatari degli avvisi**.
2. Spunta chi li riceve: **Ufficio**, **Referente**, **Assegnatario** o **Interessato** (i ruoli sono spiegati in [Gli avvisi di Vigilo](guida:vigilo/avvisi#vedere-e-cambiare-a-chi-va-un-avviso)), e aggiungi eventuali indirizzi email.
3. Salva: valgono per tutte le scadenze del controllo che seguono il controllo.

## Regole degli avvisi per tutta l'azienda

Nella riga **Avvisi** premi **Modifica**:

- **Riepilogo**: a che ora parte l'email e in quali **Giorni lavorativi**;
- **Richiamo delle scadute**: ogni quanto Vigilo ricorda una scadenza scaduta finché non si sistema (o **Nessun richiamo**);
- **Silenzio notturno**: con **Niente email di notte**, dalle e alle quali ore non partono email.

Ognuno sceglie poi come riceverli nelle sue preferenze.

## Sospendere le email degli avvisi

Per fermare tutte le email di Vigilo, per esempio durante le prove o un riordino dei dati, nella riga **Email** premi **Sospendi** e conferma.

- Gli avvisi continuano a comparire nell'app e nella campanella.
- Non parte nessuna email a nessuno: né i riepiloghi né quelle subito.
- Le email che nel frattempo sarebbero partite **non vengono mandate nemmeno dopo**: alla ripresa non arriva una valanga di avvisi vecchi.
- Restano sospese finché non premi **Riprendi**. Intanto la Dashboard e la pagina Avvisi lo ricordano a tutti.

> [!attenzione] Sospese da EDG
> Se la riga dice **sospese da EDG**, le ha fermate EDG e non si riprendono da qui: rivolgiti all'assistenza.

Sospensione e ripresa compaiono nelle [Attività](guida:piattaforma/attivita).

## Regole degli interventi

Nella riga **Interventi** premi **Modifica**:

- **Giorni per riparare un guasto**: la data proposta quando si segnala un guasto che non blocca l'uso (se lo blocca si propone oggi);
- **Costo orario predefinito (€/h)**: per la manodopera delle persone senza un costo proprio e delle righe *Dipendente* (lo vede solo chi ha il permesso dei costi).

## Decidere sugli aggiornamenti della libreria

Quando EDG aggiorna una voce che hai preso dalla libreria, ricevi un avviso e in Configurazione compare il riquadro **Aggiornamenti della libreria**. Le righe interessate hanno il segno *Nuova versione nella libreria* o *Ritirata dalla libreria*.

1. Apri il riquadro: per ogni voce vedi **Che cosa cambia**, campo per campo, con le note di EDG.
2. Per ogni campo scegli **Il tuo** (tieni il tuo valore) o **Libreria** (prendi quello nuovo). Se la voce era *Personalizzata da te*, è già scelto il tuo.
3. Premi **Applica le scelte**.

Per una voce ritirata da EDG scegli **Tienilo** (la tua copia resta com'è) o **Disattivalo**.

Dal menu di un controllo o di una categoria, **Storico della libreria** mostra tutte le decisioni prese su quella voce.
