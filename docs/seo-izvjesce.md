# SEO izvješće, faza 2 (7. 12. 2026.)

Grana `faza-2-seo`. "Prije" je build grane `faza-1-panel`, "poslije" je build ove grane. Mjereno je na gotovom HTML-u svih 18 stranica. Pozicije u tražilici i brzina u pregledniku (Lighthouse) nisu mjerene.

## Sažetak

| Stavka | Prije | Poslije |
|---|---|---|
| Sporni podaci u title, meta opisu, OG i schema.org | na 3 stranice (Početna, Smještaj, Vjenčanja) | nema |
| Isti title na dvije stranice | 1 par (Catering i objava "Catering za sve prigode") | nema |
| Isti meta opis na dvije stranice | nema | nema |
| Točno jedan H1 | 18 od 18 | 18 od 18 |
| `lang="hr"` | 18 od 18 | 18 od 18 |
| `og:image:alt` | 0 od 18 | 18 od 18 |
| Ostala OG polja i `twitter:card` | potpuna (`og:url` samo u produkciji) | isto |
| schema.org, slika i adresa stranice (produkcija) | adresa samo za Klet, bez slika | Klet, Ribarska koliba i sve objave |
| Stranica 404 u produkciji | canonical na `/404/`, bez `noindex` | `noindex`, bez canonicala i `og:url` |
| Slike bez atributa `alt` | 0 | 0 |
| Mrtvi interni linkovi | nema, osim obrasca (`/api/upit`) | isto |

Vidljivi tekst svih stranica je nepromijenjen. Razlike su samo u `<head>` i JSON-LD-u, a na pet objava i u atributu `fetchpriority` glavne fotografije.

## Po stranici

Broj u zagradi je duljina u znakovima. "Isto" znači da polje nije mijenjano. `og:title` i `og:description` uvijek su jednaki titleu i meta opisu. Svaka stranica prije i poslije ima točno jedan H1.

| Stranica | Title prije | Title poslije | Meta opis prije | Meta opis poslije | schema.org |
|---|---|---|---|---|---|
| `/` | Obitelj Bunčić \| Vjenčanja, restoran i smještaj u Dugom Selu (60) | isto | Obiteljsko imanje Bunčić na Martin bregu od 1994. Vjenčanja, proslave, domaća kuhinja, catering i 40 soba usred vinograda, nadomak Zagreba. (139) | Obiteljsko imanje Bunčić na Martin bregu u Dugom Selu. Vjenčanja, proslave, domaća kuhinja, catering i smještaj usred vinograda, nadomak Zagreba. (145) | Restaurant + LodgingBusiness; uklonjeni godina i broj soba |
| `/ponuda/vjencanja/` | Vjenčanja na imanju \| Obitelj Bunčić, Dugo Selo (47) | isto | 151 znak | isto | FAQPage; 3 pitanja prije, 1 poslije |
| `/ponuda/proslave/` | Proslave i svečanosti \| Obitelj Bunčić, Dugo Selo (49) | isto | 144 znaka | isto | nema |
| `/ponuda/restoran/` | À la carte restoran Klet Bunčić \| Dugo Selo (43) | isto | 121 znak | isto | nema (podaci Kleti su na Početnoj) |
| `/ponuda/smjestaj/` | Smještaj na imanju \| 40 soba, Obitelj Bunčić (44) | Smještaj na imanju \| Obitelj Bunčić, Dugo Selo (46) | 40 soba na imanju obitelji Bunčić u Dugom Selu, od jednokrevetnih do četverokrevetnih. TV, klima, vlastita kupaonica, internet, parking i recepcija 0-24. (153) | Smještaj na imanju obitelji Bunčić u Dugom Selu. Sobe od jednokrevetnih do četverokrevetnih s TV-om, klimom i vlastitom kupaonicom, internet i parking. (151) | nema (podaci Kleti su na Početnoj) |
| `/ponuda/catering/` | Catering za sve prigode \| Obitelj Bunčić (40) | Catering na vašoj lokaciji \| Obitelj Bunčić, Dugo Selo (54) | 144 znaka | isto | nema |
| `/ponuda/izleti-u-prirodi/` | Izleti u prirodi \| Obitelj Bunčić, Dugo Selo (44) | isto | 142 znaka | isto | nema |
| `/ponuda/slasticarnica/` | Slastičarnica \| Obitelj Bunčić, Dugo Selo (41) | isto | Slastičarnica obitelji Bunčić u Dugom Selu. Domaće slastice i torte za sve prigode. (83) | Slastičarnica obitelji Bunčić u Dugom Selu. Domaće slastice i torte za vjenčanja, obiteljske proslave i sve druge prigode. (122) | nema |
| `/ponuda/ribarska-koliba/` | Ribarska koliba \| Restoran na jezeru, Dugo Selo (47) | isto | 140 znakova | isto | Restaurant; u produkciji dodane slika i adresa stranice |
| `/kontakt/` | Kontakt \| Obitelj Bunčić, Dugo Selo (35) | isto | 145 znakova | isto | nema |
| `/novosti/` | Novosti i događanja \| Obitelj Bunčić (36) | isto | 89 znakova | isto | nema |
| `/novosti/bozicni-domjenci-2025/` | Božićni domjenci 2025. \| Obitelj Bunčić (39) | isto | sažetak objave (85) | isto | NewsArticle; u produkciji dodane slika i adresa |
| `/novosti/catering-za-sve-prigode/` | Catering za sve prigode \| Obitelj Bunčić (40) | isto | sažetak objave (120) | isto | NewsArticle; isto |
| `/novosti/docek-nove-2026/` | Blještavi doček Nove 2026. u Kleti Bunčić \| Obitelj Bunčić (58) | isto | sažetak objave (84) | isto | NewsArticle; isto |
| `/novosti/nova-prije-nove/` | Nova prije Nove uz band Slobodno vrijeme \| Obitelj Bunčić (57) | isto | sažetak objave (57) | isto | NewsArticle; isto |
| `/novosti/sve-za-vase-vjencanje-na-jednom-mjestu/` | Sve za vaše vjenčanje na jednom mjestu \| Obitelj Bunčić (55) | isto | sažetak objave (111) | isto | NewsArticle; isto |
| `/pravila-privatnosti/` | Pravila privatnosti i kolačići \| Obitelj Bunčić (47) | isto | 93 znaka | isto | nema |
| `/404.html` | Stranica nije pronađena \| Obitelj Bunčić (40) | isto | 47 znakova | isto | nema |

