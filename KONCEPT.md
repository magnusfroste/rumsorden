# Rumsorden – engelska rumsord, åk 4–6

## Mål (en sak per app)
Barnet ska kunna de sex vanligaste engelska rumsorden – *in, on, under, behind, in front of, next to* – och förstå dem både i tal, i skrift och i en bild.

## Målgrupp
Engelska åk 4–6 (10–12 år). Kan läsa korta meningar; appen kräver ingen förförståelse av rumsorden.

## Kärnmekanik (touch först)
Tre nivåer, fem uppgifter var, alltid tre svarsbrickor:
1. **Bilden först:** en ritad scen med en katt och en låda eller ett bord. Frågan "Where is the cat?" läses upp; barnet väljer rätt engelsk fras (*in the box*, *on the box*, *under the table* …).
2. **Orden först:** en engelsk instruktion ("Put the cat under the table.") läses upp och står skriven; barnet väljer den av tre bilder som stämmer. Bilderna ritas av samma funktion som spelplanen.
3. **Luckan:** en mening med ett tomt ord ("The cat is ___ the box.") och tre rumsord som brickor. Här finns ingen bild – barnet måste hålla ordet i minnet.

Allt görs med ett finger. Rätt svar lyser, läses upp och ger en stjärna om det kom på första försöket. Fel svar kostar inget: en vänlig ledtråd, sedan visas rätt svar och spelet går vidare. Ingen timer, inga liv.

## 5-minuterssession
15 uppgifter ≈ 4–6 minuter. Efter varje nivå en pausruta med en liten Kotten (Skolappars jublar.svg), antal stjärnor och en tydlig ▶. Efter sista nivån firar Kotten och barnet kan börja om.

## Belöning barnet kan berätta om
"Jag fick 15 stjärnor och kan säga var katten är – in the box, under the table, behind the box."

## Vad barnet lär
Rumsorden som fasta språkliga uttryck, kopplingen mellan ord, uttal och bild, och att lyssna efter ett enskilt ord i en mening.

## Lgr22 (ordagrant ur Skolverket)
- **EN.4-6.2.8** – "Språkliga företeelser, däribland uttal, ord och fasta språkliga uttryck, grammatiska strukturer samt stavning, i det språk eleverna möter."
- **EN.4-6.1.2** – "Vardagliga situationer, intressen, personer, platser, aktiviteter och händelser."

## Varför det funkar på iPad
En skärm, ingen scroll, stora brickor (≥44 px, 76 px på iPad), allt ritat i kod och därför direktladdat. Rösterna är förinspelade mp3 (Shipholms röst omni) – svenska för förklaringarna och engelska för meningarna – och alla meningar står också skrivna, så appen fungerar i ett tyst klassrum.

## Testplan (mätbara krav)
- Spelbar med bara fingrar: hela sessionen med `Input.dispatchTouchEvent`, alla 15 uppgifter, även felvägen (två fel → rätt svar visas → nästa uppgift).
- 0 px scroll i 1024×768, 768×1024, 390×844 och 1440×900, både före och efter "Spela".
- Alla klickytor ≥44×44 px; text i spelplanen ≥16 px (≥18 px där det ryms).
- Varje talad mening har en mp3-fil; `grep -c speechSynthesis` = 0.
- Frågetexten avslöjar aldrig svaret; exakt en rätt bricka per uppgift (verifieras mot handskrivet facit i `verify.cjs`).
- Kottens hörn (80×80 px uppe till vänster) tomt i start-, spel- och slutläge.
- Kortbild 1200×900 tagen i ett spelmoment.

## Validering
Konceptet prövades mot de tre frågorna: (a) ett barn spelar fem minuter frivilligt – ja, tre korta nivåer med omedelbar återkoppling och stjärnor; (b) träffar ett verkligt kunskapskrav – ja, EN.4-6.2.8 är precis "ord och fasta språkliga uttryck"; (c) teknisk risk – låg, allt är canvas och statiska filer, inga externa resurser. Enda risken var tyst klassrum, och den är hanterad: varje mening står skriven.
