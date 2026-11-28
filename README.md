# Express Server Application

* **Autor:** Dora Kovačević
* **Datum:** svibanj 2026.

# O projektu  
Web aplikacija zasnovana na Node.js i Express okviru.  
Sadržaj projekta:
* statičko posluživanje sadržaja (web stranica i .css datoteka)
* dinamičko kreiranje sadržaja (tablica s upitima, pohvalama i prijedlozima) na strani poslužitelja
* klijentska validacija sadržaja obrasca
* mogućnost pretraživanja i sortiranja sadržaja tablice

## Korištene tehnologije

* **Node.js (v18+) i Express.js (^5.2.1)** za programiranje na strani poslužitelja  
* **JavaScript** za programiranje na klijentskoj strani
* **HTML i CSS** za frontend

## Struktura projekta

```text
.
├── css/              # Statičke datoteke dizajna (poslužuje se na /dizajn)
├── resursi/          # Medijske i ostale datoteke (poslužuje se na /resursi)
│   └── slike/
│   └── ostalo/
├── js/
│   └── klijent/      # Skripte na strani klijenta (poslužuje se na /JSklijent)
│   └── server/       # Skripte na strani poslužitelja
├── html/             # Datoteke za posluživanje statičkih stranica
├── server.cjs        # Glavni poslužiteljski kod
├── package.json      # Konfiguracija projekta i zavisnosti
└── package-lock.json # Zaključane verzije paketa

```
---
*Projekt je izrađen u sklopu kolegija Osnove web tehnologija, zato koristi dinamičko određivanje porta i ima ovakvu strukturu. Zbog osnovnog posluživanja na serveru spider.foi.hr, zasad ga nije moguće pokrenuti na localhost-u, ali planiram to doraditi uskoro*