Naslov i opis objave nastaju iz naslova i sažetka koje upisuje vlasnik. Panel dopušta naslov do 100 znakova, pa title dulje objave može prijeći 60 znakova i tražilica ga može skratiti.

## Preview i production

`siteMode` je ostao `preview`. Production je provjeren probnim buildom izvan repozitorija; ništa nije objavljeno.

| | Preview (sada) | Production (probni build) |
|---|---|---|
| Robots meta | `noindex, nofollow, noarchive` na svim stranicama | nema, osim `noindex` na 404 |
| Canonical i `og:url` | namjerno nema | 17 od 17 stranica, na `https://buncic.hr/...` |
| Sitemap | namjerno nema | 17 adresa, svaka jednaka canonicalu; bez 404 i `/admin/` |
| `robots.txt` | `Allow: /`, bez sitemapa | `Allow: /` i adresa sitemapa |

U previewu `robots.txt` namjerno ne zabranjuje pristup: tražilica mora otvoriti stranicu da bi vidjela `noindex`.

## Slike

- Sadržajne fotografije poslužuju se kao AVIF i WebP, uz JPG za stare preglednike, i imaju zadane dimenzije. Najveća AVIF datoteka ima 270 KB.
- Fotografije niže na stranici učitavaju se tek kad zatrebaju (`loading="lazy"`), a fotografije na vrhu odmah.
- Glavna fotografija objave sada ima `fetchpriority="high"`, kao i velike fotografije na vrhu ostalih stranica.
- Pet slika bez dimenzija nalazi se u preglednicima fotografija, koji se otvaraju tek na klik, pa ne pomiču sadržaj stranice.
- Prazan `alt` imaju samo logotip, fotografije na karticama ponude (naziv piše na kartici) i slika u pregledniku dvorana, kojoj opis upisuje skripta.
- Dio izvornih fotografija širok je samo 960 piksela. To rješavaju nove fotografije, ne kod (`docs/popis-slika.md`).

## Sporni podaci

Uklonjeno iz meta opisa, OG-a i schema.org:

- godina 1994. i broj soba (Početna, Smještaj);
- "recepcija 0-24" (Smještaj), jer nije ponovno potvrđena;
- odgovori o trajanju svadbe i broju soba iz strukturiranih podataka čestih pitanja (Vjenčanja).

Kapacitet Ribarske kolibe, garaža, radno vrijeme Konobe Barba i dodatni telefoni ondje se nisu pojavljivali i nisu dodani. U schema.org ostaju glavni telefoni i radno vrijeme Kleti i Ribarske kolibe, koji se slažu s vlasnikovim upitnikom. Rad Kleti na blagdane još je otvoren (pitanje 7).

Vidljivi tekst nije mijenjan. Popis mjesta na kojima se sporni podaci i dalje vide je u `docs/napomene-za-kasnije.md`, "Sporni podaci u vidljivom tekstu".

## Što ostaje za objavu

1. Vlasnik potvrđuje sporne podatke. Nakon toga se godina i broj soba po želji vraćaju u schema.org.
2. Potvrditi konačnu domenu. Canonical i sitemap sada koriste `https://buncic.hr` bez www. Ako domena bude s www, treba promijeniti `site` u `astro.config.mjs` i adrese upisane u schema.org (`index.astro`, `novosti/[id].astro`).
3. Prebaciti `siteMode` u `production` i proći provjere iz `docs/objava-i-povratak.md`.
4. Prijaviti stranicu u Google Search Console (`PUBLIC_GSC_VERIFIKACIJA`) i poslati sitemap.
5. Preusmjeriti (301) adrese stare stranice na nove. Popis starih adresa još ne postoji.
6. Nakon objave provjeriti strukturirane podatke Googleovim alatom Rich Results Test i dijeljenje na Facebooku. Dok je stranica u previewu, slika za dijeljenje pokazuje na buncic.hr, gdje je još nema.
7. Spojiti obrazac: `/api/upit` još ne postoji.
8. Zamijeniti fotografije označene "ZAMIJENITI PRIJE LAUNCHA".

## Za odluku (Filip)

- **Završna kosa crta u internim linkovima.** Linkovi vode na npr. `/kontakt`, a stranica je na `/kontakt/`. Linkovi rade, ali statički hosting obično dodaje jedno preusmjeravanje. Preporuka: uskladiti ih kad se potvrdi hosting.
- **Razina naslova na `/novosti/`.** Iza H1 odmah slijedi H3 istaknute objave. To je sitnica za pristupačnost. Preporuka: riješiti u fazi testiranja.
