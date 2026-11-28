"use strict";
function DajTablicu(objekti, da) {
    let tablica;
    if (objekti != null) {
        tablica = "<table class=\"tablica\"><caption>Pohvale, prijedlozi i upiti</caption><thead><tr><th class=\"zaglavljeTablice\">ID</th><th class=\"zaglavljeTablice\">Naziv</th><th class=\"zaglavljeTablice\">Opis</th><th class=\"zaglavljeTablice\">Kategorija</th><th class=\"zaglavljeTablice\">Datum unosa</th>";
        if (da) tablica += "<th class=\"zaglavljeTablice\">Poveznica</th><th></th>";
        tablica += "</tr></thead><tbody>";
        if (objekti.length !== undefined && objekti.length > 0) {
            for (let objekt of objekti) {
                tablica += "<tr><td data-label=\"ID\">" + objekt.id + "</td>";
                tablica += "<td data-label=\"Naziv\">" + objekt.naziv + "</td>";
                tablica += "<td data-label=\"Opis\">" + objekt.opis + "</td>";
                tablica += "<td data-label=\"Kategorija\">" + objekt.kategorija + "</td>";
                tablica += "<td data-label=\"Datum unosa\">" + objekt.datumUnosa + "</td>";
                if (da) {
                    tablica += "<td data-label=\"Poveznica\"><a class=\"ljubicastaPoveznica\" href=\"/pregled/" + objekt.id + "\">Prikaži</a></td>";
                    tablica += "<td><form method=\"POST\" action=\"/pregled/obrisi/" + objekt.id + "\"><button type=\"submit\" style=\"background-color: rgb(255, 112, 159); border:none; padding: 0; margin: 0;\">Obriši</button></form></td>";
                }
                tablica += "</tr>";
            }
        }
        else {
            tablica += "<tr><td data-label=\"ID\">" + objekti.id + "</td>";
            tablica += "<td data-label=\"Naziv\">" + objekti.naziv + "</td>";
            tablica += "<td data-label=\"Opis\">" + objekti.opis + "</td>";
            tablica += "<td data-label=\"Kategorija\">" + objekti.kategorija + "</td>";
            tablica += "<td data-label=\"Datum unosa\">" + objekti.datumUnosa + "</td>";
            if (da) {
                tablica += "<td data-label=\"Poveznica\"><a class=\"ljubicastaPoveznica\" href=\"/pregled/" + objekti.id + "\">Prikaži</a></td>";
                tablica += "<td style=\"display:flex; justify-content:center; align-items:center; \"><form method=\"POST\" action=\"/pregled/obrisi/" + objekti.id + "\"><button type=\"submit\" style=\"background-color: rgb(255, 112, 159); border:none; padding: 0; margin: 0;\">Obriši</button></form></td>";
            }
            tablica += "</tr>";
        }
        tablica += "</tbody></table>";
    }
    else {
        tablica = "<article style = \"color: red; font-size: 25px; font-weight: 600; display: flex; justify-content: center; align-content: center; align - items: center; \">Traženi zapis nije pronađen!</article>";
    }
    return tablica;
}
module.exports = DajTablicu;


