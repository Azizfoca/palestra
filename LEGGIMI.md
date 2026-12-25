# Diario palestra

App web installabile, senza compilazione. Ognuno mette la propria scheda; i dati restano nel browser del telefono.

- `index.html`: pagina e stile. `app.js`: schermate e azioni. `store.js`: salvataggio
- `dati.js`: esercizi, schede di esempio, lettura di una scheda scritta a parole, prompt per l'AI
- `sw.js`: fa aprire l'app senza internet

Aggiornare: allo stesso indirizzo i dati restano. A ogni modifica aumenta il numero di `CACHE` in `sw.js`.
