# Plan objave na buncic.hr

Stanje: 7. 12. 2026. Ovo je plan; ništa od navedenog još nije izvedeno. Naredbe za git objavu i povratak su u `docs/objava-i-povratak.md`, a otvorene stavke u `docs/napomene-za-kasnije.md`.

## Pravila

- **Nameservere i MX zapise ne diramo.** Na njima je e-pošta vlasnika. Mijenjaju se samo zapisi za web.
- **Ne pushati `main` prije koraka 3.** `.github/workflows/deploy.yml` pri svakom pushu na `main` sam pokreće objavu na GitHub Pages.
- Bez pisane potvrde Matka nema objave. E-pošta je dovoljna.
- Ako provjera u nekom koraku ne prođe, stati i ne ići dalje.

## Korak 0: uvjeti

Objava ne počinje dok nije riješeno:

- [ ] **Obrazac stvarno šalje upite** (stavka 19). Sada gostu piše "Hvala, upit je zaprimljen", a upit nikamo ne odlazi. U produkciji bi se upiti gubili.
- [ ] Sporni i nepotvrđeni podaci, fotografije i oznake "Primjer" (stavke 1–6, 13 i 16).
- [ ] Pravila privatnosti i kolačići (stavke 8, 14 i 17).
- [ ] Pisani dogovor o hostingu i trošku te sporazum o obradi podataka (stavke 20 i 21).
- [ ] Odluke Filipa: adresa za pregled (pitanje 18), `main` i workflow (19), glavna adresa i DNS (11 i 23).

Chatbot i CMS panel nisu uvjet za objavu same stranice. U produkciji su isključeni dok se posebno ne uključe. Panel je ugovoren, pa ga treba pustiti prije primopredaje.

## Korak 1: pregled na privremenoj adresi

Adresu odlučuje **Filip** (pitanje 18).

| Mogućnost | Prednost | Na što paziti |
|---|---|---|
| Privremena adresa na Cloudflareu, zaštićena pristupom | Isti hosting kao poslije | Traži račun i postavljanje |
| GitHub Pages (`radivfil.github.io/buncic`) | Već je postavljeno | Privatni repozitorij možda traži plaćeni plan; traži push na `main` |
| Zajednički pregled na računalu programera | Ništa se ne objavljuje | Matko ne može sam pregledavati |

Preporuka: Cloudflare, s `siteMode = 'preview'`.

**Provjera:** svaka stranica ima `noindex`, a Matko može otvoriti adresu na mobitelu i računalu.

**Povratak:** ugasiti privremenu adresu. Postojeća stranica buncic.hr nije dirana.

## Korak 2: pisana potvrda Matka

Matku poslati adresu, oznaku verzije (commit) i popis pitanja. Potvrda treba sadržavati:

> Pregledao sam stranicu na adresi [adresa], verzija [commit]. Potvrđujem tekstove, cijene, kapacitete, radno vrijeme, telefone i fotografije te odobravam objavu na buncic.hr.

**Provjera:** e-pošta je spremljena, a datum upisan u napomene. Svaka promjena sadržaja nakon potvrde traži novu potvrdu tog dijela.

## Korak 3: `main` i spajanje grana

Odlučuje **Filip** (pitanje 19).

**Stanje.** Lokalni `main` je na `af4f07c` (squash izdvajanja tekstova) i nije pushan. Grane se nastavljaju jedna na drugu:

`main` (af4f07c) → `cms-panel` → `chatbot` → `faza-1-panel` → `faza-2-seo` → `faza-3-chatbot` → `faza-4-priprema`

Zato `faza-4-priprema` već sadrži sve prethodne faze.

**Upozorenja:**

- Push `main` šalje i `af4f07c` i pokreće objavu na GitHub Pages.
- Ako je `siteMode` tada `production`, GitHub Pages bi dobio kopiju stranice bez `noindex`, koju tražilice smiju indeksirati. Workflow zato treba isključiti ili mu promijeniti okidač **prije** prvog pusha.
- Objavom ne smiju upravljati dva sustava. Kad Cloudflare preuzme objavu, GitHub Pages workflow se više ne koristi.

**Preporučeni redoslijed:**

1. Napraviti sigurnosnu kopiju cijelog repozitorija (`git bundle`, kao u `objava-i-povratak.md`, dio 3).
2. Pregledati faze redom, svaku u odnosu na prethodnu granu: 1, 2, 3, 4.
3. Isključiti GitHub Pages workflow.
4. Spojiti `faza-4-priprema` u `main` jednim squash commitom (`objava-i-povratak.md`, dio 1). Grane ne spajati squashom jednu po jednu: svaka sljedeća sadrži iste izmjene, pa bi nastali sukobi.
5. Pokrenuti provjere, pa tek onda push.

**Provjera prije pusha:**

- `npm run build`, `npm test` i `npx astro check` prolaze;
- sadržaj `main` jednak je grani: `git diff main faza-4-priprema` ne ispisuje ništa;
- `git log --oneline origin/main..main` pokazuje samo očekivane commite.

**Povratak:** prije pusha je promjena samo lokalna. Nakon pusha se poništava novim commitom (`git revert`), nikad s `--force`.

## Korak 4: produkcijska verzija

