"use strict";

const ds = require("fs");

class upravljacZapisa {
    constructor(proslijedenaPutanja) {
        this.putanja = proslijedenaPutanja;
    }

    dohvatiSve(pojam, kategorija) {
        try {
            const podaci = ds.readFileSync(this.putanja, "utf8");
            const linije = podaci.split("\n");
            let izlaz = [];

            for (let linija of linije) {
                const dijelovi = linija.split("#");
                if (dijelovi.length < 5) continue;
                let element = {
                    id: dijelovi[0],
                    naziv: dijelovi[1],
                    opis: dijelovi[2],
                    kategorija: dijelovi[3],
                    datumUnosa: dijelovi[4]
                };
                if (pojam !== null && kategorija !== "sve") {
                    if ((dijelovi[1].toLowerCase().indexOf(pojam) !== -1 || dijelovi[2].toLowerCase().indexOf(pojam) !== -1) && dijelovi[3].toLowerCase() === kategorija.toLowerCase()) {
                        izlaz.push(element);
                    }
                }
                else if (kategorija !== "sve") {
                    if (dijelovi[3].toLowerCase() === kategorija.toLowerCase())
                        izlaz.push(element);
                }

                else if (kategorija === "sve" && pojam !== null) {
                    if (dijelovi[1].toLowerCase().indexOf(pojam) !== -1 || dijelovi[2].toLowerCase().indexOf(pojam) !== -1)
                        izlaz.push(element);
                }
                else {
                    izlaz.push(element);
                }
            }
            if (izlaz.length === 1) return izlaz[0];
            else return izlaz.length > 0 ? izlaz : null;

        } catch (greska) {
            console.error("Greška pri čitanju datoteke:", greska.message);
            return [];
        }
    }

    dohvatiPoIdentifikatoru(ID) {
        try {
            const podaci = ds.readFileSync(this.putanja, "utf8");
            const linije = podaci.split("\n");
            let izlaz = null;

            for (let linija of linije) {
                const dijelovi = linija.split("#");
                if (dijelovi.length < 5) continue;
                if (dijelovi[0] == ID) {
                    izlaz = {
                        id: dijelovi[0],
                        naziv: dijelovi[1],
                        opis: dijelovi[2],
                        kategorija: dijelovi[3],
                        datumUnosa: dijelovi[4]
                    };
                    break;
                }
            }
            return izlaz;

        } catch (greska) {
            console.error("Greška pri čitanju datoteke:", greska.message);
            return null;
        }
    }

    dodajNovi(noviObjekt) {
        try {
            if (noviObjekt === null) return null;
            const podaci = ds.readFileSync(this.putanja, "utf8");
            const linije = podaci.split("\n");
            let zadnjiId = 0;
            for (let i = linije.length - 1; i >= 0; i--) {
                const dijelovi = linije[i].split("#");
                if (dijelovi.length >= 5) {
                    zadnjiId = parseInt(dijelovi[0]);
                    break;
                }
            }
            const noviId = zadnjiId + 1;
            noviObjekt.id = noviId;

            const csvRedak = `${noviId}#${noviObjekt.naziv}#${noviObjekt.opis}#${noviObjekt.kategorija}#${noviObjekt.datumUnosa}\n`;
            ds.writeFileSync(this.putanja, csvRedak, { encoding: "utf8", flag: "a+" });
            return noviObjekt;

        } catch (greska) {
            console.error("Greška pri dodavanju novog zapisa:", greska.message);
            return null;
        }
    }


    azurirajPostojeci(izmijenjeniObjekt) {
        try {
            const podaci = ds.readFileSync(this.putanja, "utf8");
            const linije = podaci.split("\n");
            let pronasla = false;
            let noviCsv = "";
            for (let indeks in linije) {
                let linija = linije[indeks].split("#");
                if (linija[0] == izmijenjeniObjekt.id) {
                    const csvRedak = `${izmijenjeniObjekt.id}#${izmijenjeniObjekt.naziv}#${izmijenjeniObjekt.opis}#${izmijenjeniObjekt.kategorija}#${izmijenjeniObjekt.datumUnosa}`;
                    linije[indeks] = csvRedak;
                    pronasla = true;
                }
                if (linije[indeks].trim() !== "") noviCsv += linije[indeks] + "\n";
            }

            ds.writeFileSync(this.putanja, noviCsv);
            return pronasla ? izmijenjeniObjekt : null;

        } catch (greska) {
            console.error("Greška pri dodavanju novog zapisa:", greska.message);
            return false;
        }
    }

    ukloniPoIdentifikatoru(ID) {
        try {
            const podaci = ds.readFileSync(this.putanja, "utf8");
            const linije = podaci.split("\n");
            let pronasla = false;
            let noviCsv = "";
            for (let indeks in linije) {
                let linija = linije[indeks].trim().split("#");
                if (linija[0] === ID) {
                    linije[indeks] = "";
                    pronasla = true;
                }
                if (linije[indeks].trim() !== "") noviCsv += linije[indeks] + "\n";
            }
            ds.writeFileSync(this.putanja, noviCsv, { encoding: "utf8", flag: "w" });
            return pronasla;

        } catch (greska) {
            console.error("Greška pri brisanju zapisa:", greska.message);
            return false;
        }
    }
}
module.exports = upravljacZapisa;


