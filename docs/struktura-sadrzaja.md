# Struktura sadržaja

Popis podatkovnih datoteka iz kojih stranica dohvaća sve što posjetitelj vidi. Služi kao podloga za budući urednički panel i chatbot. Sheme (tipovi i obavezna polja) su u `src/content.config.ts`. Datoteka koja ne prolazi shemu ruši build, pa greška u podacima ne može otići na stranicu.

Slike se navode relativnom putanjom do `src/assets/images/...` (iz `src/content/<mapa>/` to je uvijek `../../assets/images/...`). Astro ih pri buildu sam smanjuje i pretvara u AVIF/WebP. Nijedna komponenta ne uvozi fotografiju izravno: svaka slika na stranici dolazi iz podatkovne datoteke, pa se mijenja samo promjenom putanje. Popis svih mjesta za fotografije s preporučenim omjerom, širinom i težinom je u `docs/popis-slika.md`.

Stanje na kraju faze dizajna (1d): `docs/stanje-zavrsetka-dizajna.md`. Nepotvrđeni podaci i TODO-ovi: `docs/napomene-za-kasnije.md`.

**Prije merge-a u main, pusha na GitHub ili puštanja stranice u produkciju:** (1) proći popis PRIJE OBJAVE u `docs/napomene-za-kasnije.md`, (2) provjeriti sadržaj `docs/` (interne bilješke).

## Lokacije, kontakt i radno vrijeme

`src/content/postavke/postavke.json` (jedan zapis, `id: "opce"`)

| Polje | Sadržaj |
|---|---|
| `naziv`, `slogan`, `email`, `telefon`, `mobitel`, `adresa` | opći kontakt |
| `drustveneMreze[]` | `{ naziv, url, ikona, oznaka }`: ikone u podnožju (od 769 px ispod gumba "Pošaljite upit" u prvom stupcu, do 768 px centrirano iznad crte s podacima o obrtu) i schema.org `sameAs`. `ikona` je naziv SVG datoteke sa simbolom u `currentColor` u `src/assets/drustvene/` (npr. `instagram` za `instagram.svg`); boje su iste u obje teme. `oznaka` je aria-label. Nova mreža = SVG datoteka + novi element |
| `tvrtka` | `naziv`, `vlasnica`, `oib`, `pdv`, `iban` (dno podnožja) |
| `lokacije[]` | redom: Klet obitelji Bunčić, Ribarska koliba, Uprava i računovodstvo, Konoba Barba |

Polja svake lokacije:

| Polje | Sadržaj |
|---|---|
| `naziv`, `adresa`, `telefoni[]`, `email` | osnovni podaci. Telefon se upisuje u obliku "+385 1 2753-947" (mobitel "+385 91 4450-654"). Prikaz na cijelom sajtu daje `formatTelefona` u `src/lib/kontakt.ts` (komponenta `Telefon.astro`, NBSP i bez prijeloma), a `tel:` link u E.164 obliku `telHref`. Prvi telefon Kleti je glavni broj (zaglavlje, gumbi, chatbot, obrazac, schema.org) |
| `adresaKarta` | adresa s poštanskim brojem, samo za link na kartu |
| `kartaUrl` | postojeći Google Maps link (Klet); ima prednost pred koordinatama i adresom |
| `radnoVrijeme[]` | retci `{ dani, vrijeme, shema? }`. Prvi redak je glavno radno vrijeme (naslovnica "Dođite nas upoznati", Restoran). `shema` (`dani` na engleskom, `od`, `do`) uvodi redak u schema.org te lokacije (`src/lib/radnoVrijeme.ts`) |
| `oznaka` | `klet`, `ribarska`, `barba`, `uprava`: vrijednost atributa `data-location` na `tel:` linkovima |
| `napomena` | interna bilješka (npr. TODO: potvrditi s vlasnikom) |
| `koordinate` | `[lat, lng]` za kartu |
| `naKontaktu` | `false` = lokacija se prikazuje samo u podnožju (Konoba Barba) |

## Ponuda (stavke izbornika i podstranice)

`src/content/ponuda/*.md`: jedna datoteka po stavci (vjencanja, proslave, smjestaj, izleti-u-prirodi, restoran, catering, slasticarnica, ribarska-koliba).

| Polje | Sadržaj |
|---|---|
| `naslov` | naslov podstranice |
| `nazivIzbornik`, `opisIzbornik` (do 60 znakova) | naziv i podnaslov u izborniku, podnožju i karticama na naslovnici |
| `redoslijed` | interni redoslijed (navigacija ga ne koristi, vidi `navigacija.json`) |
| `seoNaslov` (do 60), `seoOpis` (do 160) | title i meta description. SEO polja ne ulaze u CMS panel |
| `naslovnica`, `naslovnicaAlt` | glavna fotografija (hero, kartica na naslovnici, slika za dijeljenje). Izleti i Slastičarnica je još nemaju: dijele zadanu sliku (`slike.json`, `zadana-og`) |
| `uvod` | uvodni odlomak |
| `galerija[]` | `{ slika, alt }`. Restoran i Catering čitaju točno tri slike redom (vidi `docs/popis-slika.md`); Izleti i Slastičarnica prikazuju galeriju čim ima barem jednu sliku, a dotad okvir TODO-slika; na Proslavama se ne prikazuje |
| tijelo (Markdown ispod `---`) | dodatni tekst stranice (npr. "Dragi mladenci" na Vjenčanjima) |

