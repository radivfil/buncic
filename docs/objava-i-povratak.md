# Objava i povratak: upute

Ovdje su git naredbe i provjere. Redoslijed prve objave na buncic.hr (potvrda vlasnika, spajanje grana, DNS, povratak) je u `docs/plan-objave.md`. **Dok Filip ne odluči o workflowu (plan, korak 3), `main` se ne pusha.**

Stranica se objavljuje sama: svaki `git push` na granu `main` pokreće GitHub Actions („GitHub Pages”), koji za 3 do 5 minuta objavi novu verziju na **https://radivfil.github.io/buncic/**. Push na bilo koju drugu granu ništa ne objavljuje.

Stranica je sada u **preview** načinu (`src/siteMode.mjs`): svaka stranica ima `noindex`, nema sitemapa ni canonicala. Google je ne indeksira.

Važno:
- `git push --force` i `git reset --hard` na `main` nikad se ne koriste.
- Repozitorij je **privatan** (provjereno 30. 11. 2026., `gh repo view`). Interne bilješke (`docs/*`), `Jelovnici/`, `MatkoPrepravke/` i `.docx` namjerno su u `.gitignore` i ostaju samo na ovom računalu. Iznimke u `docs/` su u gitu: ova datoteka (iznimka `!docs/objava-i-povratak.md` u `.gitignore`) te `napomene-za-kasnije.md`, `struktura-sadrzaja.md`, `uputa-cms.md`, `uputa-cms-admin.md`, `seo-izvjesce.md`, `chatbot-uputa-vlasniku.md` i `plan-objave.md` (dodane prisilno, `git add -f`, bez izmjene `.gitignore`).

## 1. Kako objaviti nove izmjene (5 naredbi)

Radi se na zasebnoj grani, a u `main` ide kao jedan commit (squash), da se radna povijest ne objavi.

```
git checkout main; git pull --ff-only origin main      # 1. najnovije stanje
git checkout -b izmjene-2026-11                        # 2. nova radna grana (ime po želji)
git add -A; git commit -m "Opis izmjene"               # 3. raditi i komitati (koliko god puta)
git checkout main; git merge --squash izmjene-2026-11; git commit -m "Opis objave"   # 4. jedan commit na main
git push origin main                                   # 5. objava (običan push)
```

Prije koraka 5 provjeriti da `npm run build` i `npx astro check` prolaze. Objava se prati naredbom `gh run watch`.

Napomena: stara grana `faza-1-sadrzaj` spojena je squashom. Novi rad zato uvijek počinje od `main`, nikad od `faza-1-sadrzaj`.

## 2. Kako sigurno vratiti objavljenu stranicu na prethodno stanje

Povratak se radi **novim commitom** koji poništava izmjenu. Povijest se ne briše.

**a) Poništiti jednu objavu.** Objava faze 1 je commit `ac24681`:

```
git checkout main; git pull --ff-only origin main
git revert ac24681            # SHA objave koju poništavaš; vidi: git log --oneline
git push origin main
```

- Kod squash objave (kao `ac24681`) ide obični `git revert <SHA>`.
- `git revert -m 1 <SHA>` treba samo ako je objava bila pravi spojni commit (`git merge --no-ff`, commit s dva roditelja).

**b) Vratiti cijelu stranicu na stanje prije faze 1** (oznaka `v-prije-objave-faze-1`, poslana na GitHub):

```
git checkout main; git pull --ff-only origin main
git revert --no-edit v-prije-objave-faze-1..main
git push origin main
```

Ovo napravi po jedan commit poništavanja za svaku objavu poslije oznake. Datoteke tada izgledaju točno kao na oznaci.

**NE koristiti** `git reset --hard` + `git push --force` na `main`: briše povijest na GitHubu i može izgubiti tuđe izmjene.

## 3. Kako pregledati stare faze lokalno

Oznake faza (`prije-faze-1`, `prije-faze-1b`, `prije-faze-1c`, `prije-faze-1c-korekcija`, `prije-faze-1d`, `prije-faze-1d-2`, `prije-faze-1d-dio2`, `prije-faze-1d-dio3`) postoje samo na ovom računalu. Sigurnosna kopija cijele povijesti i svih oznaka je u `C:\Users\korisnik\Documents\buncic-arhiva\buncic-faza-1-2026-10-27.bundle`.

```
git status                      # mora biti čisto; ako nije, prvo komitati
git checkout prije-faze-1c      # pregled stare faze (samo za gledanje)
npm run dev                     # otvoriti http://localhost:4321
git checkout main               # povratak na sadašnje stanje
```

Prije svakog `git reset --hard` (lokalno, nikad na `main` koji je objavljen) prvo napraviti sigurnosnu granu:

```
git branch sigurnost-2026-11-01      # sadašnje stanje ostaje sačuvano pod tim imenom
```

Ako se lokalni repozitorij izgubi, povijest se vraća iz arhive:

```
git clone C:\Users\korisnik\Documents\buncic-arhiva\buncic-faza-1-2026-10-27.bundle buncic-arhiva
```

## 4. PRIJE LANSIRANJA na pravoj domeni (buncic.hr)

- [ ] U `src/siteMode.mjs` postaviti `siteMode = 'production'`.
- [ ] Build: provjeriti da samo `404.html` ima `noindex`: `grep -l "noindex" $(find dist -name "*.html")` smije ispisati samo `dist/404.html`.
- [ ] Provjeriti da postoje `dist/sitemap-index.xml` i redak `Sitemap:` u `dist/robots.txt`, te `canonical` i `og:url` na `https://buncic.hr/...`.
- [ ] Hosting na pravoj domeni (bez `base` `/buncic`) i HTTPS.
- [ ] Registrirati domenu u Google Search Consoleu (i Bing Webmaster Tools), poslati sitemap.
- [ ] Preusmjeriti (301) adrese stare stranice (npr. `/HR/koliba`) na nove.
- [ ] Provjeriti sve PDF-ove (otvaraju se, veličina, eventualna kompresija) i sve telefone (`tel:` poveznice zovu točan broj).
- [ ] Riješiti sve oznake „Primjer” / „Potvrditi” / TODO-slika na stranici.
- [ ] Spojiti obrazac upita na stvarno slanje (sada je simulacija).

## 5. Plan sljedećih faza

1. **Vlasnik odobri preview** na https://radivfil.github.io/buncic/ i javi izmjene.
2. **Sadržaj iz koda u podatke**: preostale tekstove iz `.astro` datoteka (naslovi sekcija, obrasci na dnu stranica, SEO naslovnice i Kontakta, podnožje) prebaciti u podatkovne datoteke i ukloniti duple vrijednosti (npr. 1994. i 40 soba na više mjesta).
3. **Panel za uređivanje** nad podatkovnim datotekama u `src/content/`.
4. **Punjenje chatbota** iz iste baze podataka (lokacije, radno vrijeme, dvorane, dokumenti, česta pitanja), bez zasebnog prepisivanja.
