let locatieCurenta = null;
let stocExistent = [];
let adaugate = [];
let produsGasit = null;
let totStocul = [];
let laConfirmare = null;

function element(id) {
    return document.getElementById(id);
}

async function cerere(metoda, adresa, date) {
    const optiuni = { method: metoda, headers: {} };
    if (date !== undefined) {
        optiuni.headers["Content-Type"] = "application/json";
        optiuni.body = JSON.stringify(date);
    }
    const raspuns = await fetch(adresa, optiuni);
    if (!raspuns.ok) {
        let text = "Eroare la server.";
        try {
            const eroare = await raspuns.json();
            if (eroare.mesaj) {
                text = eroare.mesaj;
            }
        } catch (e) {
        }
        throw new Error(text);
    }
    const continut = await raspuns.text();
    if (continut === "") {
        return null;
    }
    return JSON.parse(continut);
}

function arataMesaj(text, esteEroare) {
    const mesaj = element("mesaj");
    mesaj.textContent = text;
    mesaj.classList.remove("ascuns");
    if (esteEroare) {
        mesaj.classList.add("eroare");
    } else {
        mesaj.classList.remove("eroare");
    }
    element("stare").textContent = text;
}

function ascundeMesaj() {
    element("mesaj").classList.add("ascuns");
    element("stare").textContent = "Gata";
}

function cereConfirmare(text, functie) {
    element("text-confirmare").textContent = text;
    laConfirmare = functie;
    element("dialog-confirmare").showModal();
    element("btn-nu").focus();
}

function adaugaCelula(rand, valoare, clasa) {
    const celula = document.createElement("td");
    celula.textContent = valoare;
    if (clasa) {
        celula.className = clasa;
    }
    rand.appendChild(celula);
}

function randGol(corp, coloane, text) {
    const rand = document.createElement("tr");
    const celula = document.createElement("td");
    celula.colSpan = coloane;
    celula.className = "gol";
    celula.textContent = text;
    rand.appendChild(celula);
    corp.appendChild(rand);
}

function schimbaPagina(idPagina) {
    const pagini = document.querySelectorAll(".pagina");
    for (const pagina of pagini) {
        pagina.classList.add("ascuns");
    }
    element(idPagina).classList.remove("ascuns");

    const linkuri = document.querySelectorAll(".meniu-link");
    for (const link of linkuri) {
        if (link.dataset.pagina === idPagina) {
            link.classList.add("activ");
            element("tab-titlu").textContent = link.textContent;
        } else {
            link.classList.remove("activ");
        }
    }

    if (idPagina === "pagina-vizualizare") {
        incarcaTotStocul();
    }
}

function activeazaButoanele(locatieDeschisa) {
    const butoane = ["btn-adauga", "btn-finalizare", "btn-anulare", "btn-info-existent", "btn-info-adaugat", "btn-goala"];
    for (const id of butoane) {
        element(id).disabled = !locatieDeschisa;
    }
    element("cod-locatie").disabled = locatieDeschisa;
    element("btn-deschide").disabled = locatieDeschisa;
}

function afiseazaTabelulLocatiei(titlu, randuri, suntAdaugate) {
    element("titlu-tabel").textContent = titlu;
    const corp = element("randuri-locatie");
    corp.innerHTML = "";
    if (randuri.length === 0) {
        randGol(corp, 4, "Nimic de afișat.");
        return;
    }
    let numar = 1;
    for (const linie of randuri) {
        const rand = document.createElement("tr");
        if (suntAdaugate) {
            rand.className = "rand-adaugat";
        }
        adaugaCelula(rand, numar);
        adaugaCelula(rand, linie.codProdus);
        adaugaCelula(rand, linie.denumire);
        adaugaCelula(rand, linie.cantitate, "numar");
        corp.appendChild(rand);
        numar++;
    }
}

function actualizeazaAdaugate() {
    let total = 0;
    for (const produs of adaugate) {
        total = total + produs.cantitate;
    }
    element("adaugat-randuri").textContent = adaugate.length;
    element("adaugat-cantitate").textContent = total;
}