## Navigacija

`src/content/navigacija/navigacija.json`: jedan izvor za glavnu navigaciju, padajući izbornik "Ponuda", mobilni izbornik i stupac "Stranice" u podnožju (`src/lib/navigacija.ts`).

| Polje | Sadržaj |
|---|---|
| `glavna[]` | `{ tekst, href }` ili `{ tekst, izbornik: true }` (mjesto padajućeg izbornika "Ponuda"): stavke zaglavlja i mobilnog izbornika, redom |
| `stranice[]` | id-jevi iz `ponuda/` redom. Prva stranica zauzima cijeli prvi stupac izbornika; ostale idu redom po tri u stupcu (desktop), u dva stupca (tablet i podnožje, 4 + 3) ili u jednom stupcu (mobitel). Krivi id ruši build |
| `podnozjeDodatno[]` | `{ tekst, href }`: linkovi ispod stranica u podnožju (Novosti i događanja, Ribarska koliba) |

## Tekstovi naslovnice

`src/content/stranice/pocetna.json`

| Polje | Sadržaj |
|---|---|
| `seo` | `naslov` (do 60), `opis` (do 160): title i meta description naslovnice. SEO polja ne ulaze u CMS panel |
| `hero` | `nadnaslov`, `naslov`, `naslovIstaknuto` (kurziv), `podnaslov`, `gumb` (prvi gumb, na Kontakt), `gumbPonuda` (drugi gumb, na kartice ponude) |
| `uvod` | `naslov`, `tekst`, `brojke[]` (`oznaka`, `vrijednost` kao tekst, npr. "1994."), `napomena`. Brojke (Otvoreno od / Soba za goste / Lokacije) čeka vlasnik; iste vrijednosti ponavljaju se i izvan ove datoteke, popis je u `docs/napomene-za-kasnije.md` |
| `godina` ("Klet kroz godinu") | `naslov`, `podnaslov`, `dogadanja[]` (`kada`, `naslov`, `opis`) |
| `priroda` | `naslov`, `tekst`, `poveznica` (`tekst`, `href`) |
| `ponuda` | `naslov` iznad kartica ponude ("Sve što trebate za dan koji se pamti"); same kartice čitaju `nazivIzbornik`, `opisIzbornik` i `naslovnica` iz `ponuda/*.md` |
| `gosti` (blok "Koliko gostiju očekujete?") | `naslov`, `podnaslov`, `tekstGumba`. `naslov` je isti tekst kao `odabir.naslov` u `stranice/vjencanja.json`; zasebno polje jer je blok drukčiji (vlastiti podnaslov i gumb) |
| `novosti` | `naslov` sekcije triju najnovijih objava, `poveznica` (tekst poveznice na /novosti) |
| `dolazak` ("Dođite nas upoznati") | `naslov`, `tekst`, `gumb` |

U kodu namjerno ostaju oznake "Adresa", "Radno vrijeme", "Otvori u Google kartama" i "Broj gostiju", `aria-label`, raspored bento kartica (id-jevi, klase, ikone) i schema.org (naziv, adresa, 1994, 40; vidi popis PRIJE OBJAVE). Granice polja broja gostiju (`min="20" max="650"`) upisane su u `index.astro`.

## Tekstovi stranice Vjenčanja

`src/content/stranice/vjencanja.json`

| Polje | Sadržaj |
|---|---|
| `heroPodnaslov` | podnaslov ispod "Vjenčanja" |
| `heroGumb` | tekst gumba u heru ("Provjerite termin") |
| `ukljuceno` ("Sve za vaš dan, na jednom mjestu") | `naslov`, `skupine[]` (`naslov`, `ikona`, `stavke[]`) |
| `odabir` (klizač "Koliko gostiju očekujete?") | `naslov`, `podnaslov`, `oznakaPrimjer`, `napomenaSpajanje` |
| `galerija` | `naslov` ("Vjenčanja na imanju") |
| `manifest` (tekst preko fotografije) | `naslov`, `naslovIstaknuto` (kurziv) |
| `paketi` (komponenta `Paketi.astro`) | `naslov`, `podnaslov`, `tekstGumba` (gumb na svakom paketu) |
| `recenzije` (komponenta `Recenzije.astro`) | `naslov` |
| `faq` (komponenta `CestaPitanja.astro`) | `naslov` |
| `upit` (obrazac na dnu) | `naslov`, `opis` |

H1 "Vjenčanja" je `naslov`, a uvod i "Dragi mladenci" su `uvod` i tijelo u `ponuda/vjencanja.md`. SEO naslov i opis su u istoj datoteci (`seoNaslov`, `seoOpis`); SEO polja ne ulaze u CMS panel.

## Tekstovi stranice Proslave i svečanosti

`src/content/stranice/proslave.json`

| Polje | Sadržaj |
|---|---|
| `heroNaslov`, `heroNaslovIstaknuto` | H1 "Proslave i *svečanosti*"; `heroNaslovIstaknuto` je u kurzivu |
| `heroGumb` | tekst gumba u uvodu ("Pošaljite upit") |
| `upit` (obrazac na dnu) | `naslov`, `opis` |

**Naziv stranice je na dva mjesta i mijenja se zajedno:** `naslov` u `ponuda/proslave.md` (izbornik, kartice) i `heroNaslov` + `heroNaslovIstaknuto` u `stranice/proslave.json` (H1 s kurzivom).

