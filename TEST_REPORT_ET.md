# Rental Car – refaktoreerimine, ühiktestimine ja TDD

Artemi Pavljukovski (K-TA-23B)

## Muudatused

- Koodi jaotamine väiksemateks funktsioonideks, selged nimed, konstandid ja kasutamata koodi eemaldamine.
- Sõidukiklassid ning vanusepiirid 18, 21 ja 25; kõrgperiood aprill–oktoober.
- Üle kümne päeva kestva madalhooaja rendi 10% soodustus.
- Juhiloa staaži piirid 1, 2 ja 3 aastat: keeld, 30% lisatasu, kõrgperioodil 15 ühikut päevas.
- Kui väljastuskoht erineb tagastuskohast, lisandub ühekordne 25 ühiku tasu.
- Vorm edastab juhiloa staaži serverile. Tulemus kuvatakse ühe rendiperioodi kogumaksumusena.
- Kuupäevad on UTC-s, mõlemad rendipäevad on arvestatud. Vigased kuupäevad ja sõidukiklassid annavad veateate.

## Tõlgendused

- Päeva baashind võrdub juhi vanusega; üle kümne päeva soodustus rakendub sellele baashinnale, mitte ei kao miinimumhinna tõttu. Nõuded ei kirjelda teisiti soodustuse ja miinimumhinna omavahelist seost.
- Kui rendiperiood kattub kasvõi ühe kõrgperioodi päevaga, kohaldub kogu rendile kõrgperioodi tariif (algse programmi põhimõte, parandatud kuude piiridega).
- Protsentuaalsed lisatasud rakenduvad järjest; fikseeritud 15/päev ja 25 korra kohta lisanduvad hiljem. Näide: 30-aastane, 3 päeva aprillis, juhiluba 1,5 aastat, erinev tagastuskoht: `30 × 3 × 1,15 × 1,30 + 15 × 3 + 25 = 204,55`.
- Säilitatud on õpetaja `price(...)` funktsiooni seitsme argumendiga liides ja `$`-märgiga vastus. Koguhind ümardatakse sentideni.

## Kontroll

```sh
npm ci
TZ=UTC npx jest --coverage --runInBand
npx eslint . --max-warnings 0
node index.js
```

Jest: 48/48 testi läbisid. Õpetaja muutmata `jest.config.js` järgi: statements 100%, branches 100%, functions 100%, lines 100%. ESLint: 0 viga ja 0 hoiatust. Expressi vormi GET ning kehtiv ja kehtetu POST kontrolliti eraldi.

Tulemused on kohaliku käivituse omad; õpetaja PR-i kontrolli tulemust ei ole veel.

## TDD – nädala- ja nädalavahetuse hinnad

Ülesanne kirjeldab paaristööd. Tehniline lahendus on individuaalne, teise õpilase osalust ei väideta; individuaalse töö sobivus vajab õpetaja kinnitust. Lahendus on koostatud AI abiga.

1. Red: lisati 11 eraldi nädalavahetuse testi (`weekendPricing.test.js`). Enne funktsionaalsuse lisamist läbis 1 test ja 10 ebaõnnestusid. Näiteks neljapäevast laupäevani oli tegelik hind 150, oodatud 152,50.
2. Green: lisati laupäevale ja pühapäevale 5% hinnalisa. Kõik 59 testi läbisid; olemasolevate rendiperioodide näidetes uuendati summasid vastavalt päevade arvule, mitte muudele nõuetele.
3. Refactor: nädalavahetuse päevad loetakse täisnädalate ja kuni kuue ülejäänud päeva alusel. Kuupäevad on UTC-s; tulemus ei sõltu serveri ajavööndist. Testid ja katvus jäävad samaks.

Nädalavahetuse 5% kohaldub selle päeva renditasule, kaasa arvatud igapäevased lisatasud ja soodustus. Ühekordset 25 ühiku tagastustasu see ei suurenda. Nädala pikkus ja rendi alguspäev ei muuda nädalavahetuse reeglit.

| Stsenaarium | Oodatud summa |
| --- | ---: |
| E–K, 50-aastane, 3 päeva | $150 |
| N–L, 50-aastane, 3 päeva | $152,50 |
| L–P, 50-aastane, 2 päeva | $105 |
| E–P, 50-aastane, 7 päeva | $355 |
| 11 päeva madalhooajal (2 nädalavahetuse päeva), 30-aastane | $299,70 |
| 3 päeva kõrghooajal (2 nädalavahetuse päeva), staaž 1,5 a, eri tagastuskoht | $210,54 |

Lõplik kohalik kontroll: 2 testifaili, 59/59 testi; statements, branches, functions ja lines kõik 100%. ESLint: 0 viga ja 0 hoiatust. Õpetaja katvuse seadistust ei muudetud.