1. Ako je glavna adresa s www, promijeniti `site` u `astro.config.mjs` i adrese upisane u `src/pages/index.astro` i `src/pages/novosti/[id].astro`.
2. U `src/siteMode.mjs` postaviti `siteMode = 'production'`, na zasebnoj grani i u zasebnom commitu.
3. `PUBLIC_CHATBOT_URL` ostaje prazan, a `panelUProdukciji` ostaje `false`.
4. Postaviti verziju na hosting, još bez domene i sa zaštićenim pristupom.

**Provjera:**

- popis iz `objava-i-povratak.md`, dio 4;
- `dist/admin` ne postoji, a u HTML-u nema `id="chatbot"`;
- na privremenoj adresi rade sve stranice, 404, PDF-ovi i telefonske poveznice;
- probni upit stiže na info@buncic.hr, a potvrda gostu.

Probni production build napravljen je 7. 12. 2026. izvan repozitorija: 18 stranica, bez panela i chatbota, 17 adresa u sitemapu, `noindex` samo na 404.

**Povratak:** vratiti `siteMode = 'preview'` novim commitom.

## Korak 5: DNS, priprema

1. Od Kuhadija dobiti **izvoz svih DNS zapisa**, ne samo web zapisa: A, AAAA, CNAME, MX, TXT (SPF, DKIM, DMARC), SRV, CAA i sve poddomene.
2. Izvoz spremiti izvan repozitorija, s datumom. To je temelj povratka.
3. Zapisati točne sadašnje vrijednosti zapisa za `buncic.hr` i `www`.
4. Potvrditi s Kuhadijem tko mijenja zapise, kada je dostupan i da **stari hosting ostaje uključen**.
5. Popisati adrese stare stranice za preusmjeravanje (pitanje 24).
6. **Dan ranije** spustiti TTL samo na web zapisima koji će se mijenjati, npr. na 300 sekundi. Stara TTL vrijednost mora isteći prije prelaska.

**Otvoreno:** Cloudflare Pages za `buncic.hr` bez www traži Cloudflare nameservere, a njih ne diramo. Uz nepromijenjene nameservere izvediva je varijanta s `www` kao glavnom adresom i preusmjeravanjem s `buncic.hr`, koje mora podržati Kuhada. Odlučiti prije koraka 4 (pitanja 11 i 23).

**Provjera:** izvoz je potpun i spremljen, e-pošta radi u oba smjera, a novi TTL je vidljiv izvana.

**Povratak:** vratiti staru vrijednost TTL-a.

## Korak 6: prelazak

Radnim danom ujutro, kad su Filip i Kuhada dostupni. Ne uoči vikenda ni blagdana.

1. Dodati domenu na hostingu.
2. Kod Kuhadija promijeniti samo dogovorene web zapise.
3. Pričekati da domena i HTTPS prorade.
4. Ukloniti zaštitu pristupa s produkcijske verzije.

**Provjera odmah:** MX zapisi i nameserveri jednaki su izvozu, a e-pošta radi u oba smjera. Ako ne radi, odmah napraviti povratak.

## Korak 7: provjere nakon objave

**Isti dan:**

- [ ] `buncic.hr` i `www.buncic.hr` vode na istu glavnu adresu, s HTTPS-om.
- [ ] Canonical i `og:url` pokazuju na glavnu adresu; nijedna stranica osim 404 nema `noindex`.
- [ ] `robots.txt` i `sitemap-index.xml` se otvaraju; sitemap ima glavnu adresu.
- [ ] Nepostojeća adresa vraća status 404, a ne 200.
- [ ] Probni upit s mobitela i računala stiže vlasniku, a potvrda gostu.
- [ ] Chatbota nema na stranici. Uključuje se tek kad su ispunjeni uvjeti iz napomena, "Chatbot, faza 3", među njima potvrđeno znanje.
- [ ] `/admin/` nije dostupan.
- [ ] Stare adrese preusmjeravaju (301) na nove.
- [ ] Telefoni, karte, PDF-ovi i traka kolačića rade na mobitelu.

**Prvi tjedan:**

- [ ] Vlasništvo potvrđeno u Google Search Consoleu, sitemap poslan.
- [ ] U Search Consoleu nema neočekivanih 404 ni `noindex` stranica.
- [ ] Matko potvrđuje da upiti stižu.
- [ ] TTL vraćen na uobičajenu vrijednost.

## Plan povratka

| Problem | Što napraviti |
|---|---|
| E-pošta ne radi | Usporediti sve zapise s izvozom i vratiti razlike. To ima prednost pred stranicom. |
| Stranica ne radi ili obrazac ne šalje | Vratiti web zapise na stare vrijednosti iz koraka 5. Stara stranica opet radi nakon isteka TTL-a. |
| Greška u novoj verziji, domena radi | Vratiti prethodnu verziju na hostingu, zatim poništiti commit (`objava-i-povratak.md`, dio 2). |
| Pogrešan podatak u tekstu | Ispraviti i objaviti novu verziju, bez povratka na staru stranicu. |

O povratku odlučuje Filip. Predloženi prag: ako se kvar ne riješi u 30 minuta, vraćaju se stari web zapisi.

Stari hosting ne otkazivati dok nova stranica ne radi bez poteškoća barem 30 dana (prijedlog).