Uvod, naslovnica i SEO (`seoNaslov`, `seoOpis`; ne ulaze u CMS panel) su u `ponuda/proslave.md`; prigode, vinski blagdani i dvorane u `sekcije/proslave-prigode.json`, `sekcije/vinski-blagdani.json` i `sekcije/proslave-dvorane.json`.

## Tekstovi stranice À la carte restoran

`src/content/stranice/restoran.json`

| Polje | Sadržaj |
|---|---|
| `heroNaslov`, `heroNaslovIstaknuto` | H1 "À la carte *restoran*"; `heroNaslovIstaknuto` je u kurzivu, u novom retku |
| `upit` (obrazac na dnu) | `naslov`, `opis` |

**Naziv stranice je na dva mjesta i mijenja se zajedno:** `naslov` u `ponuda/restoran.md` (izbornik, kartice) i `heroNaslov` + `heroNaslovIstaknuto` u `stranice/restoran.json` (H1 s kurzivom).

Uvod, tijelo, galerija, naslovnica i SEO (ne ulaze u CMS panel) su u `ponuda/restoran.md`; izdvojena jela u `sekcije/restoran-jela.json`, nedjeljni ručak u `sekcije/restoran-nedjeljni-rucak.json`; radno vrijeme u heru iz `postavke.json` (prvi redak Kleti). Potpisi fotografija prostora ("Blagovaonica", "Terasa u zelenilu") namjerno su ostali u kodu (`restoran.astro`, TODO) dok ne stignu fotografije klijenta.

## Tekstovi stranice Smještaj

`src/content/stranice/smjestaj.json`

| Polje | Sadržaj |
|---|---|
| `heroNaslov` | H1 "Ostanite dan duže" |
| `heroPodnaslov` | rečenica ispod H1 ("40 soba na imanju, …"), cijela u jednom polju |
| `heroGumb` | gumb trake za brzi upit ("Provjerite dostupnost") |
| `galerija` | `naslov` ("Oko vas, imanje") |
| `upit` (obrazac na dnu) | `naslov`, `opis` |

**"40 soba" ponavlja se na četiri mjesta i mijenja se zajedno:** `heroPodnaslov` u `stranice/smjestaj.json`, `uvod` i `seoOpis` u `ponuda/smjestaj.md` te brojka "Soba za goste" u `stranice/pocetna.json` (`uvod.brojke`). Broj soba namjerno nije polje u `postavke.json`. Ista vrijednost postoji i izvan sadržaja (meta opis i schema.org naslovnice, SEO naslov Smještaja, FAQ); cijeli popis je u `docs/napomene-za-kasnije.md`.

Uvod, tijelo, galerija, naslovnica i SEO (ne ulaze u CMS panel) su u `ponuda/smjestaj.md`; tipovi soba i galerija soba u `sekcije/smjestaj-sobe.json`, sadržaji soba u `sekcije/smjestaj-sadrzaji.json`. U kodu namjerno ostaju oznake polja brzog upita (Dolazak, Odlazak, Osobe, Sobe), okvir "Fotografije soba" s oznakom "Klijent dostavlja", `aria-label` i vrsta obrasca.

## Tekstovi stranice Catering

`src/content/stranice/catering.json`

| Polje | Sadržaj |
|---|---|
| `heroNaslov`, `heroNaslovIstaknuto` | H1 "Catering *za sve prigode*"; `heroNaslovIstaknuto` je u kurzivu, u novom retku |
| `heroGumb` | gumb u heru ("Zatražite ponudu") |
| `prigode[]` | nazivi prigoda u pomičnoj traci ispod hera, barem jedan; kod sam udvostručuje popis za neprekidno pomicanje |
| `upit` (obrazac na dnu) | `naslov`, `opis` |

**`heroNaslov` ("Catering") isti je kao `naslov` u `ponuda/catering.md`** (izbornik, kartice) i mijenja se zajedno s njim.

Uvod, tijelo, galerija, naslovnica i SEO (ne ulaze u CMS panel) su u `ponuda/catering.md`; "Meni koji slažete s nama" u `sekcije/catering-meni.json`. U kodu namjerno ostaju `aria-label` trake i gumba za pauzu (i tekstovi "Zaustavi/Pokreni pomičnu traku" u skripti), vrijednost obrasca `prigoda="Catering na vašoj lokaciji"` i fotografije po položaju `[buffet, slastice, terasa]` (vidi sljedeću sekciju).

## Tekstovi stranice Ribarska koliba

`src/content/stranice/ribarska-koliba.json`

| Polje | Sadržaj |
|---|---|
| `heroGumb` | prvi gumb u heru ("Rezervirajte stol", poziv na prvi telefon kolibe) |
| `heroGumbKarta` | drugi gumb u heru ("Kako do nas", vodi na kartu) |
| `galerija` | `naslov` ("Terasa uz jezero") |
| `upit` (obrazac na dnu) | `naslov`, `opis` |

H1 "Ribarska koliba" čita `naslov` iz `ponuda/ribarska-koliba.md` (bez dupliranja). Naslov kartice uz kartu čita `naziv` lokacije iz `postavke.json`, kao i adresa, telefoni, radno vrijeme i koordinate.

