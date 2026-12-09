# Tema de proiect

## 1. Titlul proiectului

**Aplicație web pentru gestiunea stocului pe locații în depozit**

---

## 2. De ce am ales acest proiect?

Lucrez într-un depozit și folosesc zilnic aplicația de gestiune a stocului, atât pe scanner, cât și pe laptop. Am observat că, din punct de vedere al experienței de utilizare (UX), aplicația are funcții care încurcă munca operatorilor și pot duce la erori de stoc.

### Actualitate temă

Lucrul în depozite este prezent peste tot: aproape orice firmă, de la mică la mare, are nevoie de un spațiu de depozitare, mai ales dacă activează în vânzări. Din acest motiv, o aplicație de gestiune a depozitului cât mai optimizată și ușor de folosit este și va rămâne o necesitate.

În plus, angajatorii din domeniu caută în primul rând forță de muncă, nu neapărat persoane cu studii de specialitate. Mulți operatori nu sunt familiarizați cu mediul digital, iar o aplicație greu de folosit îi încurcă și duce la erori. Scopul proiectului este o aplicație cât mai simplă pentru utilizator, care să ofere totodată un rezultat mai bun în munca de zi cu zi.

### Domeniu de aplicabilitate

Logistică și gestiunea depozitelor: evidența stocului pe locații de raft și operațiile zilnice ale operatorilor.

Aplicația este destinată uzului **intern** al unei firme: este accesibilă doar angajaților, nu publicului larg. În această etapă, aplicația rulează în browser; ca direcție de dezvoltare ulterioară, poate fi transformată într-o aplicație instalabilă (downloadabilă), similară celor folosite în prezent în depozite.

### Potențiali utilizatori

Pornind de la modul în care este folosit sistemul WMS (Warehouse Management System) în depozitul în care lucrez, utilizatorii unei astfel de aplicații sunt:

| Utilizator | Rol |
| --- | --- |
| **Operatorii (gestionarii de depozit)** | utilizatorii principali: pun marfa pe locații și verifică stocul |
| **Agenții de vânzări** | activează comenzile pentru gestionari și încarcă facturile din aplicația de facturare (WinMentor), legată de WMS |
| **Personalul de birou** | un număr restrâns de persoane cu acces la sistem |
| **Echipa de mentenanță WMS** | întreține aplicația și oferă suport pentru nelămuriri sau probleme de funcționare |

Proiectul de față se adresează în principal **operatorilor**, care folosesc direct funcția Stock Control.

---

## 3. Descrierea proiectului și a rezultatelor propuse

### Descriere generală

Proiectul este o aplicație web de gestiune a stocului pe locații, construită în jurul unei versiuni îmbunătățite a funcției **Stock Control**.

#### Problema actuală

Funcția Stock Control din aplicația folosită în prezent permite punerea mărfii pe o locație. Fluxul actual este:

1. operatorul alege **Stock Control**;
2. scanează locația;
3. ecranul afișează **cod articol 0** și **cantitate 0**: locația este golită automat, chiar dacă avea deja marfă, iar operatorul trebuie să o refacă de la zero.

Golirea automată nu are justificare:

- aplicația are deja un buton separat, **Locație goală**, pentru golirea intenționată a unei locații;
- inventarierea și mutarea întregii locații sunt deja funcții separate, cu propriile condiții de acces;
- golirea se face fără avertisment și fără confirmare, deci o simplă intrare pe locație poate șterge stocul existent.

#### Fluxul propus

1. Operatorul alege **Stock Control** și scanează locația.
2. Ecranul afișează **stocul existent**: numărul de coduri diferite și cantitatea totală de pe locație. Stocul existent **nu se modifică** la intrarea pe locație.
3. Separat de stocul existent, ecranul afișează **ce se adaugă** în sesiunea curentă.
4. Ecranul locației oferă următoarele opțiuni:

| Buton | Acțiune |
| --- | --- |
| **Finalizare** | încheie lucrul pe locația curentă |
| **Anulare** | iese fără nicio modificare |
| **Locație goală** | golește locația, doar după o **confirmare** explicită a operatorului |
| **Info – stoc existent** | afișează ce se afla deja pe locație |
| **Info – adăugat** | afișează **doar** produsele adăugate în sesiunea curentă |

5. Ecranul **Adaugă produs**: operatorul scanează produsul, introduce cantitatea și poate renunța oricând prin butonul **Anulare**.
6. Dacă produsul scanat există deja pe locație, cantitatea adăugată apare pe **un rând separat**, nu se adună la cea existentă. Astfel, diferența dintre stocul vechi și cel adăugat rămâne vizibilă, iar o greșeală umană (o cantitate adăugată greșit, prea mare sau lipsă) poate fi verificată ușor.
7. Golirea completă a unei locații rămâne rezervată inventarierii și mutării întregii locații, care au deja funcții separate.

### Concepte introduse / utilizate în proiect

**Concepte de experiență a utilizatorului (UX)**

| Concept | Aplicare în proiect |
| --- | --- |
| **Separarea stocului existent de cel adăugat** | în Stock Control, ce se află deja pe locație și ce se adaugă în sesiunea curentă sunt afișate separat, pentru a putea fi comparate și verificate |
| **Confirmarea acțiunilor distructive** | operațiile care șterg date (de exemplu, golirea unei locații) cer o confirmare explicită |
| **Interfață simplă pentru utilizatori fără experiență digitală** | ecrane cu puține câmpuri și butoane clare, ușor de folosit și de cei mai puțin familiarizați cu mediul digital |
| **Posibilitatea de anulare** | utilizatorul poate renunța în orice pas, fără ca datele să fie modificate |

**Concepte tehnice**