async function deschideLocatia() {
    const cod = element("cod-locatie").value.trim();
    if (cod === "") {
        arataMesaj("Scanează mai întâi o locație.", true);
        return;
    }
    try {
        const rezumat = await cerere("GET", "/api/locatii/" + encodeURIComponent(cod));
        locatieCurenta = rezumat.codLocatie;
        stocExistent = rezumat.linii;
        adaugate = [];
        element("existent-coduri").textContent = rezumat.numarCoduri;
        element("existent-cantitate").textContent = rezumat.cantitateTotala;
        actualizeazaAdaugate();
        afiseazaTabelulLocatiei("Stoc existent pe " + locatieCurenta, stocExistent, false);
        activeazaButoanele(true);
        element("locatie-stare").textContent = "Locația deschisă: " + locatieCurenta;
        arataMesaj("Locația " + locatieCurenta + " este deschisă. Stocul existent nu a fost modificat.", false);
    } catch (e) {
        arataMesaj(e.message, true);
    }
}

function inchideLocatia() {
    locatieCurenta = null;
    stocExistent = [];
    adaugate = [];
    element("cod-locatie").value = "";
    element("existent-coduri").textContent = 0;
    element("existent-cantitate").textContent = 0;
    actualizeazaAdaugate();
    afiseazaTabelulLocatiei("Stoc existent", [], false);
    activeazaButoanele(false);
    element("locatie-stare").textContent = "Nicio locație deschisă";
    element("cod-locatie").focus();
}

async function finalizeaza() {
    if (adaugate.length === 0) {
        const cod = locatieCurenta;
        inchideLocatia();
        arataMesaj("Locația " + cod + " a fost închisă fără modificări.", false);
        return;
    }
    const deTrimis = [];
    for (const produs of adaugate) {
        deTrimis.push({ codProdus: produs.codProdus, cantitate: produs.cantitate });
    }
    try {
        await cerere("POST", "/api/locatii/" + encodeURIComponent(locatieCurenta) + "/adaugari", deTrimis);
        const cod = locatieCurenta;
        const numar = adaugate.length;
        inchideLocatia();
        arataMesaj("Au fost salvate " + numar + " rânduri pe locația " + cod + ".", false);
    } catch (e) {
        arataMesaj(e.message, true);
    }
}

function anuleaza() {
    if (adaugate.length === 0) {
        inchideLocatia();
        arataMesaj("Anulat. Stocul nu a fost modificat.", false);
        return;
    }
    cereConfirmare("Renunți la cele " + adaugate.length + " produse adăugate? Stocul nu va fi modificat.", function () {
        inchideLocatia();
        arataMesaj("Anulat. Stocul nu a fost modificat.", false);
    });
}

function golesteLocatia() {
    cereConfirmare("Sigur golești locația " + locatieCurenta + "? Tot stocul de pe ea va fi șters.", async function () {
        try {
            await cerere("DELETE", "/api/locatii/" + encodeURIComponent(locatieCurenta) + "/stoc?confirmare=true");
            const cod = locatieCurenta;
            inchideLocatia();
            arataMesaj("Locația " + cod + " a fost golită.", false);
        } catch (e) {
            arataMesaj(e.message, true);
        }
    });
}

function deschideDialogulProdus() {
    produsGasit = null;
    element("cod-produs").value = "";
    element("cantitate").value = "";
    element("denumire-produs").textContent = "";
    element("eroare-produs").textContent = "";
    element("dialog-produs").showModal();
    element("cod-produs").focus();
}

async function cautaProdusul() {
    const cod = element("cod-produs").value.trim();
    if (cod === "") {
        return;
    }
    try {
        produsGasit = await cerere("GET", "/api/produse/" + encodeURIComponent(cod));
        element("denumire-produs").textContent = produsGasit.denumire;
        element("eroare-produs").textContent = "";
        element("cantitate").focus();
    } catch (e) {
        produsGasit = null;
        element("denumire-produs").textContent = "";
        element("eroare-produs").textContent = e.message;
    }
}