**Poznato ponavljanje (namjerno ostaje u kodu):** schema.org u `ribarska-koliba.astro` ima upisan naziv "Ribarska koliba Bunčić", vrste kuhinje te ulicu i poštanski broj ("Rugvička ulica 217", "10370"), koji ponavljaju adresu iz `postavke.json`. Promjena adrese u `postavke.json` ne mijenja schema.org; uskladiti ručno (popis PRIJE OBJAVE u `docs/napomene-za-kasnije.md`).

Uvod, tijelo, galerija, naslovnica i SEO (ne ulaze u CMS panel) su u `ponuda/ribarska-koliba.md`; činjenice u `sekcije/ribarska-uvod.json`, kuhinja u `sekcije/ribarska-jela.json`. U kodu namjerno ostaju `aria-label="Lokacija i radno vrijeme"`, plutajući gumb "Nazovite" i vrsta obrasca.

## Tekstovi stranice Kontakt

`src/content/stranice/kontakt.json`

| Polje | Sadržaj |
|---|---|
| `seo` | `naslov` (do 60), `opis` (do 160). SEO polja ne ulaze u CMS panel. `opis` sadrži oznake `{adresa}`, `{telefon}` i `{email}`, koje `kontakt.astro` popunjava iz `postavke.json` (`lokacije[0].adresa`, prvi telefon Kleti preko `formatTelefona`, `email`) |
| `heroNaslov`, `heroPodnaslov` | H1 "Kontakt" i rečenica ispod |
| `upit` | `naslov` ("Pošaljite upit"), `kartice` (`dogadjaj`, `smjestaj`, `opci`): nazivi kartica obrasca; id-jevi i ikone su u kodu |
| `lokacije` | `naslov` ("Gdje smo") |
| `karta` | `upute[]`: retci teksta uz kartu Kleti |

**NE DIRATI:** druga rečenica u `karta.upute` ("Parkiralište pod nadzorom i podzemna garaža na imanju.") nije potvrđena s vlasnikom i premještena je iz koda bez izmjene teksta. JSON ne podržava komentare, pa je napomena ovdje i u sekciji "Garaža" u `docs/napomene-za-kasnije.md`. U CMS panelu polje sakriti dok vlasnik ne potvrdi tekst.

Karta je fiksna: koordinate, adresa i podaci o lokacijama ostaju u `postavke.json`; u `kontakt.json` je samo tekst uz kartu. U kodu namjerno ostaju "Otvori u Google kartama", oznake "vl.", "OIB:", "PDV broj:", "IBAN:", `aria-label="Vrsta upita"`, `prigoda="Vjenčanje"` i raspored kartica lokacija.

## Galerije vezane uz fiksne položaje (otvoreno)

Galerije **Restorana** i **Cateringa** u `ponuda/*.md` vezane su uz tri fiksna položaja: kod čita `galerija[0]`, `[1]` i `[2]` i svaku sliku stavlja na određeno mjesto na stranici (na Restoranu: nedjeljni ručak, Blagovaonica, Terasa u zelenilu). Promjena redoslijeda pomiče slike na druga mjesta, a potpisi ostaju gdje jesu; manje od tri slike ruši stranicu. Raspored tih galerija (broj slika, potpisi, uređivanje u panelu) ostaje otvoren do dolaska fotografija klijenta.

## Dvorane

`src/content/dvorane/dvorane.json`: jedan izvor za kartice, klizač, preglednik slika i budući chatbot.

| Polje | Sadržaj |
|---|---|
| `id`, `naziv`, `opis` | osnovni podaci |
| `kapacitet` | najveći broj gostiju; dvorana "odgovara" ako je broj gostiju ≤ kapacitet. Najveći kapacitet je ujedno gornja granica klizača |
| `oznakaKapaciteta` | npr. "Kapacitet s okruglim stolovima"; bez polja se prikazuje samo "do N osoba" |
| `images[]` | `{ src, alt }`: prva je naslovna. Element bez `src` je placeholder (TODO-slika). Nova fotografija = novi element niza |
| `redoslijed`, `potvrdeno`, `napomena` | redoslijed, oznaka "primjer" i interna bilješka |

## Samostalne sekcije

`src/content/sekcije/*.json`: jedna datoteka po sekciji, uz svaku pripada vlastita komponenta.

| Datoteka | Komponenta / mjesto |
|---|---|
| `smjestaj-sobe.json` | naslov sekcije i popis tipova soba na Smještaju; `galerija[]` = fotografije soba (prazna = okvir "Fotografije soba", s fotografijama galerija ispod sekcije) |
| `smjestaj-sadrzaji.json` | popis sadržaja soba na Smještaju (jednak za sve vrste soba), ispod vrsta soba: `stavke` s `ikona` i `naslov`; `naslov` sekcije je aria-label popisa |
| `za-obitelji.json` | `ZaObitelji.astro`, na Izletima u prirodi |
| `vinski-blagdani.json` | `VinskiBlagdani.astro` ("Ljubav, žene i vino."), na Proslavama i svečanostima između prigoda i dvorana; uklanja se brisanjem importa |
| `restoran-jela.json` | "Iz naše kuhinje" na Restoranu: naslov i izdvojena jela (`stavke`: `naslov` = jelo, `opis`); uvodni tekst je tijelo `ponuda/restoran.md` |
| `restoran-nedjeljni-rucak.json` | traka "Nedjeljni ručak" na Restoranu: `nadnaslov`, `naslov`, `odlomci`, `stavke` (redak s ikonom, npr. sat i termin) |
| `catering-meni.json` | "Meni koji slažete s nama" na Cateringu: stavke s ikonom; tekst lijevo je tijelo `ponuda/catering.md` |
| `proslave-prigode.json` | prigode na Proslavama (ikona, naziv, opis) |
| `proslave-dvorane.json` | naslov i uvod sekcije "Naše dvorane" na Proslavama; ispod su kartice dvorana iz `dvorane.json` (ista komponenta `OdabirDvorane.astro` kao na Vjenčanjima). `prikaziKlizacGostiju`: `true` = klizač "Koliko gostiju" iznad kartica, `false` = samo kartice s preglednikom slika |
| `ribarska-uvod.json` | naslov uvoda i kratke činjenice na Ribarskoj kolibi (`naslov` = mala oznaka s ikonom, `opis` = vrijednost, `oznaka` = oznaka za potvrdu); tekst je tijelo `ponuda/ribarska-koliba.md` |
| `ribarska-jela.json` | kuhinja na Ribarskoj kolibi: naslov, uvod, jela |