| Concept | Aplicare în proiect |
| --- | --- |
| **Arhitectura client–server** | interfața din browser (clientul) trimite cereri, iar backend-ul Java (serverul) le procesează și răspunde |
| **Bază de date relațională** | datele sunt organizate în tabele legate între ele: produse, locații și stocul de pe fiecare locație |
| **Operații CRUD** | operațiile de bază asupra datelor: creare (Create), citire (Read), modificare (Update) și ștergere (Delete) |
| **Validarea datelor** | datele introduse sunt verificate înainte de a fi salvate: de exemplu, cantitatea trebuie să fie pozitivă, iar locația scanată trebuie să existe |

### Arhitectura proiectului

Aplicația are o arhitectură **client–server** pe trei niveluri:

```
┌─────────────────────────────┐
│  Frontend (browser)         │  HTML, CSS, JavaScript
│  ce vede și ce apasă        │
│  utilizatorul               │
└──────────────┬──────────────┘
               │ cereri / răspunsuri
┌──────────────▼──────────────┐
│  Backend (Spring Boot)      │  Java
│  regulile aplicației        │
│  și validarea datelor       │
└──────────────┬──────────────┘
               │ interogări SQL
┌──────────────▼──────────────┐
│  Baza de date (MySQL)       │
│  produse, locații, stoc     │
└─────────────────────────────┘
```

| Nivel | Responsabilitate |
| --- | --- |
| **Frontend** | afișează ecranele (de exemplu, Stock Control) și trimite acțiunile utilizatorului către backend |
| **Backend** | aplică regulile aplicației (de exemplu, stocul existent nu se șterge la intrarea pe locație) și validează datele (de exemplu, cantitatea trebuie să fie pozitivă) înainte de orice modificare |
| **Baza de date** | păstrează produsele, locațiile și stocul de pe fiecare locație |

**Exemplu de flux:** operatorul scanează o locație în Stock Control → pagina trimite cererea către backend → backend-ul citește din baza de date stocul existent pe locație → răspunsul ajunge înapoi în pagină, care afișează numărul de coduri și cantitatea totală.

### Indicatori de performanță propuși

| Indicator | Aplicația actuală | Aplicația propusă |
| --- | --- | --- |
| **Numărul de scanări** pentru a adăuga produse pe o locație care avea deja marfă | locația + **toate** produsele (cele existente, care trebuie refăcute după golirea automată, și cele noi) | locația + **doar** produsele noi |
| **Ștergeri automate ale stocului** la intrarea în Stock Control | da, la fiecare intrare pe locație | **niciuna**: orice golire a locației se face doar la cerere și după o confirmare explicită |
| **Timpul pe operație** | crește cu numărul de produse existente pe locație, care trebuie scanate din nou | depinde doar de numărul de produse noi |

**Exemplu:** pe o locație cu 5 coduri existente, pe care se adaugă 1 cod nou, aplicația actuală necesită 1 scanare de locație și 6 scanări de produs, iar aplicația propusă 1 scanare de locație și 1 scanare de produs.

---

## 4. Tehnologii utilizate

### Limbaje

| Componentă | Limbaj |
| --- | --- |
| Backend (logica aplicației, accesul la baza de date) | **Java** |
| Frontend (interfața din browser) | **HTML**, **CSS**, **JavaScript** |
| Interogări baza de date | **SQL** |

### Baze de date

**MySQL**: bază de date relațională, în care se păstrează produsele, locațiile și stocul de pe fiecare locație.

### Funcții / rutine / open source

| Tehnologie | Utilizare |
| --- | --- |
| **Spring Boot** (open source) | framework pentru backend-ul Java: primește cererile din interfață, aplică logica aplicației și comunică cu baza de date |
| **Figma** | machete simple ale ecranelor (în special fluxul Stock Control), realizate înainte de implementare, pentru a gândi experiența utilizatorului |

---

## 5. Ce există similar cu produsul creat în proiect?

În depozitul în care lucrez sunt folosite două aplicații legate între ele:

| Aplicație | Rol |
| --- | --- |
| **WMS** (Warehouse Management System) | gestiunea depozitului: punerea mărfii pe locații, Stock Control, inventariere, mutări, picking. Este folosită de operatori, pe scanner și pe laptop. |
| **WinMentor** | sistemul de facturare al firmei: facturi și transferuri între gestiuni. Este conectat direct cu WMS și afișează marfa disponibilă pe stoc, dar doar ca **cantitate totală pe cod**, din care se scade cantitatea necesară în factură și se setează prețul. |

### Ce aduce în plus proiectul

Proiectul își propune să **optimizeze munca operatorilor** prin:

- **eliminarea pașilor inutili** din fluxurile actuale, care se repetă zilnic fără să aducă un beneficiu;
- **prevenirea erorilor umane**, care apar inevitabil atunci când aceleași operații se fac repetitiv. De exemplu, stocul existent pe o locație nu mai este șters automat la intrarea în Stock Control, iar ce se adaugă apare separat de ce exista deja, pentru a putea fi verificat.

---

## 6. Graficul de realizare a proiectului

| Termen | Livrabil | Conținut livrabil |
| --- | --- | --- |
| 16.11.2026 | Tema proiectului | Descriere, Angajament, Graficul proiectului |
| 23.11.2026 | Backend: modelul aplicației | Clasele Java (produs, locație, stoc) și testele unitare aferente |
| 30.11.2026 | Baza de date | Tabelele MySQL și conectarea backend-ului la baza de date |
| 07.12.2026 | Machete și frontend | Machete Figma pentru fluxul Stock Control, ecranele aplicației |
| 14.12.2026 | Versiune beta | Demo aplicație (frontend legat de backend, testare), Draft documentație |
| 19.12.2026 | Produsul final | Versiunea finală, Documentația aplicației, Raport de implementare |
