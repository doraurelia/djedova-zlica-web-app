"use strict";

const ds = require("fs");

const upraviteljZapisa = require("./js/server/upravljacZapisa.cjs");

function provjeriIspravnostZapisa(podaci) {
	let datumRegex = /^\d{4,4}-\d{2,2}-\d{2,2}$/;
	let dobro = true;

	if (!datumRegex.test(podaci.datumUnosa)) {
		dobro = false;
	}
	if (podaci.naziv === null || podaci.naziv === "" || podaci.naziv === undefined) {
		dobro = false;
	}
	else if (podaci.opis === null || podaci.opis === "" || podaci.opis === undefined) {
		dobro = false;
	}
	else if (podaci.kategorija === null || podaci.kategorija === "" || podaci.kategorija === undefined) {
		dobro = false;
	}
	else if (podaci.datumUnosa === null || podaci.datumUnosa === "" || podaci.datumUnosa === undefined) {
		dobro = false;
	}

	return dobro;
}

function dajPort(korime) {
	var os = require("os");
	const HOST = os.hostname();
	let port;
	if (HOST != "spider") {
		port = 12222;
	} else {
		const portovi = require("/var/www/OWT/2026/portovi.js");
		port = portovi[korime];
	}
	return port;
}

const port = dajPort("dkovacevi24");

const express = require("express");
const server = express();

server.use(express.urlencoded({ extended: true }));
server.use(express.json());

const putanja = __dirname;

console.log(putanja);

server.get("/index", (zahtjev, odgovor) => {
	odgovor.sendFile(putanja + "/html/index.html");
});
server.get("/", (zahtjev, odgovor) => {
	odgovor.redirect("/index");
});
server.get("/onama", (zahtjev, odgovor) => {
	odgovor.sendFile(putanja + "/html/onama.html");
});
server.get("/obrValidacija", (zahtjev, odgovor) => {
	odgovor.sendFile(putanja + "/html/narudzba.html");
});
server.get("/nutri", (zahtjev, odgovor) => {
	odgovor.sendFile(putanja + "/html/nutri.html");
});
server.get("/okusi", (zahtjev, odgovor) => {
	odgovor.sendFile(putanja + "/html/okusi.html");
});
server.get("/preporuke", (zahtjev, odgovor) => {
	odgovor.sendFile(putanja + "/html/preporuke.html");
});
server.get("/dokumentacija", (zahtjev, odgovor) => {
	odgovor.sendFile(putanja + "/html/dokumentacija.html");
});

server.use("/dizajn", express.static("css"));
server.use("/resursi", express.static("resursi"));
server.use("/JSklijent", express.static("js/klijent"));

server.get("/pregled", (zahtjev, odgovor) => {
	const pocetak = ds.readFileSync(putanja + "/resursi/ostalo/pocetakHTML.txt", "utf8");
	const kraj = ds.readFileSync(putanja + "/resursi/ostalo/krajHTML.txt", "utf8");
	const forma = ds.readFileSync(putanja + "/resursi/ostalo/formaHTML.txt", "utf8");

	const pojam = (zahtjev.query.pojam !== null && zahtjev.query.pojam !== undefined && zahtjev.query.pojam.trim().length > 0) ? (zahtjev.query.pojam.toLowerCase()) : null;
	const kategorija = (zahtjev.query.kategorija !== null && zahtjev.query.kategorija !== undefined) ? zahtjev.query.kategorija : "sve";

	const zapisi = new upraviteljZapisa(putanja + "/resursi/ostalo/zapisi.csv");
	const stvoriTablicu = require("./js/server/dajTablicu.cjs");

	odgovor.type("html");
	odgovor.write(pocetak);
	odgovor.write(forma);
	const podatci = zapisi.dohvatiSve(pojam, kategorija);
	const tablica = stvoriTablicu(podatci, true);
	odgovor.write(tablica);
	odgovor.write(kraj);
	odgovor.end();
});