Polja: `nadnaslov`, `naslov`, `naslovIstaknuto` (kurziv), `odlomci[]`, `stavke[]` (`ikona`, `naslov`, `opis`, `oznaka`), `slika`, `alt`, `galerija[]` (`slika`, `alt`), `prikaziKlizacGostiju`. Ikona je naziv iz Phosphor Light seta (npr. `clock`, `sun`, `fork-knife`).

Završna točka: tekstovi se prepisuju doslovno prema Matkovim prepravkama; stavka nema točku ako je nije imala u njegovoj verziji (npr. "Fiš paprikaš", "Sablja", "Domjenci i poslovni događaji"), a naslov "Ljubav, žene i vino." je ima jer je dio naslova.

## Pojedinačne fotografije

`src/content/slike/slike.json`: fotografije koje nisu dio nekog drugog unosa (stranice, sekcije, dvorane, novosti). Komponenta ih traži po `id`-u preko `src/lib/slike.ts` (`slika('pocetna-hero')`); nepostojeći id ruši build.

| Polje | Sadržaj |
|---|---|
| `id` | mjesto na stranici: `zadana-og`, `pocetna-hero`, `pocetna-zgrada`, `pocetna-park`, `pocetna-imanje`, `kontakt-procelje`, `vjencanja-stablo`, `vjencanja-vatromet`, `vjencanja-dvorana`, `ribarska-raznjic` |
| `stranica`, `mjesto` | opis za urednika i panel (ne prikazuje se) |
| `slika` | putanja, npr. `../../assets/images/pocetna/klet-zgrada.jpg` |
| `alt` | opis slike |
| `napomena` | interna bilješka (npr. ZAMIJENITI PRIJE LAUNCHA) |

## Dokumenti za preuzimanje

`src/content/dokumenti/dokumenti.json`: jelovnici i brošure. Datoteka je u `public/dokumenti/`, gumb se prikazuje na stranici iz polja `stranica` (`GumbDokument.astro` u heroju Proslava i Vjenčanja; `DokumentiStranice.astro` kao redak s nazivom i gumbom na Restoranu odmah ispod četiri izdvojena jela, a na Ribarskoj kolibi ispod jela u tamnoj traci, svijetla varijanta gumba). Gumb otvara PDF u novoj kartici (`target="_blank"`, `rel="noopener noreferrer"`); PDF se nikad ne ugrađuje. Prikazanu veličinu ("PDF, 10,7 MB") računa `src/lib/dokumenti.ts` iz same datoteke.

| Polje | Sadržaj |
|---|---|
| `id` | jedinstvena oznaka |
| `naziv`, `opis` | naziv dokumenta (u aria-labelu) i kratki opis |
| `putanja` | npr. `/dokumenti/jelovnici-za-svecane-prigode.pdf` |
| `stranica` | id iz `ponuda/` (npr. `proslave`); krivi id ruši build |
| `tekstGumba` | tekst na gumbu, npr. "Preuzmite jelovnike (PDF)"; bez "(PDF)" u tekstu uz gumb piše "PDF, veličina" |
| `velicina` | veličina za evidenciju ("10,7 MB"); build upozorava ako se ne slaže s datotekom |
| `izvor` | izvorna datoteka koju je dostavio klijent (evidencija) |

## Novosti i događanja

`src/content/novosti/*.md`: jedna datoteka po objavi.

| Polje | Sadržaj |
|---|---|
| `naslov`, `datum`, `sazetak` (do 200 znakova) | osnovni podaci |
| `naslovnica`, `naslovnicaAlt` | slika |
| `kategorija` | Vjenčanja, Catering, Događanja ili Blagdani |
| `istaknuto` | istaknuta objava |
| tijelo (Markdown) | tekst objave |

Tekstovi stranica oko objava su u `src/content/stranice/novosti.json`:

| Polje | Sadržaj |
|---|---|
| `seo` | `naslov` (do 60), `opis` (do 160) za `/novosti`. SEO polja ne ulaze u CMS panel; pojedine objave koriste svoj `naslov` (uz dodatak " | Obitelj Bunčić" u kodu) i `sazetak` |
| `heroNaslov`, `heroPodnaslov` | H1 "Novosti i događanja" i rečenica ispod; `heroNaslov` je i tekst poveznice natrag na svakoj objavi |
| `popis` | `naslov` ("Sve objave") |
| `objava` | `gumb` ("Pošaljite upit" ispod objave), `ostaleNaslov` ("Još s imanja") |

