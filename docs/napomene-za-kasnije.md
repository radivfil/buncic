# Napomene za kasnije

Stvari koje čekaju potvrdu vlasnika ili odluku. Ne mijenjati bez dogovora.

## PRIJE OBJAVE (jedinstveni popis)

Sve što se mora riješiti prije merge-a u main, pusha na GitHub, deploya ili puštanja stranice u produkciju. Detalji su u sekcijama niže. Svaka nova otvorena stavka dopisuje se ovdje i commita uz stranicu na koju se odnosi. Riješena stavka se označi s [x] i datumom, ne briše se.

- [ ] **PRIJE OBJAVE: broj 40 i godina 1994. izvan sadržaja.** Uklonjeno 7. 12. 2026. (grana `faza-2-seo`) iz meta opisa, OG-a i schema.org naslovnice, Smještaja i čestih pitanja. Ostaje vidljivi tekst: FAQ, tekst podnožja i ostala mjesta iz "Sporni podaci u vidljivom tekstu". Uskladiti s vlasnikom i ručno sa `stranice/pocetna.json` (vidi "Brojke na naslovnici").
- [ ] **PRIJE OBJAVE: nepotvrđeni podaci.** Dodatni retci radnog vremena Kleti, radno vrijeme Ribarske kolibe, kapaciteti dvorana (`potvrdeno: false`), kapacitet svečanosti na Ribarskoj kolibi "do 80 osoba", primjeri FAQ-a, recenzija i paketa s "[UNIJETI STVARNI SADRŽAJ]" (vidi "Ostale nepotvrđene vrijednosti").
- [ ] **PRIJE OBJAVE: podzemna garaža.** Potvrditi s vlasnikom ili ukloniti na sva tri mjesta (vidi "Garaža").
- [ ] **PRIJE OBJAVE: Konoba Barba.** Telefon i radno vrijeme 06:00 - 23:00 sa stare stranice, potvrditi s vlasnikom.
- [ ] **PRIJE OBJAVE: demo oznake i fotografije.** Oznaka "Klijent dostavlja" (fotografije soba), okviri TODO-slika (dvorane Sala Terasa i Nova sala, Izleti u prirodi, Slastičarnica), fotografije označene "ZAMIJENITI PRIJE LAUNCHA", oznake "Primjer". Galerije Restorana i Cateringa vezane su uz tri fiksna položaja; raspored i potpisi ("Blagovaonica", "Terasa u zelenilu" u kodu, TODO) riješiti kad stignu fotografije.
- [ ] **PRIJE OBJAVE: tekst "svega nadomak Zagreba"** na Smještaju (vidi "Pitanje 8").
- [ ] **PRIJE OBJAVE: SEO.** `src/siteMode.mjs` je `preview` (noindex, bez sitemapa, canonicala i og:url); za produkciju prebaciti u `production` (`docs/objava-i-povratak.md`). Provjeriti SEO naslove i opise (`ponuda/*.md` te `seo` u `stranice/pocetna.json`, `stranice/kontakt.json` i `stranice/novosti.json`; pojedine objave koriste svoj naslov i sažetak) i Search Console (`PUBLIC_GSC_VERIFIKACIJA` prazan). Tehnički dio pregledan je 7. 12. 2026., uključujući probni production build; što još ostaje piše u `docs/seo-izvjesce.md`, "Što ostaje za objavu".
- [ ] **PRIJE OBJAVE: privola za kolačiće.** Traka (`Kolacici.astro`) nudi analitičke kolačiće (Google Analytics), a `Analitika.astro` je placeholder bez `PUBLIC_GA_ID`. Odlučiti: uključiti Google Analytics ili ukloniti analitičku opciju; uskladiti s Pravilima privatnosti.
- [x] (7. 12. 2026., grana `faza-4-priprema`, `c0c9acb`: obje adrese čitaju se iz `postavke.json`, pogrešan oblik ruši build; naziv "Ribarska koliba Bunčić" namjerno ostaje u kodu) **PRIJE OBJAVE: schema.org ponavlja podatke iz `postavke.json`.** Ribarska koliba: naziv "Ribarska koliba Bunčić", ulica i poštanski broj upisani u `ribarska-koliba.astro` (i adrese u schema.org naslovnice, `index.astro`). Provjeriti da se slažu s `postavke.json`; kasnije izvesti iz postavki.
- [ ] **PRIJE OBJAVE: granice broja gostiju.** Granice broja gostiju na naslovnici (min 20, max 650) ne poklapaju se s klizačem na Vjenčanjima (10 do najvećeg kapaciteta). Odlučiti točne vrijednosti i po mogućnosti čitati iz postavke.json. (Naslovnica: `index.astro`, polje `gosti`; Vjenčanja: `OdabirDvorane.astro`, min 10 i početno 120 u kodu, max = najveći `kapacitet` u `dvorane.json`, trenutno 320.) Na naslovnici se može upisati npr. 400 gostiju, ali Vjenčanja to tiho srežu na najveći kapacitet (trenutno 320, Sala Terasa) bez poruke. Popravak: min i početnu vrijednost držati na jednom mjestu, a max iz dvorane.json u obje komponente.
- [x] (7. 12. 2026., grana `faza-1-panel`: polja nisu u konfiguraciji panela) **PRIJE OBJAVE: SEO polja skrivena u CMS panelu.** Pri postavljanju CMS panela sakriti sva SEO polja (seo.naslov, seo.opis na naslovnici te seoNaslov i seoOpis u ponuda/*.md); Matko ih ne smije uređivati. Isto vrijedi za `seo.naslov` i `seo.opis` u `stranice/kontakt.json` i `stranice/novosti.json`.
- [x] (7. 12. 2026., grana `faza-1-panel`: polje nije u konfiguraciji panela; sam tekst o garaži i dalje čeka vlasnika) **PRIJE OBJAVE: karta.upute (garaža) sakriti u CMS panelu dok vlasnik ne potvrdi tekst.** `stranice/kontakt.json`, polje `karta.upute` (druga rečenica spominje podzemnu garažu; vidi "Garaža").
- [ ] **PRIJE OBJAVE: broj 40 u obrascu.** `Obrazac.astro`: poruka "Upišite broj soba (1 do 40)." i `max="40"` na polju broja soba. Uskladiti s brojem soba (vidi "Brojke na naslovnici").
- [ ] **PRIJE OBJAVE: marketinški kolačići bez stvarnog mjerenja.** Traka kolačića (`Kolacici.astro`) i Pravila privatnosti nude marketinške kolačiće ("Mjerenje oglasa na društvenim mrežama"), a na stranici nema nikakvog marketinškog mjerenja. Ukloniti opciju ili uvesti mjerenje.
- [x] (7. 12. 2026., grana `faza-4-priprema`, `85f414a`: u produkciji je skriven dok nema `PUBLIC_CHATBOT_URL`) **PRIJE OBJAVE: chatbot sakriti ili uključiti.** Natpis "Odgovara odmah, 0-24" zamijenjen je 7. 12. 2026. s "U pripremi" (grana `faza-3-chatbot`). Bez `PUBLIC_CHATBOT_URL` asistent i dalje samo upućuje na telefon i Kontakt. Prije objave odlučiti: uključiti ga (uvjeti u "Chatbot, faza 3") ili sakriti.
- [ ] **PRIJE OBJAVE: obećanje "unutar jednog radnog dana".** `Obrazac.astro` ("Javit ćemo se unutar jednog radnog dana.") i `stranice/kontakt.json` (`heroPodnaslov`): vlasnik treba potvrditi.
- [ ] **PRIJE OBJAVE: pravni pregled Pravila privatnosti.** U `pravila-privatnosti.astro` stoji DEMO napomena: tekst je predložak i prije objave ga treba pregledati pravni savjetnik klijenta.
- [x] (7. 12. 2026., grana `faza-4-priprema`, `8489b0d`: panel nije u produkcijskom buildu dok je `panelUProdukciji = false`; prijava je pitanje za Filipa 1, a provjera verzije 5.x dio zadnje stavke) **PRIJE OBJAVE: CMS panel u buildu.** `/admin/` (`public/admin/`) ulazi u build i objavio bi se uz stranicu. Prije objave riješiti prijavu (Sveltia CMS Additions na Cloudflare Workeru, vidi `docs/struktura-sadrzaja.md`, "CMS panel: prijava za vlasnika") ili panel isključiti iz builda; zasad radi samo u lokalnom načinu. Sveltia je zaključana na 0.266.0; kad se panel proširi, a prije puštanja, provjeriti verziju 5.x na kopiji (vidi `docs/struktura-sadrzaja.md`, "CMS panel: prototip").
- [ ] **PRIJE OBJAVE: obrazac za upit.** Slanje je samo simulacija (`Obrazac.astro`), ruta `/api/upit` ne postoji; upiti se nikamo ne šalju. Spojiti na stvarnu obradu (funkcija ili servis) i testirati.
- [ ] **PRIJE OBJAVE: pisani dogovor s vlasnikom o hostingu i trošku AI-ja.** Cloudflare račun je razvojnog programera; hosting je na njemu do isplate, zatim se predaje vlasniku (čl. 8). Dogovoriti pisano: predaju računa i trošak AI-ja (API ključ na vlasnikovom računu ili refakturiranje u ugovoru o održavanju). Vidi "AI chatbot i obrazac za upit: odluke".
- [ ] **PRIJE OBJAVE: sporazum o obradi osobnih podataka (čl. 10).** Worker na računu razvojnog programera obrađuje podatke gostiju (upiti, razgovori s chatbotom), pa s vlasnikom (voditelj obrade) treba kratak sporazum o obradi.
- [ ] **PRIJE OBJAVE: DNS i domena (Kuhada).** Dobiti od Kuhadija izvoz svih DNS zapisa i podatke o e-pošti; odlučiti između selidbe nameservera na Cloudflare i varijante samo s www; dan prije prelaska spustiti TTL. Nameservere i MX zapise ne mijenjati bez toga. Vidi "DNS i domena".
- [ ] **PRIJE OBJAVE: prošireni CMS panel provjeriti u pregledniku.** Konfiguracija (tekstovi stranica, fotografije, dvorane, dokumenti) provjerena je samo statički prema podacima i shemi; u samom panelu još nije isprobana. Popis provjera je u "CMS panel, faza 1".

### Stanje stavki (7. 12. 2026.)

Brojevi prate redoslijed popisa iznad: 22 izvorne stavke i stavka 23 iz faze 1. Zatvoreno je 5, otvoreno 18. Redoslijed objave: `docs/plan-objave.md`.

| # | Stavka | Stanje | Tko | Dokaz ili što nedostaje |
|---|---|---|---|---|
| 1 | Godina 1994. i broj 40 | otvoreno | Matko | iz SEO-a uklonjeno (`1819cde`); vidljivi tekst čeka pitanja 1 i 6 |
| 2 | Nepotvrđeni podaci | otvoreno | Matko | pitanja 3, 5, 8, 12–16 i 24; stvarni paketi i recenzije |
| 3 | Podzemna garaža | otvoreno | Matko | pitanje 11 |
| 4 | Konoba Barba | otvoreno | Matko | pitanje 9; telefon se slaže s upitnikom |
| 5 | Demo oznake i fotografije | otvoreno | Matko | pitanje 26; natpisi na Restoranu su pitanje za Filipa 8 |
| 6 | "svega nadomak Zagreba" | otvoreno | Matko | pitanje 23 |
| 7 | SEO i produkcijski način | otvoreno | Filip | tehnički dio gotov (`docs/seo-izvjesce.md`); `siteMode` i Search Console pri objavi |
| 8 | Analitički kolačići | otvoreno | Filip | pitanje za Filipa 20 |
| 9 | Adrese u schema.org | **zatvoreno** | | `c0c9acb`; build identičan |
| 10 | Granice broja gostiju | otvoreno | Filip | pitanje za Filipa 21; ovisi i o kapacitetima (pitanje 5) |
| 11 | SEO polja izvan panela | **zatvoreno** | | `74031f0`; `public/admin/config.yml` nema polja `seo`, `seoNaslov` ni `seoOpis` |
| 12 | `karta.upute` izvan panela | **zatvoreno** | | `74031f0`; polje `karta` nije u konfiguraciji |
| 13 | Broj 40 u obrascu | otvoreno | Matko | pitanje 6 |
| 14 | Marketinški kolačići | otvoreno | Filip | pitanje za Filipa 20 |
| 15 | Chatbot sakriti ili uključiti | **zatvoreno** | | `85f414a`; u probnom production buildu nema `id="chatbot"` |
| 16 | "Unutar jednog radnog dana" | otvoreno | Matko | pitanje 22 |
| 17 | Pravni pregled Pravila privatnosti | otvoreno | Matko | pitanje 25 |
| 18 | CMS panel u buildu | **zatvoreno** | | `8489b0d`; u probnom production buildu nema `admin/` |
| 19 | Obrazac za upit | otvoreno | usluga i Filip | nema servisa za e-poštu ni hostinga za Worker; pitanje za Filipa 22. **Bez toga nema objave.** |
| 20 | Dogovor o hostingu i trošku AI-ja | otvoreno | Filip i Matko | pisani dogovor |
| 21 | Sporazum o obradi podataka | otvoreno | Filip i Matko | potpisan sporazum |
| 22 | DNS i domena | otvoreno | usluga (Kuhada) i Filip | izvoz svih zapisa; pitanja za Filipa 11 i 23 |
| 23 | Panel provjeriti u pregledniku | otvoreno | Filip | treba odobren preglednik; popis u "CMS panel, faza 1" i provjera verzije 5.x |

## Garaža (NE DIRATI)

Podaci o podzemnoj garaži nisu potvrđeni s vlasnikom i ostaju kakvi jesu, na svim mjestima:

- Smještaj, popis sadržaja soba: "Podzemna garaža" (`src/content/sekcije/smjestaj-sadrzaji.json`);
- Česta pitanja, parking: "… parkiralište pod nadzorom i podzemna garaža …" (`src/content/faq/faq.json`);
- Kontakt, upute uz kartu Kleti: "Parkiralište pod nadzorom i podzemna garaža na imanju." (`src/content/stranice/kontakt.json`, `karta.upute`, druga rečenica; premješteno iz `kontakt.astro` bez izmjene teksta, NE DIRATI).

Matko je u fazi 1d s popisa sadržaja Smještaja uklonio "Mini bar", a "Parking pod nadzorom" zamijenio s "Parking". Garaža na njegovoj snimci nije bila vidljiva.

## Pitanje 8: "svega nadomak Zagreba" (čeka objašnjenje)

- Stranica: Smještaj, sekcija "Noćenje u našoj Kleti", drugi odlomak.
- Na Matkinoj fotografiji (`MatkoPrepravke/WhatsApp Image 2026-10-27 at 10.47.02 (4).jpeg`) piše: "Okruženi zelenilom i vinogradima Martin brega, pružamo mirno okruženje za boravak, **svega** nadomak Zagreba."
- Isto je danas na stranici (`src/content/ponuda/smjestaj.md`), prepisano doslovno.
- Nejasno: riječ "svega" u ovoj rečenici zvuči kao tipfeler. Vjerojatno je trebalo pisati "**sve** nadomak Zagreba" (u smislu "a sve to nadomak Zagreba").
- Pitanje za vlasnika: treba li "svega" zamijeniti sa "sve"? Prijedlog: da. Dok ne odgovori, tekst ostaje kakav jest.

## PDF-ovi u izvornoj veličini (ocijeniti kompresiju)

Odluka vlasnika (faza 1d): jelovnici i brošure postavljeni su ORIGINALNI, bez kompresije i bez izmjene sadržaja. Samo su povezani (gumb otvara PDF u novoj kartici), ne ugrađuju se i ne učitavaju unaprijed, pa ne utječu na brzinu stranice. Kompresiju ocijeniti kasnije (cilj oko 3 MB po datoteci, uz provjeru čitljivosti skeniranih stranica).

| Datoteka (`public/dokumenti/`) | Izvor (`Jelovnici/`) | Veličina | Stranica |
|---|---|---|---|
| `vjencanja-brosura.pdf` | Vjenčanja.pdf | 16,2 MB | Vjenčanja (gumb "Brošura (PDF)") |
| `jelovnici-za-svecane-prigode.pdf` | Jelovnici za svečane prigode.pdf | 10,7 MB | Proslave i svečanosti (gumb "Preuzmite jelovnike (PDF)") |
| `a-la-carte-jelovnik.pdf` | BUNCIC-klet-menu2024.pdf | 5,6 MB | À la carte restoran (odmah ispod četiri izdvojena jela) |
| `ribarska-koliba-jelovnik.pdf` | RIBARSKA-KOLIBA-menu_2026.pdf | 5,2 MB | Ribarska koliba (ispod jela, na mjestu nekadašnjeg natpisa "Jelovnik iz 2015.") |
| `arhiva/dokumenti/brosura-vjencanja.pdf` | stara brošura (do faze 1d) | 5,4 MB | nigdje, ne objavljuje se (vidi "Stara brošura" niže) |

Ukupno 43,1 MB, sve datoteke ispod GitHubove preporuke od 50 MB po datoteci. Nakon kompresije ažurirati polje `velicina` u `src/content/dokumenti/dokumenti.json` (build upozorava ako se ne slaže s datotekom).

## Stara brošura Vjenčanja (možda će kasnije trebati)

- Datoteka: `arhiva/dokumenti/brosura-vjencanja.pdf` (5,4 MB), brošura korištena do faze 1d. Premještena iz `public/dokumenti/` prije prve objave preview verzije, pa se više ne kopira u build.
- Odluka vlasnika (faza 1d, dio 3): ostaje u repozitoriju, NE briše se, ali nije povezana ni s jednom stranicom.
- Ako zatreba na stranici: vratiti je u `public/dokumenti/` i dodati unos u `src/content/dokumenti/dokumenti.json`.

## Brojke na naslovnici (vlasnik će ih mijenjati kasnije)

Tri brojke u uvodu naslovnice ostaju kakve jesu (odluka vlasnika, faza 1d, dio 3): **Otvoreno od 1994.**, **Soba za goste 40**, **Lokacije 2**.

- Čitaju se iz podatkovne datoteke `src/content/stranice/pocetna.json`, polje `uvod.brojke` (niz `{ oznaka, vrijednost }`); `src/pages/index.astro` ih samo ispisuje petljom. Promjena = izmjena JSON-a (kasnije preko panela), bez diranja komponente.
- `vrijednost` je tekst (npr. "1994." s točkom), pa se može upisati i "30+" ili slično.
- PAZITI: iste vrijednosti ponavljaju se u tekstovima koji NE čitaju `uvod.brojke`. Ako vlasnik promijeni brojku, treba ručno uskladiti i ova mjesta:

| Vrijednost | Mjesto | Datoteka |
|---|---|---|
| 1994. | tekst u podnožju "Gostima otvoreno od 1994." | `src/content/stranice/podnoznje.json` (`opis`) |
| 1994. | slogan | `src/content/postavke/postavke.json` |
| 40 soba | hero Smještaja "40 soba na imanju, …" | `src/content/stranice/smjestaj.json` (`heroPodnaslov`) |
| 40 soba | uvod Smještaja (`uvod`; stranica ga trenutačno ne prikazuje) | `src/content/ponuda/smjestaj.md` |
| 40 | obrazac za smještaj, najveći broj soba i poruka o pogrešci | `src/components/Obrazac.astro` |
| 40 soba | Česta pitanja (smještaj gostiju) | `src/content/faq/faq.json` |

Iz meta opisa, OG-a i schema.org godina i broj soba uklonjeni su 7. 12. 2026. Kad vlasnik potvrdi vrijednosti, mogu se vratiti u schema.org naslovnice (`foundingDate`, `numberOfRooms` u `src/pages/index.astro`).

## Sporni podaci u vidljivom tekstu (7. 12. 2026.)

Vidljivi tekst nije mijenjan jer odlučuje vlasnik. U meta opisima, OG-u i schema.org ovih podataka više nema.

| Podatak | Pitanje | Gdje se vidi | Datoteka |
|---|---|---|---|
| Godina 1994. | 1 | Početna (brojke), podnožje svih stranica | vidi tablicu iznad |
| Broj soba (40) | 6 | Početna (brojke), Smještaj, česta pitanja na Vjenčanjima, obrazac za smještaj | vidi tablicu iznad |
| Kapacitet Ribarske kolibe (80 i 90) | 3 | Ribarska koliba; kartica dvorane na Vjenčanjima i Proslavama | `sekcije/ribarska-uvod.json`, `dvorane/dvorane.json` |
| Podzemna garaža, parking pod nadzorom | 11 | Smještaj, Kontakt, česta pitanja | vidi "Garaža" |
| Radno vrijeme Konobe Barba | 9 | podnožje svih stranica | `postavke/postavke.json` |
| Dodatni telefoni | 10 | Kontakt, podnožje, karta na Ribarskoj kolibi | `postavke/postavke.json` |
| Svadbe od 7 do 6 sati | 8 | česta pitanja, Kontakt, podnožje svih stranica | `faq/faq.json`, `postavke/postavke.json` |
| Recepcija 0-24 (nije ponovno potvrđena) | nije u tablici | Smještaj, česta pitanja, Kontakt, podnožje svih stranica | `sekcije/smjestaj-sadrzaji.json`, `faq/faq.json`, `postavke/postavke.json` |

Odgovori "do-kada" i "smjestaj" iz čestih pitanja isključeni su iz schema.org popisom `sporno` u `src/components/CestaPitanja.astro`. Kad vlasnik potvrdi odgovor, ukloniti njegov id s popisa.

## Ostale nepotvrđene vrijednosti i TODO-ovi

| Što | Gdje | Stanje |
|---|---|---|
| Radno vrijeme Kleti "Ponedjeljak - nedjelja 8-22h" | `postavke.json`, lokacija Klet | odredio vlasnik (faza 1c); retci "Tijekom svadbenih svečanosti 7 - 6 h" i "Recepcija (sobe) 0 - 24 h" preuzeti sa stare stranice, nisu ponovno potvrđeni |
| Radno vrijeme Ribarske kolibe (Pon - sub 7 - 22 h, Ned 7 - 21 h) | `postavke.json` | sa stare stranice, nije ponovno potvrđeno |
| Konoba Barba: telefon +385 1 2753-947 i radno vrijeme 06:00 - 23:00, nedjelja zatvoreno | `postavke.json` (`napomena`), `Podnozje.astro` | TODO: potvrditi s vlasnikom (podaci sa stare stranice) |
| Kapaciteti dvorana (oznaka "Kapaciteti su primjer") | `dvorane/dvorane.json` | `potvrdeno: false`, oznaka namjerno ostaje |
| Fotografije Sale Terase i Nove sale | `dvorane/dvorane.json` | TODO-slika, nisu dostavljene |
| Kapacitet svečanosti na Ribarskoj kolibi "do 80 osoba" | `sekcije/ribarska-uvod.json` | oznaka "Potvrditi kapacitet" |
| Česta pitanja, recenzije, paketi s "[UNIJETI STVARNI SADRŽAJ]" | `faq.json`, `recenzije.json`, `paketi.json` | primjeri, čekaju stvarni sadržaj |
| Izleti u prirodi i Slastičarnica: naslovnica, galerija i ostatak sadržaja | `ponuda/*.md`, stranice | TODO-slika i TODO tekst |

## Demo na GitHub Pages nakon prelaska repozitorija u privatan (provjeriti)

Repozitorij `radivfil/buncic` je privatan (`gh repo view`, 30. 11. 2026.). GitHub Pages iz privatnog repozitorija radi samo na plaćenom planu (GitHub Pro ili više), pa provjeriti radi li još demo na https://radivfil.github.io/buncic/. Hosting prelazi na Cloudflare (`docs/struktura-sadrzaja.md`, "CMS panel (za kasnije)"); do tada odlučiti treba li demo i dalje biti dostupan i gdje.

## AI chatbot i obrazac za upit: odluke (30. 11. 2026.)

Izvor: odgovori vlasnika projekta i ispunjeni upitnik `Buncic_AI_chatbot_baza_znanja_za_ispunjavanje.docx` (korijen projekta, nije u gitu).

1. **Ugovor:** chatbot je u opsegu (čl. 2e). Trošak AI usluge snosi naručitelj; izvršitelj ga unaprijed obavještava prije aktivacije (čl. 8).
2. **Trošak:** mjesečni limit 20 EUR; račun i API ključ na ime vlasnika. Model još nije odabran. Tvrdi limit i kod pružatelja (limit potrošnje) i u Workeru (ograničenje poruka po posjetitelju, najveća duljina odgovora). Kad je limit dosegnut, chatbot prikazuje poruku s telefonom.
3. **Cijene:** samo one objavljene na stranici. Paketi su "Primjer", pa dotad "javite se za ponudu". Kao podaci vlasnika smiju se reći: akontacija 1.000 EUR; djeca do 3 godine besplatno, od 3 do 10 godina 50 % popusta.
4. **Prikupljanje kontakta** (ime, e-pošta, telefon, poruka): da, preko stvarnog obrasca (`/api/upit`) sa slanjem e-pošte na info@buncic.hr. Obrazac i chatbot rade zajedno. U razgovoru se traži privola prije slanja.
5. **Razgovori se ne spremaju u cijelosti.** Šalje se samo predani upit na e-poštu; statistika (broj razgovora i upita) broji se bez sadržaja. **Pravila privatnosti treba dopuniti** (AI usluga kao izvršitelj obrade, upit kroz chatbot); odluka je vlasnikova kao voditelja obrade.
6. **Jezici:** HR, EN, DE. Baza znanja ostaje na hrvatskom; kvalitetu odgovora na EN i DE testirati.
7. **Redoslijed:** obrazac i chatbot zajedno, nakon proširenja CMS panela.
8. **Cloudflare račun** je razvojnog programera; hosting je na njemu do isplate, zatim se predaje vlasniku (čl. 8). Pisani dogovor o predaji i trošku AI-ja te sporazum o obradi osobnih podataka (čl. 10) su na popisu PRIJE OBJAVE.
9. **Znanje chatbota je zaključano.** Kolekcija `src/content/chatbot/` i pravila razgovora nisu u CMS panelu. Vlasnik mijenja samo sadržaj stranice (novosti, događanja, stranice), koji ulazi u bazu znanja. Oznaku `potvrdeno` u `chatbot/` postavlja razvojni programer nakon što vlasnik e-poštom potvrdi tekst.
   - **Neusklađeno s upitnikom:** predložak upitnika (dio B, redak "Ažuriranje") obećava da vlasnik sam ažurira cijene, radno vrijeme, menije, događaje i pravila. Vlasniku pisano objasniti: cijene, radno vrijeme, menije i događaje mijenja na stranici (panel), a pravila razgovora mijenja razvojni programer kroz održavanje.
10. **Model:** testirati Claude Haiku i Claude Sonnet na istim scenarijima (upitnik, dio C, i dodatna pitanja na HR, EN, DE) i uzeti najjeftiniji koji prođe. Prije nego se ijedna cijena navede vlasniku, provjeriti je na službenoj stranici pružatelja i zapisati datum provjere.
11. **Potvrda gostu:** automatska e-pošta "primili smo vaš upit" i za obrazac i za chatbot.
12. **Servis za e-poštu:** nije odlučen. Privremena preferencija: **Brevo** (podaci u EU-u). PRIJE ODLUKE na službenoj stranici provjeriti cijene, besplatni plan i sporazum o obradi podataka. **Resend ne** (podaci računa ostaju u SAD-u). **Cloudflare Email Service** samo uz plaćeni Workers plan (potvrda gostu ide na bilo koju adresu, a to traži plaćeni plan) i nakon provjere lokacije podataka. Datum provjere: 30. 11. 2026. U kodu je slanje zamjenjiv sloj (adapter) s lažnom implementacijom.
13. **Zaštita od spama:** Cloudflare Turnstile. Dopuniti Pravila privatnosti.
14. **Ograničenja:** najviše 15 poruka po razgovoru. Dnevno ograničenje po IP adresi je samo meka zaštita: sprema se samo hash IP adrese, s rokom od 24 sata. Posjetitelja se ne može pouzdano prepoznati (zajednička mreža, VPN). Prava zaštita je ukupni mjesečni limit od 20 EUR, i kod pružatelja i u Workeru; kad je dosegnut, chatbot prikazuje poruku s telefonom.

## CMS panel, faza 1 (7. 12. 2026., grana `faza-1-panel`)

U panelu su: novosti i događanja (ista kolekcija), tekstovi stranica (`stranice/*.json`), fotografije (`slike.json`), dvorane i dokumenti. Uputa za Matka (panel `/urednik/`): `docs/uputa-cms.md`; za administratora (panel `/admin/`): `docs/uputa-cms-admin.md`.

**Provjeriti u pregledniku, na kopiji projekta** (Sveltia 0.266.0):

1. Svaka kolekcija se otvara, a u konzoli nema upozorenja o nepoznatim opcijama.
2. Spremanje bez promjene i s jednom promjenom: polja izvan panela (`id`, `seo`, `karta`, `kapacitet`, `redoslijed`, `potvrdeno`, `napomena`, `velicina`, `izvor`) i skrivena polja unutar objekata i popisa (`ikona`, `href`, `uvod.napomena`, `oznakaPrimjer`) ostaju ista, a build je identičan.
3. Nova slika u `slike.json` i `dvorane.json` dobiva putanju `../../assets/images/uploads/<datoteka>` i prolazi build.
4. Rade `allow_add`, `allow_remove`, `allow_reorder`, `readonly`, `accept: .pdf`, `max_file_size` (10 MB), `slugify_filename`, `omit_empty_optional_fields` i `editor_components: []`.
5. Što se događa pri učitavanju PDF-a istog naziva. Uputa zasad traži novi naziv.
6. Poruke o pogrešnom unosu i nazivi gumba odgovaraju onima u `docs/uputa-cms.md` i `docs/uputa-cms-admin.md`.

### Zaseban panel za Matka (`/urednik/`) (10. 12. 2026.)

Dva panela, ista Sveltia CMS (0.266.0) i isti način rada (zasad samo lokalno):

- `/admin/` (`public/admin/`): Filip, administrator. Sve kolekcije.
- `/urednik/` (`public/urednik/`): Matko, urednik. Podskup: novosti i događanja, fotografije na stranicama, dvorane i dokumenti (PDF). **Nema tekstova stranica** (`stranice/*.json`). SEO polja nisu ni u jednom panelu (stavka 11).

Održavanje: `public/urednik/config.yml` je kopija `public/admin/config.yml` bez kolekcije `stranice` (i s vlastitim zaglavljem). Izmjena se radi u admin konfiguraciji i prenosi u urednikovu; test `chatbot/testovi/panel-urednik.test.mjs` pada ako se razilaze. Oba panela su izvan produkcijskog builda dok je `panelUProdukciji = false` (`astro.config.mjs`); u probnom (preview) buildu su oba.

**PAZITI: ograničenje je samo u sučelju.** Panel urednika ne prikazuje tekstove stranica, ali tko ima pristup repozitoriju (lokalni način ili GitHub backend) može otvoriti i `/admin/` ili izravno mijenjati datoteke. Stvarno ograničenje traži prijavu i prava na poslužitelju; to je dio otvorenog pitanja prijave (vidi "Pitanja za Filipa", pitanje 1).

Upute: `docs/uputa-cms.md` za Matka (bez tekstova stranica, plan obuke prilagođen) i `docs/uputa-cms-admin.md` za administratora (cijeli panel).

## Chatbot, faza 3 (7. 12. 2026., grana `faza-3-chatbot`)

Sučelje (`Chatbot.astro`, logika u `src/lib/chatbot-klijent.mjs`) razgovara s Workerom. Worker radi lokalno s lažnim modelom, e-poštom i Turnstileom (`npm run chatbot`). Testovi: `npm test`. Uputa za vlasnika: `docs/chatbot-uputa-vlasniku.md`.

- Chatbot je u zajedničkom predlošku, dakle na svih 18 stranica. Bez `PUBLIC_CHATBOT_URL` (zadano, i preview) nema mrežnih zahtjeva ni Turnstilea.
- Razgovor živi samo u memoriji stranice i nestaje pri prelasku na drugu stranicu.
- Turnstile se učitava tek kad gost otvori upit. U produkciji build pada ako je chatbot uključen s testnim ključem.
- Obrazac na stranicama (`Obrazac.astro`) nije diran; slanje je i dalje simulacija.
- Zapisi u `src/content/chatbot/`: od 8. 12. 2026. potvrđeno je 26 zapisa (vidi "Chatbot znanje, faza 5" i "faza 6").

**Provjeriti u pregledniku** (u ovoj fazi preglednik nije bio dostupan; logika je pokrivena testovima, a prikaz nije):

1. Tipkovnica: otvaranje, Esc, povratak fokusa, fokus nakon završetka razgovora i pri prelasku na upit i natrag.
2. Čitač ekrana: čitaju li se nove poruke, "Asistent piše…" i greške u upitu.
3. Mobitel od 320 px: prozor uz otvorenu tipkovnicu, pomicanje poruka i upita, obje teme.
4. Turnstile s testnim ključem: prikaz i uspješno slanje upita.

**Uvjeti za uključivanje:** potvrde vlasnika, odabran model s upisanim cijenama i test na scenarijima, servis za e-poštu, dopunjena Pravila privatnosti, pravi Turnstile ključevi, trajna pohrana brojača i limit potrošnje kod pružatelja.

## Chatbot znanje, faza 5 (8. 12. 2026., grana `faza-5-znanje`)

**Filipova odluka (8. 12. 2026.):** odgovori koje je Matko Bunčić upisao u `Buncic_AI_chatbot_baza_znanja_za_ispunjavanje.docx` (20. 10. 2026., nije u gitu) smatraju se potvrđenima od naručitelja i ulaze u znanje chatbota.

- Preneseni su samo odgovori pod "UPISATI:". Ispravljeni su pravopis i dijakritici, a broj pitanja iz docxa je u komentaru svakog zapisa.
- Potvrđenih zapisa: prije 0, sada 23 (4 postojeća i 19 novih). Znanje je i dalje zaključano: nije u CMS panelu i ne prikazuje se na stranici.
- Sistemski prompt i `sporni-podaci.json` u fazi 5 nisu mijenjani; to je napravljeno u fazi 6.

**Ispravci postojećih zapisa prema docxu:**

| Zapis | Razlika |
|---|---|
| `akontacija-vjencanje` | iznos i rok isti; "i kasnije" sada glasi "i manje od tjedan dana prije" (docx: "i manje") |
| `djecji-popusti` | besplatno do 3 godine sada vrijedi samo za svadbene menije; za nedjeljni švedski stol docx navodi samo pola cijene od 3 do 10 godina |
| `pice-proslave` | sadržaj isti; uklonjeno ograničenje na Klet i riječ "uvijek" uz žestoko piće, jer ih u docxu nema |
| `smjestaj-prijava-odjava` | sadržaj isti; dodan ulaz u sobe od 0 do 24 sata (docx 1.5) |

**Jezici:** Matko traži hrvatski, engleski i njemački (docx 1.8 i 11.5). Sistemski prompt to već propisuje, a za druge jezike odgovara na engleskom. Ništa nije mijenjano; jezik poruka o ograničenjima i dalje je pitanje za Filipa 17.

**Stil i analitika:** Matko prihvaća predloženi stil (11.1) i traži analitiku i statistiku (12.6). To nisu podaci za goste, pa nisu preneseni. Stil je već u promptu, a Worker broji razgovore, poruke i upite bez sadržaja.

### Proturječja docxa i stranice

Stranica nije ispravljana. Broj pitanja odnosi se na tablicu "Pitanja za vlasnika".

| Tema | Na stranici | U docxu | Pitanje |
|---|---|---|---|
| Godina početka | "Otvoreno od 1994." | Konoba Barba 1984., Klet 1995., Ribarska koliba 2000-ih | 1 |
| Broj lokacija | 2 | tri objekta | 2 |
| Kapacitet Ribarske kolibe | "do 80 osoba" i kartica 90 | terasa 100, ostakljeni dio 25, unutra 90 | 3 |
| Sale | šest kartica, "Sala Terasa" | pet sala, "Terasa"; kapaciteti su isti | 4, 5 |
| Blagdani u Kleti | bez iznimki | zatvoreno na Božić, Uskrs i 1. 1. | 7 |
| Trajanje svadbe | od 7 do 6 sati | individualno po dogovoru | 8 |
| Konoba Barba | 06–23 h, nedjeljom zatvoreno | 06–21 h, kuhinja 08–14 h, zatvoreno i praznicima i blagdanima | 9 |
| Telefoni | i dodatni brojevi | samo jedan broj po objektu | 10 |
| Garaža i nadzor parkinga | navedeni | ne spominju se | 11 |
| Nedjeljni ručak, posluživanje | predjelo, juha i desert za stolom | predjela i slastice dio su oko 30 jela švedskog stola | 17 |
| Nedjeljni ručak, tradicija | "već generacijama" | više od 20 godina | novo |
| Igralište kod Ribarske kolibe | "Ograđeno igralište" | mali park, ograda se ne spominje | 18 |
| Događanja kroz godinu | "Od kotla do stola"; nema reprize dočeka | repriza dočeka; "Od kotla do stola" se ne spominje | 19 |
| Smještaj od 0 do 24 sata | "Recepcija od 0 do 24 h" | u sobe se može ući i izaći 0–24; recepcija se ne spominje | 24 |
| Rok odgovora na upit | unutar jednog radnog dana | u što kraćem roku (poslovni upiti) | 22 |
| Svadbeni paketi (oznaka "Primjer") | soba za mladence i dekoracija stolova samo u Svečanom paketu; cijene 55 i 75 EUR | soba i dekoracija stolova uzvanika u svakom meniju; meniji na upit | novo |

Broj soba nije izravno proturječje: stranica navodi 40 soba, a docx samo "do 80 gostiju" (pitanje 6).

### Stanje pitanja za vlasnika nakon docxa

| Stanje | Pitanja |
|---|---|
| Odgovoreno; ostaje uskladiti stranicu (pitanje za Filipa 28) | 1, 2, 3, 5, 7, 8, 9, 12, 13, 14, 16 i 20 |
| Djelomično odgovoreno | 17 (nije rečeno što se poslužuje za stolom), 18 (ograda), 19 ("Od kotla do stola"), 24 (recepcija) |
| I dalje otvoreno | 4, 6, 10, 11, 15, 21, 22, 23, 25 i 26 |

### Praznine u docxu

Nijedno polje "UPISATI:" nije prazno. Nedostaje sljedeće i ništa od toga nije dopunjavano:

- **Brojevi pitanja kojih nema u dokumentu:** 4.2, 5.3 i 5.7 te u odjeljku 13 brojevi 11 i 19.
- **Dijelovi pitanja bez odgovora:**
  - opće: odgovorna osoba po vrsti upita (1.4), Wi-Fi i kućni ljubimci u Kleti i Konobi Barba (1.7);
  - vjenčanja: najmanji i preporučeni broj gostiju po sali (2.1), zamjenski plan za kišu (2.3), ugovor i otkazivanje (2.6), obroci za izvođače (3.3), vanjski dobavljači hrane (3.6);
  - catering: područje i cijena dostave (5.4), promjena broja osoba i otkazivanje (5.6);
  - restoran: pravila za grupe (6.3), cijena nedjeljnog švedskog stola (6.5), otkazivanje (6.7);
  - smještaj: broj soba (8.1), cijene (8.2), otkazivanje (8.3);
  - ostalo: način plaćanja (10.4), rok čuvanja podataka (11.6).
- **Upućuju na raniji odgovor:** 6.2, 7.2 i dio 7.6.
- **Dio B (za programera):** svih 10 redaka "Dogovorena implementacija" je prazno.

## Chatbot znanje, faza 6 (8. 12. 2026., grana `faza-6-znanje-sve`)

**Filipova odluka (8. 12. 2026.):** tekstovi stranice sada se ne mijenjaju, a chatbot dobiva sve što je Matko odgovorio u docxu.

- Dodan je odjeljak 13 (Slastičarnica) kao tri zapisa. Potvrđenih zapisa sada je 26 (prije 23).
- Sistemski prompt: potvrđeni zapisi imaju prednost pred svim podacima sa stranice. Chatbot pritom ne spominje stariji podatak i ne govori da se provjerava.
- `sporni-podaci.json`, polje `zastarjelo`: 10 redaka sa stranice koji se razlikuju od Matkova odgovora ne ulazi u znanje, dok god je njegov zapis potvrđen. Na stranici ti podaci ostaju.
- Ponašanje pravog AI modela nije ispitano. Testovi provjeravaju sadržaj znanja, prompt i lažni model.

| Pitanje | Tema | Stanje | Odgovor u docxu |
|---|---|---|---|
| 1 | Godina osnutka | otključano | 1.2: "Konoba Barba otvorena 1984., Klet obitelji Bunčić 1995., Ribarska 2000-ih" |
| 3 | Kapacitet Ribarske kolibe | otključano | 7.5: "Vanjska terasa prima do 100 gostiju, manja ostakljena zatvorena do 25 gostiju te unutarnji kapacitet restorana je 90 gostiju." |
| 7 | Klet na blagdane | otključano | 1.5: "radi doslovno sve dane u godini osim Božića, Uskrsa I Nove Godine (1.1.)" |
| 8 | Kraj svadbe i glazbe | otključano | 2.5: "sve individualno po dogovoru." |
| 9 | Konoba Barba | otključano | 1.5: "pon-sub 06-21h, kuhinja 08-14h, konoba ne radi praznicima, blagdanima ni nedjeljama" |
| 10 | Telefoni | otključano | 1.4: "Klet – 01/2781-133", "Konoba – 01/2753-947", "Ribarska – 01/2753-393". Chatbot daje samo te brojeve; vrijede li dodatni brojevi sa stranice, i dalje je pitanje za Matka. |
| 6 | Broj soba | ostaje sporno | 8.1 navodi samo: "Primamo do 80 gostiju u jednokrevetne, dvokrevetne, trokrevetne i cetverokrevetne sobe." |
| 11 | Garaža i nadzor parkinga | ostaje sporno | 1.6 govori samo o parkingu: "Klet može primiti oko 350 automobila." |
| 17 | Nedjeljno predjelo za stolom | ostaje sporno | 6.4: "oko 30 vrsta raznih jela (predjela, priloga, glavnih jela, slastica)"; način posluživanja nije naveden |
| 18 | Ograda igrališta | ostaje sporno | 1.7: "pored restorana je mali parkic gdje se djeca mogu igrati"; ograda se ne spominje |

Za teme koje ostaju sporne chatbot smije reći ono što je Matko napisao, npr. "do 80 gostiju", ali ne i sporni dio.

### PAZITI: chatbot može reći drukčije nego stranica

Dok se stranica ne uskladi (pitanje za Filipa 28), gost na stranici i u razgovoru može dobiti različit podatak. To se odnosi na:

- godinu početka i broj objekata (tri, a ne dvije lokacije);
- kapacitet Ribarske kolibe;
- broj i naziv sala ("Terasa", pet sala u Kleti);
- rad Kleti na blagdane;
- trajanje svadbe;
- radno vrijeme Konobe Barba;
- telefone (bez dodatnih brojeva);
- nedjeljni švedski stol (tradicija duža od 20 godina);
- događanja (repriza dočeka);
- rok odgovora na poslovne upite;
- sadržaj svadbenih menija (soba za mladence i dekoracija stolova u svakom meniju).

Chatbot je u produkciji skriven dok se ne spoji, pa gosti te razlike zasad ne vide. Kad se neki podatak na stranici uskladi, ukloniti njegov redak iz `zastarjelo`; test na to upozorava.

## Pitanja za Filipa

| # | Pitanje | Stanje i preporuka |
|---|---|---|
| 1 | Kako i gdje se panel pušta u rad (prijava i hosting)? | Panel radi samo lokalno. Ranije zapisan smjer je Sveltia CMS Additions na Cloudflareu (`docs/struktura-sadrzaja.md`, "CMS panel: prijava za vlasnika"); u ovoj fazi ništa nije odlučeno ni postavljeno. |
| 2 | Ulaze li u panel i `ponuda/*.md` i `sekcije/*.json`? | Nisu bili u zadatku. U njima su duži tekstovi, naslovnice i galerije stranica ponude, a ugovor navodi tekstove i slike. Preporuka: dodati ih bez SEO polja i bez jela. |
| 3 | Ulaze li u panel telefoni i radno vrijeme, paketi, recenzije i česta pitanja? | Ranije odluke ih predviđaju, ali nisu bili u zadatku, pa nisu dodani. |
| 4 | Treba li vlasnik sam mijenjati kapacitet dvorane? | Skriven prema odluci od 30. 11. 2026. (određuje klizač gostiju). Ugovor navodi "podatke o dvoranama", pa odluku treba potvrditi. |
| 5 | Treba li vlasnik moći dodavati i brisati dokumente te stavke u "Klet kroz godinu"? | Zasad samo izmjena postojećih, prema odluci od 30. 11. 2026. |
| 6 | Treba li panel sam smanjivati velike fotografije? | Nije uključeno jer podrška u 0.266.0 nije provjerena. Ograničenje je 10 MB za sve datoteke; 5 MB za fotografije je samo preporuka u hintu. |
| 7 | Treba li `docs/uputa-cms.md` dodati u git? | RIJEŠENO 7. 12. 2026.: da, dodana s `git add -f`; isto vrijedi za nove docs datoteke u daljnjim fazama. |
| 8 | Natpisi fotografija na Restoranu: polje `potpis` ili ostaju u kodu? | Čeka odluku, nije implementirano. |
| 9 | Treba li internim linkovima dodati završnu kosu crtu (`/kontakt/` umjesto `/kontakt`)? | Linkovi rade, ali statički hosting obično dodaje jedno preusmjeravanje. Preporuka: uskladiti kad se potvrdi hosting. |
| 10 | Treba li na `/novosti/` ispraviti preskočenu razinu naslova (iza H1 slijedi H3 istaknute objave)? | Sitnica za pristupačnost. Preporuka: u fazi testiranja. |
| 11 | Je li konačna adresa `buncic.hr` ili `www.buncic.hr`? | Canonical, sitemap i schema.org koriste `https://buncic.hr`. Ovisi o odluci u "DNS i domena". |
| 12 | Chatbot: je li 60 poruka dnevno po IP adresi dobra granica? | Ostaje 60 (`dnevnoPoIp`). Meka zaštita: gosti na istoj mreži, npr. hotelski Wi-Fi, dijele granicu. Preporuka: zadržati i provjeriti nakon prvog mjeseca. |
| 13 | Chatbot: koji tečaj koristiti za limit od 20 EUR? | Ostaje 1 USD = 1 EUR (`usdZaEur: 1`). Oprezno je dok EUR vrijedi više od USD, jer se bot tada gasi prije 20 EUR. Preporuka: zadržati i provjeriti tečaj pri aktivaciji. |
| 14 | Chatbot: koje su cijene modela? | Ostaju 0 jer model nije odabran. Uz cijenu 0 limit ne bi radio, pa se Worker s pravim modelom ne pokreće dok cijene ulaza i izlaza nisu upisane. Cijene provjeriti na službenoj stranici pri odabiru, uključujući cache ako se koristi. |
| 15 | Chatbot: treba li Turnstile i na `/api/chat`? | Sada štiti samo slanje upita. Razgovor štite limit poruka, dnevna granica po IP-u i mjesečni limit, ali skripta bi mogla potrošiti mjesečni limit. Preporuka: uključiti prije javnog puštanja; tada se Turnstile učitava već pri prvoj poruci. |
| 16 | Chatbot: smiju li akontacija (1.000 EUR) i popusti za djecu dobiti `potvrdeno: true`? | RIJEŠENO 8. 12. 2026.: da. Filip je odlučio da su Matkovi odgovori u docxu potvrđeni (vidi "Chatbot znanje, faza 5"). |
| 17 | Chatbot: kako odrediti jezik poruka o ograničenjima i potvrde gostu? | Worker ih ima na HR, EN i DE, ali sučelje jezik ne šalje, pa su na hrvatskom. Jezik preglednika nije pouzdan jer ga mnogi gosti iz Hrvatske imaju na engleskom. Preporuka: odlučiti pri testu pravog modela. |
| 18 | Koja je privremena adresa za pregled stranice? | Mogućnosti su u `docs/plan-objave.md`, korak 1. Preporuka: zaštićena adresa na Cloudflareu, u preview načinu. |
| 19 | Što s lokalnim `main` (`af4f07c`, nije pushan) i `deploy.yml`? | Svaki push na `main` pokreće objavu na GitHub Pages. Preporuka: prije pusha isključiti workflow, zatim `faza-4-priprema` spojiti jednim squash commitom (`docs/plan-objave.md`, korak 3). |
| 20 | Kolačići: uključiti Google Analytics ili ukloniti analitičku opciju? Ukloniti marketinšku? | Marketinškog mjerenja nema, a analitika nema ID. Preporuka: marketinšku opciju ukloniti, a analitičku ostaviti samo ako se Google Analytics stvarno uključuje. Uskladiti s Pravilima privatnosti. |
| 21 | Koje su granice broja gostiju na naslovnici i Vjenčanjima? | Sada 20–650 i 10–320. Preporuka: isti najmanji broj, a najveći iz `dvorane.json`, uz poruku o spajanju dvorana za veći broj. Tek nakon potvrde kapaciteta. |
| 22 | Obrazac: koji servis za e-poštu i kada ga spojiti? | Worker već prima `/api/upit`, ali `Obrazac.astro` samo glumi slanje i javlja uspjeh. Preporuka: potvrditi servis (privremeno Brevo), zatim obrazac spojiti na Worker s Turnstileom kao zaseban zadatak prije objave. |
| 23 | DNS: ostaju li nameserveri kod Kuhadija i nakon objave? | Plan objave polazi od toga da se nameserveri i MX ne diraju. To je u sukobu s ranijom preporukom u "DNS i domena" i utječe na pitanje 11. Preporuka: ostaviti ih i koristiti www kao glavnu adresu, ako Kuhada može preusmjeriti buncic.hr. |
| 24 | Koje adrese stare stranice treba preusmjeriti (301)? | Popis ne postoji. Preporuka: izvući ga sa stare stranice i iz Search Consolea prije prelaska. |
| 25 | Chatbot: smije li sada navoditi Matkove odgovore o temama s popisa `sporni-podaci.json`? | RIJEŠENO, odluka Filipa 8. 12. 2026.: da, sve što je Matko izričito odgovorio, i prije usklađivanja stranice (vidi "Chatbot znanje, faza 6"). |
| 26 | Chatbot: ulazi li u znanje i odjeljak 13 docxa (Slastičarnica)? | RIJEŠENO, odluka Filipa 8. 12. 2026.: da, dodana su tri zapisa. |
| 27 | Chatbot: što znači Matkov odgovor "potvrđujem" na pitanje 10.4 (R1 račun, način plaćanja, ponude za pravne osobe)? | Otvoreno i nakon faze 6. Uz pitanje nema ponuđene tvrdnje ("POZNATO / POTVRDITI") koju bi "potvrđujem" potvrdilo, a način plaćanja nije naveden. Preporuka: pitati Matka izdaje li se R1 račun, kako se plaća i šalju li se ponude pravnim osobama. |
| 28 | Treba li tekst stranice uskladiti s Matkovim odgovorima iz docxa? | OTVORENO ZA KASNIJE: Filip je 8. 12. 2026. odlučio da se tekstovi stranice sada ne mijenjaju, a usklađivanje dolazi kasnije. Razlike su u "Proturječja docxa i stranice". Preporuka: uskladiti prije objave chatbota, uz Matkov pregled. |

## DNS i domena (Kuhada)

Domena buncic.hr i DNS su kod Kuhadija; tamo je i e-pošta. **Nameservere i MX zapise ne mijenjati** bez odluke i izvoza zapisa.

- Glavna adresa (buncic.hr, bez www) na Cloudflare Pagesu traži Cloudflare nameservere. Ako DNS ostane kod Kuhadija, radi samo www preko CNAME zapisa; glavna adresa tada traži ALIAS/ANAME zapis (ako ga Kuhada podržava) ili preusmjeravanje na www.
- **Plan objave (7. 12. 2026.):** nameserveri i MX se ne diraju, mijenjaju se samo web zapisi (`docs/plan-objave.md`, koraci 5 i 6). Ranija preporuka u sljedećem retku vrijedi samo ako Filip izričito odluči drukčije (pitanje za Filipa 23).
- **Ranija preporuka:** selidba nameservera na Cloudflare tek nakon što se prepišu SVI zapisi iz izvoza Kuhadija i usporede s onim što je Cloudflare sam pronašao pri dodavanju domene.
- Zapisi za poštu (MX i hostovi koji pokazuju na poštanski poslužitelj, npr. mail, smtp, imap, pop, autodiscover) moraju ostati točno isti, a na Cloudflareu moraju biti **DNS only** (siva ikona, bez proxyja).
- Dan prije prelaska spustiti TTL zapisa.
- Servis za slanje e-pošte (potvrde, upiti) traži vlastite DNS zapise (SPF, DKIM, DMARC). SPF zapis smije biti samo jedan: novi servis se dodaje u postojeći SPF, ne kao drugi zapis.

## Pitanja za vlasnika: stranica nasuprot upitniku za chatbot (30. 11. 2026.)

Usporedba sadržaja stranice s ispunjenim upitnikom `Buncic_AI_chatbot_baza_znanja_za_ispunjavanje.docx`. Ništa nije ispravljeno; dok vlasnik ne odgovori, chatbot ne smije koristiti sporne podatke (koje su teme još sporne: "Chatbot znanje, faza 6"). Za svako pitanje zapisati odgovor i datum.

| # | Pitanje za vlasnika | Na stranici | U upitniku |
|---|---|---|---|
| 1 | Koju godinu navoditi kao početak? | "1994." (brojka "Otvoreno od", slogan u `postavke.json`, podnožje, meta opis i schema.org naslovnice) | Konoba Barba 1984., Klet 1995., Ribarska 2000-ih; "tradicija preko 30 godina", naglasak na Kleti |
| 2 | Koliko lokacija navoditi na naslovnici? | brojka "Lokacije: 2" | tri objekta (Klet, Konoba Barba, Ribarska koliba) |
| 3 | Koji je kapacitet Ribarske kolibe za svečanosti? | "Svečanosti do 80 osoba" (`sekcije/ribarska-uvod.json`, oznaka "Potvrditi"); kartica dvorane 90 (`dvorane.json`) | terasa do 100, ostakljena do 25, unutra 90 |
| 4 | Ostaje li Ribarska koliba kao šesta kartica uz pet sala Kleti? | 6 kartica dvorana | pet sala (u Kleti) |
| 5 | Mogu li se kapaciteti sala označiti kao potvrđeni? Naziv "Sala Terasa" ili "Terasa"? | Stara 130, Vinoteka 300, Plava 80, Sala Terasa 320, Nova 200, uz oznaku "Primjer" (`potvrdeno: false`) | iste brojke; naziv "Terasa" |
| 6 | Koliko je soba? | "40 soba" (naslovnica, Smještaj, FAQ) | broj soba nije naveden; "do 80 gostiju", sobe od jednokrevetnih do četverokrevetnih |
| 7 | Treba li na stranicu dodati da je Klet zatvorena za Božić, Uskrs i 1. 1.? | pon–ned 8–22 h, bez iznimki | restoran svaki dan 08–22 h, osim Božića, Uskrsa i Nove godine (1. 1.) |
| 8 | Vrijedi li "tijekom svadbi radimo od 7 do 6 sati ujutro"? | FAQ i radno vrijeme u `postavke.json`: 7–6 h | "sve individualno po dogovoru" |
| 9 | Koje je radno vrijeme Konobe Barba? | pon–sub 06:00–23:00, nedjelja zatvoreno (sa stare stranice) | pon–sub 06–21 h, kuhinja 08–14 h; ne radi nedjeljom, praznicima i blagdanima |
| 10 | Vrijede li dodatni brojevi sa stranice? | Klet i 2781-132 i 091 4450-654; Ribarska i 091 4450-659; Uprava 2754-938 | samo Klet 2781-133, Ribarska 2753-393, Barba 2753-947 (ti se slažu sa stranicom) |
| 11 | Postoji li podzemna garaža i je li parkiralište pod nadzorom? | FAQ, Kontakt (`karta.upute`), Smještaj: "parkiralište pod nadzorom i podzemna garaža" | Klet: parking za oko 350 automobila i autobuse; Ribarska oko 40; garaža i nadzor se ne spominju (vidi "Garaža") |
| 12 | Može li tekst o pristupačnosti u FAQ glasiti kao u upitniku? | FAQ "[UNIJETI STVARNI SADRŽAJ]" | "objekti su pogodni za osobe smanjene pokretljivosti" |
| 13 | Može li FAQ o rezervaciji navesti akontaciju i rok promjene broja gostiju? | FAQ "[UNIJETI]… uvjete akontacije potvrditi" | akontacija 1.000 EUR; broj gostiju može se mijenjati do tjedan dana prije |
| 14 | Može li FAQ o piću preuzeti tekst iz upitnika? | FAQ "[UNIJETI] neograničeno domaće piće" | svadbe: neograničena konzumacija pića; proslave: 6 sati od dolaska (popis pića), nakon toga i žestoko piće po potrošnji |
| 15 | Smiju li gosti donijeti vlastitu tortu ili kolače? | FAQ "[UNIJETI] pravilo za vlastite torte" | izravno ne odgovara; za proslave se torta i kolači naručuju posebno, desert (jedan kolač) je u svakom meniju |
| 16 | Može li FAQ o vanjskim izvođačima preuzeti tekst iz upitnika? | FAQ "[UNIJETI]" | vanjske izvođače mogu organizirati, ali to nije uvjet |
| 17 | Poslužuje li se predjelo nedjeljom za stolom ili na švedskom stolu? | "predjelo, juhu i desert poslužujemo za stolom, glavna jela i priloge birate" | oko 30 jela (predjela, prilozi, glavna jela, slastice); s pićem ili bez; djeca od 3 do 10 godina pola cijene |
| 18 | Je li igralište kod Ribarske kolibe ograđeno? | "Ograđeno igralište" | "mali parkić gdje se djeca mogu igrati" |
| 19 | Ostaje li "Od kotla do stola" (siječanj) u "Klet kroz godinu"? Treba li dodati reprizu dočeka? | "Od kotla do stola" na naslovnici | ne spominje ga; dodaje reprizu dočeka |
| 20 | Smiju li se podaci o smještaju dodati na stranicu? | nema ih | check-in od 12 h, check-out do 11 h, plaćanje na licu mjesta, turistička pristojba uključena, obroci uz nadoplatu |
| 21 | Je li najviše 5 fotografija po dvorani u redu? (Nije iz upitnika; ograničenje je od 7. 12. 2026. u panelu i shemi.) | trenutačno najviše 1 fotografija po dvorani | nije navedeno |
| 22 | Možete li odgovoriti na svaki upit unutar jednog radnog dana? (Nije iz upitnika.) | obećanje u obrascu i na Kontaktu | nije uspoređeno |
| 23 | Treba li "svega nadomak Zagreba" glasiti "sve nadomak Zagreba"? (Nije iz upitnika; vidi "Pitanje 8".) | "svega" na Smještaju | nije uspoređeno |
| 24 | Radi li recepcija od 0 do 24 sata? | Smještaj, česta pitanja, Kontakt, podnožje | nije uspoređeno |
| 25 | Tko će pregledati Pravila privatnosti i je li rok čuvanja upita od 12 mjeseci točan? (Nije iz upitnika.) | predložak teksta | nije uspoređeno |
| 26 | Kada stižu fotografije soba, Sale Terase, Nove sale, Izleta i Slastičarnice te zamjene za slabe fotografije? (Nije iz upitnika; popis u `docs/popis-slika.md`.) | prazna mjesta i stare fotografije | nije uspoređeno |

Popis "Uključeno" na Vjenčanjima nije uspoređen stavku po stavku s upitnikom (3.2).