server.get("/pregled/:id", (zahtjev, odgovor) => {
	const pocetak = ds.readFileSync(putanja + "/resursi/ostalo/pocetakHTML.txt", "utf8");
	const kraj = ds.readFileSync(putanja + "/resursi/ostalo/krajHTML.txt", "utf8");

	const trazeniId = zahtjev.params.id;

	const zapisi = new upraviteljZapisa(putanja + "/resursi/ostalo/zapisi.csv");
	const stvoriTablicu = require("./js/server/dajTablicu.cjs");

	odgovor.type("html");
	odgovor.write(pocetak);
	let podatci = zapisi.dohvatiPoIdentifikatoru(trazeniId) ? [zapisi.dohvatiPoIdentifikatoru(trazeniId)] : null;
	let tablica = stvoriTablicu(podatci, false);
	odgovor.write(tablica); //traženi zapis nije pronađen treba se prikazati kao alert ili je ovako ok da bude samo dio stranice?
	const povratak = "<a href=\"/pregled\" class=\"ljubicastaPoveznica\" style=\"display: flex; justify-content: right; margin: 2vh 4vw;\">Povratak</a>";
	odgovor.write(povratak);
	odgovor.write(kraj);
	odgovor.end();
});


server.post("/pregled/obrisi/:id", (zahtjev, odgovor) => {
	if (zahtjev.body) {
		let zaBrisanje = zahtjev.params.id;
		const zapisi = new upraviteljZapisa(putanja + "/resursi/ostalo/zapisi.csv");
		if (zapisi.ukloniPoIdentifikatoru(zaBrisanje)) {
			odgovor.redirect("/pregled");
		} else {
			odgovor.status(500);
			odgovor.send("Došlo je do pogreške pri brisanju.");
		}
	}
	else {
		odgovor.status(500);
		odgovor.send("Došlo je do pogreške pri brisanju.");
	}
});


server.get("/api/zapisi", (zahtjev, odgovor) => {
	const podaci = new upraviteljZapisa(putanja + "/resursi/ostalo/zapisi.csv");
	let pojam = (zahtjev.query.pojam && zahtjev.query.pojam.trim().length > 0) ? (zahtjev.query.pojam) : null;
	let kategorija = zahtjev.query.kategorija ? zahtjev.query.kategorija : "sve";
	const zapisi = podaci.dohvatiSve(pojam, kategorija);
	if (zapisi !== null) {
		odgovor.status(200);
		odgovor.json(zapisi);
	}
	else {
		odgovor.status(417);
		odgovor.json({ "greska": "greška učitavanja podataka" });
	}
});

const jeBrojRegex = new RegExp(/^[0-9]+$/);

server.get("/api/zapisi/:id", (zahtjev, odgovor) => {
	let trazeniId = zahtjev.params.id;
	if (!jeBrojRegex.test(trazeniId) || trazeniId === null) {
		odgovor.status(404);
		odgovor.json({ "greska": "Zapis s traženim identifikatorom nije pronađen." });
	}
	else {
		trazeniId = parseInt(trazeniId);
		const upravitelj = new upraviteljZapisa(putanja + "/resursi/ostalo/zapisi.csv");
		const zapis = upravitelj.dohvatiPoIdentifikatoru(trazeniId);
		if (zapis === null) {
			odgovor.status(404);
			odgovor.json({ "greska": "Zapis s traženim identifikatorom nije pronađen." });
		}
		else {
			odgovor.status(200);
			odgovor.json(zapis);
		}
	}
});



server.post("/api/zapisi", (zahtjev, odgovor) => {

	const podaci = zahtjev.body;
	if (podaci === null || podaci === undefined) {
		odgovor.status(400);
		odgovor.json({ "greska": "Neispravni ili nepotpuni podaci za zapis." });
	}
	try {
		let ispravanFormat = provjeriIspravnostZapisa(podaci);

		if (ispravanFormat) {
			const upravitelj = new upraviteljZapisa(putanja + "/resursi/ostalo/zapisi.csv");
			const dodani = upravitelj.dodajNovi(podaci);
			if (dodani !== null) {
				odgovor.status(201);
				odgovor.json(dodani);
			}
			else {
				odgovor.status(417);
				odgovor.json({ "greska": "Greška učitavanja." });
			}
		}
		else {
			odgovor.status(400);
			odgovor.json({ "greska": "Neispravni ili nepotpuni podaci za zapis." });
		}
	}
	catch (greska) {
		odgovor.status(400);
		odgovor.json({ "greska": "Neispravni ili nepotpuni podaci za zapis." });
	}
});