**"Novosti i događanja" je na tri mjesta i mijenja se zajedno:** `heroNaslov` u `stranice/novosti.json`, stavka glavne navigacije u `navigacija/navigacija.json` i `novosti.naslov` u `stranice/pocetna.json`.

U kodu namjerno ostaju filteri ("Sve", "Prikaži sve"), poruka za praznu kategoriju, `aria-label`, dodatak " | Obitelj Bunčić" u naslovu objave i schema.org izdavač.

Napomene za CMS panel (shema kolekcije `novosti` ostaje kakva jest):
- `naslovnica` je obavezna: objava bez slike ruši build.
- Kategorije su fiksne (Vjenčanja, Catering, Događanja, Blagdani); nova kategorija traži programera (enum u `src/content.config.ts`).
- `sazetak` ima granicu 200 znakova (služi kao opis u kartici i meta opis); po potrebi se povećava jednom linijom u shemi.
- Naziv datoteke postaje adresa objave (`/novosti/<naziv-datoteke>`).

## Ostalo

| Datoteka | Sadržaj |
|---|---|
| `src/content/paketi/paketi.json` | paketi za vjenčanja: `naziv`, `cijenaOd`, `jedinica`, `istaknuto`, `stavke[]`, `redoslijed`, `potvrdeno` |
| `src/content/recenzije/recenzije.json` | `citat`, `imena`, `datum`, `dvorana`, `potvrdeno` |
| `src/content/faq/faq.json` | `pitanje`, `odgovor`, `redoslijed`, `potvrdeno` |
| `public/dokumenti/` | PDF dokumenti, povezani preko `dokumenti.json`. Stara brošura (do faze 1d) je u `arhiva/dokumenti/brosura-vjencanja.pdf`: zadržana, ne objavljuje se (vidi `docs/napomene-za-kasnije.md`) |

## CMS panel (za kasnije)

- SEO polja (`seo` u `stranice/*.json`, `seoNaslov` i `seoOpis` u `ponuda/*.md`) ne ulaze u CMS panel.
- Pri postavljanju panela odlučiti hoće li vlasnik uređivati podatke iz `postavke.json` (telefoni, radno vrijeme). Koordinate i adresa karte (`koordinate`, `adresaKarta`, `kartaUrl`) ne smiju biti vidljivi u panelu.
- `karta.upute` u `stranice/kontakt.json` sakriti dok vlasnik ne potvrdi tekst o garaži.
- Naziv lokacije u `postavke.json` mora biti skriven ili samo za čitanje: Konoba Barba se u podnožju traži po nazivu (`Podnozje.astro`), a Ribarska koliba na svojoj stranici (`ribarska-koliba.astro`), pa bi preimenovanje srušilo build.
- **Odluka (potvrđeno):** vlasnik u `postavke.json` uređuje samo telefone i radno vrijeme; naziv, adrese, koordinate i pravni podaci (OIB, obrt) nisu vidljivi u panelu.
- **Hosting: Cloudflare** (odluka 30. 11. 2026.; ranije razmatrani Vercel Pro i drugo, Vercel Hobby plan ne smije se koristiti za komercijalnu stranicu). GitHub Pages workflow (`.github/workflows/deploy.yml`) treba revidirati prije objave.
- Prijava u panel: vidi "CMS panel: prijava za vlasnika".
- Polje `potvrdeno` u panelu je skriveno (`widget: hidden`): Matko ga ne mijenja, oznake "Primjer" uklanja programer.

## CMS panel: prototip (grana cms-panel)

Sveltia CMS (konfiguracija kompatibilna s Decapom): `public/admin/index.html` (verzija 0.266.0 zaključana u adresi skripte, `noindex`) i `public/admin/config.yml`. Prototip sadrži samo kolekciju **Novosti**.

**Pokretanje (lokalni način):** pokrenuti dev server, otvoriti `http://localhost:<port>/admin/index.html` u Chromeu ili Edgeu, kliknuti "Work with Local Repository" i odabrati korijen projekta (mapa s `.git`). Panel izravno zapisuje datoteke i ne radi commit; commit se radi ručno. Firefox i Safari ne podržavaju lokalni način.

**Rezultati provjere (30. 11. 2026., na kopiji datoteka u pregledniku, stvarni repozitorij nije diran):**
- Nova objava napravljena u panelu daje ispravan `.md`: polja istim redom kao u postojećim objavama, `datum: 2026-12-01`, slika s relativnom putanjom `../../assets/images/novosti/<datoteka>` (slika se sprema u `src/assets/images/novosti/`), naziv datoteke bez dijakritika ("Probna objava: Čćšđž provjera" -> `probna-objava-ccsdz-provjera.md`). Build s tom objavom prolazi i objava je na `/novosti/<naziv-datoteke>/`. Probna objava je uklonjena.
- Objava bez naslovne fotografije ne može se spremiti ("This field is required"), pa ne može srušiti build.
- Uređivanje postojeće objave mijenja samo uređeno polje; panel dopisuje `istaknuto: false` (zadana vrijednost u shemi) ako ga nema. Tekst objave ostaje nepromijenjen. Navodnici oko teksta s dvotočkom dodaju se automatski.
- **Rizik 1, JSON s nizom na korijenu:** riješen bez promjene formata. Datoteka se u panelu opisuje jednim poljem `list` s `root: true`; nakon spremanja ostaje niz na korijenu. Provjereno na `stranice/novosti.json` i `faq/faq.json`.
- **Rizik 2, skrivena polja:** polja koja nisu u konfiguraciji (npr. `seo`, `napomena`) ostaju sačuvana pri spremanju (`seo` se premješta na kraj objekta, što ne utječe na stranicu). Polje sa skrivenim widgetom (`potvrdeno`, `widget: hidden`) ostaje netaknuto u svim zapisima.
- Panel zapisuje LF prijelome redaka i dvije razmaka uvlake u JSON-u; git ih pri commitu normalizira.
- `/admin/` je dio builda (`dist/admin/`); postojećih 18 stranica ostaje identično.

