# Rumsorden – engelska rumsord

Se på bilden och välj rätt engelskt rumsord – in, on, under, behind, in front of, next to. Tre nivåer: fras till bild, muntlig instruktion till bild och luckan i meningen. Frågorna läses upp, fel kostar inget.

![Rumsorden – engelska rumsord](kort.png)

**Spela:** https://rumsorden.skolappar.org · **På Skolappar:** [skolappar.org/app/rumsorden](https://www.skolappar.org/app/rumsorden) · öppen källkod (MIT)

## Om appen

Rumsorden tränar de sex vanligaste engelska rumsorden i engelska åk 4–6: in, on, under, behind, in front of och next to (Lgr22 EN.4-6.2.8 och EN.4-6.1.2).

Nivå 1 – bilden först: en ritad scen visar en katt och en låda eller ett bord, frågan "Where is the cat?" läses upp och eleven väljer rätt engelsk fras (in the box, on the box, under the table …).
Nivå 2 – orden först: en engelsk instruktion läses upp och står skriven ("Put the cat under the table."), och eleven väljer den av tre bilder som stämmer. Bilderna ritas av samma funktion som spelplanen.
Nivå 3 – luckan: en mening med ett tomt ord ("The cat is ___ the box.") och tre rumsord som brickor; här finns ingen bild, så ordet måste hållas i minnet.

Fem uppgifter per nivå, femton per runda. Stjärna bara vid rätt på första försöket; första felet ger en vänlig ledtråd, andra felet visar rätt bricka med puls och en mening som säger var katten är. Ingen tid, inga liv, ingen inloggning och inga länkar ut.

Alla meningar är förinspelade mp3 med Shipholms röst omni – på svenska för förklaringarna och på engelska för meningarna – och varje mening står också skriven, så appen fungerar i ett tyst klassrum. Rumsorden och kunskapskraven är citerade ordagrant ur Skolverket, Lgr22. Appen ritar allt i kod, laddar inget utifrån och samlar inga uppgifter om barn.

## Läroplanen

Rumsorden följer Lgr22 och tränar det här centrala innehållet:

- **Engelska, åk 4–6 – Kommunikationens innehåll:** Vardagliga situationer, intressen, personer, platser, aktiviteter och händelser. (EN.4-6.1.2)
- **Engelska, åk 4–6 – Lyssna och läsa – reception:** Språkliga företeelser, däribland uttal, ord och fasta språkliga uttryck, grammatiska strukturer samt stavning, i det språk eleverna möter. (EN.4-6.2.8)

## Om Skolappar

Rumsorden är en av apparna på [Skolappar](https://www.skolappar.org) – enkla pedagogiska appar som föräldrar bygger för att göra lärande tillgängligt för alla barn. Apparna följer svensk läroplan (Lgr22), är gratis att använda och är öppen källkod. Rumsorden körs på [Shipholm](https://shipholm.com), som driftar appar på servrar i EU.

## Kör lokalt

Vanlig HTML, CSS och JavaScript utan byggsteg. Servera mappen med valfri webbserver:

```bash
cd public && python3 -m http.server 8080
```

## Bygg en egen app

Koppla din AI-agent (Claude, ChatGPT, Cursor med flera) till `https://www.skolappar.org/mcp`. Agenten får byggguiden, färdiga startmallar, maskoten Kotten och kontrollerna, och den skickar in den färdiga appen för granskning.

Appen kan publiceras var som helst med en publik https-adress. [Shipholm](https://shipholm.com) är gjort för det: agenten publicerar i ett steg, varje push till `main` blir en ny version och appen körs i Europa.

## Licens

Koden är öppen källkod under MIT-licensen – se [LICENSE](LICENSE).
