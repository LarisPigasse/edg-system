I soggetti sono ciò che Vigilo segue: veicoli, macchine, attrezzature, sedi, persone e l'azienda. Ogni soggetto ha una scheda con le sue scadenze, lo storico e i documenti.

## Trovare un soggetto

Apri **Soggetti** nel menu di Vigilo.

- Le schede in alto (**Tutti**, **Veicoli**, **Macchine**…) mostrano un tipo alla volta.
- Cerca per nome, targa o codice; filtra per **Categoria**, **Sede** e **Stato**.
- Ordina **Per nome** o **Per urgenza**: con *Per urgenza* in cima ci sono i soggetti con le scadenze più urgenti.
- La colonna **Situazione** riassume le scadenze di ognuno.

Con **Esporta** scarichi l'elenco come lo vedi, in PDF o CSV.

## Aggiungere un soggetto

1. In **Soggetti** premi **Nuovo soggetto**.
2. **Tipo e categoria**: scegli che cosa aggiungi e la sua categoria. La categoria decide quali controlli valgono: Vigilo creerà da solo le loro scadenze.
3. **Dati**: il nome, l'identificativo (targa, matricola, codice fiscale…), la sede e i dati utili, poi **Crea**.
4. **Scadenze**: inserisci le date che conosci, per esempio la prossima revisione. Per i controlli a contatore puoi indicare i km o le ore al posto della data.
5. Premi **Salva e apri la scheda**.

Le scadenze lasciate vuote restano *da completare*: le ritrovi nella Dashboard e puoi inserirle quando vuoi.

> [!nota]
> Aggiungere, modificare e archiviare richiedono il permesso di scrittura. Chi ha solo la lettura vede tutto ma non trova i pulsanti.

## Leggere la scheda del soggetto

In alto trovi lo **Stato** (Attivo, Sospeso o Archiviato), la **Situazione** delle scadenze e, se c'è, il **Referente**. Per i mezzi **In uso a** dice chi lo usa oggi; per le persone **Usa** dice quali mezzi, e ci sono anche l'**Account** collegato e, a chi vede i costi, il **Costo orario**.

Sotto, le schede:

| Scheda | Che cosa trovi |
|---|---|
| **Scadenze** | Le scadenze aperte: fai clic su una per aprirne il pannello. |
| **Controlli** | I controlli che valgono per questo soggetto e se si seguono. |
| **Storico** | Le registrazioni fatte: fai clic su una per vederne i dettagli e i documenti. |
| **Contatori** | Le letture dei km o delle ore, per i mezzi che li hanno ([come si usano](guida:vigilo/contatori-rifornimenti)). |
| **Rifornimenti** | Carburante, AdBlue, pedaggi e altre spese d'uso dei mezzi ([come si registrano](guida:vigilo/contatori-rifornimenti#registrare-un-rifornimento)). |
| **Assegnazioni** | Chi usa il mezzo, o quali mezzi usa la persona: in corso, da iniziare e terminate ([come si assegna](guida:vigilo/soggetti#assegnare-un-mezzo-a-una-persona)). |
| **Documenti** | Libretti, contratti, foto: i documenti del soggetto ([come si caricano](guida:vigilo/documenti)). |
| **Dati** | Tutti i dati inseriti. |

Con **Esporta › Scheda del soggetto (PDF)** scarichi la scheda completa.

## Modificare i dati

Nella scheda apri **Azioni** (a destra, sulla riga delle schede) e scegli **Modifica**: si apre un pannello con i dati da correggere. Salva per confermare.

## Aggiungere una scadenza a mano

1. **Azioni › Aggiungi scadenza**.
2. Scegli **Controllo** per un controllo che vale per il soggetto ma non ha una scadenza aperta, oppure **Promemoria** per una cosa una tantum (con titolo, data facoltativa e note).
3. Conferma: la scadenza compare nella scheda **Scadenze**.

## Smettere di seguire un controllo

Se un controllo non riguarda questo soggetto (per esempio un mezzo che non fa trasporto merci):

1. Apri la scheda **Controlli** e premi **Non seguire** sul controllo.
2. Scrivi il **Motivo** (resta nello storico con il tuo nome) e conferma.

La scadenza aperta si chiude e Vigilo non ne crea altre. Con **Torna a seguire** la scadenza si riapre con le sue date.

## Sospendere o archiviare un soggetto

- **Sospendi**: il soggetto è momentaneamente fuori uso (un mezzo in officina, una persona in aspettativa). Resta in Vigilo e le sue scadenze continuano. **Riattiva** lo rimette attivo.
- **Archivia**: il soggetto non è più in uso (venduto, demolito, uscito dall'azienda). Le scadenze aperte si chiudono, le assegnazioni in corso terminano, lo storico resta.
- **Ripristina**: un soggetto archiviato torna attivo con le scadenze che aveva, alle loro date. Le assegnazioni no: se servono vanno rifatte.

Le trovi tutte in **Azioni**. Dopo Sospendi e Archivia, il messaggio in basso offre **Annulla** per qualche secondo.

## Assegnare un mezzo a una persona

Chi usa un veicolo, una macchina o un'attrezzatura riceve gli avvisi delle sue scadenze e, se è un addetto, lo trova in **I miei mezzi**.

1. Nella scheda del mezzo scegli **Azioni › Assegna a una persona…**, oppure premi **Assegna a una persona** nella scheda **Assegnazioni**. Dalla scheda di una persona il pulsante è **Assegna un mezzo**.
2. Scegli la persona (o il mezzo), la data **Dal** e, se la conosci, **Fino al**. Senza fine l'assegnazione resta in corso.
3. Premi **Assegna**.

Se il mezzo è già in uso a qualcun altro, compare la casella **Termina l'assegnazione a …**, già spuntata: è il cambio di conducente, e la vecchia assegnazione finisce il giorno prima. Toglila se il mezzo resta condiviso, per esempio a turni.

Dal menu ⋮ di una riga:

- **Termina**: indica l'ultimo giorno d'uso. La riga resta nella storia delle assegnazioni.
- **Modifica**: cambia le date e le note.
- **Elimina**: solo per gli errori di inserimento, perché la riga sparisce anche dalla storia.

> [!nota]
> La stessa persona non può avere lo stesso mezzo due volte nello stesso periodo: Vigilo lo dice indicando le date dell'assegnazione che c'è già.

## Collegare un account a una persona

Perché un addetto veda dal telefono le sue scadenze e i suoi mezzi, la sua scheda di persona va collegata al suo account.

1. Se la persona non ha ancora un account, l'amministratore della tua azienda lo crea in **Persone e accessi** (menu personale), con il ruolo **Addetto**.
2. Apri la scheda della persona.
3. **Azioni › Account collegato**, scegli l'account e salva.

Ogni account si collega a una persona sola. Con **Nessuno** il collegamento si toglie.