**Odluke (30. 11. 2026.):**
- **Brisanje:** stvaranje i brisanje stavki dopušteno je samo u kolekciji Novosti. Sve ostale kolekcije (stranice, ponuda, sekcije, dvorane, paketi, recenzije, FAQ) su fiksne datoteke: u panelu isključiti stvaranje i brisanje (`create: false`, `delete: false`), jer bi brisanje srušilo build.
- **Obrisana objava = izgubljena adresa.** Brisanjem objave nestaje i njezina adresa `/novosti/<naziv-datoteke>/`, pa poveznice na nju (društvene mreže, tražilice, poslane poruke) vode na 404. Isto vrijedi ako se promijeni naziv datoteke. Objava se može vratiti iz gita.
- **Jezik:** sučelje panela ostaje na engleskom (`locale: hr` nije podržan u verziji 0.266.0). Nazivi polja (`label`) i pomoćni tekstovi (`hint`) u konfiguraciji pišu se na hrvatskom. Upute za Matka na hrvatskom pripremaju se kad panel bude gotov.
- **Verzija:** ostaje Sveltia 0.266.0. Verzija 5.x provjerava se na kopiji tek kad se panel proširi, prije puštanja.
- **Proširenje panela** radi se kad vlasnik pošalje što želi uređivati; do tada se konfiguracija ne mijenja. Odluke za proširenje su u sljedećoj sekciji.

## CMS panel: odluke za proširenje (30. 11. 2026.)

Stanje 7. 12. 2026. (grana `faza-1-panel`): u panelu su novosti, `stranice/*.json`, `slike.json`, dvorane i dokumenti; shema ima `.max(5)` za slike dvorana i prihvaća samo PDF dokumente. Ostalo s popisa (ponuda, sekcije, postavke, paketi, recenzije, FAQ) nije dodano. Preostale provjere i pitanja: `docs/napomene-za-kasnije.md`, "CMS panel, faza 1" i "Pitanja za Filipa".

**Opća pravila:** sve kolekcije osim Novosti imaju `create: false` i `delete: false`, a svaka datoteka je zasebna stavka (`files:`). Polja koja Matko ne smije uređivati ne navode se u konfiguraciji (čuvaju se pri spremanju): `seo`, `seoNaslov`, `seoOpis`, `napomena`, `id`, `izvor`, `karta.upute`, `ikona`, `oznaka` (sekcije), `prikaziKlizacGostiju`. `potvrdeno` je `widget: hidden`. `alt` je obavezan uz svaku sliku. Nazivi polja i pomoćni tekstovi na hrvatskom.

1. **Dodavanje i brisanje unutar popisa:**
   - DA: FAQ, paketi, recenzije.
   - NE (`allow_add: false`, `allow_remove: false`, `allow_reorder: false`): stavke u sekcijama, popisi u `stranice/*.json` (brojke, "Klet kroz godinu", skupine "Uključeno"), dvorane, lokacije, slike (`slike.json`), galerije Restorana i Cateringa, dokumenti.
   - Prije puštanja provjeriti da raspored paketa, recenzija i FAQ-a izdrži jednu i osam stavki.
   - **Za uputu vlasniku:** recenzije moraju biti stvarne (stvarni gosti, stvarni citati); izmišljene recenzije nisu dopuštene.