server.post("/api/zapisi/:id", (zahtjev, odgovor) => {
	odgovor.status(405);
	odgovor.json({ "greska": "Metoda nije dopuštena za pojedinačni zapis." });
});

server.put("/api/zapisi", (zahtjev, odgovor) => {
	odgovor.status(405);
	odgovor.json({ "greska": "Metoda nije dopuštena za kolekciju zapisa." });
});

server.put("/api/zapisi/:id", (zahtjev, odgovor) => {
	try {
		if (zahtjev.body !== null && zahtjev.body !== undefined) {
			let podaci = zahtjev.body;
			const trazeniId = zahtjev.params.id;
			if (!jeBrojRegex.test(trazeniId) || trazeniId === null) {
				odgovor.status(404);
				odgovor.json({ "greska": "Zapis s traženim id-om nije pronađen za ažuriranje." });
			}
			podaci.id = trazeniId;
			let ispravanFormat = provjeriIspravnostZapisa(podaci);

			if (ispravanFormat) {
				const upravitelj = new upraviteljZapisa(putanja + "/resursi/ostalo/zapisi.csv");
				const zaVratiti = upravitelj.azurirajPostojeci(podaci);
				if (zaVratiti === null) {
					odgovor.status(404);
					odgovor.json({ "greska": "Zapis s traženim id-om nije pronađen za ažuriranje." });
				}
				else {
					odgovor.status(200);
					odgovor.json(zaVratiti);
				}
			}
			else {
				odgovor.status(400);
				odgovor.json({ "greska": "Neispravni podaci za ažuriranje." });
			}
		}
		else {
			odgovor.status(400);
			odgovor.json({ "greska": "Neispravni podaci za ažuriranje." });
		}
	}
	catch (greska) {
		odgovor.status(400);
		odgovor.json({ "greska": "Neispravni podaci za ažuriranje." });
	}
});

server.delete("/api/zapisi", (zahtjev, odgovor) => {
	odgovor.status(405);
	odgovor.json({ "greska": "Metoda nije dopuštena za kolekciju zapisa." });
});

server.delete("/api/zapisi/:id", (zahtjev, odgovor) => {
	if (zahtjev.params.id !== null && zahtjev.params.id !== undefined) {
		const trazeniId = zahtjev.params.id;
		if (!jeBrojRegex.test(trazeniId)) {
			odgovor.status(404);
			odgovor.json({ "greska": "Zapis s traženim identifikatorom nije pronađen." });
		}
		const upravitelj = new upraviteljZapisa(putanja + "/resursi/ostalo/zapisi.csv");
		const uspjesnoObrisan = upravitelj.ukloniPoIdentifikatoru(trazeniId);
		if (uspjesnoObrisan) {
			odgovor.status(200);
			odgovor.json({ "poruka": "Zapis je uspješno obrisan." });
		}
		else {
			odgovor.status(404);
			odgovor.json({ "greska": "Zapis s traženim identifikatorom nije pronađen za brisanje." });
		}
	}
	else {
		odgovor.status(404);
		odgovor.json({ "greska": "Zapis s traženim identifikatorom nije pronađen za brisanje." });
	}
});

server.use((zahtjev, odgovor) => {
	odgovor.status(404);
	odgovor.type("html");
	odgovor.send("Stranica ne postoji! Pokušajte na: <a href= \"http://spider.foi.hr:12309\"> http://spider.foi.hr:12309</a>"); //sve je poveznica ili poveznica ide posebno?
});

server.listen(port, () => {
	console.log(`Server pokrenut na portu: ${port}`);
});