async function confirmaProdusul() {
    if (produsGasit === null || produsGasit.cod !== element("cod-produs").value.trim()) {
        await cautaProdusul();
        if (produsGasit === null) {
            return;
        }
    }
    const cantitate = parseInt(element("cantitate").value, 10);
    if (isNaN(cantitate) || cantitate <= 0) {
        element("eroare-produs").textContent = "Cantitatea trebuie să fie un număr pozitiv.";
        return;
    }
    adaugate.push({ codProdus: produsGasit.cod, denumire: produsGasit.denumire, cantitate: cantitate });
    actualizeazaAdaugate();
    element("dialog-produs").close();
    afiseazaTabelulLocatiei("Adăugat în sesiunea curentă", adaugate, true);
    arataMesaj("Adăugat: " + produsGasit.denumire + " × " + cantitate + ".", false);
}

async function incarcaTotStocul() {
    try {
        totStocul = await cerere("GET", "/api/stoc");
        afiseazaTotStocul();
        ascundeMesaj();
    } catch (e) {
        element("stare").textContent = e.message;
    }
}

function afiseazaTotStocul() {
    const filtru = element("filtru").value.trim().toLowerCase();
    const corp = element("randuri-stoc");
    corp.innerHTML = "";
    let afisate = 0;
    for (const linie of totStocul) {
        const text = (linie.codLocatie + " " + linie.codProdus + " " + linie.denumire).toLowerCase();
        if (filtru !== "" && !text.includes(filtru)) {
            continue;
        }
        const rand = document.createElement("tr");
        adaugaCelula(rand, linie.codLocatie);
        adaugaCelula(rand, linie.codProdus);
        adaugaCelula(rand, linie.denumire);
        adaugaCelula(rand, linie.cantitate, "numar");
        adaugaCelula(rand, linie.dataAdaugarii.replace("T", " ").substring(0, 16));
        corp.appendChild(rand);
        afisate++;
    }
    if (afisate === 0) {
        randGol(corp, 5, "Nu există stoc pentru acest filtru.");
    }
    element("numar-randuri").textContent = afisate + " rânduri";
}

function laEnter(id, functie) {
    element(id).addEventListener("keydown", function (eveniment) {
        if (eveniment.key === "Enter") {
            eveniment.preventDefault();
            functie();
        }
    });
}

for (const link of document.querySelectorAll(".meniu-link")) {
    link.addEventListener("click", function () {
        schimbaPagina(link.dataset.pagina);
    });
}

element("btn-deschide").addEventListener("click", deschideLocatia);
element("btn-adauga").addEventListener("click", deschideDialogulProdus);
element("btn-finalizare").addEventListener("click", finalizeaza);
element("btn-anulare").addEventListener("click", anuleaza);
element("btn-goala").addEventListener("click", golesteLocatia);
element("btn-info-existent").addEventListener("click", function () {
    afiseazaTabelulLocatiei("Stoc existent pe " + locatieCurenta, stocExistent, false);
});
element("btn-info-adaugat").addEventListener("click", function () {
    afiseazaTabelulLocatiei("Adăugat în sesiunea curentă", adaugate, true);
});
element("btn-confirma-produs").addEventListener("click", confirmaProdusul);
element("btn-anulare-produs").addEventListener("click", function () {
    element("dialog-produs").close();
});
element("btn-da").addEventListener("click", function () {
    element("dialog-confirmare").close();
    if (laConfirmare !== null) {
        laConfirmare();
        laConfirmare = null;
    }
});
element("btn-nu").addEventListener("click", function () {
    laConfirmare = null;
    element("dialog-confirmare").close();
});
element("btn-reincarca").addEventListener("click", incarcaTotStocul);
element("filtru").addEventListener("input", afiseazaTotStocul);

laEnter("cod-locatie", deschideLocatia);
laEnter("cod-produs", cautaProdusul);
laEnter("cantitate", confirmaProdusul);

afiseazaTabelulLocatiei("Stoc existent", [], false);
element("cod-locatie").focus();