2. **Dvorane, slike:** najviše 5 po dvorani (`min: 1, max: 5` u panelu; `src` nije obavezan jer element bez slike prikazuje okvir TODO-slika). Pri proširenju dodati `.max(5)` na `images` u `src/content.config.ts`; HTML svih stranica mora ostati identičan. **Broj 5 potvrditi s vlasnikom.**
3. **Dvorane:** šest fiksnih, nove se ne dodaju. Uređuju se `naziv`, `opis`, `oznakaKapaciteta`, `images`; skriveni su `kapacitet` (određuje klizač gostiju, vidi PRIJE OBJAVE "granice broja gostiju"), `redoslijed`, `id`, `potvrdeno`.
4. **Dokumenti:** Matko smije mijenjati zapise i zamjenjivati PDF-ove (widget `file`, `media_folder: /public/dokumenti`, `public_folder: /dokumenti`); `stranica` samo izbor između Vjenčanja, Proslava, Restorana i Ribarske kolibe (jedine stranice koje prikazuju dokumente). `velicina` (računa se iz datoteke), `izvor` i `id` izvan panela. Dodavanje novih dokumenata odlučuje se kad vlasnik pošalje što ima. Provjeriti: što panel radi pri učitavanju PDF-a istog naziva; PDF koji zapis koristi ne smije se obrisati (build pada, `statSync` u `lib/dokumenti.ts`).
5. **Poveznice na PDF unutar teksta** (ponuda, objave): zasad NE.
6. **Mapa za nove slike:** jedna zajednička, `src/assets/images/uploads/` (Novosti i dalje u `src/assets/images/novosti/`). Putanje u JSON-u i frontmatteru relativne su na datoteku (npr. `../../assets/images/uploads/<datoteka>`).
7. **Ograničenja učitavanja (prijedlog):** slika do 5 MB, PDF do 10 MB, automatsko smanjivanje slika pri učitavanju ako ga 0.266.0 podržava. Izvedivost provjeriti pri proširenju i zapisati ovdje.
8. **Radno vrijeme** (`postavke.json`): Matko mijenja samo tekst; strukturirani dio (`shema`: dani, od, do za schema.org) ostaje izvan panela i usklađuje ga programer. Iz postavki u panelu su samo telefoni i tekst radnog vremena po lokaciji (lokacije bez dodavanja i brisanja; naziv kao naslov zapisa, ne uređuje se). Provjeriti da se polja izvan konfiguracije čuvaju i **unutar elemenata popisa** (adresa, koordinate u lokaciji); prototip je to provjerio samo na vrhu objekta.
9. **Ponuda** (`ponuda/*.md`, svaka datoteka zasebno navedena da galerije mogu imati različita ograničenja): `opisIzbornik` DA (najviše 60 znakova); `nazivIzbornik` i `redoslijed` NE (izvan panela). Galerije Restorana i Cateringa točno 3 (`min: 3, max: 3`, kod čita po položaju).
10. **Najveći broj slika u ostalim galerijama:** 12 (ponuda, `smjestaj-sobe.json`).
11. **Navigacija** (`navigacija.json`) ne ulazi u panel.

## CMS panel: prijava za vlasnika (odluka 30. 11. 2026.)

- Hosting na Cloudflareu; prijava preko **Sveltia CMS Additions** na Cloudflare Workeru.
- Vlasnik je korisnik s ulogom **urednika** i nema GitHub račun; administrator je programer (vlasnik projekta).
- **Prije puštanja:**
  1. Provjeriti podržava li Sveltia 0.266.0 `auth_type: additions`. Ako ne, podignuti Sveltiu na noviju verziju na kopiji (zajedno s provjerom 5.x), uz provjeru da panel i dalje čuva skrivena polja i polja izvan konfiguracije te da je build identičan.
  2. Isprobati prijavu na probnoj kopiji prije stvarne upotrebe.

## Podnožje

`src/content/stranice/podnoznje.json`

| Polje | Sadržaj |
|---|---|
| `opis` | tekst ispod loga ("Obiteljsko imanje … Gostima otvoreno od 1994."); sadrži "1994.", mijenja se zajedno s ostalim mjestima s tom godinom (`docs/napomene-za-kasnije.md`, "Brojke na naslovnici") |
| `gumb` | gumb ispod opisa ("Pošaljite upit", vodi na Kontakt) |

Lokacije, kontakti, radno vrijeme, društvene mreže i pravni podaci u podnožju čitaju se iz `postavke.json`, stupac "Stranice" iz `navigacija.json`. U kodu ostaju naslov "Stranice", oznake "vl.", "OIB", "Uprava:", poveznice "Pravila privatnosti" i "Postavke kolačića" te `aria-label`.

## Naziv i pravni podaci iz postavke.json

- `naziv` ("Obitelj Bunčić") čita se u podnožju (uz logo i u ©), u zaglavlju (uz logo i u mobilnom izborniku) i u `og:site_name` (`Osnovni.astro`). U kodu ostaju `aria-label` "Obitelj Bunčić, početna stranica", podnaslov "Klet, Dugo Selo" u zaglavlju i SEO naslovi koji sadrže naziv.
- Pravila privatnosti: voditelj obrade (`tvrtka.naziv`, `tvrtka.vlasnica`, `tvrtka.oib`, adresa lokacije s `oznaka: "uprava"`) i e-pošta (`email`) čitaju se iz `postavke.json`; pravni tekst ostaje u kodu.

**Poznato ponavljanje (namjerno ostaje u kodu):** popis lokacija u obrascu (`Obrazac.astro`: "Klet obitelji Bunčić, Šaškovečka ulica 182", "Ribarska koliba, Rugvička 217") ponavlja adrese iz `postavke.json` u drukčijem obliku ("Rugvička 217" umjesto "Rugvička ulica 217"). Izvođenje iz postavki promijenilo bi vidljivi tekst, pa se ne dira; promjena adrese u `postavke.json` ne mijenja obrazac.

## Još u komponentama (kandidati za panel)

Tekstovi koji su još zapisani izravno u `.astro` datotekama. Za uređivanje preko panela treba ih prebaciti u podatkovne datoteke:
- potpisi "Blagovaonica" i "Terasa u zelenilu" (Restoran; namjerno, TODO do fotografija);
- schema.org vrijednosti `foundingDate` i `numberOfRooms` (naslovnica) i nazivi i adrese u schema.org (naslovnica, Ribarska koliba; namjerno, popis PRIJE OBJAVE);
- Pravila privatnosti, 404, traka kolačića, chatbot (namjerno, nisu urednički sadržaj).
