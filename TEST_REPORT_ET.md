# Rental Car – refaktoreerimine ja ühiktestimine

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
