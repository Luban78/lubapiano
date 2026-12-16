"use strict";

// LubaPiano 0.1.8.57. All exercise generation, teaching and scoring happens on this device.
const SVG_NS = "http://www.w3.org/2000/svg";
const CELKEM = 20;
const CELKEM_DRZENI = 10;
const CELKEM_OSMIN = 16;
const NAZVY = ["C", "C♯", "D", "D♯", "E", "F", "F♯", "G", "G♯", "A", "B", "H"];
const PRIROZENE = ["C", "D", "E", "F", "G", "A", "H"];
const PRAHA_NOT = {
  treble: [60, 62, 64, 65, 67, 69, 71, 72],  // C4 – C5
  bass: [43, 45, 47, 48, 50, 52, 53, 55],     // G2 – G3
};
// V krátkém landscape pro oba klíče zůstáváme uvnitř osnov.
// C4 a D4 v houslovém klíči by vyžadovaly prostor pod osnovou.
const NOTY_BEZ_POMOCNYCH = {
  treble: [64, 65, 67, 69, 71, 72, 74, 76, 77], // E4 – F5
  bass: [43, 45, 47, 48, 50, 52, 53, 55, 57],   // G2 – A3
};
const BILE = new Set([0, 2, 4, 5, 7, 9, 11]);
const VYSKA_LINKY = 17;
const HORE = 64;
const DOLE = HORE + 4 * VYSKA_LINKY;
// Kapitoly Akademie postupují po malých krocích: orientace v obou klíčích,
// potom pravidelná doba a teprve později délky not, pomlky a skladby.
const LEKCE = [
  {nazev: "První tři noty", noty: [64, 65, 67], rada: "Začneme u spodní linky houslové osnovy. E4 leží na spodní lince, F4 v mezeře nad ní a G4 na druhé lince. Sleduj, jak se hlavička noty posouvá."},
  {nazev: "O dvě výš", noty: [64, 65, 67, 69, 71], rada: "Přidáme A4 a H4. A4 leží ve druhé mezeře, H4 na prostřední lince. Před stiskem se podívej, jestli je hlavička na lince, nebo v mezeře."},
  {nazev: "Horní část osnovy", noty: [64, 65, 67, 69, 71, 72, 74, 76, 77], rada: "Teď přibude C5, D5, E5 a F5. Hledej noty podle jejich polohy, nepočítej pokaždé linky od začátku."},
  {nazev: "Noty pod osnovou", noty: [60, 62, 64, 65, 67, 69, 71, 72], rada: "Poznáš C4 na pomocné lince a D4 těsně pod osnovou? Zamíchej je s notami, které už znáš."},
  {nazev: "První tři basové noty", klic: "bass", noty: [43, 45, 47], rada: "Vítej u basového klíče! Dvě tečky obklopují linku s tónem F3. Dnes začneme dole: G2 leží na spodní lince, A2 v mezeře nad ní a H2 na druhé lince. Všímej si, jestli je hlavička na lince, nebo v mezeře. Nejprve si dej Klid a pak můžeš zkusit Pohyb."},
  {nazev: "Střed basové osnovy", klic: "bass", noty: [43, 45, 47, 48, 50], rada: "Znáš G2, A2 a H2. Přidáme C3 ve druhé mezeře a D3 na prostřední, třetí lince basové osnovy. Před každým tónem si v duchu řekni „linka, nebo mezera?“ a pak zahraj. Nejdřív pomalu, bez spěchu."},
  {nazev: "Celá basová osnova", klic: "bass", noty: [43, 45, 47, 48, 50, 52, 53, 55, 57], rada: "Teď už přečteme celou basovou osnovu. E3 je ve třetí mezeře, F3 na čtvrté lince mezi dvěma tečkami basového klíče, G3 ve čtvrté mezeře a A3 na horní lince. F3 je tvůj nový orientační bod: poznávej noty podle něj, nepočítej stále odspodu."},
  {nazev: "Noty pod basovou osnovou", klic: "bass", noty: [36, 38, 40, 41, 43, 45, 47, 48, 50], rada: "Teď se vydáme pod spodní linku. F2 je v mezeře pod osnovou, E2 na první pomocné lince, D2 v mezeře pod ní a C2 na druhé pomocné lince. Nejdřív si všimni pomocných linek a teprve potom zvol klávesu. V klidném režimu máš na čtení tolik času, kolik potřebuješ."},
  {nazev: "Nejdřív poznej klíč", klic: "both", noty: [43, 45, 47, 64, 65, 67], notyKlice: {treble: [64, 65, 67], bass: [43, 45, 47]}, rada: "Teď poprvé propojíme oba klíče. Vidíš dvě osnovy, ale v každém kroku čteš jen jednu notu. Nejdřív se podívej, jestli je nota v houslovém, nebo basovém klíči. V houslovém poznávej E4, F4 a G4, v basovém G2, A2 a H2. Teprve potom zahraj. Začni v režimu Klid."},
  {nazev: "Přepínej bez počítání", klic: "both", noty: [43, 45, 47, 48, 50, 64, 65, 67, 69, 71], notyKlice: {treble: [64, 65, 67, 69, 71], bass: [43, 45, 47, 48, 50]}, rada: "Přidáme další dvě známé noty v každém klíči. V houslovém čteš E4 až H4, v basovém G2 až D3. Při každém střídání si nejprve uvědom, která osnova právě hraje. Pak hledej polohu hlavičky a snaž se reagovat bez odpočítávání linek."},
  {nazev: "Obě osnovy odspodu nahoru", klic: "both", noty: [43, 45, 47, 48, 50, 52, 53, 55, 57, 64, 65, 67, 69, 71, 72, 74, 76, 77], notyKlice: {treble: [64, 65, 67, 69, 71, 72, 74, 76, 77], bass: [43, 45, 47, 48, 50, 52, 53, 55, 57]}, rada: "Teď se může objevit jakákoli nota uvnitř houslové nebo basové osnovy. Houslový klíč se opírá o G4 na druhé lince, basový o F3 na čtvrté lince mezi tečkami. Všímej si těchto orientačních bodů a najdi nejbližší známou notu. Začni pomalu; rychlost přijde s jistotou."},
  {nazev: "První pravidelná doba", typ: "pulse", krok: "pulse-intro", klic: "treble", noty: [64], rada: "Nejdřív si poslechni čtyři stejně vzdálené kliky. Při 60 dobách/min mezi dvěma kliky uplyne přesně jedna sekunda. Po stisknutí Zkusit počítej 4–3–2–1 s metronomem. Na DALŠÍ klik se rozsvítí HRAJ, první nota a první kolečko: tehdy stiskni libovolnou klávesu. Nehraj na číslo 1 v odpočtu. Na první herní klik řekni RAZ, na další DVA, TŘI, ČTYŘI. Pak pokračuj na každý klik a mezi údery klávesu uvolni. V tréninku kolem aktivního kolečka ubývá kruh: až zmizí, zazní další klik a stiskneš další dobu. Ve zkoušce kruh ani časové zvýraznění není. V tréninku je časové okno širší. Pokud první úder nestihneš, nic znovu neodpočítáváme: pokračuj na druhou nebo další dobu. Vynechaný úder se označí, ale rytmus běží dál. Ve zkoušce se počítá všech dvacet úderů; dvě bezchybné zkoušky odemknou původní lekci Co je doba?"},
  {nazev: "Co je doba?", typ: "pulse", klic: "treble", noty: [64], rada: "Počítej nahlas RAZ, DVA, TŘI, ČTYŘI a každé slovo patří na jeden úder. Hudba má pravidelný tep – dobu. Poslechni si čtyři údery a vnímej stejné rozestupy. Pak hraj libovolnou klávesu přesně na každý další úder. Neřeš, kterou notu hraješ; dnes se učíme čas. Při zkoušení sleduj velký kruhový odpočet 4, 3, 2, 1. Hned po jedničce, zároveň s prvním úderem metronomu, stiskni klávesu. Žádné další čekání! V tréninku kruh ukazuje čas do dalšího úderu. Ve zkoušce časové zvýraznění zmizí. Následuje dvacet hodnocených úderů. Dvě bezchybné zkoušky odemknou další lekci."},
  {nazev: "Čtvrťová nota", typ: "duration", krok: "quarter-only", klic: "treble", noty: [64], rada: "Čtvrťová trvá JEDNU pravidelnou dobu. RAZ je její začátek, DVA začátek další doby: klávesu drž od RAZ až do DVA. Slova sama rychlost neurčují — tu udává tempo. Při 60 dobách/min trvá čtvrťová 1 sekundu, při 40 dobách/min 1,5 sekundy. Poslechni si ukázku, sleduj délkovou linku i velké pevné číslo 1 a teprve až budeš připravený, zkus držet klávesu. Hodnotíme délku, ne čas začátku. Oranžový konec linky = zvedni prst. Následující notu zahraj až na její tik. Je-li nota poslední v souvislé řadě, pusť ji na konci."},
  {nazev: "Půlová nota", typ: "duration", krok: "half-only", klic: "treble", noty: [64], rada: "Půlová má prázdnou hlavičku s nožičkou a trvá DVĚ doby. Počítej s pravidelným tepem RAZ–DVA; pusť teprve tam, kde by začalo TŘI. Nad linkou jsou dvě VELKÁ PEVNÁ čísla 1 a 2: při držení postupně svítí, ale nikam necestují. Linka ukazuje celou půlovou. Při 60 dobách/min ji drž dvě sekundy, při pomalejším tempu déle. Poslechni ukázku a začni, až budeš připravený. Nehodnotíme přesný okamžik stisku. Oranžový konec linky = zvedni prst. Následující notu zahraj až na její tik. Je-li nota poslední v souvislé řadě, pusť ji na konci."},
  {nazev: "Celá nota", typ: "duration", krok: "whole-only", klic: "treble", noty: [64], rada: "Celá nota nemá nožičku a trvá ČTYŘI pravidelné doby. S každým úderem počítej RAZ–DVA–TŘI–ČTYŘI, ale pusť až na začátku dalšího RAZ. Při 60 dobách/min jsou to čtyři sekundy; při 40 dobách/min šest sekund. Čtyři velká čísla zůstávají na svém místě a postupně se rozsvěcují, tři značky dělí celou linku na čtyři části. Poslechni ukázku, začni kdykoli a uvolni klávesu na konci celé linky. Oranžový konec linky = zvedni prst. Následující notu zahraj až na její tik. Je-li nota poslední v souvislé řadě, pusť ji na konci."},
  {nazev: "Střídej čtvrťovou a půlovou", typ: "duration", krok: "mix-quarter-half", klic: "treble", noty: [64], rada: "Čtvrťovou drž jednu dobu a půlovou dvě. U čtvrťové si představ RAZ→DVA, u půlové RAZ–DVA→TŘI. Slova vyslovuj rovnoměrně podle rozsvěcených pevných čísel dob — bez pravidelného tepu počítání nestačí. Nejprve si přečti hlavičku a nožičku, potom kdykoli stiskni. Ve cvičení se délky střídají předvídatelně, ve zkoušce náhodně. Linka vždy ukáže, kdy pustit. Oranžový konec linky = zvedni prst. Následující notu zahraj až na její tik. Je-li nota poslední v souvislé řadě, pusť ji na konci."},
  {nazev: "Střídej všechny tři délky", typ: "duration", krok: "mix-all", klic: "treble", noty: [64], rada: "Tři délky, jeden pravidelný tep: čtvrťová RAZ→DVA (1 doba), půlová RAZ–DVA→TŘI (2 doby), celá RAZ–DVA–TŘI–ČTYŘI→další RAZ (4 doby). Nahlas počítej jen spolu s postupně rozsvěcenými čísly dob, ne libovolně rychle. Podle hlavičky a nožičky poznej délku, potom stiskni, až budeš připravený. Linka ukazuje celou notu; zkouška délky promíchá. Oranžový konec linky = zvedni prst. Následující notu zahraj až na její tik. Je-li nota poslední v souvislé řadě, pusť ji na konci."},
  {nazev: "Osminová v klidu", typ: "duration", krok: "eighth-hold", klic: "treble", noty: [64], rada: "Osminová je POLOVINA čtvrťové. Představ si pravidelný úder RAZ a další DVA; ‚A‘ leží přesně uprostřed mezi nimi. Osminovou drž od RAZ do A, tedy půl jedné doby. Při 60 dobách/min je to 0,5 s (500 ms), při 40 dobách/min 0,75 s. Nezáleží na rychlosti mluvení: sleduj dvě pevná místa RAZ a A a linku, která ukazuje polovinu doby. Začni kdykoli, bez odpočtu a bez známkování začátku. Oranžový konec linky = zvedni prst. Následující notu zahraj až na její tik. Je-li nota poslední v souvislé řadě, pusť ji na konci."},
  {nazev: "Střídej osminovou a čtvrťovou", typ: "duration", krok: "mix-eighth-quarter", klic: "treble", noty: [64], rada: "Dvě délky poznáš podle praporku. ♪ Osminová = půl doby: od RAZ do A, linka skončí v polovině jedné doby. ♩ Čtvrťová = jedna celá doba: od RAZ až do dalšího DVA, linka se naplní celá. Nad linkou svítí velká pevná čísla či slabiky. Slova RAZ–A jsou dvě poloviny JEDNÉ doby, ne dvě doby. Při 60 dobách/min jde o 0,5 s a 1 s; pomalejší tempo vše prodlouží. Nejdřív přečti notu a začni kdykoli. Ve zkoušce se pořadí promíchá. Oranžový konec linky = zvedni prst. Následující notu zahraj až na její tik. Je-li nota poslední v souvislé řadě, pusť ji na konci."},
  {nazev: "Střídej všechny čtyři délky", typ: "duration", krok: "mix-four", klic: "treble", noty: [64], rada: "Čtyři délky v jednom tempu: ♪ osminová = ½ doby (RAZ→A), ♩ čtvrťová = 1 doba (RAZ→DVA), 𝅗𝅥 půlová = 2 doby (RAZ–DVA→TŘI), 𝅝 celá = 4 doby (RAZ–DVA–TŘI–ČTYŘI→nové RAZ). Jednotlivé slabiky bez pravidelného tepu nestačí: pevná zvýrazněná čísla ukazují každou dobu a linka celkovou délku noty. Začni, až budeš připravený; u známých lekcí se kdykoli můžeš vrátit k opakování. Oranžový konec linky = zvedni prst. Následující notu zahraj až na její tik. Je-li nota poslední v souvislé řadě, pusť ji na konci."},
  {nazev: "Osminová v rytmu", typ: "pulse", krok: "eighth-only", klic: "treble", noty: [64], rada: "Teď už znáš osminovou i všechny čtyři délky z klidných lekcí. Při této závěrečné rytmické výzvě hraj DVĚ osminové na jednu dobu: ‚RAZ‘ s úderem metronomu a ‚A‘ přesně v půlce do dalšího úderu ‚DVA‘. Jedno kolečko 1–4 tedy znamená jednu DOBU, ne jednu notu. Poslechni si ukázku; po kruhovém odpočtu 4, 3, 2, 1 začni hned na prvním úderu. Hodnotíme čas stisku, nikoli délku držení. V tréninku se časová linka naplní za jednu dobu: začátek = RAZ, prostřední značka = A, konec = DVA. Ve zkoušce linka i časové zvýraznění zmizí; řiď se metronomem. Kdykoli se můžeš vrátit k lekci 19 a procvičit osminové bez spěchu."},
  {nazev: "Šestnáctinová v klidu", typ: "duration", krok: "sixteenth-hold", klic: "treble", noty: [64], rada: "Šestnáctinová má DVA praporky a trvá ČTVRTINU jedné doby. Čtyři takové noty by se vešly mezi dva údery RAZ a DVA. Na lince sleduj jen první čtvrtinu doby: od RAZ k značce ¼. Při 40 dobách/min trvá 375 ms, při 60 dobách/min 250 ms. Nejprve si několikrát poslechni ukázku, potom stiskni, až budeš připravený. Pomalá výuka je v nastavení. Nejde o rychlost čtení, trénujeme jen délku jediného tónu. ❤️ Oranžový konec linky = zvedni prst. Následující notu zahraj až na její tik. Je-li nota poslední v souvislé řadě, pusť ji na konci. Pro orientaci: dvaatřicetinová má TŘI praporky a trvá osminu doby. Její přesné hraní i rychlé kombinace jsou v Bonusových výzvách."},
  {nazev: "Osminová a šestnáctinová", typ: "duration", nepovinna: true, krok: "mix-eighth-sixteenth", klic: "treble", noty: [64], rada: "Dnes střídáme dvě krátké hodnoty. Osminová ♪ má JEDEN praporek a vydrží ½ doby (RAZ→A). Šestnáctinová ♬ má DVA praporky a vydrží ¼ doby (RAZ→¼). Neříkej slabiky rychleji: obě délky se řídí stejným pravidelným tempem. Nejprve poznej počet praporků, pak klávesu stiskni kdykoli a pusť na konci linky. V procvičování se noty střídají pravidelně, ve zkoušce náhodně. Oranžový konec linky = zvedni prst. Následující notu zahraj až na její tik. Je-li nota poslední v souvislé řadě, pusť ji na konci."},
  {nazev: "Střídej pět délek", typ: "duration", nepovinna: true, krok: "mix-five", klic: "treble", noty: [64], rada: "Teď spolu poznáváme pět délek, které už znáš: šestnáctinová ¼, osminová ½, čtvrťová 1, půlová 2 a celá 4 doby. Dva praporky = ¼, jeden praporek = ½, plná hlavička s nožičkou = 1, prázdná hlavička s nožičkou = 2 a prázdná bez nožičky = 4. Nejdřív čti tvar noty a potom drž klávesu podle stejné linky a metronomu jako dřív. Máš času dost, první stisk sám spustí odměřování. Oranžový konec linky = zvedni prst. Následující notu zahraj až na její tik. Je-li nota poslední v souvislé řadě, pusť ji na konci."},
  {nazev: "Dvaatřicetinová v klidu", typ: "duration", nepovinna: true, krok: "thirtysecond-hold", klic: "treble", noty: [64], rada: "Dvaatřicetinová má TŘI praporky a vydrží jen OSMINU jedné doby (⅛). To jsou dvě dvaatřicetinové během jedné šestnáctinové! Při tempu 20 dob/min trvá 375 ms; při 40 dob/min 187,5 ms a při 60 dob/min 125 ms. Není žádné tajné rychlejší tempo: společné tempo celé rytmické výuky zvolíš v nastavení a zůstane i pro zkoušku. Začni, až budeš připravený. První tik je začátek RAZ, konec linky je ⅛. Učíme se jednu notu, ne závodíme. Oranžový konec linky = zvedni prst. Následující notu zahraj až na její tik. Je-li nota poslední v souvislé řadě, pusť ji na konci."},
  {nazev: "Krátké hodnoty vedle sebe", typ: "duration", nepovinna: true, krok: "mix-short-three", klic: "treble", noty: [64], rada: "Podle počtu praporků poznáš délku: ♪ jeden = osminová ½ doby, ♬ dva = šestnáctinová ¼ doby, tři praporky = dvaatřicetinová ⅛ doby. Celá doba má pořád stejnou délku; nerozhoduje, jak rychle vyslovíš RAZ. Nejdřív si všimni, jestli má nota jeden, dva nebo tři praporky, potom kdykoli zahraj a pusť na konci linky. Je to stejné tempo jako u předchozích not; kdykoli ho můžeš pro všechny lekce změnit v nastavení. Oranžový konec linky = zvedni prst. Následující notu zahraj až na její tik. Je-li nota poslední v souvislé řadě, pusť ji na konci."},
  {nazev: "Všechny délky not", typ: "duration", nepovinna: true, krok: "mix-six", klic: "treble", noty: [64], rada: "Šest známých délek v jedné lekci: dvaatřicetinová ⅛, šestnáctinová ¼, osminová ½, čtvrťová 1, půlová 2 a celá 4 doby. Všímej si tří, dvou či jednoho praporku, plné nebo prázdné hlavičky a nožičky. Před každou notou máš času dost. Vše měří stejná linka a metronom, stejně rychlý jako u čtvrťové a půlové. Ve zkoušce zůstane stejné nastavení. Nespěchej, cílem je bezpečně číst délky. Oranžový konec linky = zvedni prst. Následující notu zahraj až na její tik. Je-li nota poslední v souvislé řadě, pusť ji na konci."},
  {nazev: "Rytmus v pohybu I", typ: "duration", nepovinna: true, krok: "pulse-basic", klic: "treble", noty: [64], rada: "Tři kroky, vždy nová melodie C4–G4 ze čtvrťových a půlových not. 1. Čtení v klidu: stiskni Zkusit, přečti správný tón, bez metronomu a bez poslechu. 2. Tóny a rytmus: můžeš si melodii poslechnout, potom Zkusit. Hraj správný tón na tik, délku držení zatím nehodnotíme. 3. Rytmus a délky: poslech je volitelný, Na osnově je TYRKYSOVÁ ČÁRA: zahraj správný tón u ní a drž podle časové linky. Čtvrťová jedna doba, půlová dvě. Oranžová zóna v tréninku znamená zvedni prst, další stisk až na tik. Nový pokus přinese novou melodii; tlačítkem Zopakovat melodii si můžeš cíleně procvičit stejnou. Ve zkoušce dostaneš novou melodii bez poslechu a časové linky; hodnotíme tón, nástup a uvolnění. Dvě bezchybné zkoušky odemknou další lekci."},
  {nazev: "Rytmus v pohybu II", typ: "duration", nepovinna: true, krok: "pulse-extended", klic: "treble", noty: [64], rada: "Přidáme i 𝅝 celou notu na čtyři doby. ♩ jedna, 𝅗𝅥 dvě, 𝅝 čtyři. U celé počítej RAZ–DVA–TŘI–ČTYŘI a pusť až na příští RAZ. První nota přijíždí k tyrkysové čáře už během 4–3–2–1; následující vidíš napravo. Pod notami najdeš pomocnou linku, která ukazuje délku právě znějící noty podle metronomu. Sleduj malou značku nad středem hlavičky a pokyn HRAJ, ne její první dotyk s čárou. Tlačítkem 📏 Skrýt / Ukázat ji můžeš kdykoli přepnout. Ve zkoušce se pomocná linka, časované pokyny a zvýraznění vypnou automaticky; noty dále přijíždějí k pevné čáře. ❤️ Oranžový konec linky = zvedni prst. Následující notu zahraj až na její tik. Je-li nota poslední v souvislé řadě, pusť ji na konci."},
  // Další lekce jsou viditelné jako osnova výuky, ale zatím nepřístupné.
  // Každou skutečně spustíme až s vlastním nástrojem, učitelem a testy.
  {nazev: "Základní pomlky", typ: "duration", krok: "rests-basic", klic: "treble", noty: [64], rada: "I ticho má délku. Čtvrťová pomlka: jednu dobu nehraj. Půlová: dvě doby (obdélník leží na prostřední lince). Celá: v našem 4/4 taktu čtyři doby (obdélník visí pod druhou linkou shora). Metronom stále tiká. Před pomlkou uvolni klávesu. Hraj libovolný tón, sleduj délky a počítej RAZ–DVA–TŘI–ČTYŘI. Nejprve čtvrťové pomlky, poté všechny tři druhy s nápovědou, potom nápověda pouze první dvě doby a nakonec bez ní. Ve zkouškách jsou náhodné takty bez nápovědy."},
  {nazev: "Noty s tečkou", typ: "duration", krok: "dotted-hold", klic: "treble", noty: [64], rada: "Tečka za notou prodlužuje její délku o polovinu původní hodnoty. Půlová s tečkou = 2 + 1 = 3 doby. Čtvrťová s tečkou = 1 + ½ = 1½ doby. Osminová s tečkou = ½ + ¼ = ¾ doby. Nejprve si notu prohlédni a poslechni. Stiskni klávesu, až budeš připravený; teprve tím začíná měření. Drž podle linky a pravidelných úderů. Po uvolnění další nota počká na tvůj stisk. V tréninku se nejprve opakují stejné hodnoty, ve zkoušce se pořadí promíchá a linka zmizí. Žádné hraní v pohybu, učíme se jen délku."},
  {nazev: "Vázání not", typ: "duration", krok: "tie-hold", klic: "treble", noty: [64], rada: "Ligatura je oblouček spojující dvě noty stejné výšky. Jejich délky se sčítají: dvě čtvrťové = 2 doby, půlová a čtvrťová = 3 doby, čtvrťová a osminová = 1½ doby. Stiskni klávesu jen jednou, u druhé noty prst nezvedej! Pusť až na konci součtu obou délek. Oblouček mezi různými tóny může znamenat legato, to se naučíme později. Nejprve poslech a držení v klidu s linkou, potom dvě zkoušky bez linky. Začínáš vlastním stiskem."},
  {nazev: "Trioly", nepovinna: true, typ: "pulse", krok: "triplet-only", klic: "treble", noty: [64], rada: "Tři rovnoměrné tóny na jednu dobu. První na hlavní tik, další dva rovnoměrně mezi tiky. Počítej TRI–O–LA. Procvičíme čtyři trojice, bez měření délky držení. Ve zkoušce zmizí linka i zvýraznění. Vizuální výklad můžeš kdykoli otevřít znovu."},
  {nazev: "Takt 2/4, 3/4 a 4/4", typ: "theory", krok: "meter-quarter", klic: "treble", noty: [64], rada: "Horní číslo říká, kolik dob je v taktu. Dolní 4 znamená, že jedna doba má hodnotu čtvrťové noty. Taktová čára odděluje takty. První doba bývá výraznější. Počítej RAZ–dva, RAZ–dva–tři nebo RAZ–dva–tři–čtyři. Při stejném tempu trvá čtvrťová ve všech třech taktech stejně dlouho. Prohlédni si a poslechni jednotlivé takty. Zkus dobrovolný obrázkový kvíz. Až jim porozumíš, pokračuj dál. Takty budeme používat v melodiích."},
  {nazev: "Takt 6/8", typ: "theory", krok: "meter-compound", noty: [64], rada: "Šest osmin v taktu tvoří obvykle dvě hlavní doby po třech osminách. Každá hlavní doba má hodnotu čtvrťové s tečkou. Poslechni si rozdíl mezi 3/4 a 6/8: stejných šest osmin, jiné seskupení a důrazy."},
  {nazev: "Krátké pomlky", typ: "theory", krok:"short-rest-theory", noty: [64], rada: "Osminová, šestnáctinová a dvaatřicetinová pomlka mají stejnou délku jako odpovídající nota. V hudbě znamenají ticho. Stačí je poznat; povinné izolované zkoušky nebudou."},
  {nazev: "Závěrečná výzva: délky a rytmus", typ:"duration", nepovinna: true, krok:"rhythm-final", klic:"treble", noty:[60,62,64,65,67], rada:"Zahraj krátkou novou melodii z osmi čtyřdobých taktů v rozsahu C4–G4. Celé, půlové, čtvrťové, osminové, šestnáctinové, tečky, jednoduché ligatury a běžné pomlky. V tréninku si melodii poslechni; ve dvou zkouškách hraj bez pomocné linky. Tempo si nastav podle sebe."},
  {nazev:"Křížky – čtení zvýšených tónů", krok:"sharp-reading", klic:"treble", noty:[60,61,62,63,64,65,66,67,68,69,70,71], rada:"Křížek ♯ před notou zvýší tón o jeden půltón. Hlavička zůstane na stejné lince nebo ve stejné mezeře jako původní nota. C → Cis, D → Dis, F → Fis, G → Gis, A → Ais. Všechny tyto tóny leží na černých klávesách. Pozor: Eis a His leží na bílých klávesách; těm se budeme věnovat později. Dnes čteme samostatné noty mimo takty, takže každý symbol hodnotíme nezávisle. Nejdřív si všimni polohy hlavičky, potom křížku a zahraj klávesu. V klidu máš dost času; délku držení neměříme. Dvě bezchybné zkoušky po dvaceti notách potvrdí zvládnutí."},
  {nazev:"Béčka – čtení snížených tónů", krok:"flat-reading", klic:"treble", noty:[60,61,62,63,64,65,66,67,68,69,70,71], rada:"Béčko ♭ před notou sníží tón o jeden půltón. Hlavička zůstane na stejné lince nebo ve stejné mezeře jako původní nota. D → Des, E → Es, G → Ges, A → As, H → B (česky). Zahraj klávesu o půltón vlevo. Cis a Des znějí stejně, ale jejich hlavičky jsou v jiné výšce. V této lekci čteme samostatné noty mimo takty. Ces a Fes leží na bílých klávesách; přijdou později. Nejprve si všimni polohy hlavičky a potom béčka. Délku držení neměříme. Dvě bezchybné zkoušky po dvaceti notách potvrdí zvládnutí."},
  {nazev:"Odrážky – návrat k přirozenému tónu", krok:"natural-reading", klic:"treble", noty:[60,61,62,63,64,65,66,67,68,69,70,71], rada:"Odrážka ♮ ruší křížek nebo béčko pro stejný název tónu ve stejné oktávě do konce taktu, případně místně ruší předznamenání. Například Fis → F, B → H. Hlavička nemění svou polohu. Zahraj čtyři čtvrťové noty v každém z pěti taktů, bez měření času. Uvidíš i Eis (klávesa F) a Fes (klávesa E). Když se nota opakuje, sleduj vždy značku před ní. Dvě bezchybné zkoušky po dvaceti notách."},
  {nazev:"Posuvky uvnitř taktu", krok:"bar-accidentals", klic:"treble", noty:[60,61,62,63,64,65,66,67,68,69,70,71], rada:"Křížek, béčko nebo odrážka platí pro stejný tón ve stejné oktávě až do konce taktu, i když se značka neopakuje. Taktová čára tuto změnu ruší (pokud nejde o vázanou notu přes čáru). V této lekci nemáme předznamenání ani vazby. Čti vždy dvojici taktů 2/4: první obsahuje posuvku, druhý začíná znovu přirozeným tónem. Nespěchej, hodnotíme jen výšku. Dvě bezchybné zkoušky."},
  {nazev:"První předznamenání – G, F, D a B dur", krok:"key-signature-reading", klic:"treble", noty:[60,61,62,63,64,65,66,67,68,69,70,71], rada:"Předznamenání za klíčem platí pro všechny oktávy daného tónu, v každém taktu, dokud se předznamenání nezmění nebo tón místně nezmění posuvka. G dur: Fis. F dur: B. D dur: Fis a Cis. B dur: B a Es. Čti čtyři noty v každém ukázkovém taktu, sleduj značky za klíčem. Zde žádné místní posuvky nejsou; předznamenání se mění mezi samostatnými ukázkami. Ve zkoušce název tóniny neukazujeme. Hodnotíme správnou výšku bez měření rytmu."},
  {nazev:"Intervaly – vzdálenost mezi notami", nepovinna:true, volnePristupna:true, krok:"interval-number-quiz", klic:"treble", noty:[], rada:"Interval je vzdálenost mezi dvěma tóny. Počítej názvy not včetně obou krajních: C–C prima (1), C–D sekunda (2), C–E tercie (3), C–F kvarta (4), C–G kvinta (5), C–A sexta (6), C–H septima (7), C–C další oktávy (8). Záleží na počtu linek a mezer, nikoli na počtu půltónů. Vybírej název intervalu ze dvou not. Při procvičování uvidíš počet stupňů, při zkoušce bez nápovědy. Dvě bezchybné zkoušky."},
  {nazev:"Malé, velké a čisté intervaly", nepovinna:true, volnePristupna:true, krok:"interval-quality-quiz", klic:"treble", noty:[], rada:"Číslo intervalu určuje počet názvů not. Jeho druh určuje počet půltónů. Malá sekunda = 1, velká sekunda = 2; malá tercie = 3, velká tercie = 4; čistá kvarta = 5, čistá kvinta = 7; malá sexta = 8, velká sexta = 9; malá septima = 10, velká septima = 11; čistá oktáva = 12. Čistá prima = 0. Například C–Es je malá tercie, C–E velká. Zvýšené a zmenšené intervaly zatím nezkoušíme. Urči druh podle notového zápisu; v tréninku pomůže počet půltónů."},
  {nazev:"Durové a mollové trojzvuky", nepovinna:true, volnePristupna:true, krok:"triad-quality-quiz", klic:"treble", noty:[], rada:"Trojzvuk jsou tři tóny. V základní poloze je to základní tón, tercie a kvinta. Durový trojzvuk má odspodu velkou tercii (4 půltóny), potom malou (3). Mollový má malou tercii (3), potom velkou (4). Oba mají od základního tónu čistou kvintu (7 půltónů). C–E–G je C dur, C–Es–G je c moll. Tři noty nad sebou znamenají souběžné hraní. V této lekci je zatím jen rozpoznáváme tlačítkem, nikoli současným stiskem kláves. V tréninku uvidíš vzdálenosti v půltónech, při zkoušce ne."},
  {nazev:"Souhra obou rukou",nepovinna:true,volnePristupna:true,krok:"two-hands-pair",klic:"both",noty:[48,50,52,53,55,64,65,67,69,71],notyKlice:{treble:[64,65,67,69,71],bass:[48,50,52,53,55]},rada:"Noty nad sebou zahraj současně. Horní osnova patří pravé ruce, dolní levé."},
  {nazev:"Melodie a doprovod",nepovinna:true,volnePristupna:true,krok:"two-hands-pair",skupinaSouhry:"doprovod",klic:"both",noty:[48,50,52,53,55,57,59,60,62,64,65,67,69,71],notyKlice:{treble:[60,62,64,65,67,69,71],bass:[48,50,52,53,55,57,59]},rada:"Bas, rozložený a celý akord."},
  {nazev:"Nezávislost rukou",nepovinna:true,volnePristupna:true,krok:"two-hands-pair",skupinaSouhry:"drzeni",klic:"both",noty:[48,50,52,53,55,57,59,60,62,64,65,67,69,71],notyKlice:{treble:[60,62,64,65,67,69,71],bass:[48,50,52,53,55,57,59]},rada:"Jedna ruka drží celou notu, druhá hraje melodii."},
  {nazev:"Čtvrťové a osminové",nepovinna:true,volnePristupna:true,krok:"two-hands-pair",skupinaSouhry:"koordinace",klic:"both",noty:[48,50,52,53,55,57,59,60,62,64,65,67,69,71],notyKlice:{treble:[60,62,64,65,67,69,71],bass:[48,50,52,53,55,57,59]},rada:"Každá ruka hraje jinou hodnotu, vlastním tempem."},
  {nazev:"Souhra s metronomem",nepovinna:true,volnePristupna:true,krok:"two-hands-pair",skupinaSouhry:"metronom",klic:"both",noty:[48,50,52,53,55,57,59,60,62,64,65,67,69,71],notyKlice:{treble:[60,62,64,65,67,69,71],bass:[48,50,52,53,55,57,59]},rada:"Čtvrťové a osminové v pravidelném rytmu."},
];
// Lekce 18–21 mají od této verze pedagogické pořadí: nejprve délky v klidu,
// až potom osminové s metronomem. Při čtení starého uložení se indexy převedou.
// Další prázdné kapitoly jsou zatím jen rozcestník.
const KAPITOLY = [
  {id: "houslovy", nazev: "Houslový klíč", popis: "První noty a orientace v osnově", lekce: [0, 1, 2, 3]},
  {id: "basovy", nazev: "Basový klíč", popis: "Levou rukou od první noty", lekce: [4, 5, 6, 7]},
  {id: "oba", nazev: "Střídání obou klíčů", popis: "Pohotové čtení oběma očima", lekce: [8, 9, 10]},
  {id: "rytmus", nazev: "Délky not a rytmus", popis: "Základní délky, pomlky, vazby a takty", lekce: [11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 30, 31, 32, 34, 35, 36]},
  {id: "tempo", nazev: "Pokročilé čtení not", popis: "Posuvky, tóniny, souhra rukou a hudební značky", lekce: [38,39,40,41,42,46,47,48,49,50]},
  {id: "skladby", nazev: "Skutečné skladby", popis: "Krátké úryvky z notového zápisu", lekce: []},
  {id: "bonusy", nazev: "Bonusové výzvy", popis: "Dobrovolný náročnější trénink · neblokuje hlavní výuku", lekce: [23,24,25,26,27,28,29,33,37]},
  {id:"nauka",nazev:"Pokročilá nauka",popis:"Dobrovolně · intervaly a akordy, bez zamykání hlavní cesty",lekce:[43,44,45]},
  {id:"stupnice",nazev:"Stupnice",popis:"Uč se od C dur · osnova, klaviatura, poslech a vedené hraní",lekce:[],studovna:true},
  {id:"akordy",nazev:"Akordy",popis:"Dur a moll · obraty a rozložené akordy každou rukou zvlášť",lekce:[],studovna:true},
  {id:"vyraz",nazev:"Hudební značky a výraz",popis:"Dynamika, artikulace, tempo, orientace a další značky · výklad a poslech",lekce:[],studovna:true},
];
const IKONY_KAPITOL = {houslovy: "𝄞", basovy: "𝄢", oba: "𝄞𝄢", rytmus: "♫", tempo: "♩", skladby: "≡♪", bonusy:"★",nauka:"♬",stupnice:"↗",akordy:"♬"};
const AKADEMIE_KLIC = "lubapiano-akademie-01";
const AKADEMIE_VOLBY_KLIC = "lubapiano-akademie-volby-01";
const AKADEMIE_NAVIGACE_KLIC = "lubapiano-akademie-navigace-01";
const TRENER_KLIC = "lubapiano-trener-01";
const ZVUK_KLIC = "lubapiano-zvuk-01";
// První piano-sada pokrývá přesně všechny klávesy na dotykovém pianu
// v obou orientacích: C2–H5. Mimo rozsah je bezpečný původní syntetický zvuk.
const ZVUK_VZOREK_OD = 36;
const ZVUK_VZOREK_DO = 83;
const ZVUK_VZOREK_NOTY = ["C", "Cs", "D", "Ds", "E", "F", "Fs", "G", "Gs", "A", "As", "B"];
const TRVANI_POSUNU_KLIDU = 320;
// Jedno tempo pro všechny rytmické lekce v Akademii (i zkoušky).
let RYTMUS_TEMPO = 60;
let finaleTakty=null;
let finaleRezim="still";
let finaleVoditko=true;
try{finaleVoditko=localStorage.getItem("lubapiano-final-guide")!=="off";}catch{}
try{if(localStorage.getItem("lubapiano-final-mode")==="moving")finaleRezim="moving";}catch{}
const TEMPA_RYTMU_AKADEMIE = [20, 30, 40, 50, 60];
// Lekce 12–13 začínají hned po viditelném odpočtu 4–3–2–1, bez skrytých úvodních dob.
const RYTMUS_ROZBEH = 0;
// U osminových je odpočet 4 dob samotným rozběhem; žádné skryté čtyři doby navíc.
const OSMINA_UVODNI_DOBY = 0;
const RYTMUS_TOLERANCE_MS = 320;
// Osminy jsou 500 ms od sebe: okna se nesmí překrýt (polovina = 250 ms).
// Rezerva počítá i s prodlevou zvukového výstupu a vizuálního snímku telefonu.
const OSMINA_TOLERANCE_MS = 200;
const OSMINA_TOLERANCE_TRENING_MS = 230;
const DELKA_TOLERANCE_MS = 320;
const DELKA_TOLERANCE_TRENING_MS = 450;
const RYTMUS_POCET_ODPOCTOVYCH_DOB = 4;
const PRODLEVA_VYSLEDKU_MS = 1200;
const RADY_K_NOTAM = {
  36: "C2 leží na druhé pomocné lince pod basovou osnovou.",
  38: "D2 leží v mezeře mezi dvěma pomocnými linkami pod basovou osnovou.",
  40: "E2 leží na první pomocné lince pod basovou osnovou.",
  41: "F2 leží těsně pod basovou osnovou, v mezeře pod spodní linkou.",
  43: "G2 leží na spodní lince basové osnovy.",
  45: "A2 leží v první mezeře nad spodní linkou basové osnovy.",
  47: "H2 leží na druhé lince basové osnovy.",
  48: "C3 leží ve druhé mezeře basové osnovy.",
  50: "D3 leží na prostřední, třetí lince basové osnovy.",
  52: "E3 leží ve třetí mezeře basové osnovy.",
  53: "F3 leží na čtvrté lince basové osnovy, kterou označují dvě tečky basového klíče.",
  55: "G3 leží ve čtvrté mezeře basové osnovy.",
  57: "A3 leží na horní lince basové osnovy.",
  60: "C4 leží na pomocné lince pod houslovou osnovou.",
  62: "D4 je hned pod spodní linkou.",
  64: "E4 je přímo na spodní lince.",
  65: "F4 je v první mezeře nad spodní linkou.",
  67: "G4 leží na druhé lince odspodu.",
  69: "A4 najdeš ve druhé mezeře.",
  71: "H4 leží na prostřední, třetí lince.",
  72: "C5 je ve třetí mezeře.",
  74: "D5 leží na čtvrté lince.",
  76: "E5 je ve čtvrté mezeře.",
  77: "F5 leží na nejvyšší lince.",
};

const ui = {
  shell: document.querySelector(".app-shell"),
  back: document.getElementById("backButton"),
  pageHeading: document.getElementById("pageHeading"),
  settingsButton: document.getElementById("settingsButton"),
  orientationToast: document.getElementById("orientationToast"),
  settingsOverlay: document.getElementById("settingsOverlay"),
  settingsClose: document.getElementById("settingsClose"),
  settingsDone: document.getElementById("settingsDone"),
  settingsStatus: document.getElementById("settingsStatus"),
  settingsProgressReset: document.getElementById("settingsProgressReset"),
  resetProgress: document.getElementById("resetProgress"),
  resetProgressConfirm: document.getElementById("resetProgressConfirm"),
  resetProgressYes: document.getElementById("resetProgressYes"),
  resetProgressNo: document.getElementById("resetProgressNo"),
  settingsExercise: document.getElementById("settingsExercise"),
  settingsTempoMinus: document.getElementById("settingsTempoMinus"),
  settingsTempoPlus: document.getElementById("settingsTempoPlus"),
  settingsTrainingHost: document.getElementById("settingsTrainingHost"),
  academySettings: document.getElementById("academySettings"),
  freeSetup: document.getElementById("setupCard"),
  midiStrip: document.getElementById("midiStrip"),
  settingsMidiHost: document.getElementById("settingsMidiHost"),
  homePanel: document.getElementById("homePanel"),
  introPanel: document.getElementById("introPanel"),
  welcomePanel: document.getElementById("welcomePanel"),
  homeRecentTitle: document.getElementById("homeRecentTitle"),
  homeRecentMeta: document.getElementById("homeRecentMeta"),
  homeRecentAdvice: document.getElementById("homeRecentAdvice"),
  homeAcademyProgress: document.getElementById("homeAcademyProgress"),
  lessonPanel: document.getElementById("lessonPanel"),
  lessonSettingsSummary: document.getElementById("lessonSettingsSummary"),
  freePanel: document.getElementById("freePanel"),
  freeSummary: document.getElementById("freeSummary"),
  freeClefValue: document.getElementById("freeClefValue"),
  freeModeValue: document.getElementById("freeModeValue"),
  freeAnswerValue: document.getElementById("freeAnswerValue"),
  freeTempoValue: document.getElementById("freeTempoValue"),
  freeTempoMinus: document.getElementById("freeTempoMinus"),
  freeTempoPlus: document.getElementById("freeTempoPlus"),
  freeTempoControl: document.querySelector(".free-tempo-control"),
  progressPanel: document.getElementById("progressPanel"),
  statsPanel: document.getElementById("statsPanel"),
  progressOverview: document.getElementById("progressOverview"),
  progressLessons: document.getElementById("progressLessons"),
  inputCard: document.getElementById("inputCard"),
  practiceTitle: document.getElementById("practiceTitle"),
  academyPanel: document.getElementById("academyPanel"),
  academyFilterNav: document.getElementById("academyFilterNav"),
  academyFilterHost: document.getElementById("academyFilterHost"),
  scalesPanel: document.getElementById("scalesPanel"),
  composerPanel: document.getElementById("composerPanel"),
  academyLessons: document.getElementById("academyLessons"),
  academyCards: document.getElementById("academyCards"),
  academyLead: document.getElementById("academyLead"),
  academyIntro: document.getElementById("academyIntro"),
  academyPreview: document.getElementById("academyPreview"),
  academyPreviewTitle: document.getElementById("academyPreviewTitle"),
  academyPreviewAdvice: document.getElementById("academyPreviewAdvice"),
  academyExpanded: document.getElementById("academyExpanded"),
  lessonRecent: document.getElementById("lessonRecent"),
  academyOverview: document.getElementById("academyOverview"),
  academyLessonTitle: document.getElementById("academyLessonTitle"),
  lessonLandscapeTitle: document.getElementById("lessonLandscapeTitle"),
  lessonHeaderTitle: document.getElementById("lessonHeaderTitle"),
  pairStudyStatus: document.getElementById("pairStudyStatus"),
  academyCoach: document.getElementById("academyCoach"),
  lessonRhythmTempo: document.getElementById("lessonRhythmTempo"),
  lessonRestStep: document.getElementById("lessonRestStep"),
  lessonMetronomeVolume: document.getElementById("lessonMetronomeVolume"),
  academyMastered: document.getElementById("academyMastered"),
  lessonMasteryCompact: document.getElementById("lessonMasteryCompact"),
  trainerSessions: document.getElementById("trainerSessions"),
  lessonTrainerRuns: document.getElementById("lessonTrainerRuns"),
  lessonTrainerAccuracy: document.getElementById("lessonTrainerAccuracy"),
  trainerAdvice: document.getElementById("trainerAdvice"),
  trainerFocus: document.getElementById("trainerFocus"),
  academyTempo: document.getElementById("academyTempo"),
  academyTempoValue: document.getElementById("academyTempoValue"),
  academyTempoMinus: document.getElementById("academyTempoMinus"),
  academyTempoPlus: document.getElementById("academyTempoPlus"),
  lessonPractice: document.getElementById("lessonPractice"),
  lessonExam: document.getElementById("lessonExam"),
  svg: document.getElementById("musicSheet"),
  rhythmBeats: document.getElementById("rhythmBeats"),
  rhythmControlsRow: document.getElementById("rhythmControlsRow"),
  rhythmListen: document.getElementById("rhythmListen"),
  rhythmTry: document.getElementById("rhythmTry"),
  rhythmActions: document.getElementById("rhythmActions"),
  durationBeatNumbers: document.getElementById("durationBeatNumbers"),
  durationMetronomeToggle: document.getElementById("durationMetronomeToggle"),
  eighthGuide: document.getElementById("eighthGuide"),
  eighthGuideFill: document.getElementById("eighthGuideFill"),
  eighthGuideStart: document.getElementById("eighthGuideStart"),
  eighthGuideEnd: document.getElementById("eighthGuideEnd"),
  rhythmHelpArea: document.getElementById("rhythmHelpArea"),
  rhythmHelp: document.getElementById("rhythmHelp"),
  rhythmHelpLabel: document.getElementById("rhythmHelpLabel"),
  rhythmHelpFill: document.getElementById("rhythmHelpFill"),
  rhythmReleaseZone: document.getElementById("rhythmReleaseZone"),
  rhythmHelpCue: document.getElementById("rhythmHelpCue"),
  rhythmHelpNext: document.getElementById("rhythmHelpNext"),
  rhythmHelpTrack: document.getElementById("rhythmHelpTrack"),
  rhythmHelpToggle: document.getElementById("rhythmHelpToggle"),
  scoreControlsButton: document.getElementById("scoreControlsButton"),
  feedback: document.getElementById("feedback"),
  progress: document.getElementById("progressText"),
  progressFill: document.getElementById("progressFill"),
  correct: document.getElementById("correctValue"),
  accuracy: document.getElementById("accuracyValue"),
  tempo: document.getElementById("tempoRange"),
  tempoValue: document.getElementById("tempoValue"),
  tempoMinus: document.getElementById("tempoMinus"),
  tempoPlus: document.getElementById("tempoPlus"),
  quickTempoValue: document.getElementById("quickTempoValue"),
  quickTempo: document.getElementById("quickTempo"),
  topActions: document.getElementById("topActions"),
  practiceHeadingRight: document.getElementById("practiceHeadingRight"),
  practiceArea: document.getElementById("practiceArea"),
  playActions: document.getElementById("playActions"),
  preview: document.getElementById("previewRange"),
  previewValue: document.getElementById("previewValue"),
  clefCaption: document.getElementById("clefCaption"),
  modeCaption: document.getElementById("modeCaption"),
  instructions: document.getElementById("playInstruction"),
  durationGuide: document.getElementById("durationGuide"),
  durationGuideLabel: document.getElementById("durationGuideLabel"),
  durationGuideTarget: document.getElementById("durationGuideTarget"),
  durationGuideFill: document.getElementById("durationGuideFill"),
  durationReleaseZone: document.getElementById("durationReleaseZone"),
  durationGuideMid: document.getElementById("durationGuideMid"),
  durationGuideQuarter1: document.getElementById("durationGuideQuarter1"),
  durationGuideQuarter3: document.getElementById("durationGuideQuarter3"),
  start: document.getElementById("startButton"),
  pause: document.getElementById("pauseButton"),
  focus: document.getElementById("focusButton"),
  focusPanelClose: document.getElementById("focusPanelClose"),
  rotate: document.getElementById("rotateButton"),
  rotateLabel: document.getElementById("rotateLabel"),
  keyboard: document.getElementById("virtualKeyboard"),
  names: document.getElementById("noteNames"),
  inputTitle: document.getElementById("inputTitle"),
  inputHint: document.getElementById("inputHint"),
  sound: document.getElementById("soundButton"),
  midi: document.getElementById("midiButton"),
  midiStatus: document.getElementById("midiStatus"),
  updateNotice: document.getElementById("updateNotice"),
  reload: document.getElementById("reloadButton"),
  resultOverlay: document.getElementById("resultOverlay"),
  resultTitle: document.getElementById("resultTitle"),
  resultSummary: document.getElementById("resultSummary"),
  resultAccuracy: document.getElementById("resultAccuracy"),
  resultCorrect: document.getElementById("resultCorrect"),
  resultCorrectLabel: document.getElementById("resultCorrectLabel"),
  resultWrong: document.getElementById("resultWrong"),
  resultRecord: document.getElementById("resultRecord"),
  resultAgain: document.getElementById("resultAgain"),
  resultRepeatMelody: document.getElementById("resultRepeatMelody"),
  resultClose: document.getElementById("resultClose"),
  exitOverlay: document.getElementById("exitOverlay"),
  exitStay: document.getElementById("exitStay"),
  exitConfirm: document.getElementById("exitConfirm"),
  debugOverlay: document.getElementById("debugOverlay"),
  debugClose: document.getElementById("debugClose"),
  debugCopy: document.getElementById("debugCopy"),
  debugUnlockAll: document.getElementById("debugUnlockAll"),
  debugClear: document.getElementById("debugClear"),
  debugContext: document.getElementById("debugContext"),
  debugTarget: document.getElementById("debugTarget"),
  debugMeasured: document.getElementById("debugMeasured"),
  debugDelta: document.getElementById("debugDelta"),
  debugOutcome: document.getElementById("debugOutcome"),
  debugLog: document.getElementById("debugLog"),
  debugStatus: document.getElementById("debugStatus"),
};

const volba = {mode: "moving", clef: "treble", answer: "keyboard", error: "continue", tempo: 55, preview: 3, orientation: "auto"};
let cviceni = [];
let index = 0;
let pozice = 0;
let posledniSnimek = 0;
let animaceBezi = false;
let spusteno = false;
let bezi = false;
let rucnePozastaveno = false;
let cekamNaOpravu = false;
let hotovo = false;
let stavSvg = null;
let animaceKlidu = null;
let kontextoveNastaveni=null;
let rytmusStav = null;
let rytmusToken = 0;
let casovacVysledku = null;
let midiPristup = null;
let midiVstup = null;
let midiObnova = null;
let midiObnovaZnovu = false;
let midiAktivni = new Set();
let midiPocetZprav=0,midiPosledniZprava=null;
const dotykDvojiceAktivni=new Set();
let souhraPocet=2;
let doprovodRezim="souhra",souhraVlastniPocet=2;
let doprovodCasovac=null,doprovodTlacitko=null;
const doprovodHlasy=new Set();
function rezimyLekceSouhry(lekce){
  return ({doprovod:["bas","rozlozeny","akord"],drzeni:["drzi-leva","drzi-prava"],koordinace:["rytmus-leva","rytmus-prava"],metronom:["metronom-ctvrt","metronom-leva","metronom-prava"]})[lekce?.skupinaSouhry]||["souhra"];
}
function modelDoprovodu(){
  return [
    {id:"souhra",nazev:"Souhra",popis:"Základní čtení souzvuků v obou osnovách."},
    {id:"bas",nazev:"Bas",popis:"Pravá ruka hraje melodii, levá opakuje základní tón aktuálního akordu. Poslechni si, jak bas ukotví melodii."},
    {id:"rozlozeny",nazev:"Rozložený akord",popis:"Levou rukou hraj tóny akordu postupně: základní tón, tercii, kvintu a znovu tercii. Pravou rukou hraj melodii. V této ukázce se obě ruce setkají na každé době, takže stačí dva palce."},
    {id:"akord",nazev:"Celý akord",popis:"Pravá ruka hraje melodii a levá zahraje všechny tři tóny akordu současně. Kvůli pohodlnému rozsahu může být akord v obratu. Na mobilu si jej poslechni; pro skutečný nácvik čtyř současných tónů připoj MIDI piano."},
    {id:"drzi-leva",nazev:"Drží levá",popis:"Levá ruka drží celou notu po všechny čtyři doby. Pravá hraje čtyři čtvrťové noty. Nejprve stiskni dlouhý tón a nepouštěj jej, dokud nezahraješ všechny čtyři tóny pravé ruky. Pak obě ruce uvolni."},
    {id:"drzi-prava",nazev:"Drží pravá",popis:"Pravá ruka drží celou notu. Levá postupně hraje čtyři čtvrťové noty. Nejprve stiskni dlouhý tón pravé ruky, drž jej až do čtvrtého stisku levé ruky. Pak obě ruce uvolni."},
    {id:"rytmus-leva",nazev:"Levá ♩ / pravá ♪",popis:"Levá hraje čtvrťové, pravá osminové. Na RAZ stiskni obě klávesy, na A zahraj druhou osminovou pravou rukou a levou stále drž. Pak obě uvolni. Opakuj na DVA–A, TŘI–A, ČTYŘI–A."},
    {id:"rytmus-prava",nazev:"Pravá ♩ / levá ♪",popis:"Pravá hraje čtvrťové, levá osminové. Na RAZ stiskni obě klávesy, na A zahraj druhou osminovou levou rukou a pravou stále drž. Pak obě uvolni. Opakuj na DVA–A, TŘI–A, ČTYŘI–A."},
    {id:"metronom-ctvrt",nazev:"1. Obě ruce ♩",popis:"Začni čtyřmi čtvrťovými v každém taktu. Na každý klik zahraj oba tóny nad sebou, pak je uvolni před dalším stiskem. První souzvuk spustí metronom. Délku zatím neměříme."},
    {id:"metronom-leva",nazev:"Levá ♩ / pravá ♪",popis:"Levá hraje čtvrťové, pravá osminové. První souzvuk spustí metronom ve zvoleném tempu. Na klik zahraj obě ruce, mezi kliky druhou osminovou. Čtvrťovou drž při obou stiscích. Obě klávesy uvolni před další dobou. Každý takt začínáš vlastním stiskem."},
    {id:"metronom-prava",nazev:"Pravá ♩ / levá ♪",popis:"Pravá hraje čtvrťové, levá osminové. První souzvuk spustí metronom ve zvoleném tempu. Na klik zahraj obě ruce, mezi kliky druhou osminovou. Čtvrťovou drž při obou stiscích. Obě klávesy uvolni před další dobou. Každý takt začínáš vlastním stiskem."}
  ];
}
function serieRytmuRukou(pocet,rezim,nahoda=Math.random,predchozi=[]){
  const levaDrzi=rezim==="rytmus-leva"||rezim==="metronom-leva",vysledek=[];
  const vzory=[
    {ctvrt:[0,2,4,0],osminy:[0,2,4,5,7,5,4,2]},
    {ctvrt:[5,4,2,0],osminy:[5,4,2,0,2,4,5,7]},
    {ctvrt:[7,5,4,0],osminy:[7,5,4,2,0,2,4,5]}
  ];
  let zacatek=Math.min(vzory.length-1,Math.floor(nahoda()*vzory.length));
  if(predchozi[0]?.doprovod===rezim&&predchozi[0].drzeni?.midi===(levaDrzi?48:60)+vzory[zacatek].ctvrt[0])zacatek=(zacatek+1)%vzory.length;
  for(let od=0;od<pocet;od+=2){
    const vzor=vzory[(zacatek+Math.floor(od/8))%vzory.length],doba=Math.floor((od%8)/2);
    const drzeni={midi:(levaDrzi?48:60)+vzor.ctvrt[doba],klic:levaDrzi?"bass":"treble",od,id:null,pohyb:null,cekajici:null,pocet:2};
    for(let d=0;d<2&&od+d<pocet;d++){
      const m=(levaDrzi?60:48)+vzor.osminy[doba*2+d];
      vysledek.push({midi:levaDrzi?m:drzeni.midi,druhaMidi:levaDrzi?drzeni.midi:m,klic:"treble",doprovod:rezim,drzeni,dobaDrzeni:d,rytmusRukou:true,metronomRukou:rezim.startsWith("metronom-"),stav:null,kresba:null});
    }
  }
  return vysledek;
}
function serieNezavislosti(pocet,rezim,nahoda=Math.random,predchozi=[]){
  const levaDrzi=rezim==="drzi-leva";
  const vzory=[
    {drzi:0,melodie:[0,2,4,5]},
    {drzi:5,melodie:[5,4,2,0]},
    {drzi:7,melodie:[2,4,5,7]},
    {drzi:4,melodie:[7,5,4,2]}
  ];
  let vyber=Math.min(vzory.length-1,Math.floor(nahoda()*vzory.length));
  if(predchozi[0]?.doprovod===rezim&&predchozi[0].drzeni?.midi===(levaDrzi?48:60)+vzory[vyber].drzi)vyber=(vyber+1)%vzory.length;
  const vysledek=[];
  for(let od=0;od<pocet;od+=4){
    const v=vzory[(vyber+od/4)%vzory.length];
    const drzeni={midi:(levaDrzi?48:60)+v.drzi,klic:levaDrzi?"bass":"treble",od,id:null,pohyb:null,cekajici:null};
    for(let d=0;d<4&&od+d<pocet;d++){
      const m=(levaDrzi?60:48)+v.melodie[d];
      vysledek.push({midi:levaDrzi?m:drzeni.midi,druhaMidi:levaDrzi?drzeni.midi:m,klic:"treble",doprovod:rezim,drzeni,dobaDrzeni:d,stav:null,kresba:null});
    }
  }
  return vysledek;
}
let casSouhry=null;
function jeCasovanaSouhra(){
  return typeof jeLekceDvojic==="function"&&jeLekceDvojic()&&typeof doprovodRezim!=="undefined"&&doprovodRezim.startsWith("metronom-");
}
function tempoSouhry(){
  const bpm=typeof akademieVolby!=="undefined"?Number(akademieVolby.souhraTempo):60;
  return [20,30,40,50,60].includes(bpm)?bpm:60;
}
function parametryCasovaneSouhry(bpm){
  const tempo=[20,30,40,50,60].includes(bpm)?bpm:60;
  return {tempo,krok:30000/tempo,tolerance:Math.min(450,Math.round(30000/tempo*.4))};
}
function posudCasSouhry(cas,stav,poradi){
  if(!stav)return {ok:true,odchylka:0};
  const odchylka=cas-(stav.zacatek+(poradi-stav.od)*(stav.krok??500));
  return {ok:Math.abs(odchylka)<=(stav.tolerance??200),odchylka};
}
function zobrazPulsSouhry(stav=null,cas=0){
  if(typeof document==="undefined")return;
  const el=document.getElementById("souhraPulse");if(!el)return;
  const krok=stav?Math.max(0,Math.floor((cas-stav.zacatek)/stav.krok)):0;
  const poradi=stav?Math.min(stav.konec-1,stav.od+krok):0;
  const deleni=stav?.deleni??2;
  const text=stav?String(Math.floor((poradi%(4*deleni))/deleni)+1)+(deleni===2&&poradi%2?" +":""):"—";
  if(el.textContent!==text)el.textContent=text;
  el.style.setProperty("--souhra-pulse",stav?String(Math.max(0,Math.min(1,1-((cas-stav.zacatek)/stav.krok-krok)))):"0");
}
function zastavCasSouhry(){
  if(casSouhry?.timer!=null)clearInterval(casSouhry.timer);
  casSouhry=null;
  if(typeof zobrazPulsSouhry==="function")zobrazPulsSouhry();
}
function chybaCasSouhry(text){
  if(typeof debugCteni==="function")debugCteni("SOUHRA RYTMUS",null,null,text);
  zastavCasSouhry();
  const n=cviceni[index];if(!n?.metronomRukou)return;
  if(n.ctvrtiSouhra){n.stav="bad";n.parPrvni=null;zmenaStatistik();posunNot();zpetnaVazba(text+" · Uvolni klávesy a zkus tento souzvuk znovu.","bad");return;}
  const d=n.drzeni;cviceni[d.od].stav="bad";
  for(let i=d.od+1;i<=index;i++)if(cviceni[i].stav==="ok")cviceni[i].stav=null;
  d.id=null;d.pohyb=null;d.cekajici=null;index=d.od;
  zmenaStatistik();posunNot();zpetnaVazba(text+" · Uvolni klávesy a zopakuj dobu.","bad");
}
function zacniCasSouhry(poradi,cas){
  zastavCasSouhry();
  const p=typeof parametryCasovaneSouhry==="function"?parametryCasovaneSouhry(tempoSouhry()):{tempo:60,krok:500,tolerance:200};
  const deleni=cviceni[poradi]?.ctvrtiSouhra?1:2,takt=4*deleni;
  const stav={...p,krok:p.krok*2/deleni,deleni,od:poradi,zacatek:cas,konec:Math.min(cviceni.length,Math.floor(poradi/takt)*takt+takt),dalsiTik:poradi+deleni,timer:null};
  casSouhry=stav;
  if(typeof zapisDebug==="function"&&typeof zvukovyKontext!=="undefined")zapisDebug("SOUHRA AUDIO","První souzvuk · "+(zvukovyKontext?.state||"bez kontextu")+" · zvuk "+(zvukZapnuty?"ON":"OFF"));
  zahrajKlikRytmu(poradi%takt===0);
  if(typeof zobrazPulsSouhry==="function")zobrazPulsSouhry(stav,cas);
  stav.timer=setInterval(()=>{
    if(casSouhry!==stav)return;
    if(!bezi||hotovo||aktualniObrazovka!=="play"||index>=stav.konec){zastavCasSouhry();return;}
    const ted=performance.now();
    if(typeof zobrazPulsSouhry==="function")zobrazPulsSouhry(stav,ted);
    if(stav.dalsiTik<stav.konec&&ted>=stav.zacatek+(stav.dalsiTik-stav.od)*stav.krok){zahrajKlikRytmu(false);stav.dalsiTik+=deleni;}
    if(ted>stav.zacatek+(index-stav.od)*stav.krok+stav.tolerance)chybaCasSouhry("Pozdě – nota nebo souzvuk chybí");
  },15);
}
function odpovedNaNezavislost(nota,midi,id,drzene){
  const d=nota.drzeni,kratka=d.klic==="bass"?nota.midi:nota.druhaMidi;
  if(!/^(midi:|dotyk:)/.test(id)||!drzene.has(id))return "wait";
  if(d.id&&!drzene.has(d.id)){
    if(nota.dobaDrzeni>0)return "restart";
    d.id=null;d.pohyb=null;d.cekajici=null;
  }
  if(midi===d.midi){
    if(nota.dobaDrzeni>0)return "restart";
    d.id=id;
    const c=d.cekajici;d.cekajici=null;
    if(c&&c!==id&&drzene.has(c)&&c.split(":")[0]===id.split(":")[0]){
      d.pohyb=c;return "ok";
    }
    return "wait";
  }
  if(midi!==kratka){d.cekajici=null;return "wrong";}
  if(!d.id||d.id===id||d.id.split(":")[0]!==id.split(":")[0]){
    if(nota.dobaDrzeni===0)d.cekajici=id;
    return "wait";
  }
  // MIDI legato: nový správný Note On nesmí čekat na Note Off jiné krátké noty.
  // Dlouhý tón musí stále znít; stejný držený tón ani dotykový překryv nepřeskakuje krok.
  if(d.pohyb&&drzene.has(d.pohyb)&&(d.pohyb===id||!id.startsWith("midi:")))return "wait";
  d.pohyb=id;return "ok";
}
function obnovDrzeniSouhry(id=null,chyba=true){
  if(typeof cviceni==="undefined"||typeof index==="undefined"||typeof spusteno==="undefined"||!spusteno||hotovo)return false;
  const n=cviceni[index],d=n?.drzeni;
  // Android může znovu použít ID již uvolněného prstu.
  // Při note-off odstraníme i krátký tón a reference dokončeného taktu.
  const predchozi=cviceni[index-1]?.drzeni;
  if(predchozi&&predchozi!==d){
    if(id===null||predchozi.id===id)predchozi.id=null;
    if(id===null||predchozi.pohyb===id)predchozi.pohyb=null;
  }
  if(d&&(id===null||d.pohyb===id))d.pohyb=null;
  if(d&&(id===null||d.cekajici===id))d.cekajici=null;
  if(!d||!d.id||(id!==null&&d.id!==id))return false;
  d.id=null;d.pohyb=null;d.cekajici=null;
  if(index===d.od){posunNot();return false;}
  if(n.metronomRukou&&typeof zastavCasSouhry==="function")zastavCasSouhry();
  if(typeof debugCteni==="function")debugCteni(chyba?"DRŽENÍ PŘERUŠENO":"DRŽENÍ RESET",d.midi,null,n.rytmusRukou?"návrat na dobu "+(d.od/2+1):"návrat na takt "+(d.od/4+1)+" · dokončeno "+(index-d.od)+"/4");
  if(chyba)cviceni[d.od].stav="bad";
  for(let i=d.od;i<index;i++)if(cviceni[i].stav==="ok")cviceni[i].stav=null;
  index=d.od;
  zmenaStatistik();posunNot();
  zpetnaVazba(n.rytmusRukou?(chyba?"Čtvrťovou jsi pustil příliš brzy. Zopakuj tuto dobu.":"Začni tuto dobu znovu."):(chyba?"Dlouhý tón byl uvolněn příliš brzy. Zopakuj celý takt.":"Začni tento takt znovu."),chyba?"bad":undefined);
  return true;
}
function serieDoprovodu(pocet,rezim,nahoda=Math.random,predchozi=[]){
  if(rezim==="metronom-ctvrt")return serieRytmuRukou(pocet*2,"metronom-leva",nahoda).filter((n,i)=>i%2===0).map(n=>({midi:n.midi,druhaMidi:n.druhaMidi,klic:"treble",doprovod:rezim,metronomRukou:true,ctvrtiSouhra:true,stav:null,kresba:null}));
  if(/^(rytmus|metronom)-/.test(rezim))return serieRytmuRukou(pocet,rezim,nahoda,predchozi);
  if(rezim==="drzi-leva"||rezim==="drzi-prava")return serieNezavislosti(pocet,rezim,nahoda,predchozi);
  // Pět čtyřdobých taktů v C dur. Doprovod držíme v C3–H3,
  // melodii v C4–H4. F, G a a moll používají blízké obraty.
  const harmonie={
    C:{bas:48,akord:[48,52,55],rozklad:[48,52,55,52],melodie:[[64,67,64,60],[60,62,64,67],[67,65,64,62]]},
    F:{bas:53,akord:[48,53,57],rozklad:[53,57,48,57],melodie:[[65,69,67,65],[65,64,65,69],[69,67,65,64]]},
    G:{bas:55,akord:[50,55,59],rozklad:[55,59,50,59],melodie:[[67,69,71,67],[62,65,67,71],[71,69,67,62]]},
    Am:{bas:57,akord:[48,52,57],rozklad:[57,48,52,48],melodie:[[69,67,64,60],[64,65,64,69],[60,64,67,69]]}
  };
  const sledy=[["C","F","C","G","C"],["C","Am","F","G","C"],["C","G","Am","G","C"]];
  const vyber=a=>a[Math.min(a.length-1,Math.floor(nahoda()*a.length))];
  const sled=vyber(sledy),vysledek=[];let melodie=[];
  for(let i=0;i<pocet;i++){
    const takt=Math.floor(i/4),doba=i%4,oznaceni=sled[takt%sled.length],h=harmonie[oznaceni];
    if(doba===0)melodie=vyber(h.melodie);
    const m=i===pocet-1&&oznaceni==="C"?60:melodie[doba];
    vysledek.push({midi:m,druhaMidi:rezim==="rozlozeny"?h.rozklad[doba]:rezim==="akord"?h.akord[0]:h.bas,...(rezim==="akord"?{tretiMidi:h.akord[1],ctvrtaMidi:h.akord[2]}:{}),doprovod:rezim,harmonie:oznaceni,klic:"treble",stav:null,kresba:null});
  }
  if(pocet&&predchozi.length===pocet&&vysledek.every((n,i)=>["midi","druhaMidi","tretiMidi","ctvrtaMidi"].every(k=>n[k]===predchozi[i][k]))){
    const n=vysledek[0];n.midi=n.midi===64?67:64;
  }
  return vysledek;
}
function zastavDoprovodUkazku(){
  if(doprovodCasovac!==null)clearTimeout(doprovodCasovac);
  doprovodCasovac=null;
  for(const h of doprovodHlasy)ukonciDrzenyZvuk(h,.08);
  doprovodHlasy.clear();
  if(doprovodTlacitko){doprovodTlacitko.textContent="▶ Poslechnout ukázku";doprovodTlacitko=null;}
}
function poslechDoprovodu(noty,tlacitko){
  if(noty[0]?.drzeni){poslechNezavislosti(noty,tlacitko);return;}
  const bylo=doprovodTlacitko===tlacitko;
  zastavDoprovodUkazku();if(bylo||!zvukZapnuty)return;
  doprovodTlacitko=tlacitko;tlacitko.textContent="■ Zastavit";
  let i=0;
  const krok=()=>{
    for(const h of doprovodHlasy)ukonciDrzenyZvuk(h,.08);doprovodHlasy.clear();
    if(i===noty.length||aktualniObrazovka!=="lesson"){zastavDoprovodUkazku();return;}
    const n=noty[i++];
    for(const [m,sila] of [[n.midi,.65],[n.druhaMidi,.4],[n.tretiMidi,.27],[n.ctvrtaMidi,.27]]){
      if(Number.isInteger(m)){const h=vytvorZvukovyHlas(m,true,sila);if(h)doprovodHlasy.add(h);}
    }
    doprovodCasovac=setTimeout(krok,n.ctvrtiSouhra?60000/tempoSouhry():750);
  };krok();
}
function poslechNezavislosti(noty,tlacitko){
  const bylo=doprovodTlacitko===tlacitko;
  zastavDoprovodUkazku();if(bylo||!zvukZapnuty)return;
  doprovodTlacitko=tlacitko;tlacitko.textContent="■ Zastavit";
  let i=0,dlouhy=null,kratky=null;
  const pust=h=>{if(h){ukonciDrzenyZvuk(h,.08);doprovodHlasy.delete(h);}};
  const zahraj=(m,s)=>{const h=vytvorZvukovyHlas(m,true,s);if(h)doprovodHlasy.add(h);return h;};
  const krok=()=>{
    if(i===noty.length||aktualniObrazovka!=="lesson"){zastavDoprovodUkazku();return;}
    pust(kratky);
    const n=noty[i++],d=n.drzeni;
    if(n.dobaDrzeni===0){pust(dlouhy);dlouhy=zahraj(d.midi,.42);}
    kratky=zahraj(d.klic==="bass"?n.midi:n.druhaMidi,.65);
    doprovodCasovac=setTimeout(krok,n.metronomRukou?30000/tempoSouhry():n.rytmusRukou?500:750);
  };krok();
}
let ucitelData = typeof LubaUcitel !== "undefined" ? LubaUcitel.nacti(localStorage) : null;
let ucitelPokus = null;
let ucitelRizeneNastaveni = null;
let soustredeniRucne = false;
let fullscreenKvuliOtoceni = false;
let orientaceGenerovani = null;
let panelPozastavilHru = false;
let akademieAktivni = false;
let vybranaLekce = 0;
let vizualniTrioly=false;
let vizualniVykladViden=new Set();
let vizualniPoslech=null;
let lekceRezim = "practice";
let volnaNastaveni = {...volba};
const VOLNE_ROZSAHY = {treble:[[60,62,64,65,67],[67,69,71,72,74],[72,74,76,77,79]],bass:[[40,41,43,45,47],[47,48,50,52,53],[50,52,53,55,57]]};
let volneVolby = nactiVolneVolby();
let casovyTrenink = null;
let casovyInterval = null;
function nactiVolneVolby(){
  try{const p=JSON.parse(localStorage.getItem("lubapiano-volny-extra-01")||"{}");return {dual:p.dual==="mixed"?"mixed":"alternate",rozsah:["auto","low","middle","high","all"].includes(p.rozsah)?p.rozsah:"auto",minuty:[0,1,3,5,10,15,20,30].includes(p.minuty)?p.minuty:0};}
  catch{return {dual:"alternate",rozsah:"auto",minuty:0};}
}
function ulozVolneVolby(){try{localStorage.setItem("lubapiano-volny-extra-01",JSON.stringify(volneVolby));}catch{}}
function volnyPar(){return !akademieAktivni&&volba.clef==="both"&&volneVolby.dual==="mixed"&&!!midiVstup&&midiVstup.state!=="disconnected";}
function volnyRozsah(klic,volbaRozsahu,naSirku,dvojita){
  const polohy=VOLNE_ROZSAHY[klic];
  const i=["low","middle","high"].indexOf(volbaRozsahu);
  if(i>=0)return polohy[i].slice();
  if(volbaRozsahu==="all")return [...new Set(polohy.flat())].sort((a,b)=>a-b);
  return rozsahProCviceni(klic,dvojita,naSirku);
}
function volneNoty(pocet,clef,par,rozsah,naSirku,nahoda=Math.random){
  const vysledek=[],minule={},polohy={};
  function jedna(klic){
    const moznosti=volnyRozsah(klic,rozsah,naSirku,clef==="both");
    const jine=moznosti.filter(m=>m!==minule[klic]);const pool=jine.length?jine:moznosti;
    const midi=pool[Math.floor(nahoda()*pool.length)];minule[klic]=midi;
    const p=VOLNE_ROZSAHY[klic],pevna=["low","middle","high"].indexOf(rozsah);let poloha=pevna>=0?pevna:polohy[klic];
    if(poloha===undefined||!p[poloha]?.includes(midi))poloha=p.findIndex(x=>x.includes(midi));
    const i=poloha<0?-1:p[poloha].indexOf(midi);
    const prstoklad=i<0?null:{prst:klic==="bass"?5-i:i+1,posun:polohy[klic]!==undefined&&polohy[klic]!==poloha};
    if(poloha>=0)polohy[klic]=poloha;
    return {midi,klic,prstoklad,stav:null,kresba:null};
  }
  let pred="bass";
  for(let i=0;i<pocet;i++){
    if(clef!=="both"){vysledek.push(jedna(clef));continue;}
    const dvojice=par&&(i===1||i>1&&nahoda()<.36);
    if(dvojice){const t=jedna("treble"),b=jedna("bass");vysledek.push({...t,druhaMidi:b.midi,druhyPrstoklad:b.prstoklad});continue;}
    if(i%2===0)pred=nahoda()<.5?"treble":"bass";else pred=pred==="treble"?"bass":"treble";
    vysledek.push(jedna(pred));
  }
  return vysledek;
}
function pocetKrokuCviceni(){
  return casovyTrenink||(typeof cviceni!=="undefined"&&cviceni[0]?.rytmusRukou)?cviceni.length:CELKEM;
}
function zastavCasovyTrenink(){if(casovyInterval!==null){clearInterval(casovyInterval);casovyInterval=null;}}
function casovyZbyva(stav,ted,aktivni){
  if(stav.posledni!==null&&aktivni)stav.zbyva=Math.max(0,stav.zbyva-Math.max(0,ted-stav.posledni));
  stav.posledni=ted;
  return stav.zbyva;
}
function vykresliCasovyTrenink(){
  if(!casovyTrenink)return;
  const s=Math.ceil(casovyTrenink.zbyva/1000),cas=Math.floor(s/60)+":"+String(s%60).padStart(2,"0");
  ui.progress.textContent=cas+" · "+index+" kroků";
  const hodiny=document.getElementById("freeClock");if(hodiny)hodiny.textContent=cas;
  ui.progressFill.style.width=(100*(1-casovyTrenink.zbyva/casovyTrenink.celkem))+"%";
}
function tikCasovehoTreninku(){
  if(!casovyTrenink||!spusteno||hotovo||aktualniObrazovka!=="play")return;
  casovyZbyva(casovyTrenink,performance.now(),!rucnePozastaveno&&(bezi||cekamNaOpravu));
  vykresliCasovyTrenink();
  if(casovyTrenink.zbyva===0)konciCviceni();
}
function spustCasovyTrenink(){
  if(!casovyTrenink)return;
  zastavCasovyTrenink();casovyTrenink.posledni=performance.now();
  casovyInterval=setInterval(tikCasovehoTreninku,100);
}
function doplnCasoveNoty(){
  if(!casovyTrenink||cviceni.length-index>8)return;
  // Udržujeme jen aktuální SVG uzly; dosavadní výsledky zůstávají pro skóre.
  for(let i=0;i<index-2;i++)cviceni[i].kresba=null;
  cviceni.push(...volneNoty(20,volba.clef,casovyTrenink.par,volneVolby.rozsah,window.innerWidth>window.innerHeight));
  vykresliOsnovu();
}
function jeLekceDvojic(){
  return typeof akademieAktivni!=="undefined"&&akademieAktivni&&typeof vybranaLekce!=="undefined"&&LEKCE[vybranaLekce]?.krok==="two-hands-pair";
}
function jeLekceTrojic(){
  return jeLekceDvojic()&&souhraPocet>2;
}
function povoleneSouhry(profil){
  return profil==="midi"?[2,3,4,5]:[2];
}
function nastavPocetSouhry(pocet,profil){
  return povoleneSouhry(profil).includes(Number(pocet))?Number(pocet):2;
}
function nactiZkouskySouhry(ulozene){
  const n=x=>Number.isInteger(x)?Math.max(0,Math.min(2,x)):0;
  return {3:n(ulozene.souhra?.[3]??(ulozene.poradiTeckovanych===1&&ulozene.rozdelenaSouhra!==1?ulozene.zkousky?.[47]:0)),4:n(ulozene.souhra?.[4]),5:n(ulozene.souhra?.[5])};
}
function vzorSouhry(pocet){
  return {midi:pocet>=4?60:64,druhaMidi:48,...(pocet>=3?{tretiMidi:pocet>=4?64:67}:{}),...(pocet>=4?{ctvrtaMidi:67}:{}),...(pocet>=5?{pataMidi:52}:{})};
}
function serieTrojic(pocet,nahoda=Math.random,predchozi=[],hlasy=3){
  // Bas je kořen jednoduchého akordu, pravá ruka hraje dostupnou tercii.
  const vzory=hlasy>=4?[[48,60,64,67,52],[50,62,65,69,53],[52,64,67,71,55],[53,60,65,69,57],[55,62,67,71,59]]:[[48,64,67],[50,65,69],[52,67,71],[53,65,69],[55,67,71]];
  const vyber=a=>a[Math.min(a.length-1,Math.floor(nahoda()*a.length))];
  const vysledek=[];
  let minuly=-1;
  for(let i=0;i<pocet;i++){
    const moznosti=vzory.map((_,j)=>j).filter(j=>j!==minuly);
    const j=vyber(moznosti),[bas,vrch,treti,ctvrta,pata]=vzory[j];
    vysledek.push({midi:vrch,druhaMidi:bas,tretiMidi:treti,...(hlasy>=4?{ctvrtaMidi:ctvrta}:{}),...(hlasy>=5?{pataMidi:pata}:{}),klic:"treble",stav:null,kresba:null});
    minuly=j;
  }
  if(pocet>0&&predchozi.length===pocet&&vysledek.every((n,i)=>n.midi===predchozi[i].midi&&n.druhaMidi===predchozi[i].druhaMidi&&n.tretiMidi===predchozi[i].tretiMidi&&n.ctvrtaMidi===predchozi[i].ctvrtaMidi&&n.pataMidi===predchozi[i].pataMidi)){
    const [bas,vrch,treti,ctvrta,pata]=vzory.find(([b])=>b!==vysledek[0].druhaMidi&&b!==vysledek[1]?.druhaMidi);
    Object.assign(vysledek[0],{midi:vrch,druhaMidi:bas,tretiMidi:treti,...(hlasy>=4?{ctvrtaMidi:ctvrta}:{}),...(hlasy>=5?{pataMidi:pata}:{})});
  }
  return vysledek;
}
function odpovedNaTrojici(nota,midi,id,drzene){
  if(!/^(midi:|dotyk:)/.test(id)||!drzene.has(id))return "wait";
  const cile=[nota.midi,nota.druhaMidi,nota.tretiMidi,nota.ctvrtaMidi,nota.pataMidi].filter(Number.isInteger),zdroj=id.split(":")[0];
  const stisky=nota.souzvukStisky??=new Map();
  for(const [k] of stisky)if(!drzene.has(k)||k.split(":")[0]!==zdroj)stisky.delete(k);
  if(!cile.includes(midi)){stisky.clear();return "wrong";}
  stisky.set(id,midi);
  if(cile.every(m=>[...stisky.values()].includes(m))){stisky.clear();return "ok";}
  return "wait";
}
function serieDvojic(pocet,zkouska=false,nahoda=Math.random,predchozi=[]){
  const basy=[48,50,52,53,55],vrchy=[64,65,67,69,71];
  const vyber=a=>a[Math.min(a.length-1,Math.floor(nahoda()*a.length))];
  const vysledek=[];
  let bas=vyber(basy),vrch=vyber(vrchy);
  for(let i=0;i<pocet;i++){
    const minula=vysledek.at(-1);
    // Jednoduchá melodie se pohybuje po sousedních tónech nebo malým skokem.
    // Bas zůstává první dvě doby ve stejné poloze a pak může přejít dál.
    if(i>0){
      const blizke=vrchy.filter(m=>Math.abs(vrchy.indexOf(m)-vrchy.indexOf(vrch))<=(zkouska?2:1));
      if(i%2===0)bas=vyber(basy.filter(m=>Math.abs(basy.indexOf(m)-basy.indexOf(bas))<=2));
      const moznosti=blizke.filter(m=>m!==minula.midi||bas!==minula.druhaMidi);
      vrch=vyber(moznosti.length?moznosti:blizke);
    }
    vysledek.push({midi:vrch,druhaMidi:bas,klic:"treble",stav:null,kresba:null});
  }
  // Ani při náhodně shodném výběru se bezprostředně předchozí série neopakuje.
  if(pocet>0&&predchozi.length===pocet&&vysledek.every((n,i)=>n.midi===predchozi[i].midi&&n.druhaMidi===predchozi[i].druhaMidi)){
    const n=vysledek[0],druha=vysledek[1];
    n.midi=vrchy.find(m=>m!==n.midi&&Math.abs(vrchy.indexOf(m)-vrchy.indexOf(n.midi))<=1&&(!druha||m!==druha.midi||n.druhaMidi!==druha.druhaMidi))??n.midi;
    if(n.midi===predchozi[0].midi){n.druhaMidi=basy.find(m=>m!==n.druhaMidi&&(!druha||m!==druha.druhaMidi||n.midi!==druha.midi));}
  }
  return vysledek;
}
function otoceniDvojicPredHrou(){
  if(!jeLekceDvojic()||ucitelProfil()==="midi"||window.innerWidth>=window.innerHeight)return false;
  const dotyk=window.matchMedia?.("(pointer: coarse)")?.matches||window.innerWidth<=600;
  if(!dotyk)return false;
  zpetnaVazba("Pro obě ruce potřebuješ více místa. Otáčím na šířku…");
  void nastavOrientaci("landscape",true);
  return true;
}
function aktualizujPauzuDvojic(){
  const b=document.getElementById("pairResume");
  if(b)b.hidden=!(jeLekceDvojic()&&spusteno&&!hotovo&&rucnePozastaveno);
}
function odpovedNaDvojici(nota,midi,id,drzene){
  if(!/^(midi:|dotyk:)/.test(id)||!drzene.has(id))return "wait";
  if(midi!==nota.midi&&midi!==nota.druhaMidi){nota.parPrvni=null;return "wrong";}
  const prvni=nota.parPrvni;
  if(prvni&&prvni.id!==id&&prvni.midi!==midi&&drzene.has(prvni.id)&&prvni.id.split(":")[0]===id.split(":")[0]){
    nota.parPrvni=null;return "ok";
  }
  nota.parPrvni={midi,id};return "wait";
}
function odpovedNaPar(nota,midi,identifikator,drzene){
  if(!identifikator.startsWith("midi:"))return "wrong";
  if(midi!==nota.midi&&midi!==nota.druhaMidi){nota.parPrvni=null;return "wrong";}
  const prvni=nota.parPrvni;
  if(prvni&&prvni.midi!==midi&&drzene.has(prvni.id)){nota.parPrvni=null;return "ok";}
  nota.parPrvni={midi,id:identifikator.slice(5)};return "wait";
}
// Lokální vývojový režim je nezávislý na výsledcích Akademie.
// Experimentální MIDI zápisník. Originální MIDI je nezávislé na odhadu not.
function nactiMidiZapisnik(uloziste){
  try{const a=JSON.parse(uloziste.getItem("lubapiano-midi-zapisnik-01")||"[]");return Array.isArray(a)?a.filter(x=>x&&Array.isArray(x.events)&&Number.isFinite(x.bpm)):[];}catch{return [];}
}
function ulozMidiZapisnik(uloziste,zaznamy){
  try{uloziste.setItem("lubapiano-midi-zapisnik-01",JSON.stringify(zaznamy));return true;}catch{return false;}
}
function midiZapisnikNoty(zaznam){
  const aktivni=new Map(),noty=[];
  for(const e of zaznam.events){
    const typ=e.data[0]&240,kanal=e.data[0]&15,m=e.data[1],v=e.data[2],id=kanal+":"+m;
    if(typ===144&&v>0){
      if(aktivni.has(id)){const n=aktivni.get(id);noty.push({...n,konec:e.t});}
      aktivni.set(id,{midi:m,kanal,zacatek:e.t,velocity:v});
    }else if(typ===128||(typ===144&&v===0)){
      if(aktivni.has(id)){const n=aktivni.get(id);noty.push({...n,konec:e.t});aktivni.delete(id);}
    }
  }
  const posledni=Math.max(0,zaznam.konec||0,zaznam.events.at(-1)?.t||0);
  for(const n of aktivni.values())noty.push({...n,konec:Math.max(n.zacatek+1,posledni)});
  return noty.sort((a,b)=>a.zacatek-b.zacatek||a.midi-b.midi);
}
function midiZapisnikPrepis(zaznam){
  const noty=midiZapisnikNoty(zaznam);if(!noty.length)return [];
  const zac=noty[0].zacatek,jednotka=60000/zaznam.bpm/4;
  if(zaznam.rezim==="takty")return midiZapisnikViceTaktu(noty,jednotka,zaznam.podrobny===true);
  const jednoduchy=zaznam.rezim==="takt";
  const detail=jednoduchy&&zaznam.podrobny===true;
  const hodnoty=jednoduchy&&!detail?[2,4,8,16]:[1,2,3,4,6,8,12,16];
  const monofonni=jednoduchy&&noty.every((n,i)=>i===0||n.zacatek>=noty[i-1].konec);
  const prepis=noty.map((n,i)=>{
    const mrizka=jednoduchy&&!detail?2:1;
    const krok=Math.max(0,Math.round((n.zacatek-zac)/jednotka/mrizka)*mrizka);
    let skutecna=Math.max(1,(n.konec-n.zacatek)/jednotka);
    // Krátká mezera pro zvednutí prstu není v jednoduchém souvislém taktu pomlka.
    if(monofonni){
      const dalsi=noty[i+1]?.zacatek??(zac+16*jednotka);
      const mezera=(dalsi-n.konec)/jednotka;
      if(mezera>=0&&mezera<=(detail?0.65:1.2))skutecna=Math.max(skutecna,(dalsi-n.zacatek)/jednotka);
    }
    const volby=jednoduchy?hodnoty.filter(d=>d<=16-krok%16):hodnoty;
    const delka=volby.reduce((a,b)=>Math.abs(b-skutecna)<Math.abs(a-skutecna)?b:a);
    return {...n,krok,delka,takt:Math.floor(krok/16),pozice:krok%16};
  });
  return detail&&zaznam.vyrovnat===true?midiZapisnikVyrovnej(prepis,jednotka):prepis;
}
// Více taktů: odhad délky a rozdělení na zapisovatelné hodnoty s ligaturami.
function midiZapisnikViceTaktu(noty,jednotka,detail){
  const zac=noty[0].zacatek,mrizka=detail?1:2;
  const hodnoty=detail?[16,12,8,6,4,3,2,1]:[16,8,4,2],vys=[];
  for(const [i,n] of noty.entries()){
    const krok=Math.max(0,Math.round((n.zacatek-zac)/jednotka/mrizka)*mrizka);
    let skutecna=Math.max(mrizka,(n.konec-n.zacatek)/jednotka);
    const dalsi=noty.slice(i+1).find(q=>(q.midi>=60)===(n.midi>=60)&&q.zacatek>n.zacatek+Math.min(75,jednotka*.3));
    if(dalsi&&dalsi.zacatek>=n.konec&&(dalsi.zacatek-n.konec)/jednotka<=(detail?.65:1.2))skutecna=Math.max(skutecna,(dalsi.zacatek-n.zacatek)/jednotka);
    // U tónu překračujícího takt zachovej celkovou délku na mřížce.
    const presah=skutecna>16-krok%16+.5;
    const delka=presah||skutecna>16?Math.max(mrizka,Math.round(skutecna/mrizka)*mrizka):
      (detail?hodnoty:[16,12,8,6,4,2]).reduce((a,b)=>Math.abs(b-skutecna)<=Math.abs(a-skutecna)?b:a);
    let p=krok,zbyva=delka;
    while(zbyva>0){
      const prostor=16-p%16,d=hodnoty.find(h=>h<=zbyva&&h<=prostor)||mrizka;
      vys.push({...n,krok:p,takt:Math.floor(p/16),pozice:p%16,delka:d,spojId:i,vazbaZpet:p!==krok,vazbaDal:zbyva>d});
      p+=d;zbyva-=d;
    }
  }
  return vys.sort((a,b)=>a.krok-b.krok||a.midi-b.midi||a.spojId-b.spojId);
}
function midiZapisnikTakty(n,vice){
  if(!n.length)return [];
  const t=[...new Set(n.map(q=>q.takt))].sort((a,b)=>a-b);
  return vice?Array.from({length:t.at(-1)+1},(_,i)=>i):t;
}
// Volitelný odhad souvislé fráze: úmysl z MIDI není možné zjistit jednoznačně.
// Nejprve konzervativní rozlišení akordu od postupných stisků. Původní data neměníme.
function midiZapisnikVyrovnej(n,jednotka){
  const a=n.map(q=>({...q})),prvni=a[0]?.zacatek??0;
  const mez=Math.min(75,jednotka*.3);
  const klic=q=>q.midi>=60?"treble":"bass";
  const poz=(q,p,d=q.delka)=>{q.krok=p;q.takt=Math.floor(p/16);q.pozice=p%16;q.delka=d;};
  for(const k of ["treble","bass"]){
    const hlas=a.filter(q=>klic(q)===k);
    // Čtyři přibližně rovnoměrné krátké tóny v první době a dlouhý závěr.
    // Pouze pro tuto jasnou skupinu v jediném taktu, pouze při zapnutém vyrovnání.
    if(a.length===5&&hlas.length===5){
      const kratke=hlas.slice(0,4),posledni=hlas[4];
      const jednotky=q=>(q.konec-q.zacatek)/jednotka;
      const zac=q=>(q.zacatek-prvni)/jednotka;
      const rozestupy=hlas.slice(1).map((q,i)=>(q.zacatek-hlas[i].zacatek)/jednotka);
      if(kratke.every((q,i)=>jednotky(q)>=.45&&jednotky(q)<=1.65&&Math.abs(zac(q)-i)<=1.45)
        &&rozestupy.every(d=>d>=.3&&d<=2.25)&&zac(posledni)>=2.5&&zac(posledni)<=5.5
        &&jednotky(posledni)>=8.8&&(posledni.konec-prvni)/jednotka>=12.8
        &&(posledni.konec-prvni)/jednotka<=17){
        kratke.forEach((q,i)=>poz(q,i,1));poz(posledni,4,12);continue;
      }
    }
    let skupina=null;
    for(const q of hlas){
      if(!skupina){skupina={zacatek:q.zacatek,krok:q.krok};continue;}
      if(q.zacatek-skupina.zacatek<=mez){
        // Skutečně blízké stisky mohou sdílet pozici, nikdy je neposouváme násilím.
        if(Math.abs(q.krok-skupina.krok)<=1)poz(q,skupina.krok,Math.min(q.delka,16-skupina.krok%16));
        continue;
      }
      if(q.krok<=skupina.krok){
        const p=skupina.krok+1;
        if(p<16)poz(q,p,[1,2,3,4,6,8,12,16].filter(d=>d<=16-p%16&&d<=q.delka).at(-1)||1);
      }
      skupina={zacatek:q.zacatek,krok:q.krok};
    }
  }
  return a;
}
// Trámce pouze pro souvislé stejně dlouhé osminy/šestnáctiny v jedné době.
function midiZapisnikTramce(n){
  const vys=[];
  for(const k of ["treble","bass"]){
    const a=n.filter(q=>(q.midi>=60?"treble":"bass")===k).sort((a,b)=>a.pozice-b.pozice);
    let g=[];
    const uloz=()=>{if(g.length>1)vys.push(g);g=[];};
    for(const q of a){
      const stejna=a.filter(x=>x.pozice===q.pozice).length===1;
      if(!stejna||![1,2].includes(q.delka)){uloz();continue;}
      const p=g.at(-1);
      if(p&&(p.delka!==q.delka||p.pozice+p.delka!==q.pozice||Math.floor(p.pozice/4)!==Math.floor(q.pozice/4)))uloz();
      g.push(q);
    }
    uloz();
  }
  return vys;
}
// Pomlky odvozujeme pouze z pracovní mřížky, originální MIDI neměníme.
function midiZapisnikPomlky(n,k){
  const obsazeno=Array(16).fill(false);
  for(const q of n.filter(q=>(q.midi>=60?"treble":"bass")===k))
    for(let i=q.pozice;i<Math.min(16,q.pozice+q.delka);i++)obsazeno[i]=true;
  const vys=[];
  for(let i=0;i<16;){
    if(obsazeno[i]){i++;continue;}
    let j=i;while(j<16&&!obsazeno[j])j++;
    while(i<j){const d=[16,8,4,2,1].find(d=>d<=j-i&&i%d===0);vys.push({pozice:i,delka:d});i+=d;}
  }
  return vys;
}
function midiZapisnikSoubor(zaznam){
  // Standard MIDI File 0, jedna stopa, 480 PPQ; zachovává kanály, velocity i CC.
  const vlq=n=>{n=Math.max(0,Math.round(n));const a=[n&127];while(n>=128){n=Math.floor(n/128);a.unshift((n&127)|128);}return a;};
  const bpm=Math.max(20,Math.min(240,zaznam.bpm)),tempo=Math.round(60000000/bpm);
  const stopa=[0,255,81,3,(tempo>>16)&255,(tempo>>8)&255,tempo&255,0,255,88,4,4,2,24,8];
  let pred=0;const drzi=new Map(),pedaly=new Set();
  for(const e of zaznam.events){
    const data=e.data,typ=data[0]&240,id=(data[0]&15)+":"+data[1];
    if(![128,144,176].includes(typ)||data.length!==3)continue;
    const tick=Math.max(pred,Math.round(e.t*bpm*480/60000));
    stopa.push(...vlq(tick-pred),...data);pred=tick;
    if(typ===144&&data[2]>0)drzi.set(id,data);
    else if(typ===128||typ===144)drzi.delete(id);
    if(typ===176&&data[1]===64){if(data[2]>=64)pedaly.add(data[0]&15);else pedaly.delete(data[0]&15);}
  }
  const konec=Math.max(pred,Math.round((zaznam.konec||0)*bpm*480/60000));
  let delta=konec-pred;
  for(const data of drzi.values()){stopa.push(...vlq(delta),128|(data[0]&15),data[1],0);delta=0;}
  for(const kanal of pedaly){stopa.push(...vlq(delta),176|kanal,64,0);delta=0;}
  stopa.push(...vlq(delta),255,47,0);
  const n=stopa.length;
  return new Uint8Array([77,84,104,100,0,0,0,6,0,0,0,1,1,224,77,84,114,107,(n>>>24)&255,(n>>>16)&255,(n>>>8)&255,n&255,...stopa]);
}
// Přehrává se originální časování, nikoli odhadnuté délky not.
function midiZapisnikPlanPrehravani(z){
  const prvni=z.events.find(e=>(e.data[0]&240)===144&&e.data[2]>0);
  if(!prvni)return null;
  const events=z.events.map(e=>({t:Math.max(0,e.t-prvni.t),data:[...e.data]}));
  let konec=events.at(-1)?.t||0;
  for(const n of midiZapisnikNoty(z))konec=Math.max(konec,n.konec-prvni.t);
  return {events,konec};
}
let midiZapisnikData=nactiMidiZapisnik(localStorage),midiZapisnikAktivni=null,midiZapisnikStart=0,midiZapisnikVybrany=-1;
let midiZapisnikTaktTimery=[],midiZapisnikPrvni=null,midiZapisnikPrehravani=null,midiZapisnikViceTimer=null;
function midiZapisnikZrusTakt(){
  for(const timer of midiZapisnikTaktTimery)clearTimeout(timer);
  midiZapisnikTaktTimery=[];clearTimeout(midiZapisnikViceTimer);midiZapisnikViceTimer=null;midiZapisnikPrvni=null;
}
function midiZapisnikSpustVice(z,t){
  midiZapisnikPrvni=t;
  const doba=60000/z.bpm,zac=midiZapisnikStart+t;
  const ukaz=i=>midiZapisnikStav("● Nahrávám · takt "+(Math.floor(i/4)+1)+" · doba "+(i%4+1)+" / 4 · "+z.events.length+" MIDI událostí");
  ukaz(0);let posledni=0;
  const tik=()=>{
    if(midiZapisnikAktivni!==z)return;
    const i=Math.max(posledni,Math.floor((performance.now()-zac+2)/doba));
    if(i>posledni){posledni=i;zahrajKlikRytmu(i%4===0);ukaz(i);}
    midiZapisnikViceTimer=setTimeout(tik,Math.max(1,zac+(posledni+1)*doba-performance.now()));
  };
  midiZapisnikViceTimer=setTimeout(tik,Math.max(1,zac+doba-performance.now()));
}
function midiZapisnikSpustTakt(z,t){
  midiZapisnikPrvni=t;
  const doba=60000/z.bpm;
  for(let i=1;i<=4;i++){
    const cekani=Math.max(0,midiZapisnikStart+t+i*doba-performance.now());
    midiZapisnikTaktTimery.push(setTimeout(()=>{
      if(midiZapisnikAktivni!==z)return;
      if(i===4){
        midiZapisnikStav("Takt hotový · ukládám uvolnění poslední klávesy…");
        midiZapisnikTaktTimery.push(setTimeout(()=>{if(midiZapisnikAktivni===z)midiZapisnikStop();},180));
      }else{
        zahrajKlikRytmu(false);
        midiZapisnikStav("● Takt · "+(i+1)+" / 4 · "+z.events.length+" událostí");
      }
    },cekani));
  }
}
function midiZapisnikZastavPrehravani(zprava=""){
  const p=midiZapisnikPrehravani;if(!p)return;
  midiZapisnikPrehravani=null;clearTimeout(p.timer);
  for(const v of [...p.hlasy.values(),...p.pedalHlasy])ukonciDrzenyZvuk(v.hlas,true);
  p.hlasy.clear();p.pedalHlasy.clear();
  document.getElementById("mzPlay").textContent="▶ Přehrát záznam";
  if(zprava)midiZapisnikStav(zprava);
}
async function midiZapisnikPrehraj(){
  if(midiZapisnikPrehravani){midiZapisnikZastavPrehravani("Přehrávání zastaveno.");return;}
  if(midiZapisnikAktivni)return;
  const z=midiZapisnikData[midiZapisnikVybrany],plan=z&&midiZapisnikPlanPrehravani(z);
  if(!plan){midiZapisnikStav("Záznam neobsahuje žádné tóny.");return;}
  if(!zvukZapnuty){midiZapisnikStav("Nejprve zapni zvuk aplikace v nastavení.");return;}
  const p={timer:null,hlasy:new Map(),pedal:new Set(),pedalHlasy:new Set()};
  midiZapisnikPrehravani=p;document.getElementById("mzPlay").textContent="■ Zastavit přehrávání";
  midiZapisnikStav("Připravuji zvuk piana…");
  try{
    if(!(typeof pouzijMidiZvuk==="function"&&pouzijMidiZvuk())){
    const ctx=ziskejZvukovyKontext();if(!ctx)throw Error("Audio");
    if(ctx.state==="suspended")await ctx.resume();
    const tony=[...new Set(midiZapisnikNoty(z).map(n=>n.midi))].slice(0,24);
    for(let i=0;i<tony.length&&midiZapisnikPrehravani===p;i+=3)await Promise.all(tony.slice(i,i+3).map(n=>nactiKlavirniVzorek(n)));
    }else if(!vyberMidiZvukPort())throw Error("MIDI výstup není připojen");
    if(midiZapisnikPrehravani!==p)return;
    const start=performance.now();let i=0;
    const uvolni=v=>{if(p.pedal.has(v.kanal))p.pedalHlasy.add(v);else ukonciDrzenyZvuk(v.hlas);};
    const krok=()=>{
      if(midiZapisnikPrehravani!==p)return;
      const ted=performance.now()-start;
      while(i<plan.events.length&&plan.events[i].t<=ted+1){
        const {data}=plan.events[i++],typ=data[0]&240,kanal=data[0]&15,m=data[1],v=data[2],id=kanal+":"+m;
        if(typ===144&&v>0){
          if(p.hlasy.has(id))uvolni(p.hlasy.get(id));
          const hlas=vytvorZvukovyHlas(m,true);if(hlas)p.hlasy.set(id,{hlas,kanal});
        }else if(typ===128||typ===144){
          const h=p.hlasy.get(id);if(h){p.hlasy.delete(id);uvolni(h);}
        }else if(typ===176&&m===64){
          if(v>=64)p.pedal.add(kanal);
          else{p.pedal.delete(kanal);for(const h of [...p.pedalHlasy])if(h.kanal===kanal){p.pedalHlasy.delete(h);ukonciDrzenyZvuk(h.hlas);}}
        }
      }
      if(i===plan.events.length&&ted>=plan.konec){midiZapisnikZastavPrehravani("Přehráno · originální časování MIDI.");return;}
      p.timer=setTimeout(krok,Math.max(0,(plan.events[i]?.t??plan.konec)-(performance.now()-start)));
    };
    midiZapisnikStav("▶ Přehrávám původní záznam…");krok();
  }catch{if(midiZapisnikPrehravani===p)midiZapisnikZastavPrehravani("Zvuk se nepodařilo spustit. MIDI zůstává uloženo.");}
}
function midiZapisnikOtevren(){
  const p=document.getElementById("midiZapisnik");return Boolean(p&&!p.hidden&&!ui.debugOverlay.hidden);
}
function midiZapisnikStav(zprava){
  document.getElementById("mzStatus").textContent=zprava;
}
function midiZapisnikUloz(){
  const ok=ulozMidiZapisnik(localStorage,midiZapisnikData);
  if(!ok)midiZapisnikStav("Úložiště odmítlo zápis! Stáhni zálohu JSON nebo MIDI, než aplikaci zavřeš.");
  return ok;
}
function midiZapisnikPrijmi(event){
  if(!midiZapisnikOtevren())return false;
  const a=event.data,typ=a[0]&240;
  if(midiZapisnikAktivni&&a.length===3&&[128,144,176].includes(typ)){
    const z=midiZapisnikAktivni,t=Math.max(z.events.at(-1)?.t||0,Math.round(casVstupu(event)-midiZapisnikStart));
    z.events.push({t,data:Array.from(a)});z.konec=t;
    if((z.rezim==="takt"||z.rezim==="takty")&&midiZapisnikPrvni===null&&typ===144&&a[2]>0){if(z.rezim==="takt")midiZapisnikSpustTakt(z,t);else midiZapisnikSpustVice(z,t);}
    if(midiZapisnikUloz()&&z.rezim!=="takt"&&z.rezim!=="takty")midiZapisnikStav("● Nahrávám · "+z.events.length+" MIDI událostí · průběžně uloženo");
    else if(z.rezim==="takt"&&midiZapisnikPrvni===t&&typ===144&&a[2]>0)midiZapisnikStav("● Takt · 1 / 4 · první tón uložen");
  }
  return true;
}
function midiZapisnikNahrat(rezim="volne"){
  if(!midiZapisnikOtevren()||midiZapisnikAktivni)return;
  if(!midiVstup||midiVstup.state==="disconnected"){midiZapisnikStav("Nejprve připoj MIDI piano.");return;}
  const bpm=Math.max(20,Math.min(240,Number(document.getElementById("mzBpm").value)||60));
  midiZapisnikZastavPrehravani();midiZapisnikZrusTakt();
  const z={datum:new Date().toISOString(),bpm,rezim,podrobny:rezim!=="volne"&&document.getElementById("mzDetail").checked,events:[],konec:0};
  if(rezim!=="volne"&&zvukZapnuty){try{const ctx=ziskejZvukovyKontext();if(ctx?.state==="suspended")void ctx.resume().catch(()=>{});}catch{}}
  midiZapisnikData.push(z);midiZapisnikVybrany=midiZapisnikData.length-1;
  midiZapisnikAktivni=z;midiZapisnikStart=performance.now();
  midiAktivni.clear();
  document.getElementById("mzRecord").disabled=true;document.getElementById("mzRecordBar").disabled=true;document.getElementById("mzRecordMulti").disabled=true;document.getElementById("mzPlay").disabled=true;
  document.getElementById("mzStop").disabled=false;
  document.getElementById("mzBpm").disabled=true;document.getElementById("mzDetail").disabled=true;document.getElementById("mzSmooth").disabled=true;
  document.getElementById("mzTakes").disabled=true;
  document.getElementById("mzScore").replaceChildren();
  midiZapisnikSeznam();
  if(midiZapisnikUloz())midiZapisnikStav(rezim==="takt"?"Připraveno · první tón spustí 4 doby. Hraj jednotlivé tóny.":rezim==="takty"?"Připraveno · první tón spustí metronom. Nahráváš až do stisku Zastavit.":"● Nahrávám. Začni hrát; první tón určí začátek osnovy.");
}
function midiZapisnikStop(){
  if(!midiZapisnikAktivni)return;
  midiZapisnikZrusTakt();
  midiZapisnikAktivni.konec=Math.max(midiZapisnikAktivni.konec,Math.round(performance.now()-midiZapisnikStart));
  midiZapisnikAktivni=null;midiAktivni.clear();
  document.getElementById("mzRecord").disabled=false;document.getElementById("mzRecordBar").disabled=false;document.getElementById("mzRecordMulti").disabled=false;
  document.getElementById("mzStop").disabled=true;
  document.getElementById("mzBpm").disabled=false;document.getElementById("mzDetail").disabled=false;document.getElementById("mzSmooth").disabled=false;
  document.getElementById("mzTakes").disabled=false;
  const ulozeno=midiZapisnikUloz();
  midiZapisnikSeznam();
  if(ulozeno)midiZapisnikStav("Uloženo. Můžeš si záznam přehrát nebo stáhnout MIDI.");
  try{midiZapisnikKresli();}catch{midiZapisnikStav("Přepis se nepodařilo vykreslit. MIDI zůstává k dispozici; stáhni si MIDI a zálohu JSON.");}
}
function midiZapisnikSmaz(){
  if(midiZapisnikAktivni||!midiZapisnikData[midiZapisnikVybrany])return;
  if(!window.confirm("Smazat vybraný záznam "+(midiZapisnikVybrany+1)+"? Tuto akci nelze vrátit."))return;
  midiZapisnikZastavPrehravani();
  const nove=midiZapisnikData.filter((_,i)=>i!==midiZapisnikVybrany);
  if(!ulozMidiZapisnik(localStorage,nove)){midiZapisnikStav("Smazání se nepodařilo. Záznam zachován.");return;}
  midiZapisnikData=nove;midiZapisnikVybrany=Math.min(midiZapisnikVybrany,nove.length-1);
  const z=nove[midiZapisnikVybrany];if(z)document.getElementById("mzBpm").value=z.bpm;
  midiZapisnikSeznam();midiZapisnikKresli();midiZapisnikStav("Vybraný záznam smazán.");
}
function midiZapisnikSeznam(){
  const select=document.getElementById("mzTakes");select.replaceChildren();
  for(const [i,z] of midiZapisnikData.entries()){
    const o=document.createElement("option");o.value=String(i);o.textContent="Záznam "+(i+1)+" · "+new Date(z.datum).toLocaleString("cs-CZ")+" · "+z.events.length+" událostí";select.append(o);
  }
  if(midiZapisnikVybrany<0)midiZapisnikVybrany=midiZapisnikData.length-1;
  select.value=String(midiZapisnikVybrany);
  document.getElementById("mzDelete").disabled=Boolean(midiZapisnikAktivni)||!midiZapisnikData[midiZapisnikVybrany];
  document.getElementById("mzPlay").disabled=Boolean(midiZapisnikAktivni)||!midiZapisnikData[midiZapisnikVybrany]?.events.some(e=>(e.data[0]&240)===144&&e.data[2]>0);
}
function midiZapisnikKresli(){
  const z=midiZapisnikData[midiZapisnikVybrany],cil=document.getElementById("mzScore");cil.replaceChildren();
  document.getElementById("mzPlay").disabled=Boolean(midiZapisnikAktivni)||!z?.events.some(e=>(e.data[0]&240)===144&&e.data[2]>0);
  if(!z){document.getElementById("mzSmooth").disabled=true;return;}
  document.getElementById("mzSmooth").disabled=Boolean(midiZapisnikAktivni)||z.rezim!=="takt"||z.podrobny!==true;
  const n=midiZapisnikPrepis({...z,vyrovnat:document.getElementById("mzSmooth").checked,bpm:Math.max(20,Math.min(240,Number(document.getElementById("mzBpm").value)||z.bpm))});
  if(!n.length){cil.textContent="Zatím žádné noty.";return;}
  const prirozene=[0,2,4,5,7,9,11],jmena=["C","Cis","D","Dis","E","F","Fis","G","Gis","A","B","H"];
  const zapis=m=>prirozene.includes(m%12)?{zaklad:m,znak:null}:m%12===10?{zaklad:m+1,znak:"♭"}:{zaklad:m-1,znak:"♯"};
  const delky={1:"šestnáctinová",2:"osminová",3:"osminová s tečkou",4:"čtvrťová",6:"čtvrťová s tečkou",8:"půlová",12:"půlová s tečkou",16:"celá"};
  const vice=z.rezim==="takty";
  const takty=midiZapisnikTakty(n,vice);
  const celkoveKlice=vice?[...new Set(n.map(q=>q.midi>=60?"treble":"bass"))]:null;
  if(z.rezim==="takt"&&takty.length>1){const upozorneni=document.createElement("p");upozorneni.textContent="Některé tóny přesahují první takt. Originální MIDI zůstává celé.";cil.append(upozorneni);}
  for(const takt of takty){
    const a=n.filter(x=>x.takt===takt),box=document.createElement("section"),title=document.createElement("strong");
    title.textContent="Takt "+(takt+1)+" · pracovní přepis";box.append(title);
    const pozice=[...new Set(a.map(q=>q.pozice))].sort((a,b)=>a-b);
    const odstup=pozice.reduce((min,x,i)=>i?Math.min(min,x-pozice[i-1]):min,4);
    const r=12,x0=110,dx=odstup>=4?19:odstup>=2?27:43,w=x0+16*dx+10,horni=52;
    const jenJeden=vice?celkoveKlice.length===1:z.rezim==="takt"&&(a.every(q=>q.midi>=60)||a.every(q=>q.midi<60));
    const dolni=jenJeden?horni:horni+127;
    const osnovy=jenJeden?((vice?celkoveKlice[0]==="treble":a[0].midi>=60)?[["treble",horni,"𝄞"]]:[["bass",dolni,"𝄢"]]):[["treble",horni,"𝄞"],["bass",dolni,"𝄢"]];
    let minY=0,maxY=dolni+4*r+55;
    for(const q of a){const k=q.midi>=60?"treble":"bass",y=vyskaNoty(zapis(q.midi).zaklad,k,k==="treble"?horni:dolni,r);minY=Math.min(minY,y-45);maxY=Math.max(maxY,y+45);}
    const score=svg("svg",{viewBox:"0 "+minY+" "+w+" "+(maxY-minY),role:"img","aria-label":"Pracovní notová osnova taktu "+(takt+1)});
    score.style.maxWidth=w+"px";
    for(const [k,y,znak] of osnovy){
      for(let j=0;j<5;j++)score.append(svg("line",{x1:14,x2:w-12,y1:y+j*r,y2:y+j*r,stroke:"#abc2c8"}));
      score.append(svg("text",{x:18,y:y+4*r,"font-size":46,fill:"#eaf9fb"},znak));
      for(const [i,v] of [4,4].entries())score.append(svg("text",{x:65,y:y+(i?3.7:1.75)*r,"font-size":18,fill:"#eaf9fb"},String(v)));
    }
    for(let i=0;i<4;i++){const x=x0+i*4*dx;score.append(svg("text",{x,y:minY+18,"font-size":12,fill:"#abc2c8","text-anchor":"middle"},String(i+1)));if(i)score.append(svg("line",{x1:x-18,x2:x-18,y1:30,y2:dolni+4*r+20,stroke:"#abc2c8","stroke-opacity":.18}));}
    const stavPosuvek=new Map(),kresby=new Map();
    const tramce=midiZapisnikTramce(a),vTramci=new Set(tramce.flat());
    const akordy=[];
    for(const q of a){
      const skup=akordy.find(g=>g[0].pozice===q.pozice&&g[0].delka===q.delka&&(g[0].midi>=60)===(q.midi>=60)&&Math.abs(g[0].zacatek-q.zacatek)<=75);
      if(skup)skup.push(q);else akordy.push([q]);
    }
    const vAkordu=new Set(akordy.filter(g=>g.length>1&&g[0].delka!==16).flat());
    const pomlky=[];
    if(vice||z.rezim==="takt"&&z.podrobny===true)for(const [k,top] of osnovy)for(const p of midiZapisnikPomlky(a,k)){
      pomlky.push({...p,k});
      const x=x0+p.pozice*dx,y=top+2*r;
      if(p.delka>=8)score.append(svg("rect",{x:x-8,y:p.delka===16?top+r:y-5,width:16,height:5,fill:"#eaf9fb"}));
      else if(p.delka===4)score.append(svg("path",{d:"M"+(x-3)+" "+(y-15)+" l8 10 -7 8 6 8 -8 -4",fill:"none",stroke:"#eaf9fb","stroke-width":3,"stroke-linejoin":"round"}));
      else {const g=svg("g",{stroke:"#eaf9fb",fill:"#eaf9fb"});g.append(svg("line",{x1:x+5,x2:x-3,y1:y-10,y2:y+12,"stroke-width":2.5}));g.append(svg("circle",{cx:x-2,cy:y-7,r:3.2}));g.append(svg("path",{d:"M"+(x-2)+" "+(y-7)+" Q"+(x+2)+" "+(y-2)+" "+(x+5)+" "+(y-10),fill:"none","stroke-width":2}));if(p.delka===1){g.append(svg("circle",{cx:x-5,cy:y+1,r:3.2}));g.append(svg("path",{d:"M"+(x-5)+" "+(y+1)+" Q"+(x-1)+" "+(y+6)+" "+(x+2)+" "+(y-2),fill:"none","stroke-width":2}));}score.append(g);}
    }
    for(const q of a){
      const k=q.midi>=60?"treble":"bass",top=k==="treble"?horni:dolni,p=zapis(q.midi),id=k+":"+p.zaklad,drive=stavPosuvek.get(id)||null;
      const znak=q.vazbaZpet?null:drive===p.znak?null:p.znak||"♮";if(!q.vazbaZpet)stavPosuvek.set(id,p.znak);
      const note=kresliJednuNotu(q.midi,k,top,r,true,{zaklad:p.zaklad,znak}),y=vyskaNoty(p.zaklad,k,top,r),x=x0+q.pozice*dx;
      // Rozsah viewBoxu se přizpůsobí i pomocným linkám.
      note.skupina.setAttribute("transform","translate("+x+" 0)");
      note.hlavicka.setAttribute("fill",q.delka>=8?"#0d3440":"#eaf9fb");note.hlavicka.setAttribute("stroke","#eaf9fb");note.stonek.setAttribute("stroke","#eaf9fb");
      if(q.delka===16||vTramci.has(q)||vAkordu.has(q))note.stonek.setAttribute("visibility","hidden");
      if([3,6,12].includes(q.delka))note.skupina.append(svg("circle",{cx:14,cy:y-2,r:2.2,fill:"#eaf9fb"}));
      if(q.delka<=3&&!vTramci.has(q)&&!vAkordu.has(q)){const sx=Number(note.stonek.getAttribute("x2")),sy=Number(note.stonek.getAttribute("y2")),dir=y>=top+2*r?1:-1;for(let j=0;j<(q.delka===1?2:1);j++)note.skupina.append(svg("path",{d:"M"+sx+" "+(sy+j*7*dir)+" q15 "+(8*dir)+" 7 "+(20*dir),fill:"none",stroke:"#eaf9fb","stroke-width":2.5}));}
      score.append(note.skupina);kresby.set(q,{x,y,top,note});
    }
    const stonek=(x,y1,y2)=>score.append(svg("line",{x1:x,x2:x,y1,y2,stroke:"#eaf9fb","stroke-width":1.8,"stroke-linecap":"round"}));
    for(const g of akordy.filter(g=>g.length>1&&g[0].delka!==16)){
      const b=g.map(q=>kresby.get(q)).sort((u,v)=>u.y-v.y),top=b[0].top;
      const nahoru=(b[0].y+b.at(-1).y)/2>=top+2*r;
      const dir=nahoru?1:-1,x=b[0].x+dir*8.4,y1=nahoru?b.at(-1).y-3:b[0].y+3,y2=nahoru?b[0].y-35:b.at(-1).y+35;
      stonek(x,y1,y2);
      if(g[0].delka<=3)for(let j=0;j<(g[0].delka===1?2:1);j++)score.append(svg("path",{d:"M"+x+" "+(y2+j*7*dir)+" q15 "+(8*dir)+" 7 "+(20*dir),fill:"none",stroke:"#eaf9fb","stroke-width":2.5}));
    }
    for(const g of tramce){
      const b=g.map(q=>kresby.get(q)),nahoru=b.reduce((s,q)=>s+q.y,0)/b.length>=b[0].top+2*r,dir=nahoru?1:-1;
      const y=nahoru?Math.min(...b.map(q=>q.y))-35:Math.max(...b.map(q=>q.y))+35;
      for(const q of b)stonek(q.x+dir*8.4,q.y-dir*3,y);
      for(let j=0;j<(g[0].delka===1?2:1);j++)score.append(svg("line",{x1:b[0].x+dir*8.4,x2:b.at(-1).x+dir*8.4,y1:y+j*7*dir,y2:y+j*7*dir,stroke:"#eaf9fb","stroke-width":4}));
    }
    // Ligatury v taktu nebo dvě části oblouku přes hranici řádků.
    if(vice)for(const q of a){
      const b=kresby.get(q),dir=b.y>=b.top+2*r?1:-1,y=b.y+dir*9;
      const oblouk=(x1,x2)=>{if(x2-x1<4)return;const d=Math.min(12,(x2-x1)/4)*dir;score.append(svg("path",{d:"M"+x1+" "+y+" Q"+((x1+x2)/2)+" "+(y+d*2)+" "+x2+" "+y,fill:"none",stroke:"#eaf9fb","stroke-width":1.8,"stroke-linecap":"round"}));};
      if(q.vazbaDal){
        const dalsi=a.find(v=>v.spojId===q.spojId&&v.krok===q.krok+q.delka);
        oblouk(b.x+9,dalsi?kresby.get(dalsi).x-9:w-15);
      }
      if(q.vazbaZpet&&!a.some(v=>v.spojId===q.spojId&&v.krok+v.delka===q.krok))oblouk(Math.max(88,b.x-27),b.x-9);
    }
    score.append(svg("line",{x1:w-12,x2:w-12,y1:horni,y2:dolni+4*r,stroke:"#abc2c8"}));
    const wrap=document.createElement("div");wrap.className="mz-score-scroll";wrap.append(score);box.append(wrap);
    const list=document.createElement("p");list.className="mz-note-list";
    list.textContent=a.map(q=>jmena[q.midi%12]+(Math.floor(q.midi/12)-1)+" · "+(1+q.pozice/4)+" doba · "+delky[q.delka]+(q.vazbaZpet?" · pokračování ligatury":"")+(q.vazbaDal?" · vázaná dále":"")+" ("+Math.round(q.konec-q.zacatek)+" ms)").join("\n");
    if(pomlky.length)list.textContent+="\n"+pomlky.map(p=>(p.k==="treble"?"Houslový":"Basový")+" · "+(1+p.pozice/4)+" doba · pomlka "+delky[p.delka]).join("\n");
    box.append(list);cil.append(box);
  }
}
function midiZapisnikStahni(typ){
  const z=midiZapisnikData[midiZapisnikVybrany];if(typ==="mid"&&!z)return;
  const blob=typ==="mid"?new Blob([midiZapisnikSoubor(z)],{type:"audio/midi"}):new Blob([JSON.stringify({format:"LubaPiano MIDI",version:1,zaznamy:midiZapisnikData},null,2)],{type:"application/json"});
  const url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download=typ==="mid"?"LubaPiano-"+(midiZapisnikVybrany+1)+".mid":"LubaPiano-MIDI-zaloha.json";document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);
}
function midiZapisnikUkaz(){
  const panel=document.getElementById("midiZapisnik");if(!panel||!panel.hidden)return;
  panel.hidden=false;ui.debugOverlay.classList.add("mz-fullscreen");panel.scrollTop=0;document.getElementById("mzClose").focus();midiAktivni.clear();midiZapisnikSeznam();
  const z=midiZapisnikData[midiZapisnikVybrany];if(z)document.getElementById("mzBpm").value=z.bpm;
  midiZapisnikKresli();
  midiZapisnikStav(midiVstup&&midiVstup.state!=="disconnected"?"MIDI připojeno. Můžeš nahrávat.":"Připoj piano pomocí tlačítka Připojit MIDI.");
}
function midiZapisnikZavri(){
  const p=document.getElementById("midiZapisnik");if(!p||p.hidden)return;
  midiZapisnikZastavPrehravani();midiZapisnikStop();p.hidden=true;ui.debugOverlay.classList.remove("mz-fullscreen");document.getElementById("debugMidiNotebook").focus();midiAktivni.clear();
}
function midiZapisnikOvladani(){
  const el=id=>document.getElementById(id);
  el("debugMidiNotebook").addEventListener("click",midiZapisnikUkaz);
  el("mzClose").addEventListener("click",midiZapisnikZavri);
  el("mzConnect").addEventListener("click",async()=>{await pripojMidi();midiZapisnikStav(midiVstup&&midiVstup.state!=="disconnected"?"MIDI připojeno. Můžeš nahrávat.":"Piano nenalezeno. Zkontroluj kabel a oprávnění.");});
  el("mzRecord").addEventListener("click",()=>midiZapisnikNahrat("volne"));el("mzRecordBar").addEventListener("click",()=>midiZapisnikNahrat("takt"));el("mzRecordMulti").addEventListener("click",()=>midiZapisnikNahrat("takty"));el("mzStop").addEventListener("click",midiZapisnikStop);el("mzPlay").addEventListener("click",midiZapisnikPrehraj);
  el("mzTakes").addEventListener("change",()=>{midiZapisnikZastavPrehravani();midiZapisnikVybrany=Number(el("mzTakes").value);const z=midiZapisnikData[midiZapisnikVybrany];if(z)el("mzBpm").value=z.bpm;midiZapisnikKresli();});
  el("mzBpm").addEventListener("change",()=>{if(!midiZapisnikAktivni)midiZapisnikKresli();});
  el("mzSmooth").addEventListener("change",()=>{if(!midiZapisnikAktivni)midiZapisnikKresli();});
  el("mzDelete").addEventListener("click",midiZapisnikSmaz);
  el("mzMidi").addEventListener("click",()=>midiZapisnikStahni("mid"));el("mzJson").addEventListener("click",()=>midiZapisnikStahni("json"));
  document.addEventListener("visibilitychange",()=>{if(document.hidden)midiZapisnikZastavPrehravani();});
  window.addEventListener("pagehide",()=>{midiZapisnikZastavPrehravani();if(midiZapisnikAktivni){midiZapisnikAktivni.konec=Math.max(midiZapisnikAktivni.konec,Math.round(performance.now()-midiZapisnikStart));ulozMidiZapisnik(localStorage,midiZapisnikData);}});
}

function nactiDebugOdemceni(uloziste){
  try{return uloziste.getItem("lubapiano-debug-odemceni-01")==="1";}catch{return false;}
}
function ulozDebugOdemceni(uloziste,zapnuto){
  try{uloziste.setItem("lubapiano-debug-odemceni-01",zapnuto?"1":"0");return true;}catch{return false;}
}
let debugVsechnyLekce=nactiDebugOdemceni(localStorage);
let postupAkademie = nactiPostupAkademie();
let akademieVolby = nactiVolbyAkademie();
let zaznamyTrenera = nactiZaznamyTrenera();
let navigaceAkademie = nactiNavigaciAkademie();
// Jednorázový převod starého pořadí osminových lekcí. Dvě zkoušky patří
// konkrétnímu cvičení, takže po přesunutí zůstávají u správné látky.
if (postupAkademie.prechodZPoradiV1 || postupAkademie.prechodZPoradiDoby || postupAkademie.prechodTeckovanych || postupAkademie.souhra?.[3]>0) ulozPostupAkademie();
if (navigaceAkademie.prechodZPoradiDoby || postupAkademie.prechodZPoradiV1 || navigaceAkademie.prechodTeckovanych) ulozNavigaciAkademie();
if (zaznamyTrenera.prechodZPoradiV1 || zaznamyTrenera.prechodZPoradiDoby || zaznamyTrenera.prechodTeckovanych) ulozZaznamyTrenera();
let bonusAktivni = null;
const BONUS_KLIC = "lubapiano-bonus-01";
let bonusData = nactiBonusy();
let filtrLekci = "all";
let vetevAkademie = "basic";
let kapitolaPredFiltrem = undefined;
let otevrenaKapitola = navigaceAkademie.otevrenaKapitola;
let dalsiKrokAkademie = "practice";
// Jen volba tréninku pro tuto relaci; nesmí změnit uložené zkoušky.
let melodieKrok = "read";
let pomlkyKrok = 0;
let kratkePomlkyMezikliky = true;
let melodieVzor = null; // stejný vzor pro poslech a hraní
let posledniMelodie = null;
let aktualniObrazovka = "home";
let navratPoHrani = "free";
let navratFocusNastaveni = null;
let navratFocusUkonceni = null;
let navratFocusDebug = null;
let potvrdilUkonceni = false;
let orientationToastCasovac = null;
let zvukZapnuty = nactiZvuk();
let zvukovyKontext = null;
let zvukovyVystup="web";
try{if(localStorage.getItem("lubapiano-audio-output-01")==="midi")zvukovyVystup="midi";}catch{}
const midiZvukHlasy=new Map();
const DEBUG_VERZE = "0.1.8.226";
const pwaDiagnostika = {html: document.querySelector(".brand-version")?.textContent?.trim() || "?", js: DEBUG_VERZE, worker: "?", duvod: "čekám na odpověď"};
// Bonusy mají vlastní úložiště, nikdy neodemykají běžnou Akademii.
function nactiBonusy() {
  try {
    const data=JSON.parse(localStorage.getItem(BONUS_KLIC)||"{}");
    const vysledek={};
    for(const [k,v] of Object.entries(data||{})){
      if(!/^(dotyk|midi):(28|29)$/.test(k)||!v||typeof v!=="object")continue;
      vysledek[k]={dokonceno:Number.isFinite(v.dokonceno)?v.dokonceno:0,
        historie:Array.isArray(v.historie)?v.historie.filter(p=>p&&Number.isFinite(p.presnost)&&p.presnost>=0&&p.presnost<=100&&["kratce","dlouze","jine"].includes(p.chyba)&&Number.isFinite(p.tempo)).slice(-8):[],
        plan:v.plan&&["kratce","dlouze"].includes(v.plan.chyba)&&Number.isInteger(v.plan.krok)&&v.plan.krok>=0&&v.plan.krok<=3?{chyba:v.plan.chyba,krok:v.plan.krok,zkousky:v.plan.zkousky===1?1:0,tempo:Number.isFinite(v.plan.tempo)?v.plan.tempo:null}:null};
    }
    return vysledek;
  }catch{return {};}
}
function ulozBonusy() {
  try{localStorage.setItem(BONUS_KLIC,JSON.stringify(bonusData));return true;}catch{return false;}
}
function bonusZaznam(cislo,profil) {
  const k=profil+":"+cislo;
  return bonusData[k]??={dokonceno:0,historie:[],plan:null};
}
function bonusRozhodni(historie) {
  const posledni=historie.slice(-5);
  if(posledni.length!==5||posledni.some(p=>p.presnost===100))return null;
  if(posledni.some(p=>p.tempo!==posledni[0].tempo))return null;
  const prumer=a=>a.reduce((s,p)=>s+p.presnost,0)/a.length;
  if(prumer(posledni.slice(-2))>=prumer(posledni.slice(0,2))+10)return null;
  for(const chyba of ["kratce","dlouze"])if(posledni.filter(p=>p.chyba===chyba).length>=4)return chyba;
  return null;
}
function bonusTypChyby(polozky,tolerance) {
  const noty=polozky.filter(p=>p.delkaDoby>0 && (p.stav==="bad"||p.stav==="miss"));
  const kratce=noty.filter(p=>p.stav==="bad"&&!p.chybaTonu&&Number.isFinite(p.odchylkaDelky)&&p.odchylkaDelky < -tolerance).length;
  const dlouze=noty.filter(p=>p.stav==="bad"&&!p.chybaTonu&&Number.isFinite(p.odchylkaDelky)&&p.odchylkaDelky > tolerance).length;
  if(kratce>=2&&kratce>=Math.ceil(noty.length/2)&&kratce>dlouze)return "kratce";
  if(dlouze>=2&&dlouze>=Math.ceil(noty.length/2)&&dlouze>kratce)return "dlouze";
  return "jine";
}
function bonusPozoruj(presnost) {
  if(bonusAktivni||![28,29].includes(vybranaLekce)||!akademieAktivni)return;
  if(vybranaLekce===28&&lekceRezim==="practice"&&melodieKrok!=="full")return;
  const z=bonusZaznam(vybranaLekce,ucitelProfil());
  if(z.plan)return;
  z.historie.push({presnost,chyba:bonusTypChyby(cviceni,toleranceDelky()),tempo:RYTMUS_TEMPO});
  z.historie=z.historie.slice(-8);
  const chyba=bonusRozhodni(z.historie);
  if(chyba)z.plan={chyba,krok:0,zkousky:0};
  ulozBonusy();
}
function bonusProLekci(cislo=vybranaLekce,profil=ucitelProfil()) {
  if(![28,29].includes(cislo)||!akademieAktivni)return null;
  const z=bonusZaznam(cislo,profil);
  if(z.plan)return z.plan;
  // Historie ze starších verzí neobsahuje druh chyby po jednotlivých sériích.
  // Kombinujeme pět nedávných neúspěšných plných pokusů s převládající
  // historickou chybou; nové pokusy už rozhodují z přesných měření.
  if(!z.dokonceno&&!z.historie.length){
    const historie=(ucitelData?.profily?.[profil]?.lekce?.[cislo]||[]).filter(p=>cislo===28?["melodie-full","melodie-exam","pulse-basic"].includes(p.faze):p.faze==="pulse-extended").slice(-5);
    const r=zaznamyTrenera.lekce[cislo]?.rytmus;
    const chyba=r?.kratce>=5&&r.kratce>2*(r.dlouze||0)?"kratce":r?.dlouze>=5&&r.dlouze>2*(r.kratce||0)?"dlouze":null;
    if(chyba&&historie.length===5&&historie.every(p=>p.celkem>0)){
      const typ=bonusRozhodni(historie.map(p=>({presnost:Math.round(p.spravne/p.celkem*100),chyba,tempo:p.tempo})));
      if(typ){z.plan={chyba:typ,krok:0,zkousky:0};ulozBonusy();}
    }
  }
  return z.plan;
}
function bonusPopis(krok) {
  return ["Délky v klidu","Pravidelné střídání s metronomem","Náhodné délky v pohybu","Ověření bez nápovědy"][krok];
}
function bonusPravidlo(plan,presnost,tempo=60) {
  if(plan.krok<3){
    return {...plan,krok:presnost>=90?plan.krok+1:plan.krok,zkousky:0};
  }
  const zkousky=presnost===100?(plan.tempo===tempo?plan.zkousky+1:1):0;
  return zkousky===2?null:{...plan,zkousky,tempo};
}
function bonusVzor(krok,cela,nahoda=Math.random) {
  const moznosti=cela?[[1,1,2],[2,1,1],[1,2,1],[2,2],[4]]:[[1,1,2],[2,1,1],[1,2,1],[2,2]];
  const takty=Array.from({length:5},(_,i)=>krok===1?moznosti[i%moznosti.length]:moznosti[Math.floor(nahoda()*moznosti.length)]);
  // Vždy se procvičí obě základní délky i v náhodném ověření.
  const hodnoty=takty.flat();
  if(!hodnoty.includes(1)||!hodnoty.includes(2)||(cela&&!hodnoty.includes(4))){
    takty[0]=[1,1,2];
    if(cela&&!takty.flat().includes(4))takty[4]=[4];
  }
  return takty.flat();
}
function bonusRucne() {
  if(!akademieAktivni||![28,29].includes(vybranaLekce)||aktualniObrazovka!=="lesson")return;
  const z=bonusZaznam(vybranaLekce,ucitelProfil());
  if(!z.plan){
    const r=zaznamyTrenera.lekce[vybranaLekce]?.rytmus||{};
    const posledni=z.historie.at(-1)?.chyba;
    const chyba=posledni==="kratce"||posledni==="dlouze"?posledni:(r.dlouze||0)>(r.kratce||0)?"dlouze":"kratce";
    z.plan={chyba,krok:0,zkousky:0};
    ulozBonusy();
  }
  vykresliAkademii();
}
function vykresliBonus() {
  const panel=document.getElementById("lessonBonus");
  if(!panel||bonusAktivni)return;
  const plan=bonusProLekci();
  panel.hidden=!plan;
  const rucne=document.getElementById("lessonBonusManual");
  if(rucne)rucne.hidden=!!plan||![28,29].includes(vybranaLekce);
  ui.lessonExam.disabled=!!plan;
  if(!plan)return;
  ui.lessonPractice.textContent="Bonusové cvičení 🎯";
  ui.academyCoach.textContent="Teď dočasně odložíme běžnou lekci. Společně si upevníme správný okamžik uvolnění klávesy a potom se vrátíme. Dosavadní pokrok zůstává.";
  panel.querySelector("[data-bonus-title]").textContent="Bonus "+(vybranaLekce+1)+"-B1 · "+bonusPopis(plan.krok);
  const pokyn=plan.chyba==="kratce"?"U půlové drž i při druhém tiku; uvolni až před třetím.":"Uvolnění plánuj před dalším nástupem, ne až po něm.";
  panel.querySelector("[data-bonus-text]").textContent=(plan.chyba==="kratce"?"Zaměříme se na předčasné uvolnění.":"Zaměříme se na příliš dlouhé držení.")+" "+pokyn+" Hraj jediný tón; "+(plan.krok===0?"začni kdykoli a sleduj linku.":plan.krok===3?"počítej bez linky.":"drž podle metronomu a časové linky.");
  panel.querySelector("[data-bonus-step]").textContent="Krok "+(plan.krok+1)+" / 4"+(plan.krok===3?" · bezchybné ověření "+plan.zkousky+" / 2":" · cíl alespoň 90 %");
  ui.trainerAdvice.textContent="Připravil jsem cílený bonus. Po jeho zvládnutí se vrátíš do původní lekce.";
}
function spustBonus(plan) {
  const puvodni=vybranaLekce,profil=ucitelProfil();
  bonusAktivni={puvodni,profil,plan:{...plan},vyhodnoceno:false};
  // Existující rytmické jádro: klidné smíšené držení, potom proud
  // jediné výšky. Výsledky odkláníme před standardním hodnocením.
  vybranaLekce=plan.krok===0?(puvodni===29?17:16):29;
  lekceRezim=plan.krok===3?"exam":"practice";
  pripravCviceni();
  ui.practiceTitle.textContent="Bonus "+(puvodni+1)+"-B1 · "+(plan.krok+1)+"/4";
  if(plan.krok===3){ui.rhythmListen.disabled=true;ui.rhythmListen.textContent="Bez poslechu";}
  soustredeniRucne=false;
  navratPoHrani="lesson";
  zobrazObrazovku("play");
  if(jeKompaktniDisplej(window.innerWidth,window.innerHeight))nastavSoustredeni(true);
}
function bonusVyhodnot(spravne,presnost) {
  const b=bonusAktivni;
  if(!b||b.vyhodnoceno)return;
  b.vyhodnoceno=true;
  const z=bonusZaznam(b.puvodni,b.profil);
  const noty=cviceni.filter(n=>n.delkaDoby>0);
  if(noty.length){
    spravne=noty.filter(n=>n.stav==="ok").length;presnost=Math.round(100*spravne/noty.length);
    ui.resultAccuracy.textContent=presnost+" %";ui.resultCorrect.textContent=String(spravne);ui.resultWrong.textContent=String(noty.length-spravne);ui.resultCorrectLabel.textContent="Správně z "+noty.length;
  }
  const dalsi=bonusPravidlo(b.plan,presnost,RYTMUS_TEMPO);
  z.plan=dalsi;
  if(!dalsi){z.dokonceno=Date.now();z.historie=[];}
  const ulozeno=ulozBonusy();
  ui.resultTitle.textContent=!dalsi?"Bonus zvládnutý! 🏆":dalsi.krok>b.plan.krok?"Další krok zvládnutý! ✓":presnost===100?"Bezchybná ověřovací série! ✓":"Ještě si to upevníme";
  ui.resultSummary.textContent=!dalsi?"Dvě bezchybné ověřovací série bez linky. Vracíme se do lekce "+(b.puvodni+1)+".":dalsi.krok>b.plan.krok?"Pokračujeme: "+bonusPopis(dalsi.krok)+".":b.plan.krok===3?"Ověření "+dalsi.zkousky+" / 2. Potřebujeme dvě bezchybné série za sebou.":"Zkus stejný krok znovu. Sleduj délku not a metronom.";
  if(!ulozeno)ui.resultSummary.textContent+=" Pozor: pokrok bonusu se nepodařilo uložit.";
  ui.resultAgain.textContent=!dalsi?"Zpět do původní lekce 🎹":"Pokračovat v bonusu 🎯";
  ui.resultRecord.hidden=true;
  if(ui.resultRepeatMelody)ui.resultRepeatMelody.hidden=true;
}
function ukonciBonus() {
  if(!bonusAktivni)return;
  const b=bonusAktivni;
  bonusAktivni=null;
  vybranaLekce=b.puvodni;
  if(vybranaLekce===28){melodieKrok="full";melodieVzor=null;}
  lekceRezim="practice";
  nastavKlicAktualniLekce();
  ui.academyCoach.textContent=LEKCE[vybranaLekce].rada;
  pripravCviceni();
  vykresliAkademii();
}
function jeNovejsiVerze(nova, aktualni) {
  if (![nova,aktualni].every(v=>typeof v==="string" && /^\d+(?:\.\d+){1,5}$/.test(v))) return false;
  const a=nova.split(".").map(Number), b=aktualni.split(".").map(Number);
  for(let i=0;i<Math.max(a.length,b.length);i++) {
    const rozdil=(a[i]||0)-(b[i]||0); if(rozdil) return rozdil>0;
  }
  return false;
}
const DEBUG_MAX_RADKU = 180;
const debugRadky = [];
let posledniMereniDrzeni = null;

// Nové důkazy učitele jsou oddělené od původní historie Akademie.
function ucitelProfil() {
  return midiVstup && midiVstup.state!=="disconnected" ? "midi" : "dotyk";
}
function ucitelRidiCteni(cislo=vybranaLekce) {
  return akademieAktivni && !!ucitelData && ucitelProfil()==="dotyk" && cislo>=0 && cislo<=10;
}
function planCteniUcitel() {
  return LubaUcitel.planCteni(ucitelData,"dotyk",vybranaLekce);
}
// Vlastní trénink je uložený pro každou lekci zvlášť, nikoli do plánu učitele.
function normalizujVlastniCteni(v){
  if(!v||!["still","moving"].includes(v.mode))return null;
  return {mode:v.mode,tempo:omezTempo(Number(v.tempo)||35,20),answer:v.answer==="names"?"names":"keyboard"};
}
function vlastniCteni(){
  if(!ucitelRidiCteni())return null;
  try{return normalizujVlastniCteni(JSON.parse(localStorage.getItem("lubapiano-vlastni-cteni-01")||"{}")[vybranaLekce]);}catch{return null;}
}
function ulozVlastniCteni(v){
  try{const data=JSON.parse(localStorage.getItem("lubapiano-vlastni-cteni-01")||"{}");if(v)data[vybranaLekce]=normalizujVlastniCteni(v);else delete data[vybranaLekce];localStorage.setItem("lubapiano-vlastni-cteni-01",JSON.stringify(data));return true;}catch{return false;}
}
function nastaveniPodleLekce(lekce,ridi=false,polohy=false){
  if(!lekce||lekce.typ==="theory"||polohy)return "none";
  if(lekce.krok==="two-hands-pair")return lekce.skupinaSouhry==="metronom"?"rhythm":"none";
  if(["natural-reading","bar-accidentals","key-signature-reading","interval-number-quiz","interval-quality-quiz","triad-quality-quiz"].includes(lekce.krok))return "none";
  if(ridi)return "teacher";
  if(["pulse","duration"].includes(lekce.typ))return "rhythm";
  return ["sharp-reading","flat-reading"].includes(lekce.krok)?"keyboard-reading":"reading";
}
function typNastaveniLekce(){
  if(!akademieAktivni)return "none";
  return nastaveniPodleLekce(LEKCE[vybranaLekce],ucitelRidiCteni(),typeof ucitelRidiPolohy==="function"&&ucitelRidiPolohy());
}
function aktualizujNastaveniLekce(){
  const typ=typNastaveniLekce(),b=document.getElementById("lessonSettingsButton");
  if(b)b.hidden=typ==="none";
  const panel=document.getElementById("teacherChoice");
  if(!panel)return;
  const lokalni=ui.settingsOverlay.classList.contains("lesson-settings-only");
  const predLekci=aktualniObrazovka==="lesson";
  panel.hidden=typ!=="teacher"||!predLekci;
  if(lokalni)ui.settingsOverlay.dataset.lessonSettingsType=typ;
  if(panel.hidden)return;
  const v=vlastniCteni(),p=planCteniUcitel(),stav=v||{mode:p.mode,tempo:p.tempo||35,answer:"keyboard"};
  document.getElementById("teacherAuto").setAttribute("aria-pressed",String(!v));
  document.getElementById("teacherManual").setAttribute("aria-pressed",String(!!v));
  document.getElementById("teacherRecommendation").textContent="Učitel doporučuje: "+(p.mode==="still"?"Klid":p.tempo+" not/min");
  document.getElementById("teacherManualFields").hidden=!v;
  document.getElementById("teacherManualNote").hidden=!v;
  document.getElementById("teacherManualTempo").hidden=stav.mode!=="moving";
  document.getElementById("teacherTempoValue").textContent=String(stav.tempo);
  document.getElementById("teacherTempoMinus").disabled=stav.tempo<=20;
  document.getElementById("teacherTempoPlus").disabled=stav.tempo>=140;
  panel.querySelectorAll("[data-manual-reading]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.manualReading===stav.mode)));
  panel.querySelectorAll("[data-manual-answer]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.manualAnswer===stav.answer)));
}
function zmenVlastniCteni(v){
  if(aktualniObrazovka!=="lesson"||!ucitelRidiCteni())return;
  if(!ulozVlastniCteni(v)){ui.settingsStatus.hidden=false;ui.settingsStatus.textContent="Nastavení se nepodařilo uložit.";return;}
  pripravCviceni();vykresliAkademii();aktualizujShrnutiNastaveni();aktualizujNastaveniLekce();
}
function pouzijPlanCteniUcitel() {
  const ridi=ucitelRidiCteni();
  ui.shell.classList.toggle("teacher-reading-mode",ridi);
  if(!ridi){
    if(ucitelRizeneNastaveni&&akademieAktivni){
      Object.assign(volba,ucitelRizeneNastaveni);
      nastavTempo(volba.tempo,false);
      prepniOdpoved();
    }
    ucitelRizeneNastaveni=null;
    return;
  }
  if(!ucitelRizeneNastaveni)ucitelRizeneNastaveni={mode:volba.mode,tempo:volba.tempo,answer:volba.answer,error:volba.error};
  const p=planCteniUcitel(),v=typeof vlastniCteni==="function"?vlastniCteni():null;
  lekceRezim=v?"practice":p.rezim;
  volba.mode=v?.mode||p.mode;volba.answer=v?.answer||"keyboard";volba.error=volba.mode==="still"?"stop":"continue";
  nastavTempo(v?.tempo||p.tempo||25,false);
  prepniOdpoved();
}
function textPlanuCteni(p) {
  if(p.rezim==="exam")return p.zkousky===1?`Čeká nás druhá zkouška: nové pořadí not, ${p.tempo} not/min.`:`Jsi připravený na první zkoušku: nové pořadí not, ${p.tempo} not/min.`;
  if(p.stupen===0)return "Nejdřív budeme poznávat noty v klidu. Každá počká na tvoji odpověď.";
  return `Teď budeme číst v pohybu při ${p.tempo} not/min. Sleduj noty dopředu, učíme se plynulost.`;
}
function vyhodnotCteniUcitel(spravne,presnost) {
  if(typeof vlastniCteni==="function"&&vlastniCteni()){
    dalsiKrokAkademie="practice";ui.resultTitle.textContent="Vlastní trénink";ui.resultSummary.textContent=spravne+" z "+cviceni.length+" not správně na první pokus. Postup učitele zůstává beze změny.";ui.resultAgain.textContent="Procvičit znovu 🎹";ui.resultRecord.hidden=true;return;
  }
  const p=planCteniUcitel();
  const platny=ucitelPokus?.dokonceny===true;
  const stary=platny?Number(ucitelPokus.faze.split("-").at(-1)):-1;
  let ulozeno=true;
  if(platny && p.zkousky>postupAkademie.zkousky[vybranaLekce]){
    postupAkademie.zkousky[vybranaLekce]=p.zkousky;
    ulozeno=ulozPostupAkademie();
  }
  const cil=typeof dalsiHlavniLekce==="function"?dalsiHlavniLekce(vybranaLekce,LEKCE):vybranaLekce+1;
  const dalsi=platny&&stary===3&&p.zkousky===2&&cil>=0&&cil<LEKCE.length&&!LEKCE[cil].pripravujeme;
  dalsiKrokAkademie=dalsi?"next":p.rezim;
  const slabiny=LubaUcitel.cteniNoty(ucitelData,"dotyk",vybranaLekce);
  const slabe=slabeNotyTrenera(vybranaLekce).slice(0,3);
  const vahave=slabe.filter(m=>slabiny.noty[m]?.vahani>=2);
  let vysvetleni=!platny?"Podmínky pokusu nebyly spolehlivě ověřeny, zopakujeme ho."
    :dalsi?"Dvě bezchybné zkoušky. Přecházíme na další lekci."
    :stary===3&&presnost===100?"První zkouška je hotová. Zopakujeme ji s jinými notami."
    :stary===3?"Zkouška nám ukázala, co ještě procvičit. Vrátíme se k tréninku."
    :p.stupen>stary?"Dva jisté pokusy, můžeme zvýšit obtížnost."
    :p.stupen<stary?"Vrátíme se ke čtení v klidu a upevníme noty."
    :p.tempo>ucitelPokus.tempo?"Noty poznáváš dobře. Zrychlíme."
    :p.tempo<ucitelPokus.tempo?"Zpomalíme, abys měl více času na rozpoznání not."
    :p.jiste===1?"Jeden jistý pokus. Potvrdíme ho další sérií."
    :"Ještě procvičíme stejný stupeň.";
  ui.resultTitle.textContent=dalsi?"Lekce zvládnuta! 🏆":"Učitel vybral další krok";
  ui.resultSummary.textContent=`${spravne} z ${cviceni.length} not správně. ${vysvetleni} ${!dalsi?textPlanuCteni(p):""}${slabe.length&&p.rezim==="practice"&&!dalsi?" Zaměříme se na "+slabe.map(nazevNoty).join(", ")+"."+(vahave.length?" U "+vahave.map(nazevNoty).join(", ")+" zatím déle váháš.":""):""}${!ulozeno?" Postup se nepodařilo uložit.":""}`;
  ui.resultAgain.textContent=dalsi?"Další lekce 🎹":p.rezim==="exam"?"Zkouška 🎓":"Pokračovat ve výuce 🎹";
  ui.resultRecord.hidden=true;
  vykresliAkademii();
}
function ucitelPodminky() {
  const rytmus=jeRytmickaLekce();
  const cteni=typeof jeMelodieCteni==="function"&&jeMelodieCteni();
  const pomlky=typeof jeLekcePomlk==="function"&&jeLekcePomlk();
  const melodie=typeof jeMelodieRytmu==="function"&&jeMelodieRytmu();
  const drzeni=jeLekceDrzeni();
  const faze=typeof midiPolohy==="function"&&midiPolohy()?"prstoklad-poloha-"+krokMidiPoloh():ucitelRidiCteni()?planCteniUcitel().faze:pomlky?(lekceRezim==="exam"?"pomlky-exam":"pomlky-"+pomlkyKrok):melodie?(lekceRezim==="exam"?"melodie-exam":"melodie-"+melodieKrok):rytmus?LEKCE[vybranaLekce].krok||"puls":volba.mode;
  // Staré režimy nemají jednotný přepínač. Evidujeme skutečnou pomoc,
  // nikoliv domněnku, že vypnutí jedné linky odstranilo všechny pomůcky.
  const pomoc=pomlky?(lekceRezim==="exam"||pomlkyKrok===3?"metronom":pomlkyKrok===2?"rozjezd":"plna"):
    cteni?"cteni-v-klidu":!rytmus?"cteni-"+volba.mode:
    drzeni&&lekceRezim==="exam"?(zvukZapnuty&&akademieVolby.metronomDelek!==false?"metronom":"samostatne"):
    lekceRezim==="exam"?(jeLekceRytmuBezLinky()?"cast":zvukZapnuty?"metronom":"samostatne"):
    jeLekceRytmuBezLinky()&&!melodie&&akademieVolby.pomocnaLinkaRytmu===false?"cast":"plna";
  const profil=ucitelProfil();
  return {profil,lekce:vybranaLekce,rezim:lekceRezim,faze,pomoc,
    odpoved:profil==="midi"?"midi":volba.answer==="names"&&!rytmus?"nazvy":"klaviatura",
    tempo:cteni?0:rytmus?RYTMUS_TEMPO:volba.mode==="moving"?volba.tempo:0,
    metronom:rytmus&&!cteni&&zvukZapnuty&&(!drzeni||akademieVolby.metronomDelek!==false)};
}
function zacniPokusUcitel() {
  if(typeof vlastniCteni==="function"&&vlastniCteni()){ucitelPokus=null;return;}
  // Teoretické kvízy mají vlastní hodnocení, neprofilují klavírní vstup.
  if(typeof jeLekceDvojic==="function"&&jeLekceDvojic()){ucitelPokus=null;return;}
  if(typeof jeHarmonickyKviz==="function"&&jeHarmonickyKviz()){ucitelPokus=null;return;}
  ucitelPokus=akademieAktivni&&ucitelData&&!(typeof bonusAktivni!=="undefined"&&bonusAktivni)?LubaUcitel.novyPokus(ucitelPodminky()):null;
}
// Měříme jen první skutečnou odpověď na připravenou klidnou notu.
function ucitelPripravenaNota(cas=performance.now()) {
  const p=ucitelPokus;
  if(!p||p.faze!=="cteni-rizene-0"||!spusteno||!bezi||hotovo||rucnePozastaveno||animaceKlidu||!stavSvg||!cviceni[index])return;
  if(p.casNoty?.index!==index)p.casNoty={index,od:cas};
}
function ucitelZmerNotu(nota,spravne,cas) {
  const p=ucitelPokus,m=p?.casNoty;
  if(!p||!/^cteni-rizene-[0-3]$/.test(p.faze))return;
  if(p.faze!=="cteni-rizene-0"){
    const minuly=p.posledniStisk;
    p.posledniStisk=spravne&&!nota.stav?{index,cas}:null;
    if(spravne&&!nota.stav&&minuly?.index===index-1){
      const ms=cas-minuly.cas;
      if(ms>=100&&ms<=60000)nota.mezeraMs=ms;
    }
    return;
  }
  if(!m||m.index!==index||!Number.isFinite(m.od))return;
  const ms=cas-m.od;
  m.od=null;
  if(spravne&&!nota.stav&&ms>=100&&ms<=60000)nota.reakceMs=ms;
}
function ucitelPrerusMereni(){
  if(ucitelPokus?.casNoty)ucitelPokus.casNoty.od=null;
  if(ucitelPokus)ucitelPokus.posledniStisk=null;
}
function ucitelZaznamVstupu(identifikator) {
  if(typeof bonusAktivni!=="undefined"&&bonusAktivni){
    const profil=identifikator.startsWith("midi:")?"midi":"dotyk";
    if(profil!==bonusAktivni.profil){zpetnaVazba("Pokračuj stejným způsobem hraní jako na začátku bonusu.");return false;}
  }
  if(!ucitelPokus||!spusteno||hotovo)return true;
  const profil=identifikator.startsWith("midi:")?"midi":"dotyk";
  if(ucitelPokus.profil!==profil){
    zpetnaVazba(ucitelPokus.profil==="midi"?"Toto cvičení hraj na MIDI pianu.":"Toto cvičení hraj na mobilní klaviatuře.");
    return false;
  }
  if(!bezi||rucnePozastaveno)return true;
  return LubaUcitel.prijmiVstup(ucitelPokus,profil);
}
function dokoncPokusUcitel() {
  if(!ucitelPokus||!ucitelData)return;
  // Změna tempa, pomoci či odpovědi v průběhu série ji činí
  // nesrovnatelnou. Historický výsledek necháme, učitel ji nepoužije.
  const ted=ucitelPodminky();
  for(const k of ["profil","lekce","rezim","faze","pomoc","odpoved","tempo","metronom"]){
    if(ted[k]!==ucitelPokus[k]){LubaUcitel.zrus(ucitelPokus);return;}
  }
  const polozky=(typeof jeMelodieCteni==="function"&&jeMelodieCteni())||(typeof jeMelodieJenStisky==="function"&&jeMelodieJenStisky())?cviceni.filter(n=>n.delkaDoby):cviceni;
  if(LubaUcitel.dokoncit(ucitelData,ucitelPokus,polozky))LubaUcitel.uloz(ucitelData,localStorage);
}
function zmenaProfiluUcitel() {
  if(typeof jeLekceDvojic==="function"&&jeLekceDvojic()&&souhraPocet>2&&ucitelProfil()!=="midi"){
    souhraPocet=2;
    if(typeof doprovodRezim!=="undefined"&&doprovodRezim==="akord"&&aktualniObrazovka==="play")doprovodRezim="rozlozeny";
    if(aktualniObrazovka==="play"){skryjVysledky();zobrazObrazovku("lesson");pripravCviceni();vykresliAkademii();return;}
  }
  if(typeof volneVolby!=="undefined"&&!akademieAktivni){
    if(aktualniObrazovka==="free")aktualizujShrnutiNastaveni();
    if(aktualniObrazovka==="play"&&spusteno&&!hotovo&&cviceni.some(n=>Number.isInteger(n.druhaMidi))&&ucitelProfil()!=="midi"&&bezi)pauza();
  }
  if(typeof bonusAktivni!=="undefined"&&bonusAktivni&&bonusAktivni.profil!==ucitelProfil()&&aktualniObrazovka==="play"){zobrazObrazovku("lesson");return;}
  if(ucitelPokus&&spusteno&&!hotovo&&ucitelPokus.profil!==ucitelProfil()){
    LubaUcitel.zrus(ucitelPokus);
    // Nový zdroj se nesmí stát pokračováním starého pokusu.
    pripravCviceni();
    zpetnaVazba("Změnil se způsob hraní. Spusť nový pokus v odpovídajícím profilu.");
  }
  if(aktualniObrazovka==="lesson"){if(typeof pouzijPlanCteniUcitel==="function")pouzijPlanCteniUcitel();vykresliAkademii();if(typeof aktualizujRaduPrstokladu==="function")aktualizujRaduPrstokladu();}
  if(!ui.settingsOverlay.hidden && typeof nastavDostupnostResetu==="function")nastavDostupnostResetu();
}
function vykresliProfilUcitel() {
  const el=document.getElementById("lessonTeacherProfile");
  if(!el||!ucitelData)return;
  const profil=ucitelProfil();
  const p=LubaUcitel.prehled(ucitelData,profil,vybranaLekce);
  const nazev=profil==="midi"?"MIDI piano":"Dotyk";
  el.textContent=`Učitel · ${nazev} · ${p.pocet} ${p.pocet===1?"pokus":p.pocet>=2&&p.pocet<=4?"pokusy":"pokusů"}${p.posledni?` · poslední ${LubaUcitel.presnost(p.posledni)} %`:" · zatím sbírám data"}`;
  const ridi=ucitelRidiCteni();
  const plan=document.getElementById("lessonTeacherPlan");
  if(plan){plan.hidden=!ridi;if(ridi)plan.textContent=(typeof vlastniCteni==="function"&&vlastniCteni()?"Doporučení učitele: ":"")+textPlanuCteni(planCteniUcitel());}
  const polohy=typeof ucitelRidiPolohy==="function"&&ucitelRidiPolohy();
  ui.lessonExam.hidden=ridi||polohy||(typeof jeLekceDvojic==="function"&&jeLekceDvojic()&&typeof doprovodRezim!=="undefined"&&doprovodRezim!=="souhra");
  if(polohy){
    ui.lessonPractice.textContent=["1. První poloha 🎹","2. Druhá poloha 🎹","3. Propoj polohy 🎹"][krokMidiPoloh()];
    ui.lessonSettingsSummary.textContent="Učitel · Klid · MIDI";
  }
  if(ridi){
    const p=planCteniUcitel();
    const v=typeof vlastniCteni==="function"?vlastniCteni():null;
    ui.lessonPractice.textContent=v?"Vlastní trénink 🎹":p.rezim==="exam"?"Zkouška 🎓":"Pokračovat ve výuce 🎹";
    ui.academyMastered.textContent=p.zkousky===2?"✓ Lekce zvládnuta":`Bezchybné zkoušky: ${p.zkousky} / 2`;
    ui.lessonMasteryCompact.textContent=ui.academyMastered.textContent;
    ui.lessonSettingsSummary.textContent=v?(v.mode==="still"?"Vlastní · Klid":"Vlastní · "+v.tempo+" not/min"):p.mode==="still"?"Učitel · Klid":"Učitel · "+p.tempo+" not/min";
  }
}
function casVstupu(event) {
  // PointerEvent i MIDIMessageEvent dávají monotónní čas události.
  // Když Android zpracuje událost pozdě, bereme čas skutečného vstupu,
  // nikoli dobu, kdy se JavaScript dostal k obsluze události.
  const ted = performance.now();
  const cas = Number(event?.timeStamp);
  return Number.isFinite(cas) && cas > 0 && Math.abs(ted - cas) < 60000 ? cas : ted;
}

function formatDebugMs(cas, znamenko = false) {
  if (!Number.isFinite(cas)) return "—";
  return `${znamenko && cas >= 0 ? "+" : ""}${cas.toFixed(1).replace(".", ",")} ms`;
}

function vytvorTrojiKlepnuti(otevri) {
  let pocet = 0;
  let predchozi = -Infinity;
  return (cas = performance.now()) => {
    pocet = cas - predchozi <= 650 && cas >= predchozi ? pocet + 1 : 1;
    predchozi = cas;
    if (pocet !== 3) return false;
    pocet = 0;
    predchozi = -Infinity;
    otevri();
    return true;
  };
}

function obsahDebugVypisu() {
  const kontext = akademieAktivni ? `Lekce ${vybranaLekce + 1}: ${LEKCE[vybranaLekce]?.nazev} (${lekceRezim})` : "Volný trénink";
  return [`LUBAPIANO DEBUG HUB ${DEBUG_VERZE}`,
    `Čas: ${new Date().toISOString()}`,
    `Obrazovka: ${aktualniObrazovka} · ${kontext}`,
    `Displej: ${window.innerWidth} × ${window.innerHeight} · DPR ${window.devicePixelRatio || 1}`,
    `Prohlížeč: ${navigator.userAgent}`,
    `PWA: HTML ${pwaDiagnostika.html} · JS ${pwaDiagnostika.js} · SW ${pwaDiagnostika.worker} · ${pwaDiagnostika.duvod}`,
    `MIDI: ${midiVstup?.name || "nepřipojeno"} · ${midiVstup?.state || "—"} / ${midiVstup?.connection || "—"} · vstupy ${midiPristup?.inputs?.size ?? 0}`,
    `MIDI výstupy: ${midiPristup?.outputs?.size??0} · ${[...(midiPristup?.outputs?.values()??[])].map(v=>(v.name||v.id)+" "+v.state+"/"+v.connection).join(", ")||"—"}`,
    `Audio výstup: ${typeof zvukovyVystup==="undefined"?"web":zvukovyVystup}`,
    `Audio: ${zvukZapnuty?"ON":"OFF"} · Web Audio ${zvukovyKontext?.state??"—"} · vzorkovací frekvence ${zvukovyKontext?.sampleRate??"—"}`,
    `MIDI provoz: ${midiPocetZprav} zpráv od startu · poslední ${midiPosledniZprava===null?"—":new Date(midiPosledniZprava).toLocaleTimeString("cs-CZ",{hour12:false})}`,
    `Metronom: ${typeof jeCasovanaSouhra==="function"&&jeCasovanaSouhra()?tempoSouhry():RYTMUS_TEMPO} dob/min · ${typeof jeCasovanaSouhra==="function"&&jeCasovanaSouhra()?`tolerance souhry ±${parametryCasovaneSouhry(tempoSouhry()).tolerance} ms`:typeof jeZaverecnyRytmus==="function"&&jeZaverecnyRytmus()?"tolerance podle délky a sousedních nástupů":`tolerance aktuální lekce ±${toleranceDelky()} ms`} · ${lekceRezim === "exam" ? "zkouška" : "trénink"}`,
    "ČTENÍ: MIDI čísla tónů (60=C4), krok je hodnocená nota, od čáry záporně = před čárou, kladně = za čárou. START, STISK, VÝSLEDEK, PŘÍLIŠ BRZY, UJETÁ, MIDI OFF a DUPLICITA zachycují rozhodnutí.",
    "ZVUK: START, PUŠTĚNÍ, KONEC a CHYBA popisují Web Audio, nikoli měření reproduktoru; stejné = počet souběžných hlasů stejného MIDI tónu.",
    "Rytmus 28–29: časy t jsou v ms od první herní doby; +odchylka = pozdě. Linka/čára = poslední vykreslený snímek, tik = skutečné volání zvuku (ne měření reproduktoru).",
    "--- POSLEDNÍ UDÁLOSTI (nejnovější dole) ---", ...debugRadky].join("\n");
}

function obnovDebugHub() {
  if (ui.debugOverlay.hidden) return;
  const m = posledniMereniDrzeni;
  ui.debugTarget.textContent = m ? formatDebugMs(m.cilMs) : "—";
  ui.debugMeasured.textContent = m ? formatDebugMs(m.drzeneMs) : "—";
  ui.debugDelta.textContent = m ? formatDebugMs(m.odchylkaMs, true) : "—";
  ui.debugOutcome.textContent = m ? `${m.spravne ? "✓ Správně" : "✕ Mimo toleranci"} · ${m.zdroj} · ${m.rezim} (±${m.toleranceMs} ms)${Number.isFinite(m.odchylkaKonceMs) ? ` · konec vůči metronomu ${formatDebugMs(m.odchylkaKonceMs, true)}` : ""}` : "Zatím žádný stisk.";
  ui.debugOutcome.dataset.state = m ? (m.spravne ? "ok" : "bad") : "";
  ui.debugContext.textContent = akademieAktivni ? `Lekce ${vybranaLekce + 1}: ${LEKCE[vybranaLekce]?.nazev} · ${lekceRezim === "exam" ? "zkouška" : "procvičování"}` : "Volný trénink";
  ui.debugLog.textContent = obsahDebugVypisu();
  ui.debugLog.scrollTop = ui.debugLog.scrollHeight;
}

function zapisDebug(druh, popis) {
  const cas = new Date().toLocaleTimeString("cs-CZ", {hour12: false});
  debugRadky.push(`${cas} | ${druh} | ${popis}`);
  if (debugRadky.length > DEBUG_MAX_RADKU) debugRadky.shift();
  obnovDebugHub();
}

// Diagnostika průběžného rytmu: zaznamenává jen události a pomalé snímky,
 // nikoli každý vykreslený snímek. Časová nula je shodná pro noty i metronom.
function debugRytmusUdalost(druh, stav, cas, popis = "") {
  if (!stav || !jeLekceRytmuBezLinky()) return;
  const rel = cas - stav.zacatek;
  const v = stav.debugVizual;
  const l = stav.debugLinka;
  const snimek = v ? ` · čára t=${formatDebugMs(v.cas - stav.zacatek)}, poloha=${v.doby.toFixed(3)} doby, stáří=${formatDebugMs(cas - v.cas)}` : "";
  const linka = l ? ` · linka nota@${l.zacatek + 1}, ${l.procenta}%, t=${formatDebugMs(l.cas - stav.zacatek)}${l.pokyn ? `, pokyn=${l.pokyn}` : ""}` : "";
  zapisDebug("RYTMUS " + druh, `t=${formatDebugMs(rel)} · ${popis}${snimek}${linka}`);
}
// Diagnostika čtení: pouze události, ne každý snímek. Nemění hodnocení.
function debugCteni(druh, midi=null, cas=null, detail="") {
  if (!spusteno || (typeof jeRytmickaLekce==="function"&&jeRytmickaLekce())) return;
  const n=cviceni[index], dalsi=cviceni[index+1], ted=performance.now();
  const popis=n=>n?String(n.midi)+(Number.isInteger(n.druhaMidi)?"+"+n.druhaMidi:"")+[n.tretiMidi,n.ctvrtaMidi,n.pataMidi].filter(Number.isInteger).map(m=>"+"+m).join("")+"/"+(n.stav||"čeká"):"—";
  const odchylka=volba.mode==="moving"?(pozice-index-(stavSvg?.nastup??3))*60000/volba.tempo:null;
  const casText=Number.isFinite(cas)? " vstup="+formatDebugMs(cas)+" zpoždění="+formatDebugMs(ted-cas):"";
  zapisDebug("ČTENÍ "+druh, "krok="+(index+1)+"/"+cviceni.length+" očekává="+popis(n)+" další="+popis(dalsi)+" zahráno="+(midi??"—")+" pozice="+pozice.toFixed(3)+" od čáry="+formatDebugMs(odchylka,true)+" snímek="+formatDebugMs(posledniSnimek?ted-posledniSnimek:null)+" "+volba.mode+"/"+volba.error+" běží="+Number(bezi)+" oprava="+Number(cekamNaOpravu)+" pauza="+Number(rucnePozastaveno)+" hotovo="+Number(hotovo)+" držené="+(typeof midiAktivni!=="undefined"?[...midiAktivni].join(","):"—")+(typeof jeLekceDvojic==="function"&&jeLekceDvojic()?" dotyk="+[...dotykDvojiceAktivni].join(","):"")+casText+(detail?" · "+detail:""));
}

function vykresliDebugOdemceni(){
  const b=ui.debugUnlockAll;if(!b)return;
  b.hidden=!["home","academy","progress","intro"].includes(aktualniObrazovka);
  b.textContent=debugVsechnyLekce?"Obnovit postupné odemykání":"Odemknout všechny lekce";
  b.setAttribute("aria-pressed",String(debugVsechnyLekce));
}
function prepniDebugOdemceni(){
  if(ui.debugOverlay.hidden||!["home","academy","progress","intro"].includes(aktualniObrazovka))return;
  const zapnout=!debugVsechnyLekce;
  if(!ulozDebugOdemceni(localStorage,zapnout)){
    ui.debugStatus.hidden=false;ui.debugStatus.textContent="Nastavení se nepodařilo uložit. Pokrok zůstal beze změny.";return;
  }
  debugVsechnyLekce=zapnout;
  vykresliDebugOdemceni();
  if(aktualniObrazovka==="academy")vykresliAkademii();
  else if(aktualniObrazovka==="progress")vykresliPokrok();
  else if(aktualniObrazovka==="home")vykresliDomov();
  ui.debugStatus.hidden=false;
  ui.debugStatus.textContent=zapnout?"Všechny dostupné lekce jsou odemčené. Výsledky zkoušek zůstaly beze změny.":"Postupné odemykání obnoveno. Výsledky zkoušek zůstaly beze změny.";
}
function otevriDebugHub() {
  if (!ui.debugOverlay.hidden) return;
  if (aktualniObrazovka === "play" && bezi) pauza();
  navratFocusDebug = document.activeElement;
  ui.debugOverlay.hidden = false;
  ui.debugStatus.hidden = true;
  if(typeof vykresliDebugOdemceni==="function")vykresliDebugOdemceni();
  const zapisnik=document.getElementById("debugMidiNotebook");if(zapisnik)zapisnik.hidden=!["home","academy","progress","free","intro"].includes(aktualniObrazovka);
  document.body.classList.add("modal-open");
  obnovDebugHub();
  ui.debugClose.focus({preventScroll: true});
}

function zavriDebugHub() {
  if (ui.debugOverlay.hidden) return;
  if(typeof midiZapisnikZavri==="function")midiZapisnikZavri();
  ui.debugOverlay.hidden = true;
  if (ui.settingsOverlay.hidden && ui.resultOverlay.hidden && ui.exitOverlay.hidden) document.body.classList.remove("modal-open");
  navratFocusDebug?.focus?.({preventScroll: true});
  navratFocusDebug = null;
}

async function kopirujDebugHub() {
  try {
    if (!navigator.clipboard?.writeText) throw new Error("clipboard unavailable");
    await navigator.clipboard.writeText(obsahDebugVypisu());
    ui.debugStatus.textContent = "Výpis zkopírován. Můžeš ho vložit do našeho chatu. ❤️";
  } catch {
    ui.debugStatus.textContent = "Kopírování prohlížeč nepovolil. Podrž prst na výpisu a vyber Kopírovat.";
  }
  ui.debugStatus.hidden = false;
}
const drzeneZvuky = new Set();
let volnyPedal=false;
const volnyPedalHlasy=new Set();
function lzeVolnyPedal(){
  return aktualniObrazovka==="play"&&!akademieAktivni&&volba.answer==="keyboard";
}
function aktualizujVolnyPedal(){
  const b=document.getElementById("freePedal");if(!b)return;
  b.hidden=!lzeVolnyPedal();
  b.setAttribute("aria-pressed",String(volnyPedal));
  b.setAttribute("aria-label",volnyPedal?"Pedál zapnutý – uvolnit":"Pedál vypnutý – sešlápnout");
  b.title=volnyPedal?"Pedál zapnutý":"Pedál vypnutý";
}
function nastavVolnyPedal(zapnout){
  volnyPedal=Boolean(zapnout&&lzeVolnyPedal()&&zvukZapnuty);
  if(!volnyPedal){for(const h of volnyPedalHlasy)ukonciDrzenyZvuk(h,.16);volnyPedalHlasy.clear();}
  aktualizujVolnyPedal();
}
function podrzPedalovyHlas(hlasy,hlas){
  if(!hlas||hlas.hotovo)return;
  for(const h of hlasy)if(h.hotovo)hlasy.delete(h);
  // Pojistka polyfonie, pouze pro už puštěné klávesy.
  while(hlasy.size>=16){const h=hlasy.values().next().value;hlasy.delete(h);ukonciDrzenyZvuk(h,.12);}
  hlasy.add(hlas);
  // Nahrávka přirozeně dozní; syntéze přidáme klesající obálku.
  if(!hlas.vzorek&&hlas.obalka?.gain){
    const t=hlas.ctx.currentTime,g=hlas.obalka.gain;
    g.cancelScheduledValues(t);g.setValueAtTime(Math.max(.0001,g.value),t);
    g.exponentialRampToValueAtTime(.0001,t+3);
  }
}
function pustDotykSPedalem(hlas,dozvuk,typ){
  if(volnyPedal&&lzeVolnyPedal()&&typ!=="pointercancel"&&typ!=="lostpointercapture"){
    podrzPedalovyHlas(volnyPedalHlasy,hlas);
  }else ukonciDrzenyZvuk(hlas,dozvuk);
}
const debugZvukHlasy=new Map();let debugZvukId=0;
const klavirniVzorky = new Map();
const rozpracovaneVzorky = new Map();
const spatneVzorky = new Set();

function pouzijMidiZvuk(){
  return zvukovyVystup==="midi";
}
function vyberMidiZvukPort(){
  if(!midiPristup||!midiVstup||midiVstup.state==="disconnected")return null;
  const vystupy=[...(midiPristup.outputs?.values()??[])].filter(v=>v.state==="connected");
  const shodne=vystupy.filter(v=>v.name&&v.name===midiVstup.name);
  return shodne.length===1?shodne[0]:vystupy.length===1?vystupy[0]:null;
}
function aktualizujVystupZvuku(){
  if(typeof document==="undefined")return;
  for(const [id,v] of [["audioOutputWeb","web"],["audioOutputMidi","midi"]]){
    const b=document.getElementById(id);if(b)b.setAttribute("aria-pressed",String(zvukovyVystup===v));
  }
  const el=document.getElementById("audioOutputStatus");
  if(el)el.textContent=pouzijMidiZvuk()?(vyberMidiZvukPort()?"MIDI piano · "+(vyberMidiZvukPort().name||"USB"):"MIDI piano · nejprve připoj MIDI zařízení."):"Tablet / mobil · běžný zvuk aplikace";
}
function ukonciMidiZvuk(hlas){
  if(!hlas||hlas.hotovo)return;
  hlas.hotovo=true;clearTimeout(hlas.timer);drzeneZvuky.delete(hlas);
  if(midiZvukHlasy.get(hlas.klic)!==hlas)return;
  midiZvukHlasy.delete(hlas.klic);
  try{hlas.port.send([0x80,hlas.midi,0]);}catch{}
}
function vytvorMidiZvuk(midi,drzet,sila,delka=450){
  const port=vyberMidiZvukPort();
  if(!port||!Number.isInteger(midi)||midi<0||midi>127)return null;
  const klic=String(port.id??port.name??"usb")+":"+midi;
  const pred=midiZvukHlasy.get(klic);if(pred)ukonciMidiZvuk(pred);
  try{
    port.send([0x90,midi,Math.max(1,Math.min(127,Math.round(80*sila)))]);
    const hlas={midiZvuk:true,port,midi,klic,hotovo:false,vzorek:false,timer:null};
    midiZvukHlasy.set(klic,hlas);drzeneZvuky.add(hlas);
    hlas.timer=setTimeout(()=>ukonciMidiZvuk(hlas),drzet?30000:delka);
    return hlas;
  }catch(e){if(typeof zapisDebug==="function")zapisDebug("MIDI ZVUK",String(e));return null;}
}
function nastavVystupZvuku(v){
  if(v!=="web"&&v!=="midi")return;
  zastavDoprovodUkazku();midiZapisnikZastavPrehravani();uvolniVsechnyZvuky();
  zvukovyVystup=v;
  try{localStorage.setItem("lubapiano-audio-output-01",v);}catch{}
  aktualizujVystupZvuku();
  if(zvukZapnuty)zahrajKlikRytmu(true);
}
function nactiZvuk() {
  try { return localStorage.getItem(ZVUK_KLIC) !== "off"; }
  catch { return true; }
}

function nastavZvuk(povoleno) {
  zvukZapnuty = Boolean(povoleno);
  if (!zvukZapnuty) uvolniVsechnyZvuky();
  else if (ui.keyboard) {
    const dvojice=typeof jeLekceDvojic==="function"&&jeLekceDvojic();
    const zacatek = dvojice?48:volba.clef === "treble" ? 60 : 36;
    pripravVzorkyKlaviatury(zacatek, zacatek + (!dvojice&&jenJednaOktava(ui.keyboard.clientWidth, window.innerWidth, window.innerHeight) ? 11 : 23));
  }
  try { localStorage.setItem(ZVUK_KLIC, zvukZapnuty ? "on" : "off"); }
  catch { /* Zvuk funguje i bez přístupu k úložišti. */ }
  aktualizujTlacitkoZvuku();
}

function aktualizujTlacitkoZvuku() {
  const dostupny = Boolean(window.AudioContext || window.webkitAudioContext);
  ui.sound.disabled = !dostupny;
  ui.sound.setAttribute("aria-pressed", String(dostupny && zvukZapnuty));
  ui.sound.setAttribute("aria-label", !dostupny ? "Zvuk v tomto prohlížeči není dostupný" : zvukZapnuty ? "Vypnout zvuk virtuální klaviatury" : "Zapnout zvuk virtuální klaviatury");
  ui.sound.textContent = !dostupny ? "🔇 Nedostupné" : zvukZapnuty ? "🎹 Piano" : "🔇 Ticho";
}

function frekvenceNoty(midi) {
  return 440 * 2 ** ((midi - 69) / 12);
}

function cestaKlavirnihoVzorku(midi) {
  if (!Number.isInteger(midi) || midi < ZVUK_VZOREK_OD || midi > ZVUK_VZOREK_DO) return null;
  const nota = ZVUK_VZOREK_NOTY[midi % 12];
  const oktava = Math.floor(midi / 12) - 1;
  return `./sounds/piano/INSPiano_Vel03_${nota}${oktava}_01.ogg`;
}

function ziskejZvukovyKontext() {
  const AudioContextType = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextType) return null;
  if (!zvukovyKontext || zvukovyKontext.state === "closed") zvukovyKontext = new AudioContextType();
  return zvukovyKontext;
}

let audioTestMedia=null,audioTestToken=0;
function stavTestuZvuku(text){
  const el=document.getElementById("audioTestStatus");if(el)el.textContent=text;
  if(typeof zapisDebug==="function")zapisDebug("AUDIO TEST",text);
}
function zastavTestMedia(){
  if(audioTestMedia){audioTestMedia.pause();audioTestMedia=null;}
}
async function testMidiVystupu(){
  const token=++audioTestToken;
  zastavTestMedia();
  const report=text=>{if(token===audioTestToken)stavTestuZvuku(text);};
  try{
    if(!midiPristup||!midiVstup||midiVstup.state==="disconnected"){report("Nejdřív připoj MIDI piano v nastavení MIDI.");return;}
    const vystupy=[...(midiPristup.outputs?.values()??[])].filter(v=>v.state==="connected");
    if(!vystupy.length){report("MIDI: tablet nenabízí žádný výstup do piana.");return;}
    const shodne=vystupy.filter(v=>v.name&&v.name===midiVstup.name);
    const v=shodne.length===1?shodne[0]:vystupy.length===1?vystupy[0]:null;
    if(!v){report("MIDI: více výstupů, nelze bezpečně vybrat piano: "+vystupy.map(x=>x.name||x.id).join(", "));return;}
    await v.open();
    if(token!==audioTestToken)return;
    const t=performance.now();
    v.send([0x90,64,65]);
    try{v.send([0x80,64,0],t+450);}catch(e){try{v.send([0x80,64,0]);}catch{}throw e;}
    report("MIDI: "+(v.name||v.id)+" · odeslán E4 na kanálu 1 (450 ms). Slyšel jsi tón z piana?");
  }catch(e){report("MIDI výstup: "+(e.message||e));}
}
function testZvukuAplikace(typ){
  const token=++audioTestToken;
  zastavTestMedia();
  const report=text=>{if(token===audioTestToken)stavTestuZvuku(text);};
  try{
    if(typ==="media"){
      // Samostatná cesta HTMLAudio, stejný soubor jako při hře, bez Web Audio.
      const a=new Audio(cestaKlavirnihoVzorku(64));audioTestMedia=a;a.volume=.45;
      report("Média: spouštím tón E4…");
      a.addEventListener("ended",()=>report("Média: tón dohrál. Slyšel jsi jej?"),{once:true});
      a.addEventListener("error",()=>report("Média: chyba "+(a.error?.code??"—")),{once:true});
      void Promise.resolve(a.play()).then(()=>report("Média: přehrávání spuštěno. Slyšíš tón?")).catch(e=>report("Média: "+(e.message||e)));
      return;
    }
    if(!zvukZapnuty){report("Nejdřív zapni zvuk Piano.");return;}
    // Obnova pouze na výslovný pokyn v nastavení, nikoli při běžné MIDI hře.
    zastavDoprovodUkazku();uvolniVsechnyZvuky();
    const stary=zvukovyKontext,stav=stary?.state??"žádný";
    zvukovyKontext=null;
    if(stary&&stav!=="closed")void Promise.resolve(stary.close()).catch(()=>{});
    const ctx=ziskejZvukovyKontext();if(!ctx){report("Web Audio není dostupné.");return;}
    const cas=ctx.currentTime;
    report("Web Audio: původní "+stav+" · nový "+ctx.state);
    // Voláme synchronně v kliknutí, nikoli až po čekání na zavření starého kontextu.
    if(ctx.state!=="running")void Promise.resolve(ctx.resume()).catch(e=>report("Web Audio: "+(e.message||e)));
    zahrajKlikRytmu(true,false,false,true);
    setTimeout(()=>{if(token!==audioTestToken)return;vytvorZvukovyHlas(64,false,.55,true,true);},350);
    setTimeout(()=>report("Web Audio: "+ctx.state+" · posun času "+Math.round((ctx.currentTime-cas)*1000)+" ms. Slyšel jsi klik a tón?"),900);
  }catch(e){report("Test zvuku: "+(e.message||e));}
}
async function nactiKlavirniVzorek(midi) {
  const cesta = cestaKlavirnihoVzorku(midi);
  if (!cesta || spatneVzorky.has(midi)) return null;
  if (klavirniVzorky.has(midi)) {
    const vzorek = klavirniVzorky.get(midi);
    klavirniVzorky.delete(midi);
    klavirniVzorky.set(midi, vzorek);
    return vzorek;
  }
  if (rozpracovaneVzorky.has(midi)) return rozpracovaneVzorky.get(midi);
  const slib = (async () => {
    try {
      const odpoved = await fetch(cesta);
      if (!odpoved.ok) throw new Error(`Vzorek ${midi}: HTTP ${odpoved.status}`);
      const ctx = ziskejZvukovyKontext();
      if (!ctx) return null;
      const vzorek = await ctx.decodeAudioData(await odpoved.arrayBuffer());
      klavirniVzorky.set(midi, vzorek);
      // Dekódované stereo WAVy by zabraly moc paměti. Hotové hlasy si
      // svůj AudioBuffer ponechají, méně používané vzorky uvolníme.
      while (klavirniVzorky.size > 30) klavirniVzorky.delete(klavirniVzorky.keys().next().value);
      return vzorek;
    } catch {
      spatneVzorky.add(midi);
      return null;
    } finally {
      rozpracovaneVzorky.delete(midi);
    }
  })();
  rozpracovaneVzorky.set(midi, slib);
  return slib;
}

function pripravVzorkyKlaviatury(zacatek, konec) {
  if (!zvukZapnuty || typeof fetch !== "function") return;
  // Nejvýše tři současná stažení/dekódování, aby se mobil nezahltil.
  const noty = Array.from({length: konec - zacatek + 1}, (_, i) => zacatek + i)
    .filter((midi) => cestaKlavirnihoVzorku(midi) && !klavirniVzorky.has(midi) && !rozpracovaneVzorky.has(midi));
  let dalsi = 0;
  for (let i = 0; i < Math.min(3, noty.length); i += 1) {
    void (async () => {
      while (dalsi < noty.length) await nactiKlavirniVzorek(noty[dalsi++]);
    })();
  }
}

function debugZvuk(druh,hlas,midi,detail=""){
  // Diagnostika nesmí měnit přehrávání ani při selhání logu.
  try{
    if(druh==="START"&&hlas){
      debugZvukHlasy.set(hlas,{id:++debugZvukId,midi,cas:performance.now()});
    }
    const h=debugZvukHlasy.get(hlas),m=h?.midi??midi,ctx=hlas?.ctx??zvukovyKontext;
    const delka=h?Math.round(performance.now()-h.cas):null;
    const soubezne=[...debugZvukHlasy.values()].filter(x=>x.midi===m).length;
    zapisDebug("ZVUK "+druh,"midi="+(m??"—")+" hlas="+(h?.id??"—")+" zdroj="+(hlas?(hlas.vzorek?"vzorek":"syntéza"):"—")+" kontext="+(ctx?.state??"—")+" audio="+(Number.isFinite(ctx?.currentTime)?ctx.currentTime.toFixed(3):"—")+" s stejné="+soubezne+" celkem="+debugZvukHlasy.size+(delka===null?"":" od startu="+delka+" ms")+(detail?" · "+detail:""));
    if(druh==="KONEC")debugZvukHlasy.delete(hlas);
  }catch{if(druh==="KONEC")debugZvukHlasy.delete(hlas);}
}
function vytvorKlavirniHlas(midi, drzet, ctx, vzorek, sila=1) {
  const ted = ctx.currentTime;
  const obalka = ctx.createGain();
  obalka.gain.setValueAtTime(0.0001, ted);
  obalka.gain.exponentialRampToValueAtTime(0.62*sila, ted + 0.007);
  if (!drzet) {
    obalka.gain.setValueAtTime(0.62*sila, ted + 0.6);
    obalka.gain.exponentialRampToValueAtTime(0.0001, ted + 1.42);
  }
  obalka.connect(ctx.destination);
  const zdroj = ctx.createBufferSource();
  zdroj.buffer = vzorek;
  if(arguments[5]&&arguments[5]!==1)zdroj.playbackRate.value=arguments[5];
  zdroj.connect(obalka);
  const hlas = {ctx, obalka, oscilatory: [zdroj], vzorek: true, hotovo: false};
  if (drzet) drzeneZvuky.add(hlas);
  zdroj.onended = () => {
    if(typeof debugZvuk==="function")debugZvuk("KONEC",hlas,midi);
    zdroj.disconnect();
    obalka.disconnect();
    drzeneZvuky.delete(hlas);
    hlas.hotovo = true;
  };
  zdroj.start(ted);
  if(typeof debugZvuk==="function")debugZvuk("START",hlas,midi,"držet="+drzet+" buffer="+vzorek.duration+" s gain="+(0.62*sila));
  // Nahrávka při držení přirozeně dozní stejně jako skutečné piano.
  if (!drzet) zdroj.stop(ted + 1.45);
  return hlas;
}

function vytvorZvukovyHlas(midi, drzet = false, sila=1, pouzeSyntetika=false) {
  sila=Number.isFinite(sila)?Math.max(.05,Math.min(1,sila)):1;
  if (!zvukZapnuty || !Number.isInteger(midi) || midi < 0 || midi > 127) return null;
  if(typeof pouzijMidiZvuk==="function"&&pouzijMidiZvuk()&&arguments[4]!==true)return vytvorMidiZvuk(midi,drzet,sila);
  if (!window.AudioContext && !window.webkitAudioContext) return null;
  try {
    // Dotyk spouští zvuk přímo v uživatelském gestu. Držený tón
    // skončí až uvolněním prstu; krátké tóny slouží názvům not.
    const ctx = ziskejZvukovyKontext();
    if (ctx.state === "suspended") void Promise.resolve(ctx.resume()).catch(() => {});
    // Jen editor: krajní tóny využijí nejbližší nahranou oktávu.
    let vzorekMidi=midi;
    if(arguments[5]===true){while(vzorekMidi<ZVUK_VZOREK_OD)vzorekMidi+=12;while(vzorekMidi>ZVUK_VZOREK_DO)vzorekMidi-=12;}
    const vzorek = pouzeSyntetika?null:klavirniVzorky.get(vzorekMidi);
    if (vzorek) {
      // Dotyk má prioritu před dalším přednačítáním. LRU aktualizujeme
      // bez změny bufferu používaného rozehraným tónem.
      klavirniVzorky.delete(vzorekMidi);
      klavirniVzorky.set(vzorekMidi, vzorek);
      return vytvorKlavirniHlas(midi, drzet, ctx, vzorek,sila,Math.pow(2,(midi-vzorekMidi)/12));
    }
    // První stisk před stažením vzorku stále okamžitě zazní.
    if (cestaKlavirnihoVzorku(vzorekMidi)) void nactiKlavirniVzorek(vzorekMidi);
    const ted = ctx.currentTime;
    const obalka = ctx.createGain();
    obalka.gain.setValueAtTime(0.0001, ted);
    obalka.gain.exponentialRampToValueAtTime(0.18*sila, ted + 0.012);
    obalka.gain.exponentialRampToValueAtTime(0.075*sila, ted + 0.11);
    if (!drzet) obalka.gain.exponentialRampToValueAtTime(0.0001, ted + 0.95);
    obalka.connect(ctx.destination);
    const frekvence = frekvenceNoty(midi);
    const harmonicke = [[1, 1], [2.005, 0.26], [3.015, 0.1]];
    let aktivniHlas = harmonicke.length;
    const hlas = {ctx, obalka, oscilatory: [], hotovo: false};
    if (drzet) drzeneZvuky.add(hlas);
    for (const [nasobek, hlasitost] of harmonicke) {
      const oscilator = ctx.createOscillator();
      const zabarveni = ctx.createGain();
      oscilator.type = "sine";
      oscilator.frequency.setValueAtTime(frekvence * nasobek, ted);
      zabarveni.gain.value = hlasitost;
      oscilator.connect(zabarveni);
      zabarveni.connect(obalka);
      hlas.oscilatory.push(oscilator);
      oscilator.onended = () => {
        oscilator.disconnect();
        zabarveni.disconnect();
        aktivniHlas -= 1;
        if (aktivniHlas === 0) {
          if(typeof debugZvuk==="function")debugZvuk("KONEC",hlas,midi);
          obalka.disconnect();
          drzeneZvuky.delete(hlas);
          hlas.hotovo = true;
        }
      };
      oscilator.start(ted);
      // 30 sekund je pojistka pro ztracený pointerup / zavřenou stránku.
      // Při skutečném uvolnění stop() tento čas nahradí.
      oscilator.stop(ted + (drzet ? 30 : 1));
    }
    if(typeof debugZvuk==="function")debugZvuk("START",hlas,midi,"držet="+drzet+" gain="+(0.18*sila));
    return hlas;
  } catch (e) { if(typeof debugZvuk==="function")debugZvuk("CHYBA",null,midi,String(e));return null; }
}

function ukonciDrzenyZvuk(hlas, presneUkonceni = false) {
  if (!hlas || hlas.hotovo) return;
  if(hlas.midiZvuk){ukonciMidiZvuk(hlas);return;}
  hlas.hotovo = true;
  drzeneZvuky.delete(hlas);
  const ted = hlas.ctx.currentTime;
  const hlasitost = hlas.obalka.gain;
  hlasitost.cancelScheduledValues(ted);
  hlasitost.setValueAtTime(Math.max(0.0001, hlasitost.value), ted);
  // U hodnocení délek musí být konec opravdu slyšet: dlouhý vzorkový
  // release 0,8 s by z dvousekundové půlové dělal skoro třísekundový tón.
  // V běžném volném hraní zachováme původní přirozený dozvuk piana.
  const dozvuk = typeof presneUkonceni === "number" ? presneUkonceni : hlas.vzorek ? (presneUkonceni ? 0.10 : 0.8) : 0.14;
  if(typeof debugZvuk==="function")debugZvuk("PUŠTĚNÍ",hlas,null,"dozvuk="+dozvuk+" s gain="+hlasitost.value);
  hlasitost.exponentialRampToValueAtTime(0.0001, ted + dozvuk);
  for (const oscilator of hlas.oscilatory) oscilator.stop(ted + dozvuk + 0.02);
}

function uvolniVsechnyZvuky() {
  if(typeof aktualniObrazovka!=="undefined"&&aktualniObrazovka==="composer"&&typeof LubaTvorba!=="undefined")LubaTvorba.zastav();
  if(typeof ui!=="undefined")ui.scalesPanel?.firstElementChild?.uvolniPedalSkladby?.();
  if(typeof nastavVolnyPedal==="function")nastavVolnyPedal(false);
  if(typeof obnovDrzeniSouhry==="function"&&typeof cviceni!=="undefined"&&typeof index!=="undefined"&&cviceni[index]?.drzeni?.id?.startsWith("dotyk:"))obnovDrzeniSouhry(null,false);
  if(typeof dotykDvojiceAktivni!=="undefined")dotykDvojiceAktivni.clear();
  if(typeof cviceni!=="undefined"&&typeof index!=="undefined")cviceni[index]?.souzvukStisky?.clear();
  for (const hlas of [...drzeneZvuky]) ukonciDrzenyZvuk(hlas);
}

function zahrajZvukNoty(midi) {
  return Boolean(vytvorZvukovyHlas(midi, false));
}

function nactiVolbyAkademie() {
  try {
    const ulozene = JSON.parse(localStorage.getItem(AKADEMIE_VOLBY_KLIC) || "{}");
    return {mode: ulozene.mode === "still" ? "still" : "moving", tempo: omezTempo(Number(ulozene.tempo) || 55),
      rytmusTempo: TEMPA_RYTMU_AKADEMIE.includes(ulozene.rytmusTempo) ? ulozene.rytmusTempo : 60,
      souhraTempo: TEMPA_RYTMU_AKADEMIE.includes(ulozene.souhraTempo) ? ulozene.souhraTempo : 60,
      metronomDelek: ulozene.metronomDelek !== false,
      metronomHlasitost: [1,2,3].includes(ulozene.metronomHlasitost)?ulozene.metronomHlasitost:2,
      pomocnaLinkaRytmu: ulozene.pomocnaLinkaRytmu !== false};
  } catch { return {mode: "moving", tempo: 55, rytmusTempo: 60, souhraTempo:60, metronomDelek: true, metronomHlasitost:2, pomocnaLinkaRytmu: true}; }
}

function ulozVolbyAkademie() {
  try { localStorage.setItem(AKADEMIE_VOLBY_KLIC, JSON.stringify(akademieVolby)); }
  catch { /* Trénink funguje i bez místního úložiště. */ }
}

function aktualizujRezimAkademie() {
  const dvojice=typeof jeLekceDvojic==="function"&&jeLekceDvojic();
  const kontext=typeof jeKontextoveCteni==="function"&&jeKontextoveCteni();
  document.querySelectorAll("button[data-academy-mode]").forEach((b) => {b.setAttribute("aria-pressed", String(b.dataset.academyMode === volba.mode));b.disabled=dvojice||kontext&&b.dataset.academyMode==="moving";});
  document.querySelectorAll("button[data-academy-answer]").forEach(b=>{b.disabled=(dvojice||kontext)&&b.dataset.academyAnswer!=="keyboard";});
  ui.academyTempo.hidden = volba.mode !== "moving" || jeRytmickaLekce();
}

function nactiPostupAkademie() {
  try {
    const ulozene = JSON.parse(localStorage.getItem(AKADEMIE_KLIC) || "{}");
    const zkousky = Array.isArray(ulozene.zkousky) ? ulozene.zkousky : [];
    const prechod = ulozene.poradiOsmin !== 2;
    const prechodDoby = ulozene.poradiDoby !== 1;
    const poradiV1 = [18, 19, 20, 17];
    return {poradiOsmin: 2, poradiDoby: 1, poradiTeckovanych: 1, prechodZPoradiV1: prechod, prechodZPoradiDoby: prechodDoby, prechodTeckovanych: ulozene.poradiTeckovanych!==1,
      rozdelenaSouhra:1,souhraRezimy:{...(ulozene.souhraRezimy||{})},
      souhra:typeof nactiZkouskySouhry==="function"?nactiZkouskySouhry(ulozene):{3:0,4:0,5:0},
      zkousky: LEKCE.map((_, i) => {
        if(i>=47&&ulozene.rozdelenaSouhra!==1)return 0;
        if(ulozene.poradiTeckovanych!==1&&i>=31)return 0;
        if (prechodDoby && i === 11) return 0;
        const predVlozenim = prechodDoby && i > 11 ? i - 1 : i;
        const puvodni = prechod && predVlozenim >= 17 && predVlozenim <= 20 ? poradiV1[predVlozenim - 17] : predVlozenim;
        return Number.isInteger(zkousky[puvodni]) ? Math.max(0, Math.min(2, zkousky[puvodni])) : 0;
      })};
  } catch { return {poradiOsmin: 2, poradiDoby: 1, poradiTeckovanych: 1, prechodZPoradiV1: false, prechodZPoradiDoby: false, zkousky: LEKCE.map(() => 0)}; }
}

function ulozPostupAkademie() {
  try {
    postupAkademie.rozdelenaSouhra=1;
    localStorage.setItem(AKADEMIE_KLIC, JSON.stringify(postupAkademie));
    return true;
  } catch { return false; }
}

function kapitolaProLekci(cislo) {
  if(typeof modelAkademie==="function")return modelAkademie().flatMap(v=>v.kapitoly).find(k=>k.lekce.includes(cislo))?.id??"houslovy";
  return KAPITOLY.find((kapitola) => kapitola.lekce.includes(cislo))?.id ?? "houslovy";
}

function nactiNavigaciAkademie() {
  try {
    const data = JSON.parse(localStorage.getItem(AKADEMIE_NAVIGACE_KLIC) || "{}");
    if(data.rozdelenaSouhra!==1&&data.poradiTeckovanych===1){if(data.posledni===47)data.posledni=46;if(Array.isArray(data.oblibene))data.oblibene=data.oblibene.map(n=>n===47?46:n);}
    const prechodDoby = data.poradiDoby !== 1;
    const validniLekce = (n) => Number.isInteger(n) && n >= 0 && n < LEKCE.length - (prechodDoby ? 1 : 0);
    const prechod = prechodDoby && typeof postupAkademie !== "undefined" && postupAkademie.prechodZPoradiV1;
    const premapuj = (n) => {
      const puvodni = prechod && n >= 17 && n <= 20 ? (n === 17 ? 20 : n - 1) : n;
      return prechodDoby && puvodni >= 11 ? puvodni + 1 : puvodni;
    };
    const posledni = validniLekce(data.posledni) ? premapuj(data.posledni) : null;
    // Starší verze ukládaly poslední lekci, ale ne otevřenou kapitolu.
    // Tu bezpečně odvodíme právě z poslední lekce, aby znovu nenaskočil houslový klíč.
    const ulozenaKapitola = data.otevrenaKapitola;
    const otevrenaKapitola = ulozenaKapitola === null && Object.hasOwn(data, "otevrenaKapitola")
      ? null
      : (KAPITOLY.some((kapitola) => kapitola.id === ulozenaKapitola)||(typeof modelAkademie==="function"&&modelAkademie().some(v=>v.kapitoly.some(k=>k.id===ulozenaKapitola))))
        ? ulozenaKapitola : kapitolaProLekci(posledni);
    return {
      poradiDoby: 1, poradiTeckovanych: 1, rozdelenaSouhra:1, prechodZPoradiDoby: prechodDoby, prechodTeckovanych:data.poradiTeckovanych!==1,
      oblibene: [...new Set((Array.isArray(data.oblibene) ? data.oblibene : []).filter(validniLekce).map(premapuj).map(n=>data.poradiTeckovanych!==1&&n>=31?(n===31?36:n-1):n))],
      posledni,
      otevrenaKapitola,
    };
  } catch { return {poradiDoby: 1, poradiTeckovanych: 1, prechodZPoradiDoby: false, oblibene: [], posledni: null, otevrenaKapitola: "houslovy"}; }
}

function ulozNavigaciAkademie() {
  try { navigaceAkademie.rozdelenaSouhra=1;localStorage.setItem(AKADEMIE_NAVIGACE_KLIC, JSON.stringify(navigaceAkademie)); return true; }
  catch { return false; }
}

function odpovidaFiltruLekce(cislo, filtr, oblibene, slabe) {
  if (filtr === "favorites" && !oblibene.includes(cislo)) return false;
  if (filtr === "weak" && !slabe.includes(cislo)) return false;
  return true;
}

function prvniKapitolaSVysledkem() {
  const slabe = LEKCE.map((_, i) => slabinaLekce(i) ? i : -1).filter((i) => i >= 0);
  const prvni = KAPITOLY.find((kapitola) => kapitola.lekce.some((i) =>
    odpovidaFiltruLekce(i, filtrLekci, navigaceAkademie.oblibene, slabe))
    || (filtrLekci === "all" && !kapitola.lekce.length));
  return prvni?.id ?? null;
}

function zmenFiltrAkademie(novy) {
  if (!["all","favorites","weak"].includes(novy) || novy === filtrLekci) return;
  if (filtrLekci === "all") kapitolaPredFiltrem = otevrenaKapitola;
  filtrLekci = novy;
  if (novy === "all") {
    otevrenaKapitola = kapitolaPredFiltrem !== undefined ? kapitolaPredFiltrem : navigaceAkademie.otevrenaKapitola;
    kapitolaPredFiltrem = undefined;
  } else otevrenaKapitola = prvniKapitolaSVysledkem();
  vykresliSeznamLekci({resetDetail:true});
  ui.academyLessons?.querySelector?.(".academy-chapter.is-open > .academy-chapter-toggle")?.scrollIntoView?.({block:"nearest",inline:"nearest"});
}

function bezpecnyPocet(hodnota, maximum = 10000) {
  return Number.isSafeInteger(hodnota) ? Math.max(0, Math.min(maximum, hodnota)) : 0;
}

function jeRytmickaLekce(cislo = vybranaLekce) {
  return akademieAktivni && ["pulse", "duration"].includes(LEKCE[cislo]?.typ);
}

function jeLekceOsminova(cislo = vybranaLekce) {
  return jeRytmickaLekce(cislo) && ["eighth-only","triplet-only","meter-quarter"].includes(LEKCE[cislo]?.krok);
}
function jeLekceTaktu(cislo=vybranaLekce) {
  return jeRytmickaLekce(cislo)&&LEKCE[cislo]?.krok==="meter-quarter";
}
function jeLekceTriol(cislo=vybranaLekce) {
  return jeRytmickaLekce(cislo)&&LEKCE[cislo]?.krok==="triplet-only";
}

function toleranceOsminy() {
  if(typeof jeLekceTaktu==="function"&&jeLekceTaktu())return Math.min(lekceRezim==="exam"?320:450,60000/RYTMUS_TEMPO*.44);
  if(typeof jeLekceTriol==="function"&&jeLekceTriol())return Math.min(lekceRezim==="exam"?320:450,60000/RYTMUS_TEMPO/3*(lekceRezim==="exam"?.38:.44));
  return lekceRezim === "exam" ? OSMINA_TOLERANCE_MS : OSMINA_TOLERANCE_TRENING_MS;
}

function jeLekceDelek(cislo = vybranaLekce) {
  return akademieAktivni && LEKCE[cislo]?.typ === "duration";
}

function jeLekcePomlk(cislo = vybranaLekce) {
  return jeLekceDelek(cislo) && ["rests-basic","rests-short","rhythm-final"].includes(LEKCE[cislo]?.krok);
}
function jeLekceRytmuBezLinky(cislo = vybranaLekce) {
  return jeLekceDelek(cislo) && ["pulse-basic", "pulse-extended", "rests-basic", "rests-short","rhythm-final"].includes(LEKCE[cislo]?.krok);
}
function jednotkaKratkychPomlk() {
  return (typeof akademieAktivni==="undefined"||akademieAktivni)&&typeof LEKCE!=="undefined"&&["rests-short","rhythm-final"].includes(LEKCE[vybranaLekce]?.krok) ? .25 : 1;
}
function vygenerujKratkePomlky(krok,zkouska,nahoda=Math.random) {
  // Každý takt má čtyři doby. V jednom taktu nejvýše jedna krátká
  // pomlka; ostatní hodnoty žák už zná. Žádné rytmické běhy.
  const osminy=[[4,2,-2,8],[8,-2,2,4],[4,-2,2,8],[8,2,-2,4]];
  const sestnactiny=[[4,2,1,-1,8],[8,2,1,-1,4]];
  const zname=[[4,4,8],[8,4,4],[4,4,4,4],[8,8]];
  const los=a=>a[Math.floor(nahoda()*a.length)];
  let takty;
  if(zkouska||krok>=4){
    takty=[los(osminy),los(sestnactiny)];
    if(nahoda()<.5)takty.reverse();
  }else if(krok===0)takty=[osminy[0]];
  else if(krok===1)takty=[los(zname),los(osminy)];
  else if(krok===2)takty=[sestnactiny[0]];
  else takty=[los(zname),los(sestnactiny)];
  const noty=[];
  for(const takt of takty)for(const h of takt){
    const zacatekNoty=noty.length;
    for(let d=0;d<Math.abs(h);d++)noty.push({midi:64,klic:"treble",stav:null,odchylkaRytmu:null,odchylkaDelky:null,delkaDoby:d===0?Math.abs(h):0,zacatekNoty,pomlka:h<0,kresba:null});
  }
  return noty;
}
function kratkePomlkyRozlozeni(polozky,dobaPx) {
  // Délky řídí rozestupy, ale krátké hodnoty mají vlastní čitelné minimum.
  // Koncový bod umožní dohrát poslední notu bez skoku.
  const body=[];
  let x=0;
  for(let i=0;i<polozky.length;i++){
    const n=polozky[i];
    if(!n.delkaDoby)continue;
    body.push({dilek:i,x});
    x+=Math.max(n.vazba?74:38,n.delkaDoby*dobaPx/4);
  }
  body.push({dilek:polozky.length,x});
  return body;
}
function kratkePomlkyPosun(body,dilek) {
  if(body.length<2)return 0;
  const sklon=i=>(body[i+1].x-body[i].x)/(body[i+1].dilek-body[i].dilek);
  // Harmonický průměr sousedních rychlostí: monotónní kubická interpolace.
  // V okamžiku nástupu symbolu nedochází ke skoku rychlosti.
  const tecna=i=>i===0?sklon(0):i===body.length-1?sklon(i-1):2/(1/sklon(i-1)+1/sklon(i));
  if(dilek<0){
    // Čtyři doby odpočtu, rozjezd na stejnou rychlost jako první nota.
    const u=Math.max(0,Math.min(1,(dilek+16)/16));
    return -8*tecna(0)*(1-u*u);
  }
  if(dilek>=body.at(-1).dilek)return body.at(-1).x;
  let i=0;
  while(i+1<body.length-1&&body[i+1].dilek<=dilek)i++;
  const a=body[i],b=body[i+1],delka=b.dilek-a.dilek,t=(dilek-a.dilek)/delka;
  const t2=t*t,t3=t2*t;
  return (2*t3-3*t2+1)*a.x+(t3-2*t2+t)*delka*tecna(i)
    +(-2*t3+3*t2)*b.x+(t3-t2)*delka*tecna(i+1);
}
function kratkePomlkyPocetKroku() {
  return jednotkaKratkychPomlk()===.25?6:4;
}
function kratkePomlkyNazvy() {
  return ["Jedna osminová pomlka","Osminová v rytmu","Jedna šestnáctinová pomlka","Šestnáctinová v rytmu","Obě pomlky – rozjezd","Obě pomlky bez nápovědy"];
}
function kratkePomlkyHodnocene(polozky) {
  return jednotkaKratkychPomlk()===.25?polozky.filter(n=>n.delkaDoby>0):polozky;
}
function kratkePomlkyNastup(cas,stav,delka,tolerance) {
  // Hledáme skutečné začátky not, nikoli neexistující stisky uprostřed délky.
  const od=(cas-stav.zacatek)/delka;
  let nej=-1,rozdil=Infinity;
  for(let i=0;i<cviceni.length;i++){
    const n=cviceni[i];
    if(!n.delkaDoby||n.pomlka||n.stav)continue;
    const d=Math.abs(od-i)*delka;
    if(d<=tolerance&&d<rozdil){nej=i;rozdil=d;}
  }
  return nej>=0?nej:Math.round(od)||0;
}
function kratkePomlkyDeleni() {
  if(typeof jeZaverecnyRytmus==="function"&&jeZaverecnyRytmus())return 1;
  if(jednotkaKratkychPomlk()!==.25||lekceRezim==="exam"||pomlkyKrok>=4||!kratkePomlkyMezikliky)return 1;
  return pomlkyKrok<2?2:4;
}
function pomlkyNapoveda(stav, ubehleDoby) {
  if (stav?.typ === "demo") return true;
  if(typeof jeZaverecnyRytmus==="function"&&jeZaverecnyRytmus())return lekceRezim!=="exam";
  if(typeof jednotkaKratkychPomlk==="function"&&jednotkaKratkychPomlk()===.25)return lekceRezim!=="exam"&&pomlkyKrok<5&&(pomlkyKrok<4||ubehleDoby<2);
  if (lekceRezim === "exam" || pomlkyKrok === 3) return false;
  return pomlkyKrok < 2 || ubehleDoby < 2;
}
function vygenerujPomlky(krok, zkouska, nahoda = Math.random) {
  if(typeof jednotkaKratkychPomlk==="function"&&jednotkaKratkychPomlk()===.25)return vygenerujKratkePomlky(krok,zkouska,nahoda);
  // Každý takt má čtyři doby; kladné hodnoty jsou noty, záporné pomlky.
  const ctvrt = [[1,-1,1,-1],[1,1,-1,1],[1,-1,-1,1],[-1,1,1,-1]];
  const vse = [[1,-1,2],[2,-2],[-2,1,1],[-4],[1,1,-2],[1,-1,1,-1],[-1,1,2],[2,1,-1]];
  const mix = zkouska || krok>0;
  const vzory = mix ? vse : ctvrt;
  const takty = zkouska ? [[1,-1,2],[2,-2],[-4],vzory[Math.floor(nahoda()*vzory.length)],vzory[Math.floor(nahoda()*vzory.length)]] :
    mix ? [[1,-1,1,-1],[2,-2],[-4],[-2,1,1],[1,-1,2]] : [ctvrt[0],ctvrt[1],ctvrt[2],ctvrt[3],ctvrt[0]];
  if (zkouska) for(let i=takty.length-1;i>1;i--){const j=1+Math.floor(nahoda()*i);[takty[i],takty[j]]=[takty[j],takty[i]];}
  const noty=[];
  for(const takt of takty) for(const hodnota of takt){
    const zacatekNoty=noty.length;
    for(let d=0;d<Math.abs(hodnota);d++) noty.push({midi:64,klic:"treble",stav:null,odchylkaRytmu:null,odchylkaDelky:null,delkaDoby:d===0?Math.abs(hodnota):0,zacatekNoty,pomlka:hodnota<0,kresba:null});
  }
  return noty;
}
// Každý fyzický stisk sledujeme i tehdy, když jej rytmické hodnocení odmítne.
function pomlkyOznacPresah(stav, od, doCas) {
  const doba=60000/RYTMUS_TEMPO*(typeof jednotkaKratkychPomlk==="function"?jednotkaKratkychPomlk():1);
  const kratke=(typeof jednotkaKratkychPomlk==="function"?jednotkaKratkychPomlk():1)===.25;
  for(let i=0;i<cviceni.length;i++){
    const n=cviceni[i];
    if(!n.pomlka || !n.delkaDoby || n.stav) continue;
    const a=stav.zacatek+i*doba, b=a+n.delkaDoby*doba;
    const mez=kratke?Math.min(toleranceDelky(),(b-a)*.49):Math.min(toleranceDelky(),doba*.2);
    const okna=typeof jeZaverecnyRytmus==="function"&&jeZaverecnyRytmus()?zaverecneHranicePomlky(cviceni,i,doba,lekceRezim==="exam"):null;
    if(doCas>a+(okna?.zacatek??mez) && od<b-(okna?.konec??mez) && doCas>od) n.rusena=true;
  }
}
function pomlkyStisk(stav, id, cas) {
  if(!stav.pomlkyKlavesy) stav.pomlkyKlavesy=new Map();
  if(!stav.pomlkyKlavesy.has(id)) stav.pomlkyKlavesy.set(id,cas);
  const doba=60000/RYTMUS_TEMPO*(typeof jednotkaKratkychPomlk==="function"?jednotkaKratkychPomlk():1);
  const i=Math.floor((cas-stav.zacatek)/doba);
  const n=cviceni[i];
  if(!n?.pomlka) return;
  const zac=n.zacatekNoty, p=cviceni[zac], konec=zac+p.delkaDoby;
  const dalsi=cviceni[konec];
  // Povolíme jen včasný nástup následující skutečné noty v závěru pomlky.
  const okno=(typeof jednotkaKratkychPomlk==="function"?jednotkaKratkychPomlk():1)===.25?Math.min(toleranceDelky(),p.delkaDoby*doba*.49):Math.min(toleranceDelky(),doba*.2);
  const okna=typeof jeZaverecnyRytmus==="function"&&jeZaverecnyRytmus()?zaverecneHranicePomlky(cviceni,zac,doba,lekceRezim==="exam"):null;
  if(dalsi && !dalsi.pomlka && dalsi.delkaDoby && cas>=stav.zacatek+konec*doba-(okna?.konec??okno)) return;
  p.rusena=true;
}
function pomlkyPust(stav,id,cas) {
  const od=stav.pomlkyKlavesy?.get(id);
  if(Number.isFinite(od)) pomlkyOznacPresah(stav,od,cas);
  stav.pomlkyKlavesy?.delete(id);
}
function vytvorSymbolPomlky(x,vrch,roztec,delka) {
  if(delka===.5||delka===.25||delka===.125){
    const g=svg("g",{class:"rest-symbol rest-short"});
    const y=vrch+roztec;
    g.append(svg("path",{d:`M ${x+7} ${y-3} L ${x-4} ${y+roztec*(delka===.125?3.6:delka===.25?2.8:1.9)}`,stroke:"#eaf9fb","stroke-width":2.5,fill:"none","stroke-linecap":"round"}));
    for(let i=0;i<(delka===.125?3:delka===.25?2:1);i++){
      const cy=y+i*roztec*.85,cx=x-5-i*3;
      g.append(svg("circle",{cx,cy,r:3.7,fill:"#eaf9fb"}));
      g.append(svg("path",{d:`M ${cx} ${cy+2} Q ${cx+8} ${cy+7} ${x+7-i*4} ${cy-2}`,stroke:"#eaf9fb","stroke-width":2,fill:"none"}));
    }
    return g;
  }
  if(delka===1)return svg("path",{class:"rest-symbol rest-quarter",d:`M ${x-4} ${vrch+roztec*.7} l 9 ${roztec*.85} -8 ${roztec*.65} 8 ${roztec*.65} q -15 -5 -5 ${roztec*.8}`,fill:"none",stroke:"#eaf9fb","stroke-width":3.5,"stroke-linejoin":"round"});
  return svg("rect",{class:"rest-symbol rest-block",x:x-11,y:delka===4?vrch+roztec:vrch+2*roztec-6,width:22,height:6,fill:"#eaf9fb"});
}
function aktualizujNapoveduPomlk(cas) {
  const stav=rytmusStav;
  const doby=stav?(cas-stav.zacatek)/(60000/RYTMUS_TEMPO):-3;
  const videt=pomlkyNapoveda(stav,doby);
  for(const prvek of ui.svg.querySelectorAll(".rhythm-read-line, .rhythm-read-label, .rhythm-onset-marker")){
    const cara=typeof jeZaverecnyRytmus==="function"&&jeZaverecnyRytmus()&&prvek.classList?.contains("rhythm-read-line");
    prvek.setAttribute("visibility",videt||cara?"visible":"hidden");
  }
  if(ui.rhythmHelpArea)ui.rhythmHelpArea.style.visibility=videt?"visible":"hidden";
  return videt;
}

function jeMelodieRytmu(cislo = vybranaLekce, rezim = lekceRezim) {
  return (cislo === 28 || (typeof jeZaverecnyRytmus==="function"&&jeZaverecnyRytmus(cislo))) && ["practice", "exam"].includes(rezim);
}

function jeMelodieCteni() {
  return !(typeof jeZaverecnyRytmus==="function"&&jeZaverecnyRytmus()) && jeMelodieRytmu() && (typeof lekceRezim === "undefined" || lekceRezim === "practice") && melodieKrok === "read";
}

function novaMelodieKeCteni(pocetTaktu = 4, predchozi = null, nahoda = Math.random) {
  const tony = [60, 62, 64, 65, 67];
  const smes = [[1,1,2], [1,2,1], [2,1,1]];
  const vzory = [...smes, [1,1,1,1], [2,2]];
  const delky = Array.from({length:pocetTaktu}, (_,i) => {
    const vyber = i === 0 ? smes : vzory;
    return vyber[Math.floor(nahoda()*vyber.length)];
  }).flat();
  let pozice = Math.floor(nahoda() * tony.length);
  const melodie = delky.map((delka, i) => {
    if (i) {
      const moznosti = [-2,-1,0,1,2].map(d => pozice+d).filter(p => p>=0 && p<tony.length && Math.abs(tony[p]-tony[pozice])<=4);
      pozice = moznosti[Math.floor(nahoda() * moznosti.length)];
    }
    return [tony[pozice],delka];
  });
  if (predchozi && JSON.stringify(melodie) === JSON.stringify(predchozi)) {
    const i=melodie.length-1, pred=tony.indexOf(melodie[i-1][0]);
    melodie[i][0]=tony.find((t,j)=>t!==melodie[i][0] && Math.abs(j-pred)<=2 && Math.abs(t-tony[pred])<=4);
  }
  return melodie;
}

function jeMelodieJenStisky() {
  return !(typeof jeZaverecnyRytmus==="function"&&jeZaverecnyRytmus()) && jeMelodieRytmu() && (typeof lekceRezim === "undefined" || lekceRezim === "practice") && melodieKrok === "onset";
}

function vykresliKrokMelodie() {
  const panel = document.getElementById("lessonMelodyStep");
  if (!panel) return;
  panel.hidden = vybranaLekce !== 28;
  panel.querySelectorAll("button[data-melody-step]").forEach(b =>
    b.setAttribute("aria-pressed", String(b.dataset.melodyStep === melodieKrok)));
}

function jeLekceDrzeni(cislo = vybranaLekce) {
  return jeLekceDelek(cislo) && ["quarter-only", "half-only", "whole-only", "mix-quarter-half", "mix-all", "eighth-hold", "mix-eighth-quarter", "mix-four", "sixteenth-hold", "mix-eighth-sixteenth", "mix-five", "thirtysecond-hold", "mix-short-three", "mix-six", "dotted-hold", "tie-hold"].includes(LEKCE[cislo]?.krok);
}

function jeZkouskaDrzeni() {
  return jeLekceDrzeni() && lekceRezim === "exam";
}

function jeUvodniDoba(cislo = vybranaLekce) {
  return LEKCE[cislo]?.krok === "pulse-intro";
}

function tempoRytmuProLekci() {
  // Úvodní doba má pevný pravidelný tep 60; ostatní lekce respektují nastavení.
  if(typeof jeCasovanaSouhra==="function"&&jeCasovanaSouhra())return tempoSouhry();
  return jeRytmickaLekce() ? (typeof jeUvodniDoba === "function" && jeUvodniDoba() ? 60 : akademieVolby.rytmusTempo) : 60;
}

function vykresliTempoVyukyDelek() {
  if (!ui.lessonRhythmTempo) return;
  if(typeof document!=="undefined"&&typeof finaleRezim!=="undefined"){
    const p=document.getElementById("finalRhythmMode");if(p){p.hidden=!(typeof jeZaverecnyRytmus==="function"&&jeZaverecnyRytmus());p.querySelectorAll("button[data-final-mode]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.finalMode===finaleRezim)));}
  }
  if(typeof document!=="undefined"&&typeof finaleVoditko!=="undefined"){
    const b=document.getElementById("finalGuideToggle");if(b){b.hidden=finaleRezim!=="still";b.textContent=finaleVoditko?"Časová linka: zapnutá":"Časová linka: vypnutá";b.setAttribute("aria-pressed",String(finaleVoditko));}
  }
  const souhra=typeof jeCasovanaSouhra==="function"&&jeCasovanaSouhra();
  ui.lessonRhythmTempo.hidden = !jeRytmickaLekce()&&!souhra;
  const tempa = TEMPA_RYTMU_AKADEMIE;
  const uvod = typeof jeUvodniDoba === "function" && jeUvodniDoba();
  const vybrane = souhra ? tempoSouhry() : uvod ? 60 : akademieVolby.rytmusTempo;
  const pomlky=ui.lessonRestStep;
  if(pomlky){
    pomlky.hidden=!(typeof jeLekcePomlk==="function" && jeLekcePomlk())||(typeof jeZaverecnyRytmus==="function"&&jeZaverecnyRytmus());
    const kratke=typeof jednotkaKratkychPomlk==="function"&&jednotkaKratkychPomlk()===.25;
    const nazvy=kratke&&typeof kratkePomlkyNazvy==="function"?kratkePomlkyNazvy():["Čtvrťové","Všechny","Rozjezd","Bez linky"];
    pomlky.querySelectorAll("button[data-rest-step]").forEach(b=>{
      const i=Number(b.dataset.restStep);
      b.hidden=i>=nazvy.length;
      b.setAttribute("aria-pressed",String(i===pomlkyKrok));
      if(i<nazvy.length)b.textContent=(i+1)+". "+nazvy[i];
    });
    const pulzy=pomlky.querySelector?.("#shortRestPulse");
    if(pulzy){pulzy.hidden=!kratke||pomlkyKrok>=4;pulzy.textContent=kratkePomlkyMezikliky?"Mezikliky: zapnuté":"Mezikliky: vypnuté";pulzy.setAttribute("aria-pressed",String(kratkePomlkyMezikliky));}
  }
  const hlas=ui.lessonMetronomeVolume;
  if(hlas){
    hlas.hidden=!jeRytmickaLekce()&&!souhra;
    hlas.querySelectorAll("button[data-metronome-volume]").forEach(b=>b.setAttribute("aria-pressed",String(Number(b.dataset.metronomeVolume)===(akademieVolby.metronomHlasitost??2))));
  }
  const popisek = ui.lessonRhythmTempo.querySelector("span");
  if (popisek) popisek.textContent = souhra ? `Tempo souhry · ${vybrane} BPM (jen tato lekce)` : uvod ? `Úvodní lekce · 60 dob/min · jedna doba = 1 s` : `Stejné tempo při tréninku i zkoušce · ${vybrane} dob/min`;
  document.querySelectorAll("button[data-rhythm-tempo]").forEach((tlacitko, i) => {
    tlacitko.dataset.rhythmTempo = String(tempa[i]);
    tlacitko.firstChild.textContent = `${tempa[i]} `;
    tlacitko.querySelector("small").textContent = ["velmi pomalu", "pomalu", "středně", "svižně", "běžně"][i];
    tlacitko.disabled = !souhra && uvod && tempa[i] !== 60;
    tlacitko.setAttribute("aria-pressed", String(tempa[i] === vybrane));
  });
}

function jeSmisenaLekceDelek(cislo = vybranaLekce) {
  return ["mix-quarter-half", "mix-all", "mix-eighth-quarter", "mix-four", "mix-eighth-sixteenth", "mix-five", "mix-short-three", "mix-six", "dotted-hold", "tie-hold"].includes(LEKCE[cislo]?.krok);
}

function pocetDobDrzeni(cislo = vybranaLekce) {
  // Funkce musí být použitelná i samostatně při ověřování starších lekcí.
  if (["mix-quarter-half", "mix-all", "mix-eighth-quarter", "mix-four", "mix-eighth-sixteenth", "mix-five", "mix-short-three", "mix-six", "dotted-hold", "tie-hold"].includes(LEKCE[cislo]?.krok)) {
    const poradi = typeof index === "undefined" ? 0
      : typeof rytmusStav !== "undefined" && rytmusStav?.cekamNaDalsi ? Math.max(0, index - 1) : index;
    const delka = typeof cviceni !== "undefined" ? cviceni[Math.min(poradi, cviceni.length - 1)]?.delkaDoby : null;
    return [0.125, 0.25, 0.5, 0.75, 1, 1.5, 2, 3, 4].includes(delka) ? delka : 1;
  }
  return LEKCE[cislo]?.krok === "thirtysecond-hold" ? 0.125 : LEKCE[cislo]?.krok === "sixteenth-hold" ? 0.25 : LEKCE[cislo]?.krok === "eighth-hold" ? 0.5 : LEKCE[cislo]?.krok === "whole-only" ? 4 : LEKCE[cislo]?.krok === "half-only" ? 2 : 1;
}

function dobyDrzeniSlovy(cislo = vybranaLekce) {
  return pocetDobDrzeni(cislo) === 3 ? "tři doby" : pocetDobDrzeni(cislo) === 1.5 ? "jednu a půl doby" : pocetDobDrzeni(cislo) === .75 ? "tři čtvrtiny doby" : pocetDobDrzeni(cislo) === 0.125 ? "osminu doby" : pocetDobDrzeni(cislo) === 0.25 ? "čtvrtinu doby" : pocetDobDrzeni(cislo) === 0.5 ? "půl doby" : pocetDobDrzeni(cislo) === 4 ? "čtyři doby" : pocetDobDrzeni(cislo) === 2 ? "dvě doby" : "jednu dobu";
}

function nazevDrzeneNoty(cislo = vybranaLekce) {
  return pocetDobDrzeni(cislo) === 3 ? "půlovou s tečkou" : pocetDobDrzeni(cislo) === 1.5 ? "čtvrťovou s tečkou" : pocetDobDrzeni(cislo) === .75 ? "osminovou s tečkou" : pocetDobDrzeni(cislo) === 0.125 ? "dvaatřicetinovou" : pocetDobDrzeni(cislo) === 0.25 ? "šestnáctinovou" : pocetDobDrzeni(cislo) === 0.5 ? "osminovou" : pocetDobDrzeni(cislo) === 4 ? "celou" : pocetDobDrzeni(cislo) === 2 ? "půlovou" : "čtvrťovou";
}

function nactiZaznamyTrenera() {
  let ulozene = [];
  let prechod = false;
  let prechodDoby = false;
  let prechodTeckovanych=true;
  try {
    const data = JSON.parse(localStorage.getItem(TRENER_KLIC) || "{}");
    if (Array.isArray(data.lekce)) ulozene = data.lekce;
    prechodTeckovanych=data.poradiTeckovanych!==1;
    prechod = data.poradiOsmin !== 2;
    prechodDoby = data.poradiDoby !== 1;
  } catch { /* Poškozené úložiště nesmí zastavit výuku. */ }
  const poradiV1 = [18, 19, 20, 17];
  return {poradiOsmin: 2, poradiDoby: 1, poradiTeckovanych: 1, prechodZPoradiV1: prechod, prechodZPoradiDoby: prechodDoby, prechodTeckovanych, lekce: LEKCE.map((lekce, i) => {
    const predVlozenim = prechodDoby ? (i === 11 ? -1 : i > 11 ? i - 1 : i) : i;
    const indexV1 = prechod && predVlozenim >= 17 && predVlozenim <= 20 ? poradiV1[predVlozenim - 17] : predVlozenim;
    const puvodni = !(prechodTeckovanych&&i>=31)&&ulozene[indexV1] && typeof ulozene[indexV1] === "object" ? ulozene[indexV1] : {};
    const noty = {};
    for (const midi of lekce.noty) {
      const n = puvodni.noty?.[midi] || {};
      noty[midi] = {
        spravne: bezpecnyPocet(n.spravne),
        chyby: bezpecnyPocet(n.chyby),
        zmeskane: bezpecnyPocet(n.zmeskane),
        serie: bezpecnyPocet(n.serie, 3),
      };
    }
    const p = puvodni.posledni;
    const posledni = p && Number.isInteger(p.presnost) && p.presnost >= 0 && p.presnost <= 100
      ? {presnost: p.presnost, typ: p.typ === "exam" ? "exam" : "practice"} : null;
    const r = puvodni.rytmus || {};
    return {pocet: bezpecnyPocet(puvodni.pocet), posledni, noty, rytmus: {
      brzy: bezpecnyPocet(r.brzy), pozde: bezpecnyPocet(r.pozde), zmeskane: bezpecnyPocet(r.zmeskane),
      kratce: bezpecnyPocet(r.kratce), dlouze: bezpecnyPocet(r.dlouze),
      prerusenaSlabina: r.prerusenaSlabina === true,
    }};
  })};
}

function ulozZaznamyTrenera() {
  try { localStorage.setItem(TRENER_KLIC, JSON.stringify(zaznamyTrenera)); return true; }
  catch { return false; }
}

function vahaNotyTrenera(zaznam) {
  if (!zaznam) return 2;
  // Neprocvičené noty mají mírnou prioritu. Po chybě dostane nota
  // větší váhu, ale po třech správných prvních pokusech zase běžnou.
  if (!zaznam.spravne && !zaznam.chyby && !zaznam.zmeskane) return 2;
  const vahani=zaznam.vahani>=2?1+zaznam.vahani:1;
  if ((!zaznam.chyby && !zaznam.zmeskane) || zaznam.serie >= 3) return vahani;
  return Math.max(vahani,Math.min(9, 1 + 2 * (3 - zaznam.serie) + (zaznam.zmeskane > 0 ? 1 : 0)));
}

function nahodnaTrenerskaNota(rozsah, lekceTrenera) {
  const vahy = rozsah.map((midi) => vahaNotyTrenera(lekceTrenera?.noty?.[midi]));
  let los = Math.random() * vahy.reduce((soucet, vaha) => soucet + vaha, 0);
  for (let i = 0; i < rozsah.length; i += 1) {
    los -= vahy[i];
    if (los < 0) return rozsah[i];
  }
  return rozsah.at(-1);
}

function ulozVysledekTrenera(cisloLekce, polozky, typ, presnost) {
  const lekce = zaznamyTrenera.lekce[cisloLekce];
  lekce.pocet += 1;
  lekce.posledni = {presnost, typ};
  if (typeof LEKCE !== "undefined" && ["pulse", "duration"].includes(LEKCE[cisloLekce]?.typ)) {
    const r = lekce.rytmus;
    if (presnost === 100) r.prerusenaSlabina = false;
    const tolerance = LEKCE[cisloLekce]?.krok === "eighth-only" ? (typ === "practice" ? OSMINA_TOLERANCE_TRENING_MS : OSMINA_TOLERANCE_MS)
      : (LEKCE[cisloLekce]?.typ === "duration" || LEKCE[cisloLekce]?.krok === "pulse-intro") && typ === "practice" ? 450 : 320;
    for (const polozka of polozky) {
      // U volného držení je jediná chyba délka, nikoli nástup do metronomu.
      const mez = polozka.delkaDoby === 0.5 ? (typ === "practice" ? 200 : 160) : tolerance;
      if (polozka.stav === "miss") r.zmeskane += 1;
      else if (polozka.stav === "bad" && !polozka.chybaTonu) {
        if (Math.abs(polozka.odchylkaDelky ?? 0) > mez) {
          if (polozka.odchylkaDelky < 0) r.kratce += 1;
          else r.dlouze += 1;
        } else if (polozka.odchylkaRytmu < 0) r.brzy += 1;
        else r.pozde += 1;
      }
    }
    return ulozZaznamyTrenera();
  }
  for (const polozka of polozky) {
    const zaznam = lekce.noty[polozka.midi];
    if (!zaznam) continue;
    if (polozka.stav === "ok") {
      zaznam.spravne += 1;
      zaznam.serie = Math.min(3, zaznam.serie + 1);
    } else {
      if (polozka.stav === "miss") zaznam.zmeskane += 1;
      else zaznam.chyby += 1;
      zaznam.serie = 0;
    }
  }
  return ulozZaznamyTrenera();
}

function ulozChybyPrerusenehoCviceni() {
  // Předčasný odchod nepatří do výsledků zkoušek ani dokončených sérií.
  // Trenér však nesmí zapomenout chyby, které už během hry viděl.
  if (!akademieAktivni || !spusteno || hotovo) return false;
  if(typeof ucitelRidiCteni==="function"&&ucitelRidiCteni())return false;
  const lekce = zaznamyTrenera.lekce[vybranaLekce];
  if (!lekce) return false;
  if (typeof LEKCE !== "undefined" && ["pulse", "duration"].includes(LEKCE[vybranaLekce]?.typ)) {
    const chyby = cviceni.filter((p) => p.stav === "bad" || p.stav === "miss");
    const tolerance = typeof jeLekceOsminova === "function" && jeLekceOsminova() ? toleranceOsminy() : LEKCE[vybranaLekce]?.typ === "duration" ? toleranceDelky() : 320;
    for (const p of chyby) {
      if (p.stav === "miss") lekce.rytmus.zmeskane += 1;
      else if (Math.abs(p.odchylkaDelky ?? 0) > tolerance) {
        if (p.odchylkaDelky < 0) lekce.rytmus.kratce += 1;
        else lekce.rytmus.dlouze += 1;
      } else if (p.odchylkaRytmu < 0) lekce.rytmus.brzy += 1;
      else lekce.rytmus.pozde += 1;
    }
    if (chyby.length) lekce.rytmus.prerusenaSlabina = true;
    return chyby.length > 0 ? ulozZaznamyTrenera() : false;
  }
  let chyby = 0;
  for (const polozka of cviceni) {
    if (polozka.stav !== "bad" && polozka.stav !== "miss") continue;
    const zaznam = lekce.noty[polozka.midi];
    if (!zaznam) continue;
    if (polozka.stav === "miss") zaznam.zmeskane += 1;
    else zaznam.chyby += 1;
    zaznam.serie = 0;
    chyby += 1;
  }
  return chyby > 0 ? ulozZaznamyTrenera() : false;
}

function slabeNotyTrenera(cisloLekce) {
  if (typeof LEKCE !== "undefined" && ["pulse", "duration"].includes(LEKCE[cisloLekce]?.typ)) return [];
  const lekce = typeof ucitelRidiCteni==="function"&&ucitelRidiCteni(cisloLekce)?LubaUcitel.cteniNoty(ucitelData,"dotyk",cisloLekce):zaznamyTrenera.lekce[cisloLekce];
  return LEKCE[cisloLekce].noty
    .filter((midi) => {
      const zaznam = lekce.noty[midi];
      return zaznam && (zaznam.vahani>=2 || (zaznam.serie < 3 && (zaznam.chyby > 0 || zaznam.zmeskane > 0)));
    })
    .sort((a, b) => vahaNotyTrenera(lekce.noty[b]) - vahaNotyTrenera(lekce.noty[a]));
}

// Doporučení k opakování není totéž co nesplněná lekce.
 // Bereme poslední tři skutečné série, nikoli doživotní součet chyb.
function slabinaLekce(cislo) {
  if (LEKCE[cislo]?.typ==="theory"||LEKCE[cislo]?.pripravujeme || !lekceOdemcena(cislo)) return null;
  const noty = slabeNotyTrenera(cislo);
  if (noty.length) return {text: noty.length+" slabé noty", druh:"noty"};
  const rytmus = ["pulse","duration"].includes(LEKCE[cislo]?.typ);
  const profil = typeof ucitelProfil === "function" ? ucitelProfil() : "dotyk";
  const historie = typeof ucitelData !== "undefined" ? ucitelData?.profily?.[profil]?.lekce?.[cislo] || [] : [];
  const posledni = historie.slice(-3);
  const chyby = posledni.filter(p=>p.celkem>0 && p.spravne<p.celkem);
  const zaznam = typeof zaznamyTrenera !== "undefined" ? zaznamyTrenera.lekce?.[cislo] : null;
  if (rytmus && zaznam?.rytmus?.prerusenaSlabina) return {text:"Chyby v přerušeném rytmu",druh:"rytmus"};
  if (chyby.length) {
    const p = chyby.at(-1), procenta = Math.round(p.spravne/p.celkem*100);
    return {text:(rytmus?"Rytmus / délky":"Čtení")+" · "+procenta+" %",druh:rytmus?"rytmus":"cteni"};
  }
  if (posledni.length) return null;
  // Zpětná kompatibilita: použijeme poslední známý výsledek starého Trenéra,
  // ne jeho kumulativní chyby, které už mohl žák překonat.
  if (zaznam?.posledni && zaznam.posledni.presnost<100) return {text:(rytmus?"Rytmus / délky":"Čtení")+" · "+zaznam.posledni.presnost+" %",druh:rytmus?"rytmus":"cteni"};
  return null;
}

function vykresliTrenera() {
  if(typeof ucitelRidiCteni==="function"&&ucitelRidiCteni()){
    const prehled=LubaUcitel.prehled(ucitelData,"dotyk",vybranaLekce);
    const slabe=slabeNotyTrenera(vybranaLekce);
    ui.trainerSessions.textContent=prehled.pocet+" pokusů";
    ui.lessonTrainerRuns.textContent=String(prehled.pocet);
    ui.lessonTrainerAccuracy.textContent=prehled.posledni?LubaUcitel.presnost(prehled.posledni)+" %":"—";
    ui.trainerAdvice.textContent=slabe.length?"Příští trénink dá více prostoru notám, které ještě potřebuješ upevnit.":"Procvičíme všechny noty této lekce. Učitel určuje další stupeň.";
    const noty=LubaUcitel.cteniNoty(ucitelData,"dotyk",vybranaLekce).noty;
    const vahave=slabe.filter(m=>noty[m]?.vahani>=2);
    ui.trainerFocus.textContent=slabe.length?"🎯 Zaměření: "+slabe.slice(0,3).map(nazevNoty).join(", ")+(vahave.length?" · Váhání: "+vahave.slice(0,3).map(nazevNoty).join(", "):""):"Zatím nemáme konkrétní slabé noty v nové řízené výuce.";
    ui.trainerFocus.dataset.focusKind=slabe.length?"weak":"general";
    return;
  }
  const zaznam = zaznamyTrenera.lekce[vybranaLekce];
  const slabiny = slabeNotyTrenera(vybranaLekce);
  ui.trainerSessions.textContent = `${zaznam.pocet} ${zaznam.pocet === 1 || (zaznam.pocet >= 2 && zaznam.pocet <= 4) ? "série" : "sérií"}`;
  ui.lessonTrainerRuns.textContent = String(zaznam.pocet);
  ui.lessonTrainerAccuracy.textContent = zaznam.posledni ? `${zaznam.posledni.presnost} %` : "—";
  if(typeof jeHarmonickyKviz==="function"&&jeHarmonickyKviz()){
    ui.trainerAdvice.textContent="Přečti notový zápis a vyber správný název nebo druh. Bez měření času.";
    ui.trainerFocus.textContent=zaznam.posledni?"Poslední kvíz: "+zaznam.posledni.presnost+" %":"Dvacet otázek, dvě bezchybné zkoušky.";ui.trainerFocus.dataset.focusKind="general";return;
  }
  if (typeof LEKCE !== "undefined" && ["pulse", "duration"].includes(LEKCE[vybranaLekce]?.typ)) {
    const r = zaznam.rytmus;
    if(typeof jeZaverecnyRytmus==="function"&&jeZaverecnyRytmus()){
      ui.trainerAdvice.textContent="Hraj melodii v klidném tempu. Sleduj výšku tónu, délku i ticho během pomlky.";
      ui.trainerFocus.textContent=zaznam.posledni?"Poslední série: "+zaznam.posledni.presnost+" %":"Nová melodie, osm taktů. Dvě bezchybné zkoušky.";ui.trainerFocus.dataset.focusKind="general";return;
    }
    if(typeof jednotkaKratkychPomlk==="function"&&jednotkaKratkychPomlk()===.25){
      ui.trainerAdvice.textContent=zaznam.posledni?.presnost===100?"Krátké pomlky i noty v poslední sérii seděly.":"Počítej čtyři stejně dlouhé díly každé doby. Během pomlky musí zůstat klávesa uvolněná.";
      ui.trainerFocus.textContent=zaznam.posledni?"Poslední série: "+zaznam.posledni.presnost+" %":"Nejvýše jedna krátká pomlka na takt. Ostatní noty již znáš.";
      ui.trainerFocus.dataset.focusKind="general";return;
    }
    if(typeof jeLekceTaktu==="function"&&jeLekceTaktu()){
      ui.trainerAdvice.textContent="Počítej vždy od jedničky. První doba má důraz, čtvrťové noty mají stále stejnou délku.";
      ui.trainerFocus.textContent="Jeden takt každého druhu. Devět pravidelných stisků.";ui.trainerFocus.dataset.focusKind="general";return;
    }
    if(typeof jeLekceTriol==="function"&&jeLekceTriol()){
      ui.trainerAdvice.textContent="Počítej TRI–O–LA rovnoměrně. První tón na hlavní úder, další dva mezi údery.";
      ui.trainerFocus.textContent="Čtyři jednoduché trojice. Hodnotíme nástup, nikoli délku.";ui.trainerFocus.dataset.focusKind="general";return;
    }
    if (typeof jeLekceOsminova === "function" && jeLekceOsminova()) {
      ui.trainerAdvice.textContent = !zaznam.pocet
        ? "Jedna doba obsahuje dvě osminové. Na kliknutí metronomu RAZ, přesně uprostřed mezi kliky A. Nezáleží na rychlosti mluvení."
        : r.brzy > r.pozde && r.brzy > 0 ? "Občas předbíháš. Druhá osminová patří přesně mezi dva údery metronomu."
          : r.pozde > 0 ? "Na některé osminy reaguješ později. Mysli dopředu i na slabší polovinu doby."
            : r.zmeskane > 0 ? "Některé osminy chyběly. Zkus nejprve lekci 20 a potom obě poloviny doby: RAZ–A."
              : "Dvě osminové na dobu už držíš dobře. Zkus dvě bezchybné zkoušky!";
      ui.trainerFocus.textContent = zaznam.pocet
        ? `Dosud: ${r.brzy}× brzy, ${r.pozde}× pozdě, ${r.zmeskane}× vynecháno.`
        : "Začneme šestnácti osminovými notami ve dvou čtyřdobých taktech.";
      ui.trainerFocus.dataset.focusKind = "general";
      return;
    }
    if (jeLekceDelek()) {
      if (jeLekceDrzeni()) {
        const osmina = pocetDobDrzeni() === 0.5;
        const maOsminy = ["eighth-hold", "mix-eighth-quarter", "mix-four"].includes(LEKCE[vybranaLekce]?.krok);
        const pulova = pocetDobDrzeni() === 2;
        const cela = pocetDobDrzeni() === 4;
        const smes = jeSmisenaLekceDelek();
        ui.trainerAdvice.textContent = !zaznam.pocet
          ? smes ? (maOsminy
              ? "Přečti notu: ♪ osminová RAZ→A (½ doby), ♩ čtvrťová RAZ→DVA (1), 𝅗𝅥 půlová RAZ–DVA→TŘI (2), 𝅝 celá čtyři doby. Pravidelný kruh ti ukáže rychlost."
              : "Před každou notou si přečti délku. Čtvrťová RAZ→DVA (1 doba), půlová RAZ–DVA→TŘI (2), celá RAZ–DVA–TŘI–ČTYŘI→RAZ (4).")
            : osmina ? "Jedna osminová je půl doby: při 60 dob/min 500 ms, při 40 dob/min 750 ms. RAZ je začátek, A leží uprostřed do dalšího úderu. Sleduj půlkruh i linku."
            : cela ? "Počítej s kruhem RAZ–DVA–TŘI–ČTYŘI a pusť teprve na začátku dalšího RAZ."
            : pulova ? "Kruh napočítá RAZ a DVA. V polovině linky nepouštěj, pusť teprve po druhé době."
            : "RAZ je začátek jedné doby; klávesu uvolni až tam, kde by začalo DVA. Kruh ukazuje pravidelnou rychlost."
          : r.kratce > r.dlouze && r.kratce > 0 ? "Klávesu pouštíš příliš brzy. Sleduj, až tyrkysová linka doběhne ke konci."
            : r.dlouze > 0 ? "Některé noty držíš moc dlouho. Uvolni klávesu, jakmile linka doběhne."
              : smes ? "Délky už střídáš jistě. Zkus dvě bezchybné zkoušky bez nápovědy pořadí!"
                : cela ? "Čtyři doby už poznáváš. Zkus další procvičení a potom dvě bezchybné zkoušky!"
                : pulova ? "Dvě doby už poznáváš. Zkus další procvičení a potom dvě bezchybné zkoušky!"
                : "Délku jedné doby už poznáváš. Zkus další procvičení a potom dvě bezchybné zkoušky!";
        ui.trainerFocus.textContent = zaznam.pocet
          ? `Dosud: ${r.kratce}× krátce, ${r.dlouze}× dlouze.`
          : smes ? "Začneme deseti různě dlouhými notami bez tlaku metronomu."
            : `Začneme deseti ${osmina ? "osminovými" : cela ? "celými" : pulova ? "půlovými" : "čtvrťovými"} notami bez tlaku metronomu.`;
        ui.trainerFocus.dataset.focusKind = "general";
        return;
      }
      ui.trainerAdvice.textContent = !zaznam.pocet
        ? "Čtvrťovou drž jednu dobu, půlovou dvě. Nejprve si poslechni ukázku, pak hraj a uvolňuj klávesu podle metronomu."
        : r.kratce > r.dlouze && r.kratce > 0 ? "Klávesu pouštíš trochu brzy. U půlové počítej dvě celé doby a až potom ji uvolni."
          : r.dlouze > 0 ? "Některé tóny držíš příliš dlouho. Uvolni klávesu právě v okamžiku následující doby."
            : r.zmeskane > 0 ? "Některé noty chyběly. Sleduj nový začátek noty, ale na druhou dobu půlovou nemačkej znovu."
              : r.brzy > r.pozde ? "Noty začínáš trochu před kliknutím. Počkej si na úder." : r.pozde > 0 ? "Začátky not trochu opozdíš. Sleduj kolečka a předvídej další úder." : "Výborně! Rozlišuješ krátké a dlouhé noty. Zkus dvě bezchybné zkoušky.";
      ui.trainerFocus.textContent = zaznam.pocet
        ? `Dosud: ${r.kratce}× krátce, ${r.dlouze}× dlouze, ${r.brzy}× brzy, ${r.pozde}× pozdě, ${r.zmeskane}× vynecháno.`
        : "Zatím bez výsledků. Začneme pěti čtyřdobými takty.";
      ui.trainerFocus.dataset.focusKind = "general";
      return;
    }
    ui.trainerAdvice.textContent = !zaznam.pocet
      ? "Nejdřív spolu najdeme pravidelný tep. Poslechni čtyři údery a pak zkus držet stejný rozestup mezi stisky."
      : r.zmeskane >= Math.max(r.brzy, r.pozde) && r.zmeskane > 0
        ? "Nejdřív si čtyři doby nahlas počítej: raz, dva, tři, čtyři. Pomůže ti to nevynechat žádný úder."
        : r.brzy > r.pozde ? "Občas předbíháš. Poslouchej kliknutí a klávesu stiskni až s ním."
          : r.pozde > 0 ? "Občas se opozdíš. Předvídej příští úder a drž rovnoměrný puls." : "Držíš pravidelnou dobu. Zkus dvě bezchybné zkoušky!";
    ui.trainerFocus.textContent = zaznam.pocet ? `Dosud: ${r.brzy}× brzy, ${r.pozde}× pozdě, ${r.zmeskane}× vynecháno.` : "Zatím bez výsledků. Zkus první sérii dvaceti dob.";
    ui.trainerFocus.dataset.focusKind = "general";
    return;
  }
  if (!zaznam.pocet && !slabiny.length) {
    ui.trainerAdvice.textContent = "Nejdřív se spolu seznámíme s notami. Po prvním cvičení poznám, co ti jde a co si zopakujeme.";
  } else if (slabiny.length) {
    ui.trainerAdvice.textContent = `V dalším procvičování dostanou více prostoru ${slabiny.slice(0, 2).map(nazevNoty).join(" a ")}. Po třech správných prvních pokusech jejich priorita klesne.`;
  } else if (zaznam.posledni?.presnost === 100) {
    ui.trainerAdvice.textContent = "Paráda, poslední výsledek je silný! Pokud se cítíš jistě, zkus zkoušku. Další lekce počká na dvě bezchybné série.";
  } else {
    ui.trainerAdvice.textContent = "Postupně si upevníme všechny noty. Procvičování přizpůsobím tvým výsledkům a zkoušku můžeš zkusit kdykoli.";
  }
  ui.trainerFocus.textContent = slabiny.length
    ? `🎯 Zaměření: ${slabiny.slice(0, 3).map(nazevNoty).join(", ")}. ${RADY_K_NOTAM[slabiny[0]] || "Sleduj hlavně polohu hlavičky vůči linkám."}`
    : zaznam.posledni ? `Poslední výsledek: ${zaznam.posledni.presnost} %. Pokračuj!` : "Zatím bez výsledků. Začneme prvními dvaceti notami.";
  ui.trainerFocus.dataset.focusKind = slabiny.length ? "weak" : "general";
}

function dalsiHlavniLekce(cislo,lekce){
  if(lekce[cislo]?.nepovinna)return -1;
  for(let i=cislo+1;i<lekce.length;i++){
    if(lekce[i]?.nepovinna)continue;
    return lekce[i]?.pripravujeme?-1:i;
  }
  return -1;
}
function lekceOdemcena(cislo) {
  if(!Number.isInteger(cislo)||cislo<0)return false;
  const lekce=typeof LEKCE!=="undefined"?LEKCE:null;
  if(lekce&&(!lekce[cislo]||lekce[cislo].pripravujeme))return false;
  if(lekce&&typeof debugVsechnyLekce!=="undefined"&&debugVsechnyLekce)return true;
  if(lekce?.[cislo]?.volnePristupna||lekce?.[cislo]?.nepovinna)return true;
  if(cislo===0||(lekce?.[cislo]?.nepovinna&&postupAkademie.zkousky[cislo]===2)||(cislo===12&&postupAkademie.zkousky[cislo]>0))return true;
  let pred=cislo-1;
  while(pred>=0&&lekce?.[pred]?.nepovinna)pred--;
  return pred<0||postupAkademie.zkousky[pred]===2;
}

function klicLekce(cislo) {
  const klic = LEKCE[cislo]?.klic;
  return klic === "bass" || klic === "both" ? klic : "treble";
}

function nastavKlicAktualniLekce() {
  const klic = klicLekce(vybranaLekce);
  if (volba.clef === klic) return;
  volba.clef = klic;
  vyberTlacitko("clef", klic);
  vytvorKlaviaturu();
}

// Stejná tlačítka lekcí slouží pod kapitolou na výšku i v pravém panelu na šířku.
// Stav a události se vytvářejí přímo, neklonujeme HTML bez posluchačů.
function modelAkademie(){
  return [
    {id:"basic",nazev:"Základní výuka",znak:"▱",popis:"Od první noty ke čtení skladeb",kapitoly:[
      {id:"uvod",nazev:"Úplné základy",popis:"Klaviatura, noty, prstoklad a posuvky",intro:true,lekce:[]},
      {id:"houslovy",nazev:"Houslový klíč",popis:"První noty a orientace v osnově",lekce:[0,1,2,3]},
      {id:"basovy",nazev:"Basový klíč",popis:"První noty levé ruky",lekce:[4,5,6,7]},
      {id:"oba",nazev:"Oba klíče",popis:"Střídání osnov a pohotové čtení",lekce:[8,9,10]},
      {id:"rytmus",nazev:"Doby a základní délky",popis:"Doba, čtvrťové, půlové a celé noty",lekce:[11,12,13,14,15,16,17]},
      {id:"kratke-delky",nazev:"Kratší noty a rytmus",popis:"Osminové a šestnáctinové noty",lekce:[18,19,20,21,22]},
      {id:"pomlky-takty",nazev:"Pomlky, vazby a takty",popis:"Ticho, tečky, ligatury a takty",lekce:[30,31,32,34,35,36]},
      {id:"tempo",nazev:"Posuvky a předznamenání",popis:"Křížky, béčka, odrážky a tóniny",lekce:[38,39,40,41,42]}
    ]},
    {id:"extra",nazev:"Rozšiřující výuka",znak:"▥",popis:"Dobrovolné studium vlastním tempem",kapitoly:[
      {id:"stupnice",nazev:"Stupnice",popis:"Dur a moll, prstoklad a poslech",studovna:true,lekce:[]},
      {id:"akordy",nazev:"Akordy",popis:"Trojzvuky, obraty a rozklad",studovna:true,lekce:[]},
      {id:"souhra",nazev:"Souhra obou rukou",popis:"Souzvuky, doprovod, nezávislost a rytmus",lekce:[46,47,48,49,50]},
      {id:"vyraz",nazev:"Hudební výraz",popis:"Dynamika, tempo, pedál a značky",studovna:true,lekce:[]},
      {id:"nauka",nazev:"Hudební nauka",popis:"Intervaly a poznávání akordů",lekce:[43,44,45]},
      {id:"bonusy",nazev:"Rytmické výzvy",popis:"Náročnější délky, rytmus a trioly",lekce:[23,24,25,26,27,28,29,33,37]}
    ]},
    {id:"songs",nazev:"Skutečné skladby",znak:"♫",popis:"Od jednoduchých melodií ke hře oběma rukama",kapitoly:[]}
  ];
}
function polozkyAkademie(vetev){
  let cislo=0;const vysledek=[];
  for(const k of vetev.kapitoly){
    if(k.intro){vysledek.push({id:"uvod",cislo:0,k});continue;}
    if(k.studovna){vysledek.push({id:k.id,cislo:"",k});continue;}
    for(const i of k.lekce)vysledek.push({id:i,cislo:++cislo,k});
  }
  return vysledek;
}
function cisloAkademie(id){
  for(const v of modelAkademie()){
    const n=polozkyAkademie(v).find(p=>p.id===id);if(n)return n.cislo;
  }
  return Number.isInteger(id)?id+1:"";
}
function vetevProLekciAkademie(id){
  return modelAkademie().find(v=>polozkyAkademie(v).some(p=>p.id===id))?.id||"basic";
}
function fazeKartyAkademie(i,lekce,hotova,odemcena,plan=null,pokusy=0){
  const stav=(hot,aktivni=false)=>!odemcena?"locked":hot?"done":aktivni?"active":"available";
  if(lekce.typ==="theory")return [{nazev:"Výklad",stav:stav(hotova,true)}];
  if(i===46)return [{nazev:"Trénink",stav:stav(hotova,false)},{nazev:"Dobrovolná zkouška",stav:stav(hotova,false)}];
  if(lekce.skupinaSouhry)return [{nazev:"Trénink",stav:stav(hotova,!!pokusy)}];
  if(i<=10&&plan){
    return [{nazev:"Učitel",stav:stav(hotova||plan.stupen>0||pokusy>0,true)},
      {nazev:"V klidu",stav:stav(hotova||plan.stupen>0,plan.stupen===0)},
      {nazev:"Pohyb",stav:stav(hotova||plan.stupen===3,plan.stupen===1||plan.stupen===2)},
      {nazev:"Zkouška",stav:stav(hotova,plan.rezim==="exam")}];
  }
  return [{nazev:"Trénink",stav:stav(hotova,!pokusy)},{nazev:"Zkouška",stav:stav(hotova,pokusy>0)}];
}
function nahledAkademie(i,lekce){
  const n=svg("svg",{viewBox:"0 0 120 86",class:"academy-note-preview","aria-hidden":"true"});
  const krok=lekce?.krok||"",typ=lekce?.typ;
  const ink="#183842",linka="#71929b";
  const kresliLinky=(top,r)=>{for(let j=0;j<5;j++)n.append(svg("line",{x1:6,x2:114,y1:top+j*r,y2:top+j*r,stroke:linka,"stroke-width":.9}));};
  const text=(x,y,t,vel=24)=>n.append(svg("text",{x,y,"font-size":vel,"text-anchor":"middle",fill:ink,"font-family":"Noto Music, Segoe UI Symbol, serif"},t));
  if(typeof i!=="number"){const znaky={uvod:"♫",stupnice:"↗",akordy:"♬",vyraz:"𝆑"};text(60,57,znaky[i]||"♫",40);return n;}
  if(typ==="theory"||krok.includes("rest")){
    kresliLinky(24,9);
    text(60,57,krok.includes("rest")?"𝄽":krok==="meter-compound"?"6/8":"3/4",30);return n;
  }
  if(krok.includes("reading")||krok==="bar-accidentals"){
    if(i>=38&&i<=42){kresliLinky(24,9);text(60,57,["♯","♭","♮","♯ ♮","♯ ♭"][i-38],31);return n;}
  }
  if(krok.includes("interval")||krok.includes("triad")){kresliLinky(24,9);text(60,57,krok.includes("triad")?"♬":"↕",30);return n;}
  if(typ==="duration"||typ==="pulse"){
    kresliLinky(24,9);
    const druh=krok==="whole-only"?"whole":krok==="half-only"?"half":krok.includes("thirtysecond")?"32":krok.includes("sixteenth")?"16":krok.includes("eighth")?"8":"quarter";
    const mixed=krok.startsWith("mix")||krok.includes("pulse-")||krok==="rhythm-final";
    const druhy=mixed?[druh,"half"]:krok==="triplet-only"?["8","8","8"]:[druh];
    for(const [j,d] of druhy.entries()){
      const x=druhy.length===1?60:34+j*(druhy.length===3?26:49),y=51;
      n.append(svg("ellipse",{cx:x,cy:y,rx:d==="whole"?9:7,ry:4.5,fill:d==="whole"||d==="half"?"#c9e0e5":ink,stroke:ink,"stroke-width":1.8,transform:d==="whole"?"":"rotate(-20 "+x+" "+y+")"}));
      if(d!=="whole")n.append(svg("line",{x1:x+6,x2:x+6,y1:y-2,y2:y-27,stroke:ink,"stroke-width":1.6}));
      for(let f=0;f<({"8":1,"16":2,"32":3}[d]||0);f++)n.append(svg("path",{d:"M"+(x+6)+" "+(y-27+f*7)+" q 12 7 3 16",fill:"none",stroke:ink,"stroke-width":2}));
      if(krok==="dotted-hold")n.append(svg("circle",{cx:x+13,cy:y,r:1.8,fill:ink}));
    }
    if(krok==="triplet-only")text(60,15,"3",13);
    if(krok==="tie-hold")n.append(svg("path",{d:"M45 61 Q60 72 75 61",stroke:ink,fill:"none","stroke-width":1.6}));
    return n;
  }
  const oba=lekce.klic==="both";
  const noty=lekce.noty||[];
  const osnovy=oba?[["treble",10,5.5],["bass",48,5.5]]:[[lekce.klic==="bass"?"bass":"treble",22,8]];
  for(const [k,top,r] of osnovy){
    kresliLinky(top,r);text(16,top+(k==="bass"?2.9:4.2)*r,k==="bass"?"𝄢":"𝄞",oba?25:38);
    const skupina=noty.filter(m=>!oba||(k==="bass"?m<60:m>=60));
    const ukaz=skupina.length>3?[skupina[0],skupina[Math.floor(skupina.length/2)],skupina.at(-1)]:skupina;
    for(const [j,m] of ukaz.entries()){
      const x=ukaz.length===1?72:43+j*(ukaz.length===2?44:28),y=vyskaNoty(m,k,top,r),dolni=top+4*r;
      for(let ly=dolni+r;ly<=y+.2;ly+=r)n.append(svg("line",{x1:x-8,x2:x+8,y1:ly,y2:ly,stroke:linka}));
      for(let ly=top-r;ly>=y-.2;ly-=r)n.append(svg("line",{x1:x-8,x2:x+8,y1:ly,y2:ly,stroke:linka}));
      const nahoru=y>=top+2*r;
      n.append(svg("ellipse",{cx:x,cy:y,rx:5.7,ry:3.4,transform:"rotate(-20 "+x+" "+y+")",fill:ink}),svg("line",{x1:x+(nahoru?5:-5),x2:x+(nahoru?5:-5),y1:y,y2:y+(nahoru?-19:19),stroke:ink,"stroke-width":1.4}));
    }
  }
  return n;
}
function prvekAkademie(tag,trida="",txt=""){
  const n=document.createElement(tag);n.className=trida;if(txt)n.textContent=txt;return n;
}
function vytvorObsahKapitoly(kapitola,dostupne,priprava) {
  const obsah=prvekAkademie("div","academy-chapter-content");
  const mrizka=prvekAkademie("div","academy-chapter-grid");
  if(priprava){obsah.append(prvekAkademie("p","academy-coming","Připravujeme."));return obsah;}
  for(const i of dostupne){
    const l=LEKCE[i],hotova=postupAkademie.zkousky[i]===2,odemcena=lekceOdemcena(i);
    const oblibena=navigaceAkademie.oblibene.includes(i);
    const radek=prvekAkademie("div","academy-lesson-entry academy-path-entry");
    const tlacitko=prvekAkademie("button","academy-lesson");tlacitko.type="button";tlacitko.disabled=!odemcena;
    tlacitko.setAttribute("data-state",hotova?"done":odemcena?"active":"locked");
    if(i===vybranaLekce)tlacitko.setAttribute("aria-current","step");
    const telo=prvekAkademie("div","academy-card-body"),nazev=prvekAkademie("strong","academy-card-name",l.nazev);
    nazev.title=l.nazev;
    const meta=prvekAkademie("span","academy-card-number","Lekce "+cisloAkademie(i)+(filtrLekci!=="all"?" · "+(l.nepovinna?"Rozšíření":"Základy"):""));
    const slabina=filtrLekci==="weak"&&typeof slabinaLekce==="function"?slabinaLekce(i):null;
    const faze=prvekAkademie("div","academy-card-phases");
    let plan=null,pokusy=0;
    if(typeof ucitelData!=="undefined"&&ucitelData){
      const profil=typeof ucitelProfil==="function"?ucitelProfil():"dotyk";
      pokusy=ucitelData.profily?.[profil]?.lekce?.[i]?.length||0;
      if(i<=10&&profil==="dotyk"&&typeof LubaUcitel!=="undefined")plan=LubaUcitel.planCteni(ucitelData,"dotyk",i);
    }
    if(slabina)faze.append(prvekAkademie("small","academy-card-weak","🎯 "+slabina.text));
    else for(const f of fazeKartyAkademie(i,l,hotova,odemcena,plan,pokusy)){
      const p=prvekAkademie("small","academy-phase",(f.stav==="done"?"✓ ":f.stav==="active"?"▶ ":f.stav==="locked"?"🔒 ":"")+f.nazev);
      p.setAttribute("data-state",f.stav);faze.append(p);
    }
    telo.append(meta,nazev,faze);tlacitko.append(nahledAkademie(i,l),telo);
    tlacitko.addEventListener("click",()=>vyberLekci(i));
    const hvezda=prvekAkademie("button","academy-star",oblibena?"★":"☆");hvezda.type="button";hvezda.disabled=Boolean(l.pripravujeme);
    hvezda.setAttribute("aria-pressed",String(oblibena));
    hvezda.setAttribute("aria-label",(oblibena?"Odebrat z uložených: ":"Uložit: ")+l.nazev);
    hvezda.addEventListener("click",()=>{
      navigaceAkademie.oblibene=oblibena?navigaceAkademie.oblibene.filter(n=>n!==i):[...navigaceAkademie.oblibene,i];
      ulozNavigaciAkademie();vykresliSeznamLekci();
    });
    radek.append(tlacitko,hvezda);mrizka.append(radek);
  }
  obsah.append(mrizka);return obsah;
}

function mobilniMenuet(){
  // Petzold BWV Anh.114, melody from jeandeaual/lilypond-piano-bwvanh114-115.
  // Single voice, no ornaments, no repeats, original melodic pitches.
  return [{"notes":[{"t":0,"d":4,"s":0,"v":1,"k":"quarter","c":"G","u":false,"y":74,"m":74,"id":0,"play":4},{"t":4,"d":2,"s":0,"v":1,"k":"eighth","c":"G","u":true,"y":67,"m":67,"id":1,"play":2},{"t":6,"d":2,"s":0,"v":1,"k":"eighth","c":"G","u":true,"y":69,"m":69,"id":2,"play":2},{"t":8,"d":2,"s":0,"v":1,"k":"eighth","c":"G","u":false,"y":71,"m":71,"id":3,"play":2},{"t":10,"d":2,"s":0,"v":1,"k":"eighth","c":"G","u":false,"y":72,"m":72,"id":4,"play":2}],"dirs":[],"events":[{"t":0,"notes":[{"m":74,"d":4,"id":0}]},{"t":4,"notes":[{"m":67,"d":2,"id":1}]},{"t":6,"notes":[{"m":69,"d":2,"id":2}]},{"t":8,"notes":[{"m":71,"d":2,"id":3}]},{"t":10,"notes":[{"m":72,"d":2,"id":4}]}]},{"notes":[{"t":0,"d":4,"s":0,"v":1,"k":"quarter","c":"G","u":false,"y":74,"m":74,"id":5,"play":4},{"t":4,"d":4,"s":0,"v":1,"k":"quarter","c":"G","u":true,"y":67,"m":67,"id":6,"play":4},{"t":8,"d":4,"s":0,"v":1,"k":"quarter","c":"G","u":true,"y":67,"m":67,"id":7,"play":4}],"dirs":[],"events":[{"t":0,"notes":[{"m":74,"d":4,"id":5}]},{"t":4,"notes":[{"m":67,"d":4,"id":6}]},{"t":8,"notes":[{"m":67,"d":4,"id":7}]}]},{"notes":[{"t":0,"d":4,"s":0,"v":1,"k":"quarter","c":"G","u":false,"y":76,"m":76,"id":8,"play":4},{"t":4,"d":2,"s":0,"v":1,"k":"eighth","c":"G","u":false,"y":72,"m":72,"id":9,"play":2},{"t":6,"d":2,"s":0,"v":1,"k":"eighth","c":"G","u":false,"y":74,"m":74,"id":10,"play":2},{"t":8,"d":2,"s":0,"v":1,"k":"eighth","c":"G","u":false,"y":76,"m":76,"id":11,"play":2},{"t":10,"d":2,"s":0,"v":1,"k":"eighth","c":"G","u":false,"y":77,"m":78,"id":12,"play":2}],"dirs":[],"events":[{"t":0,"notes":[{"m":76,"d":4,"id":8}]},{"t":4,"notes":[{"m":72,"d":2,"id":9}]},{"t":6,"notes":[{"m":74,"d":2,"id":10}]},{"t":8,"notes":[{"m":76,"d":2,"id":11}]},{"t":10,"notes":[{"m":78,"d":2,"id":12}]}]},{"notes":[{"t":0,"d":4,"s":0,"v":1,"k":"quarter","c":"G","u":false,"y":79,"m":79,"id":13,"play":4},{"t":4,"d":4,"s":0,"v":1,"k":"quarter","c":"G","u":true,"y":67,"m":67,"id":14,"play":4},{"t":8,"d":4,"s":0,"v":1,"k":"quarter","c":"G","u":true,"y":67,"m":67,"id":15,"play":4}],"dirs":[],"events":[{"t":0,"notes":[{"m":79,"d":4,"id":13}]},{"t":4,"notes":[{"m":67,"d":4,"id":14}]},{"t":8,"notes":[{"m":67,"d":4,"id":15}]}]},{"notes":[{"t":0,"d":4,"s":0,"v":1,"k":"quarter","c":"G","u":false,"y":72,"m":72,"id":16,"play":4},{"t":4,"d":2,"s":0,"v":1,"k":"eighth","c":"G","u":false,"y":74,"m":74,"id":17,"play":2},{"t":6,"d":2,"s":0,"v":1,"k":"eighth","c":"G","u":false,"y":72,"m":72,"id":18,"play":2},{"t":8,"d":2,"s":0,"v":1,"k":"eighth","c":"G","u":false,"y":71,"m":71,"id":19,"play":2},{"t":10,"d":2,"s":0,"v":1,"k":"eighth","c":"G","u":true,"y":69,"m":69,"id":20,"play":2}],"dirs":[],"events":[{"t":0,"notes":[{"m":72,"d":4,"id":16}]},{"t":4,"notes":[{"m":74,"d":2,"id":17}]},{"t":6,"notes":[{"m":72,"d":2,"id":18}]},{"t":8,"notes":[{"m":71,"d":2,"id":19}]},{"t":10,"notes":[{"m":69,"d":2,"id":20}]}]},{"notes":[{"t":0,"d":4,"s":0,"v":1,"k":"quarter","c":"G","u":false,"y":71,"m":71,"id":21,"play":4},{"t":4,"d":2,"s":0,"v":1,"k":"eighth","c":"G","u":false,"y":72,"m":72,"id":22,"play":2},{"t":6,"d":2,"s":0,"v":1,"k":"eighth","c":"G","u":false,"y":71,"m":71,"id":23,"play":2},{"t":8,"d":2,"s":0,"v":1,"k":"eighth","c":"G","u":true,"y":69,"m":69,"id":24,"play":2},{"t":10,"d":2,"s":0,"v":1,"k":"eighth","c":"G","u":true,"y":67,"m":67,"id":25,"play":2}],"dirs":[],"events":[{"t":0,"notes":[{"m":71,"d":4,"id":21}]},{"t":4,"notes":[{"m":72,"d":2,"id":22}]},{"t":6,"notes":[{"m":71,"d":2,"id":23}]},{"t":8,"notes":[{"m":69,"d":2,"id":24}]},{"t":10,"notes":[{"m":67,"d":2,"id":25}]}]},{"notes":[{"t":0,"d":4,"s":0,"v":1,"k":"quarter","c":"G","u":true,"y":65,"m":66,"id":26,"play":4},{"t":4,"d":2,"s":0,"v":1,"k":"eighth","c":"G","u":true,"y":67,"m":67,"id":27,"play":2},{"t":6,"d":2,"s":0,"v":1,"k":"eighth","c":"G","u":true,"y":69,"m":69,"id":28,"play":2},{"t":8,"d":2,"s":0,"v":1,"k":"eighth","c":"G","u":false,"y":71,"m":71,"id":29,"play":2},{"t":10,"d":2,"s":0,"v":1,"k":"eighth","c":"G","u":true,"y":67,"m":67,"id":30,"play":2}],"dirs":[],"events":[{"t":0,"notes":[{"m":66,"d":4,"id":26}]},{"t":4,"notes":[{"m":67,"d":2,"id":27}]},{"t":6,"notes":[{"m":69,"d":2,"id":28}]},{"t":8,"notes":[{"m":71,"d":2,"id":29}]},{"t":10,"notes":[{"m":67,"d":2,"id":30}]}]},{"notes":[{"t":0,"d":12,"s":0,"v":1,"k":"half","c":"G","u":true,"y":69,"m":69,"id":31,"play":12,"dot":1}],"dirs":[],"events":[{"t":0,"notes":[{"m":69,"d":12,"id":31}]}]},{"notes":[{"t":0,"d":4,"s":0,"v":1,"k":"quarter","c":"G","u":false,"y":74,"m":74,"id":32,"play":4},{"t":4,"d":2,"s":0,"v":1,"k":"eighth","c":"G","u":true,"y":67,"m":67,"id":33,"play":2},{"t":6,"d":2,"s":0,"v":1,"k":"eighth","c":"G","u":true,"y":69,"m":69,"id":34,"play":2},{"t":8,"d":2,"s":0,"v":1,"k":"eighth","c":"G","u":false,"y":71,"m":71,"id":35,"play":2},{"t":10,"d":2,"s":0,"v":1,"k":"eighth","c":"G","u":false,"y":72,"m":72,"id":36,"play":2}],"dirs":[],"events":[{"t":0,"notes":[{"m":74,"d":4,"id":32}]},{"t":4,"notes":[{"m":67,"d":2,"id":33}]},{"t":6,"notes":[{"m":69,"d":2,"id":34}]},{"t":8,"notes":[{"m":71,"d":2,"id":35}]},{"t":10,"notes":[{"m":72,"d":2,"id":36}]}]},{"notes":[{"t":0,"d":4,"s":0,"v":1,"k":"quarter","c":"G","u":false,"y":74,"m":74,"id":37,"play":4},{"t":4,"d":4,"s":0,"v":1,"k":"quarter","c":"G","u":true,"y":67,"m":67,"id":38,"play":4},{"t":8,"d":4,"s":0,"v":1,"k":"quarter","c":"G","u":true,"y":67,"m":67,"id":39,"play":4}],"dirs":[],"events":[{"t":0,"notes":[{"m":74,"d":4,"id":37}]},{"t":4,"notes":[{"m":67,"d":4,"id":38}]},{"t":8,"notes":[{"m":67,"d":4,"id":39}]}]},{"notes":[{"t":0,"d":4,"s":0,"v":1,"k":"quarter","c":"G","u":false,"y":76,"m":76,"id":40,"play":4},{"t":4,"d":2,"s":0,"v":1,"k":"eighth","c":"G","u":false,"y":72,"m":72,"id":41,"play":2},{"t":6,"d":2,"s":0,"v":1,"k":"eighth","c":"G","u":false,"y":74,"m":74,"id":42,"play":2},{"t":8,"d":2,"s":0,"v":1,"k":"eighth","c":"G","u":false,"y":76,"m":76,"id":43,"play":2},{"t":10,"d":2,"s":0,"v":1,"k":"eighth","c":"G","u":false,"y":77,"m":78,"id":44,"play":2}],"dirs":[],"events":[{"t":0,"notes":[{"m":76,"d":4,"id":40}]},{"t":4,"notes":[{"m":72,"d":2,"id":41}]},{"t":6,"notes":[{"m":74,"d":2,"id":42}]},{"t":8,"notes":[{"m":76,"d":2,"id":43}]},{"t":10,"notes":[{"m":78,"d":2,"id":44}]}]},{"notes":[{"t":0,"d":4,"s":0,"v":1,"k":"quarter","c":"G","u":false,"y":79,"m":79,"id":45,"play":4},{"t":4,"d":4,"s":0,"v":1,"k":"quarter","c":"G","u":true,"y":67,"m":67,"id":46,"play":4},{"t":8,"d":4,"s":0,"v":1,"k":"quarter","c":"G","u":true,"y":67,"m":67,"id":47,"play":4}],"dirs":[],"events":[{"t":0,"notes":[{"m":79,"d":4,"id":45}]},{"t":4,"notes":[{"m":67,"d":4,"id":46}]},{"t":8,"notes":[{"m":67,"d":4,"id":47}]}]},{"notes":[{"t":0,"d":4,"s":0,"v":1,"k":"quarter","c":"G","u":false,"y":72,"m":72,"id":48,"play":4},{"t":4,"d":2,"s":0,"v":1,"k":"eighth","c":"G","u":false,"y":74,"m":74,"id":49,"play":2},{"t":6,"d":2,"s":0,"v":1,"k":"eighth","c":"G","u":false,"y":72,"m":72,"id":50,"play":2},{"t":8,"d":2,"s":0,"v":1,"k":"eighth","c":"G","u":false,"y":71,"m":71,"id":51,"play":2},{"t":10,"d":2,"s":0,"v":1,"k":"eighth","c":"G","u":true,"y":69,"m":69,"id":52,"play":2}],"dirs":[],"events":[{"t":0,"notes":[{"m":72,"d":4,"id":48}]},{"t":4,"notes":[{"m":74,"d":2,"id":49}]},{"t":6,"notes":[{"m":72,"d":2,"id":50}]},{"t":8,"notes":[{"m":71,"d":2,"id":51}]},{"t":10,"notes":[{"m":69,"d":2,"id":52}]}]},{"notes":[{"t":0,"d":4,"s":0,"v":1,"k":"quarter","c":"G","u":false,"y":71,"m":71,"id":53,"play":4},{"t":4,"d":2,"s":0,"v":1,"k":"eighth","c":"G","u":false,"y":72,"m":72,"id":54,"play":2},{"t":6,"d":2,"s":0,"v":1,"k":"eighth","c":"G","u":false,"y":71,"m":71,"id":55,"play":2},{"t":8,"d":2,"s":0,"v":1,"k":"eighth","c":"G","u":true,"y":69,"m":69,"id":56,"play":2},{"t":10,"d":2,"s":0,"v":1,"k":"eighth","c":"G","u":true,"y":67,"m":67,"id":57,"play":2}],"dirs":[],"events":[{"t":0,"notes":[{"m":71,"d":4,"id":53}]},{"t":4,"notes":[{"m":72,"d":2,"id":54}]},{"t":6,"notes":[{"m":71,"d":2,"id":55}]},{"t":8,"notes":[{"m":69,"d":2,"id":56}]},{"t":10,"notes":[{"m":67,"d":2,"id":57}]}]},{"notes":[{"t":0,"d":4,"s":0,"v":1,"k":"quarter","c":"G","u":true,"y":69,"m":69,"id":58,"play":4},{"t":4,"d":2,"s":0,"v":1,"k":"eighth","c":"G","u":false,"y":71,"m":71,"id":59,"play":2},{"t":6,"d":2,"s":0,"v":1,"k":"eighth","c":"G","u":true,"y":69,"m":69,"id":60,"play":2},{"t":8,"d":2,"s":0,"v":1,"k":"eighth","c":"G","u":true,"y":67,"m":67,"id":61,"play":2},{"t":10,"d":2,"s":0,"v":1,"k":"eighth","c":"G","u":true,"y":65,"m":66,"id":62,"play":2}],"dirs":[],"events":[{"t":0,"notes":[{"m":69,"d":4,"id":58}]},{"t":4,"notes":[{"m":71,"d":2,"id":59}]},{"t":6,"notes":[{"m":69,"d":2,"id":60}]},{"t":8,"notes":[{"m":67,"d":2,"id":61}]},{"t":10,"notes":[{"m":66,"d":2,"id":62}]}]},{"notes":[{"t":0,"d":12,"s":0,"v":1,"k":"half","c":"G","u":true,"y":67,"m":67,"id":63,"play":12,"dot":1}],"dirs":[],"events":[{"t":0,"notes":[{"m":67,"d":12,"id":63}]}]},{"notes":[{"t":0,"d":4,"s":0,"v":1,"k":"quarter","c":"G","u":false,"y":83,"m":83,"id":64,"play":4},{"t":4,"d":2,"s":0,"v":1,"k":"eighth","c":"G","u":false,"y":79,"m":79,"id":65,"play":2},{"t":6,"d":2,"s":0,"v":1,"k":"eighth","c":"G","u":false,"y":81,"m":81,"id":66,"play":2},{"t":8,"d":2,"s":0,"v":1,"k":"eighth","c":"G","u":false,"y":83,"m":83,"id":67,"play":2},{"t":10,"d":2,"s":0,"v":1,"k":"eighth","c":"G","u":false,"y":79,"m":79,"id":68,"play":2}],"dirs":[],"events":[{"t":0,"notes":[{"m":83,"d":4,"id":64}]},{"t":4,"notes":[{"m":79,"d":2,"id":65}]},{"t":6,"notes":[{"m":81,"d":2,"id":66}]},{"t":8,"notes":[{"m":83,"d":2,"id":67}]},{"t":10,"notes":[{"m":79,"d":2,"id":68}]}]},{"notes":[{"t":0,"d":4,"s":0,"v":1,"k":"quarter","c":"G","u":false,"y":81,"m":81,"id":69,"play":4},{"t":4,"d":2,"s":0,"v":1,"k":"eighth","c":"G","u":false,"y":74,"m":74,"id":70,"play":2},{"t":6,"d":2,"s":0,"v":1,"k":"eighth","c":"G","u":false,"y":76,"m":76,"id":71,"play":2},{"t":8,"d":2,"s":0,"v":1,"k":"eighth","c":"G","u":false,"y":77,"m":78,"id":72,"play":2},{"t":10,"d":2,"s":0,"v":1,"k":"eighth","c":"G","u":false,"y":74,"m":74,"id":73,"play":2}],"dirs":[],"events":[{"t":0,"notes":[{"m":81,"d":4,"id":69}]},{"t":4,"notes":[{"m":74,"d":2,"id":70}]},{"t":6,"notes":[{"m":76,"d":2,"id":71}]},{"t":8,"notes":[{"m":78,"d":2,"id":72}]},{"t":10,"notes":[{"m":74,"d":2,"id":73}]}]},{"notes":[{"t":0,"d":4,"s":0,"v":1,"k":"quarter","c":"G","u":false,"y":79,"m":79,"id":74,"play":4},{"t":4,"d":2,"s":0,"v":1,"k":"eighth","c":"G","u":false,"y":76,"m":76,"id":75,"play":2},{"t":6,"d":2,"s":0,"v":1,"k":"eighth","c":"G","u":false,"y":77,"m":78,"id":76,"play":2},{"t":8,"d":2,"s":0,"v":1,"k":"eighth","c":"G","u":false,"y":79,"m":79,"id":77,"play":2},{"t":10,"d":2,"s":0,"v":1,"k":"eighth","c":"G","u":false,"y":74,"m":74,"id":78,"play":2}],"dirs":[],"events":[{"t":0,"notes":[{"m":79,"d":4,"id":74}]},{"t":4,"notes":[{"m":76,"d":2,"id":75}]},{"t":6,"notes":[{"m":78,"d":2,"id":76}]},{"t":8,"notes":[{"m":79,"d":2,"id":77}]},{"t":10,"notes":[{"m":74,"d":2,"id":78}]}]},{"notes":[{"t":0,"d":4,"s":0,"v":1,"k":"quarter","c":"G","u":false,"y":72,"m":73,"id":79,"play":4,"a":"sharp"},{"t":4,"d":2,"s":0,"v":1,"k":"eighth","c":"G","u":false,"y":71,"m":71,"id":80,"play":2},{"t":6,"d":2,"s":0,"v":1,"k":"eighth","c":"G","u":false,"y":72,"m":73,"id":81,"play":2,"a":"sharp"},{"t":8,"d":4,"s":0,"v":1,"k":"quarter","c":"G","u":true,"y":69,"m":69,"id":82,"play":4}],"dirs":[],"events":[{"t":0,"notes":[{"m":73,"d":4,"id":79}]},{"t":4,"notes":[{"m":71,"d":2,"id":80}]},{"t":6,"notes":[{"m":73,"d":2,"id":81}]},{"t":8,"notes":[{"m":69,"d":4,"id":82}]}]},{"notes":[{"t":0,"d":2,"s":0,"v":1,"k":"eighth","c":"G","u":true,"y":69,"m":69,"id":83,"play":2},{"t":2,"d":2,"s":0,"v":1,"k":"eighth","c":"G","u":false,"y":71,"m":71,"id":84,"play":2},{"t":4,"d":2,"s":0,"v":1,"k":"eighth","c":"G","u":false,"y":72,"m":73,"id":85,"play":2,"a":"sharp"},{"t":6,"d":2,"s":0,"v":1,"k":"eighth","c":"G","u":false,"y":74,"m":74,"id":86,"play":2},{"t":8,"d":2,"s":0,"v":1,"k":"eighth","c":"G","u":false,"y":76,"m":76,"id":87,"play":2},{"t":10,"d":2,"s":0,"v":1,"k":"eighth","c":"G","u":false,"y":77,"m":78,"id":88,"play":2}],"dirs":[],"events":[{"t":0,"notes":[{"m":69,"d":2,"id":83}]},{"t":2,"notes":[{"m":71,"d":2,"id":84}]},{"t":4,"notes":[{"m":73,"d":2,"id":85}]},{"t":6,"notes":[{"m":74,"d":2,"id":86}]},{"t":8,"notes":[{"m":76,"d":2,"id":87}]},{"t":10,"notes":[{"m":78,"d":2,"id":88}]}]},{"notes":[{"t":0,"d":4,"s":0,"v":1,"k":"quarter","c":"G","u":false,"y":79,"m":79,"id":89,"play":4},{"t":4,"d":4,"s":0,"v":1,"k":"quarter","c":"G","u":false,"y":77,"m":78,"id":90,"play":4},{"t":8,"d":4,"s":0,"v":1,"k":"quarter","c":"G","u":false,"y":76,"m":76,"id":91,"play":4}],"dirs":[],"events":[{"t":0,"notes":[{"m":79,"d":4,"id":89}]},{"t":4,"notes":[{"m":78,"d":4,"id":90}]},{"t":8,"notes":[{"m":76,"d":4,"id":91}]}]},{"notes":[{"t":0,"d":4,"s":0,"v":1,"k":"quarter","c":"G","u":false,"y":77,"m":78,"id":92,"play":4},{"t":4,"d":4,"s":0,"v":1,"k":"quarter","c":"G","u":true,"y":69,"m":69,"id":93,"play":4},{"t":8,"d":4,"s":0,"v":1,"k":"quarter","c":"G","u":false,"y":72,"m":73,"id":94,"play":4,"a":"sharp"}],"dirs":[],"events":[{"t":0,"notes":[{"m":78,"d":4,"id":92}]},{"t":4,"notes":[{"m":69,"d":4,"id":93}]},{"t":8,"notes":[{"m":73,"d":4,"id":94}]}]},{"notes":[{"t":0,"d":12,"s":0,"v":1,"k":"half","c":"G","u":false,"y":74,"m":74,"id":95,"play":12,"dot":1}],"dirs":[],"events":[{"t":0,"notes":[{"m":74,"d":12,"id":95}]}]},{"notes":[{"t":0,"d":4,"s":0,"v":1,"k":"quarter","c":"G","u":false,"y":74,"m":74,"id":96,"play":4},{"t":4,"d":2,"s":0,"v":1,"k":"eighth","c":"G","u":true,"y":67,"m":67,"id":97,"play":2},{"t":6,"d":2,"s":0,"v":1,"k":"eighth","c":"G","u":true,"y":65,"m":66,"id":98,"play":2},{"t":8,"d":4,"s":0,"v":1,"k":"quarter","c":"G","u":true,"y":67,"m":67,"id":99,"play":4}],"dirs":[],"events":[{"t":0,"notes":[{"m":74,"d":4,"id":96}]},{"t":4,"notes":[{"m":67,"d":2,"id":97}]},{"t":6,"notes":[{"m":66,"d":2,"id":98}]},{"t":8,"notes":[{"m":67,"d":4,"id":99}]}]},{"notes":[{"t":0,"d":4,"s":0,"v":1,"k":"quarter","c":"G","u":false,"y":76,"m":76,"id":100,"play":4},{"t":4,"d":2,"s":0,"v":1,"k":"eighth","c":"G","u":true,"y":67,"m":67,"id":101,"play":2},{"t":6,"d":2,"s":0,"v":1,"k":"eighth","c":"G","u":true,"y":65,"m":66,"id":102,"play":2},{"t":8,"d":4,"s":0,"v":1,"k":"quarter","c":"G","u":true,"y":67,"m":67,"id":103,"play":4}],"dirs":[],"events":[{"t":0,"notes":[{"m":76,"d":4,"id":100}]},{"t":4,"notes":[{"m":67,"d":2,"id":101}]},{"t":6,"notes":[{"m":66,"d":2,"id":102}]},{"t":8,"notes":[{"m":67,"d":4,"id":103}]}]},{"notes":[{"t":0,"d":4,"s":0,"v":1,"k":"quarter","c":"G","u":false,"y":74,"m":74,"id":104,"play":4},{"t":4,"d":4,"s":0,"v":1,"k":"quarter","c":"G","u":false,"y":72,"m":72,"id":105,"play":4},{"t":8,"d":4,"s":0,"v":1,"k":"quarter","c":"G","u":false,"y":71,"m":71,"id":106,"play":4}],"dirs":[],"events":[{"t":0,"notes":[{"m":74,"d":4,"id":104}]},{"t":4,"notes":[{"m":72,"d":4,"id":105}]},{"t":8,"notes":[{"m":71,"d":4,"id":106}]}]},{"notes":[{"t":0,"d":2,"s":0,"v":1,"k":"eighth","c":"G","u":true,"y":69,"m":69,"id":107,"play":2},{"t":2,"d":2,"s":0,"v":1,"k":"eighth","c":"G","u":true,"y":67,"m":67,"id":108,"play":2},{"t":4,"d":2,"s":0,"v":1,"k":"eighth","c":"G","u":true,"y":65,"m":66,"id":109,"play":2},{"t":6,"d":2,"s":0,"v":1,"k":"eighth","c":"G","u":true,"y":67,"m":67,"id":110,"play":2},{"t":8,"d":4,"s":0,"v":1,"k":"quarter","c":"G","u":true,"y":69,"m":69,"id":111,"play":4}],"dirs":[],"events":[{"t":0,"notes":[{"m":69,"d":2,"id":107}]},{"t":2,"notes":[{"m":67,"d":2,"id":108}]},{"t":4,"notes":[{"m":66,"d":2,"id":109}]},{"t":6,"notes":[{"m":67,"d":2,"id":110}]},{"t":8,"notes":[{"m":69,"d":4,"id":111}]}]},{"notes":[{"t":0,"d":2,"s":0,"v":1,"k":"eighth","c":"G","u":true,"y":62,"m":62,"id":112,"play":2},{"t":2,"d":2,"s":0,"v":1,"k":"eighth","c":"G","u":true,"y":64,"m":64,"id":113,"play":2},{"t":4,"d":2,"s":0,"v":1,"k":"eighth","c":"G","u":true,"y":65,"m":66,"id":114,"play":2},{"t":6,"d":2,"s":0,"v":1,"k":"eighth","c":"G","u":true,"y":67,"m":67,"id":115,"play":2},{"t":8,"d":2,"s":0,"v":1,"k":"eighth","c":"G","u":true,"y":69,"m":69,"id":116,"play":2},{"t":10,"d":2,"s":0,"v":1,"k":"eighth","c":"G","u":false,"y":71,"m":71,"id":117,"play":2}],"dirs":[],"events":[{"t":0,"notes":[{"m":62,"d":2,"id":112}]},{"t":2,"notes":[{"m":64,"d":2,"id":113}]},{"t":4,"notes":[{"m":66,"d":2,"id":114}]},{"t":6,"notes":[{"m":67,"d":2,"id":115}]},{"t":8,"notes":[{"m":69,"d":2,"id":116}]},{"t":10,"notes":[{"m":71,"d":2,"id":117}]}]},{"notes":[{"t":0,"d":4,"s":0,"v":1,"k":"quarter","c":"G","u":false,"y":72,"m":72,"id":118,"play":4},{"t":4,"d":4,"s":0,"v":1,"k":"quarter","c":"G","u":false,"y":71,"m":71,"id":119,"play":4},{"t":8,"d":4,"s":0,"v":1,"k":"quarter","c":"G","u":true,"y":69,"m":69,"id":120,"play":4}],"dirs":[],"events":[{"t":0,"notes":[{"m":72,"d":4,"id":118}]},{"t":4,"notes":[{"m":71,"d":4,"id":119}]},{"t":8,"notes":[{"m":69,"d":4,"id":120}]}]},{"notes":[{"t":0,"d":2,"s":0,"v":1,"k":"eighth","c":"G","u":false,"y":71,"m":71,"id":121,"play":2},{"t":2,"d":2,"s":0,"v":1,"k":"eighth","c":"G","u":false,"y":74,"m":74,"id":122,"play":2},{"t":4,"d":4,"s":0,"v":1,"k":"quarter","c":"G","u":true,"y":67,"m":67,"id":123,"play":4},{"t":8,"d":4,"s":0,"v":1,"k":"quarter","c":"G","u":true,"y":65,"m":66,"id":124,"play":4}],"dirs":[],"events":[{"t":0,"notes":[{"m":71,"d":2,"id":121}]},{"t":2,"notes":[{"m":74,"d":2,"id":122}]},{"t":4,"notes":[{"m":67,"d":4,"id":123}]},{"t":8,"notes":[{"m":66,"d":4,"id":124}]}]},{"notes":[{"t":0,"d":12,"s":0,"v":1,"k":"half","c":"G","u":true,"y":67,"m":67,"id":125,"play":12,"dot":1}],"dirs":[],"events":[{"t":0,"notes":[{"m":67,"d":12,"id":125}]}]}];
}
function mobilniMenuetDveOsnovy(){
  // Dotyková úprava: melodie o oktávu níže, C3–H4, rozdělená mezi osnovy.
  // První basový tón původního taktu je zjednodušen na krátký doprovod
  // tam, kde melodie začíná v houslovém klíči.
  const basy=[7,11,0,11,9,7,2,2,11,7,0,11,9,7,0,7,7,6,4,9,9,11,2,2,11,0,11,2,2,4,7,7];
  return mobilniMenuet().map((m,i)=>{
    const notes=m.notes.map(n=>{
      const midi=n.m-12,y=n.y-12,bass=midi<60;
      return {...n,m:midi,y,s:bass?1:0,c:bass?"F":"G",v:bass?2:1,u:bass?y<50:y<71};
    });
    const first=notes[0];
    if(first.s===0){
      const midi=48+basy[i],y=midi===54?53:midi,d=Math.min(4,first.d);
      notes.push({id:1000+i,t:0,d,s:1,v:2,k:d===2?"eighth":"quarter",c:"F",u:y<50,y,m:midi,play:d});
    }
    for(const staff of [0,1]){
      const played=notes.filter(n=>n.s===staff).sort((a,b)=>a.t-b.t);
      let cursor=0;
      const rest=(t,end)=>{
        if(t===0&&end===12){notes.push({t:0,d:12,s:staff,v:staff+1,c:staff?"F":"G",k:"whole",rest:true});return;}
        while(t<end){const dur=end-t>=8&&t%4===0?8:end-t>=4&&t%4===0?4:2;
          notes.push({t,d:dur,s:staff,v:staff+1,c:staff?"F":"G",k:dur===8?"half":dur===4?"quarter":"eighth",rest:true});t+=dur;}
      };
      for(const n of played){if(n.t>cursor)rest(cursor,n.t);cursor=Math.max(cursor,n.t+n.d);}
      if(cursor<12)rest(cursor,12);
    }
    notes.sort((a,b)=>a.t-b.t||a.s-b.s);
    const events=[];
    for(const n of notes){if(n.rest)continue;let e=events.at(-1);if(!e||e.t!==n.t){e={t:n.t,notes:[]};events.push(e);}e.notes.push({m:n.m,d:n.play,id:n.id});}
    return {...m,notes,events};
  });
}
// Dotykové aranže, nikoli originální dvouruční partitury.
// Petzold: https://github.com/jeandeaual/lilypond-piano-bwvanh114-115/blob/master/bwvanh115.ly
// Greensleeves, tradiční modální varianta: https://www.chiffandfipple.com/t/whistle-question-greensleeves/83427
// Tradiční melodie Amazing Grace a Scarborough Fair podle ABC sbírky John Chambers (trillian.mit.edu), transponované do C/A moll; zjednodušené ligatury a doprovod pro dotyk.

// Sezonní repertoár: tradiční melodie a vlastní jednoduchý rozložený doprovod.
// Pásli ovce Valaši: předloha uživatele (Sušil 1860).
// Tichá noc: Gruber 1818, tradiční melodie v C, 3/4; srov. ABC pghardy 19504.
// Čtecí zpěvník: melodie, tóniny a akordové značky z dodaných fotografií.
function vanocniRepertoar(){
  const m=(notes,chords,lyric="",extra={})=>({notes,chords,lyric,...extra});
  const song=(id,nazev,beats,fifths,tonina,autor,systems,rows,sloky)=>({id,nazev,beats,fifths,tonina,autor,systems,rows,sloky});
  return [
    song("vanoce-jak","Jak jsi krásné, neviňátko",2,0,"C dur","Valašská lidová · Nový Hrozenkov",[2,2,4],[
      m([[64,2],[64,2],[67,2],[67,2]],[[0,"C"]],"Jak|jsi|krá-|sné,"),
      m([[65,2],[65,1],[69,1],[67,2],[67,2]],[[0,"G7"],[4,"C"]],"ne-|vi-||ňát-|ko,"),
      m([[64,2],[64,2],[67,2],[67,2]],[],"vpro-|střed|bí-|dy,"),
      m([[62,2],[62,1],[65,1],[64,2],[64,2]],[[0,"G"],[4,"C"]],"ne-|bo-||žát-|ko,"),
      m([[72,4],[67,2],[64,2]],[],"před|te-|bou"),
      m([[65,2],[65,1],[69,1],[67,4]],[[0,"F"],[4,"C"]],"pa-|dá-||me,"),
      m([[72,4],[67,2],[64,2]],[],"da-|ry|své"),
      m([[65,2],[62,2],[60,4]],[[0,"G7"],[4,"C"]],"sklá-|dá-|me.")
    ],[
      "Já Ti nesu dvě kožičky, by zahřály tvé nožičky, já zas trochu mlíčka, by kvetla tvá líčka.",
      "Já Ti nesu veselého beránka ze stáda svého, s ním si můžeš hráti, libě žertovati.",
      "A co my Ti nuzní dáme? Darovati co nemáme, my Ti zadudáme, písně zazpíváme."
    ]),
    song("vanoce-nesem","Nesem vám noviny",3,2,"D dur","Text T. Bečák 1847 · nápěv lidový",[2,3,3],[
      m([[69,4],[69,2],[66,2],[71,2],[67,2]],[[0,"D"],[8,"G"]],"Ne-|sem||vám|",{lyric2:"z bet-|lém||ské|",beams:[[1,2],[3,4]]}),
      m([[69,4],[69,2],[66,2],[71,2],[67,2]],[[0,"D"],[8,"G"]],"no-|vi||ny,|",{lyric2:"kra-|ji||ny,|",beams:[[1,2],[3,4]]}),
      m([[69,4],[66,2],[69,2],[64,2],[66,2]],[[0,"D"],[8,"A"]],"po-|slou||chej-|",{lyric2:"po-|zor||dej-|",beams:[[1,2],[3,4]]}),
      m([[62,8],[null,4]],[[0,"D"]],"te,|",{lyric2:"te.|",repeatEnd:true}),
      m([[62,4],[66,2],[62,2],[66,2],[69,2]],[[0,"D"]],"Slyš-|te|je|pil-|ně",{repeatStart:true}),
      m([[62,4],[66,2],[62,2],[64,2],[57,2]],[[4,"(E7)"],[8,"A7"]],"a|ne-|o-|myl-|ně,",{repeatEnd:true}),
      m([[69,4],[66,2],[69,2],[64,2],[66,2]],[[0,"D"],[8,"A7"]],"roz-|jí||mej-|",{beams:[[1,2],[3,4]]}),
      m([[62,12]],[[0,"D"]],"te.")
    ],[
      "Syna porodila čistá Panna, v jesličky vložila Krista Pána. [: Jej ovinula a zavinula :] plenčičkama.",
      "K němu andělé z nebe přišli, i také pastýři jsou se sešli. [: Jeho vítali, jeho chválili, :] dary nesli."
    ]),
    song("vanoce-pasli","Pásli ovce Valaši",2,0,"C dur","Moravská lidová · F. Sušil 1860",[3,3,2],[
      m([[72,2],[67,2],[67,2],[65,2]],[[0,"C"]],"Pá-|sli|ov-|ce"),
      m([[64,2],[65,2],[67,4]],[[0,"G7"],[4,"C"]],"Va-|la-|ši"),
      m([[72,2],[67,2],[67,2],[65,2]],[],"při|bet-|lém-|ské"),
      m([[64,2],[62,2],[60,4]],[[0,"G7"],[4,"C"]],"sa-|la-|ši:"),
      m([[60,2],[64,2],[64,2],[65,2]],[[0,"C"]],"haj-|dom,|haj-|dom,"),
      m([[64,2],[62,2],[64,4]],[[0,"G7"],[4,"C"]],"ty-|dli-|dom,"),
      m([[60,2],[64,2],[64,2],[65,2]],[],"haj-|dom,|haj-|dom,"),
      m([[64,2],[62,2],[60,4]],[[0,"G7"],[4,"C"]],"ty-|dli-|dom.")
    ],[
      "Anděl se jim ukázal, do Betléma jít kázal: hajdom…",
      "Jděte, jděte, pospěšte, Ježíška tam najdete: hajdom…",
      "On tam leží v jesličkách, zavinutý v pleničkách: hajdom…",
      "Anděl zpívá písničku, pozdravuje matičku: hajdom…",
      "Zdrávas, Panno Maria, Matko Boží spanilá!: hajdom…",
      "Maria se starala, kde by plének nabrala: hajdom…",
      "Utrhneme z růže květ, obvineme celý svět: hajdom…"
    ]),
    song("vanoce-pujdem","Půjdem spolu do Betléma",2,-1,"F dur","Česká lidová",[3,3,3,3],[
      m([[65,2],[65,2],[60,2],[60,2]],[[0,"F"]],"Půj-|dem|spo-|lu"),
      m([[69,2],[69,2],[65,2],[65,2]],[],"do|Bet-|lé-|ma,"),
      m([[71,1],[72,1],[74,1],[72,1],[71,1],[72,1],[74,1],[72,1]],[[4,"Dmi"]],"du-||daj,||du-||daj,|",{beams:[[0,1],[2,3],[4,5],[6,7]]}),
      m([[71,1],[72,1],[74,1],[71,1],[72,4]],[[0,"G7"],[4,"C"],[6,"F"]],"du-||daj||dá,",{beams:[[0,1],[2,3]]}),
      m([[70,2],[70,1],[74,1],[67,4]],[[0,"Gmi"],[4,"C7"]],"Je-|žíš-||ku,",{beams:[[1,2]]}),
      m([[69,2],[69,1],[72,1],[65,4]],[[0,"F"],[4,"Dmi"]],"pa-|náč-||ku,",{beams:[[1,2]]}),
      m([[67,2],[67,2],[65,1],[64,1],[62,1],[60,1]],[[0,"B"],[4,"C7"]],"já|Tě|bu-||du|",{beams:[[2,3],[4,5]]}),
      m([[65,2],[69,2],[65,2],[69,2]],[[0,"F"],[4,"Dmi"]],"ko-|lí-|ba-|ti,"),
      m([[70,2],[70,1],[74,1],[67,4]],[[0,"Gmi"],[4,"C7"]],"Je-|žíš-||ku,",{beams:[[1,2]]}),
      m([[69,2],[69,1],[72,1],[65,4]],[[0,"F"],[4,"Dmi"]],"pa-|náč-||ku,",{beams:[[1,2]]}),
      m([[67,2],[67,2],[65,1],[64,1],[62,1],[60,1]],[[0,"(C) G7"],[4,"C7"]],"já|Tě|bu-||du|",{beams:[[2,3],[4,5]]}),
      m([[65,2],[69,2],[65,2],[null,2]],[[0,"F"]],"ko-|lí-|bat.|")
    ],[
      "Začni, Kubo, na ty dudy: dudaj, dudaj, dudaj dá! Ježíšku…",
      "A ty, Janku, na píšťalku, dudli, tudli, dudli dá! Ježíšku…",
      "A ty, Mikši, na housličky: hudli, tydli, hudli dá! Ježíšku…",
      "A ty, Vávro, na tu basu: rum, rum, rum, rum…"
    ]),
    song("vanoce-ticha","Tichá noc",3,-2,"B dur","Nápěv F. Gruber 1818 · text V. Renč 1968",[4,5,3,4,4],[
      m([[65,6],[67,2],[65,4]],[[0,"B"]],"Ti||chá",{slur:[0,1]}),
      m([[62,12]],[],"noc,"),
      m([[65,6],[67,2],[65,4]],[],"pře-|sva-|tá"),
      m([[62,12]],[],"noc."),
      m([[72,8],[72,4]],[[0,"F7"]],"V spán-|ku"),
      m([[69,12]],[],"svém"),
      m([[70,8],[70,4]],[[0,"B"]],"dý-|chá"),
      m([[65,12]],[],"zem,"),
      m([[67,8],[67,4]],[[0,"Es"]],"půl-|noc",{lyric2:"zdřím-|li",repeatStart:true}),
      m([[70,6],[69,2],[67,4]],[],"od-|bi-|la,",{lyric2:"dáv-|no|i"}),
      m([[65,6],[67,2],[65,4]],[[0,"B"]],"mě-|sto|šlo",{lyric2:"pas-|tý-|ři"}),
      m([[62,12]],[],"spát,",{lyric2:"stád;",repeatEnd:true}),
      m([[72,4],[72,4],[72,4]],[[0,"F7"]],"jen|Bo-|ží"),
      m([[75,6],[72,2],[69,4]],[[0,"Cmi"],[8,"F"]],"lás-|ka,|ta"),
      m([[70,12]],[[0,"B"]],"bdí,",{slurNext:true}),
      m([[74,12]],[],"",{slurEnd:true}),
      m([[70,4],[65,4],[62,4]],[],"jen|Bo-|ží"),
      m([[65,6],[63,2],[60,4]],[[0,"F7"]],"lás-|ka,|ta"),
      m([[58,12]],[[0,"B"]],"bdí.",{slurNext:true}),
      m([[58,4],[null,4],[null,4]],[],"",{slurEnd:true})
    ],[
      "Tichá noc, přesvatá noc, náhle v ní jásot zní, vstávej, lide můj, tmu z očí střes, v městě Betlémě Bůh zrozen dnes, [: z lásky se člověkem stal. :]",
      "Tichá noc, přesvatá noc, stín a mráz vůkol nás, v hloubi srdce však Gloria hřmí, dík, že hříšník se s důvěrou smí [: u svaté rodiny hřát. :]"
    ]),
    song("vanoce-rolnicky","Rolničky",4,2,"D dur","",[5,3,2,4,4,4,4],[
      m([[57,4],[66,4],[64,4],[62,4]],[[0,"D"]],"Slá-|va,|už|je",{lyric2:"Kou-|ká|na|sy-"}),
      m([[57,12],[null,4]],[],"sníh,|",{lyric2:"na,|"}),
      m([[57,4],[66,4],[64,4],[62,4]],[[0,"D"],[8,"F♯7"]],"je-|dem|na|sa-",{lyric2:"u-|ši|na-|pí-"}),
      m([[59,8],[null,8]],[[0,"G"],[8,"H7"]],"ních,|",{lyric2:"ná…|"}),
      m([[59,4],[67,4],[66,4],[64,4]],[[0,"Em"]],"klu-|ci|kři-|čí,",{lyric2:"Co|to|sly-|ší"}),
      m([[69,4],[69,4],[69,8]],[[0,"D"]],"zvo-|nek|zní,",{lyric2:"v rol-|nič-|kách?"}),
      m([[69,4],[67,4],[66,4],[64,4]],[[0,"Em"],[8,"A7"]],"je-|nom|tá-|ta",{ending:"1.",endingLine:true}),
      m([[62,4],[null,4],[null,8]],[[0,"D"]],"ztich.",{endingLine:true,repeatEnd:true}),
      m([[71,4],[69,4],[67,4],[64,4]],[[0,"Em"],[8,"A7"]],"Na|co|vzpo-|mí-",{ending:"2.",endingLine:true}),
      m([[62,8],[null,8]],[[0,"D"]],"ná?",{endingLine:true}),
      m([[66,4],[66,4],[66,4],[null,4]],[[0,"D"]],"Rol-|nič-|ky,|"),
      m([[66,4],[66,4],[66,4],[null,4]],[],"rol-|nič-|ky,|"),
      m([[66,4],[69,4],[62,4],[64,4]],[],"kdo-|pak|vám|dal"),
      m([[66,4],[null,4],[null,8]],[],"hlas?"),
      m([[67,4],[67,4],[67,4],[null,4]],[[0,"G"]],"Kaš-|pá-|rek|"),
      m([[67,4],[66,4],[66,4],[null,4]],[[0,"D"]],"ma-|lič-|ký|"),
      m([[66,4],[64,4],[64,4],[66,4]],[[0,"E7"]],"ne-|bo|dě-|da"),
      m([[64,8],[null,8]],[[0,"A7"]],"Mráz?"),
      m([[66,4],[66,4],[66,4],[null,4]],[[0,"D"]],"Rol-|nič-|ky,|"),
      m([[66,4],[66,4],[66,4],[null,4]],[],"rol-|nič-|ky,|"),
      m([[66,4],[69,4],[62,4],[64,4]],[[0,"D"],[8,"A7"]],"co|to|zvo-|ní"),
      m([[66,8],[null,8]],[[0,"D"]],"v nich?"),
      m([[67,4],[67,4],[67,4],[67,4]],[[0,"G"]],"Ma-|min-|či-|ny"),
      m([[67,4],[66,4],[66,4],[null,4]],[[0,"D"]],"pís-|nič-|ky,|"),
      m([[69,4],[67,4],[66,4],[64,4]],[[0,"Em"],[8,"A7"]],"vá-|no-|ce|a"),
      m([[62,8],[null,8]],[[0,"D"]],"sníh.")
    ],["Zvonky dětských let, rozezvoňte svět! Těm, co už jsou dospělí, ať je znova pět! Zvoňte zlehýnka, stačí chvilinka: Vzpomínka jak rolničky v srdci zacinká. Rolničky, rolničky…"]),
    song("vanoce-narodil","Narodil se Kristus Pán",4,0,"C dur","",[4,4,4,3],[
      m([[60,4],[60,2],[62,2],[64,4],[66,4]],[[0,"C"],[8,"Am"],[12,"D"]],"Na-|ro-||dil|se",{beams:[[1,2]],slur:[1,2]}),
      m([[67,4],[67,4],[67,8]],[[0,"G"],[4,"C"],[8,"G"]],"Kris-|tus|Pán,"),
      m([[66,4],[67,4],[69,8]],[[0,"D"],[8,"D7"]],"ve-|sel-|me"),
      m([[67,8],[null,8]],[[0,"G"],[8,"G7"]],"se,"),
      m([[67,4],[67,4],[65,4],[65,4]],[[0,"C"],[8,"G7"]],"z rů-|že|kví-|tek"),
      m([[64,4],[64,4],[62,8]],[[0,"C"],[8,"G"]],"vy-|kvet|nám,"),
      m([[64,4],[65,4],[64,4],[62,4]],[[0,"Am"],[4,"Dm"],[8,"C"],[12,"G7"]],"ra-|duj-|me|",{slur:[2,3]}),
      m([[60,8],[null,8]],[[0,"C"]],"se."),
      m([[64,4],[62,4],[64,4],[65,4]],[[0,"C"],[12,"F"]],"Z ži-|vo-|ta|či-"),
      m([[67,8],[60,8]],[[0,"G"],[8,"C"]],"sté-|ho,"),
      m([[64,4],[62,4],[64,4],[65,4]],[[0,"C"],[12,"F"]],"z ro-|du|krá-|lov-"),
      m([[67,8],[60,8]],[[0,"G"],[8,"C"]],"ské-|ho,"),
      m([[60,8],[69,8]],[[0,"F"]],"nám,|nám,"),
      m([[67,4],[65,4],[64,4],[62,4]],[[0,"C"],[4,"Dm"],[8,"C"],[12,"G7"]],"na-|ro-|dil|",{slur:[2,3]}),
      m([[60,8],[null,8]],[[0,"C"]],"se.")
    ],["Jenž prorokován jest, veselme se, ten na svět poslán jest, radujme se. Z života…","Člověčenství naše, veselme se, ráčil vzít Bůh na se, radujme se. Z života…","Goliáš oloupen, veselme se, člověk jest vykoupen, radujme se. Z života…"]),
    song("vanoce-stedrej","Štědrej večer nastal",4,2,"D dur","",[3,3,3,2],[
      m([[62,8],[66,8]],[[0,"D"]],"Ště-|drej"),
      m([[67,4],[66,4],[64,8]],[[0,"Emi"],[8,"A7"]],"ve-|čer|nas-"),
      m([[62,16]],[[0,"D"]],"tal."),
      m([[66,8],[69,8]],[[0,"D"]],"Ště-|drej"),
      m([[69,4],[67,4],[67,4],[71,4]],[[0,"Emi"]],"ve-|čer|nas-|tal,"),
      m([[64,8],[67,8]],[[0,"A"]],"ko-|le-"),
      m([[67,4],[66,4],[66,4],[69,4]],[[0,"D"]],"du|při-|chys-|tal,"),
      m([[62,8],[66,8]],[[0,"Hmi"]],"ko-|le-"),
      m([[67,4],[66,4],[64,8]],[[0,"G"],[8,"A7"]],"du|při-|chys-"),
      m([[62,16]],[[0,"D"]],"tal.",{slurNext:true}),
      m([[62,8],[null,8]],[],"",{slurEnd:true})
    ],["Pánímámo vstaňte, Pánímámo vstaňte, koledu nám dejte, koledu nám dejte.","Pánímáma vstala, Pánímáma vstala, koledu nám dala, koledu nám dala."]),
    song("vanoce-vesele","Veselé Vánoce",4,0,"C dur → G dur","",[4,4,4,4,3,2,3,3,3,2],[ /* 32 taktů */
      m([[72,8],[72,4],[69,4]],[[0,"C"]],"Vá-|no-|ce,"),
      m([[67,8],[67,4],[64,4]],[],"vá-|no-|ce"),
      m([[67,4],[67,8],[62,4]],[[0,"G7"]],"při-|chá-|ze-"),
      m([[67,16]],[],"jí,"),
      m([[67,4],[71,8],[69,4]],[],"zpí-|vej-|me"),
      m([[67,8],[65,8]],[],"přá-|te-"),
      m([[64,16]],[[0,"C"]],"lé,"),
      m([[null,4],[67,4],[69,4],[71,4]],[],"|po|ro-|ce"),
      m([[72,8],[72,4],[69,4]],[],"vá-|no-|ce,"),
      m([[67,8],[67,4],[64,4]],[],"vá-|no-|ce"),
      m([[67,4],[67,8],[62,4]],[[0,"G7"]],"při-|chá-|ze-"),
      m([[67,16]],[],"jí,"),
      m([[67,4],[71,8],[69,4]],[],"šťast-|né|a"),
      m([[67,8],[71,8]],[],"ve-|se-"),
      m([[72,16]],[[0,"C"]],"lé.",{slurNext:true}),
      m([[72,4],[null,4],[null,8]],[],"",{slurEnd:true}),
      m([[62,4],[62,4],[62,4],[62,4]],[[0,"G"]],"Proč|jen|dě-|da",{fifths:1}),
      m([[71,4],[71,4],[67,4],[67,4]],[],"říct|si|ne-|dá,"),
      m([[69,4],[69,4],[66,4],[66,4]],[[0,"D7"]],"tlu-|če|o|stůl"),
      m([[67,4],[67,4],[62,8]],[[0,"G"]],"v před-|sí-|ni"),
      m([[62,4],[62,4],[62,4],[62,4]],[],"a|pak,|bě-|da,"),
      m([[71,4],[71,4],[67,4],[67,4]],[],"mar-|ně|hle-|dá"),
      m([[69,4],[69,4],[66,4],[66,4]],[[0,"D7"]],"kap-|ra|pod|skří-"),
      m([[67,8],[null,8]],[[0,"G"]],"ní."),
      m([[62,4],[62,4],[62,4],[62,4]],[],"Na-|še|te-|ta"),
      m([[71,4],[71,4],[67,4],[67,4]],[],"pe-|če|lé-|ta"),
      m([[69,4],[69,4],[66,4],[66,4]],[[0,"D7"]],"na|vá-|no-|ce"),
      m([[67,4],[67,4],[62,8]],[[0,"G"]],"vá-|noč-|ku,"),
      m([[62,4],[62,4],[62,4],[62,4]],[],"ne-|rep-|tá-|me,"),
      m([[71,4],[71,4],[67,4],[67,4]],[],"a-|spoň|má-|me"),
      m([[69,4],[69,4],[66,4],[66,4]],[[0,"D7"]],"ně-|co|pro|koč-"),
      m([[67,4],[null,4],[67,8]],[[0,"G"],[8,"G7"]],"ku.| |Jó,",{repeatEnd:true})
    ],["Bez prskavek tvrdil Slávek na Štědrý den nelze být a pak táta s minimaxem zavlažoval byt. Tyhle ryby neměly by maso míti samou kost, říká táta vždy, když chvátá na pohotovost.","Jednou v roce na vánoce strejda housle popadne, jeho vinou se z nich linou tóny záhadné. Strejdu vida děda přidá „Neseme vám noviny,“ čímž prakticky zničí vždycky večer rodinný."]),
    {...song("vanoce-purpura","Purpura",3,-1,"F dur","",[3,2,3,2,3,3,3,3,3,2,3,2],[
      m([[65,4],[65,4],[65,4]],[[0,"F"]],"Ti-|še|a",{lyric2:"Snad|je-|nom"}),
      m([[65,4],[64,4],[65,4]],[[4,"E"],[8,"F"]],"o-|chot-|ně",{lyric2:"v pod-|kro-|ví"}),
      m([[69,4],[69,4],[69,4]],[],"pur-|pu-|ra",{lyric2:"bás-|ní-|ci"}),
      m([[69,4],[68,4],[69,4]],[[4,"E"],[8,"F"]],"na|plot-|ně",{lyric2:"blá-|ho-|ví",spell:{1:67}}),
      m([[70,4],[70,8]],[[0,"B♭"]],"vo-|ní,",{lyric2:"pro|ni",slurNext:true}),
      m([[70,4],[72,6],[70,2]],[[0,"B♭"]],"|stá-|le",{lyric2:"|sl-|zy",slurEnd:true}),
      m([[70,4],[69,8]],[[0,"F"]],"vo-|ní,",{lyric2:"ro-|ní,",slurNext:true,slurIndex:1}),
      m([[69,12]],[],"",{slurEnd:true}),
      m([[60,4],[69,4],[69,4]],[[0,"F"]],"nik-|do|si",{lyric2:"hra-|ny|jí"}),
      m([[69,4],[70,4],[69,4]],[[4,"B♭"],[8,"F"]],"ne-|vší-|má,",{lyric2:"od-|zvo-|ní"}),
      m([[65,4],[65,4],[65,4]],[[0,"Dm"]],"jak|ži-|vot",{ending:"1.",endingLine:true}),
      m([[65,4],[67,4],[69,4]],[[0,"G7"]],"mě-|ní|se",{endingLine:true}),
      m([[67,12]],[[0,"C7"]],"v dým.",{endingLine:true,slurNext:true}),
      m([[67,12]],[[0,"Gm7"]],"",{endingLine:true,slurEnd:true,slurNext:true}),
      m([[67,4],[null,4],[null,4]],[[0,"C7"],[8,"Gm7"]],"",{endingLine:true,slurEnd:true}),
      m([[null,12]],[[0,"C7"]],"",{endingLine:true,fullRest:true,repeatEnd:true}),
      m([[67,4],[67,4],[67,4]],[[0,"C7"]],"ram-|pou-|chem",{ending:"2.",endingLine:true}),
      m([[67,4],[69,4],[67,4]],[],"kři-|šťá-|lo-",{endingLine:true}),
      m([[65,12]],[[0,"F"]],"vým.",{endingLine:true}),
      m([[62,12]],[[0,"B♭"]],"",{endingLine:true}),
      m([[65,12]],[[0,"F"]],"",{endingLine:true}),
      m([[null,12]],[[0,"F7"]],"",{endingLine:true,fullRest:true}),
      m([[65,4],[64,4],[65,4]],[[0,"B♭"],[4,"B♭dim"],[8,"B♭"]],"Slun-|ce|se"),
      m([[62,4],[61,4],[62,4]],[[4,"F+"],[8,"B♭"]],"vy-|no-|ří,",{spell:{1:60}}),
      m([[65,4],[64,4],[65,4]],[[4,"B♭dim"],[8,"B♭"]],"hned|však|se"),
      m([[67,4],[65,4],[62,4]],[],"k po-|ho-|ří"),
      m([[60,4],[65,8]],[[0,"F"]],"sklo-|ní,"),
      m([[null,4],[72,4],[71,4]],[[0,"F"],[8,"Fdim"]],"|rych-|le"),
      m([[74,4],[72,8]],[[0,"B♭"],[4,"F"]],"sklo-|ní,",{slurNext:true,slurIndex:1}),
      m([[72,4],[null,4],[null,4]],[],"",{slurEnd:true}),
      m([[74,4],[69,4],[67,4]],[[0,"Dm"]],"a|pak|se"),
      m([[65,4],[67,4],[69,4]],[[4,"A7"],[8,"Dm7"]],"do-|sta-|ví")
    ],[]),incomplete:true,melodyOnly:true}

  ];
}
function vanocniNoty(skladba,row){
  let t=0;const key=(skladba.fifths<0?[11,4,9,2,7,0,5].slice(0,-skladba.fifths):[5,0,7,2,9,4,11].slice(0,skladba.fifths));
  const accidentals=new Map();
  return row.notes.map(([m,d],id)=>{
    const k=({1:"16th",2:"eighth",4:"quarter",6:"quarter",8:"half",12:"half",16:"whole"})[d];
    const n={m,t,d,s:0,v:1,c:"G",k,id,...([6,12].includes(d)?{dot:1}:{})};t+=d;
    if(m===null)return {...n,rest:true};
    const pc=m%12,y=row.spell?.[id]??([1,3,6,8,10].includes(pc)?(skladba.fifths<0?m+1:m-1):m);
    const alt=m-y,prev=accidentals.get(y)??(key.includes(y%12)?Math.sign(skladba.fifths):0);
    accidentals.set(y,alt);return {...n,y,u:y<71,sign:alt===prev?"":({0:"♮",1:"♯","-1":"♭"}[alt]||"")};
  });
}
function vanocniRozlozeni(rows,r,second,ending,slur){
  const pitches=["C","D","E","F","G","A","H"],pcs=[0,2,4,5,7,9,11];
  const relative=y=>4*r-((Math.floor(y/12)-1)*7+pcs.indexOf(y%12)-(4*7+2))*r/2;
  let min=0,max=4*r;
  for(const n of rows.flat()){
    if(n.rest)continue;const y=relative(n.y);
    min=Math.min(min,y-42);max=Math.max(max,y+42);
  }
  if(slur){min-=8;max+=8;}
  const endingY=5,chordY=ending?49:23,top=Math.max(68,chordY+24-min);
  const lyricY=top+max+30,lyric2Y=lyricY+25,height=(second?lyric2Y:lyricY)+13;
  return {top,chordY,lyricY,lyric2Y,height,endingY,min,max};
}
function vytvorVanocniPredlohu(){
  const songs=vanocniRepertoar(),el=(tag,cls="",t="")=>{const n=document.createElement(tag);n.className=cls;n.textContent=t;return n;};
  const box=el("section","vanocni-predloha vanocni-zpevnik"),toolbar=el("div","vanocni-toolbar"),rail=el("div","vanocni-karusel"),count=el("span","vanocni-counter");
  let index=0,lock=null,token=0;
  const btn=(t,fn)=>{const n=el("button","secondary-button",t);n.type="button";n.onclick=fn;return n;};
  const prev=btn("‹",()=>jdi(index-1)),next=btn("›",()=>jdi(index+1)),back=btn("← Zpět",()=>zobrazObrazovku("academy"));
  prev.setAttribute("aria-label","Předchozí koleda");next.setAttribute("aria-label","Další koleda");
  toolbar.append(back,prev,count,next);box.append(toolbar,rail);
  function aktualizuj(){count.textContent=(index+1)+" / "+songs.length+" · "+songs[index].nazev;prev.disabled=index===0;next.disabled=index===songs.length-1;}
  function jdi(i,instant=false){index=Math.max(0,Math.min(songs.length-1,i));rail.scrollTo({left:rail.clientWidth*index,behavior:instant?"instant":"smooth"});aktualizuj();}
  rail.addEventListener("scroll",()=>{if(!rail.clientWidth)return;index=Math.max(0,Math.min(songs.length-1,Math.round(rail.scrollLeft/rail.clientWidth)));aktualizuj();},{passive:true});
  for(const song of songs){
    const page=el("article","vanocni-list"),h=el("h2","",song.nazev);
    page.append(h);let offset=0,fifths=song.fifths;
    for(const size of song.systems){
      const rows=song.rows.slice(offset,offset+size),width=760,r=13,margin=95,units=song.beats*4;
      fifths=rows[0].fifths??fifths;const layout=vanocniRozlozeni(rows.map(row=>vanocniNoty({...song,fifths},row)),r,rows.some(b=>b.lyric2),rows.some(b=>b.endingLine),rows.some(b=>b.slur||b.slurNext));
      const {top,chordY,lyricY,lyric2Y,height,endingY}=layout;
      const score=svg("svg",{viewBox:"0 0 "+width+" "+height,role:"img","aria-label":song.nazev+" · takty "+(offset+1)+" až "+(offset+size)});
      const line=(x1,y1,x2,y2,w=1.1)=>svg("line",{x1,y1,x2,y2,stroke:"#202020","stroke-width":w,"stroke-linecap":"round"});
      const txt=(x,y,t,fs=20,anchor="middle")=>svg("text",{x,y,"font-family":"Georgia, serif","font-size":fs,fill:"#171717","text-anchor":anchor},t);
      const noteY=m=>vyskaNoty(m,"treble",top,r);
      for(let l=0;l<5;l++)score.append(line(4,top+l*r,width-6,top+l*r));
      score.append(txt(23,top+51,"𝄞",63));
      const keyP=fifths<0?[71,76]:[77,72];
      for(let k=0;k<Math.abs(fifths);k++)score.append(txt(45+k*13,noteY(keyP[k])+5,fifths<0?"♭":"♯",23));
      if(offset===0){if(song.beats===4)score.append(txt(78,top+36,"C",30));else score.append(txt(78,top+19,String(song.beats),22),txt(78,top+43,"4",22));}
      // Přidělit více prostoru hustým taktům, text nepřekrývá osnovu.
      const weights=rows.map(b=>Math.max(3.2,b.notes.length*.85)),sum=weights.reduce((a,b)=>a+b,0);let start=margin;
      const slurs=[];
      for(let j=0;j<rows.length;j++){
        const row=rows[j],bw=(width-margin-10)*weights[j]/sum,notes=vanocniNoty({...song,fifths},row);
        const left=start+13+(row.repeatStart?10:0),right=start+bw-11,step=(right-left)/Math.max(units,1),x=t=>left+t*step;
        const heads=[],beamed=new Set((row.beams||[]).flat());
        const words=row.lyric.split("|"),words2=(row.lyric2||"").split("|");
        for(const [k,n] of notes.entries()){
          const cx=x(n.t),cy=n.rest?top+2*r:noteY(n.y),up=n.u!==false,stem=up?cx+7:cx-7,ey=cy+(up?-34:34);
          if(n.rest){if(row.fullRest||n.k==="whole"||n.k==="half"){const full=row.fullRest||n.k==="whole";score.append(svg("rect",{x:cx-8,y:top+(full?r:2*r-5),width:16,height:5,fill:"#171717"}));}else score.append(txt(cx,cy+8,({eighth:"𝄾","16th":"𝄿",quarter:"𝄽"})[n.k]||"𝄽",29));}
          else{
            for(let yy=top-r;yy>=cy-.2;yy-=r)score.append(line(cx-11,yy,cx+11,yy));
            for(let yy=top+5*r;yy<=cy+.2;yy+=r)score.append(line(cx-11,yy,cx+11,yy));
            const hollow=n.k==="half"||n.k==="whole";
            score.append(svg("ellipse",{cx,cy,rx:7.7,ry:4.7,transform:"rotate(-20 "+cx+" "+cy+")",fill:hollow?"white":"#171717",stroke:"#171717","stroke-width":hollow?1.8:0}));
            if(n.sign)score.append(txt(cx-13,cy+6,n.sign,23));
            if(n.dot)score.append(svg("circle",{cx:cx+13,cy:cy-3,r:2.1,fill:"#171717"}));
            if(n.k!=="whole"&&!beamed.has(k)){
              score.append(line(stem,cy,stem,ey,1.8));
              for(let f=0;f<(n.k==="16th"?2:n.k==="eighth"?1:0);f++){const yy=ey+(up?1:-1)*f*6;score.append(svg("path",{d:"M "+stem+" "+yy+" q 14 "+(up?8:-8)+" 7 "+(up?19:-19),fill:"none",stroke:"#171717","stroke-width":2}));}
            }
          }
          heads.push({cx,cy,stem,ey,up,n});
          if(words[k])score.append(txt(cx,lyricY,words[k],19));
          if(words2[k])score.append(txt(cx,lyric2Y,words2[k],19));
        }
        // Tradiční skupiny osmin a šestnáctin.
        for(const group of row.beams||[]){
          const hs=group.map(k=>heads[k]),up=hs[0].up,ey=up?Math.min(...hs.map(h=>h.cy))-32:Math.max(...hs.map(h=>h.cy))+32,stems=hs.map(h=>h.cx+(up?7:-7));
          hs.forEach((h,k)=>score.append(line(stems[k],h.cy,stems[k],ey,1.8)));
          score.append(line(stems[0],ey,stems.at(-1),ey,4));
          if(hs.every(h=>h.n.k==="16th"))score.append(line(stems[0],ey+(up?6:-6),stems.at(-1),ey+(up?6:-6),4));
        }
        for(const [tick,ch] of row.chords)score.append(txt(x(tick),chordY,ch,21));
        if(row.endingLine){score.append(line(start+2,endingY,start+bw,endingY));if(row.ending){score.append(line(start+2,endingY,start+2,endingY+12));score.append(txt(start+10,endingY+16,row.ending,17,"start"));}}
        if(row.slur){const [a,b]=row.slur.map(k=>heads[k]);score.append(svg("path",{d:"M "+a.cx+" "+(a.cy+9)+" Q "+((a.cx+b.cx)/2)+" "+(Math.max(a.cy,b.cy)+25)+" "+b.cx+" "+(b.cy+9),fill:"none",stroke:"#171717","stroke-width":1.5}));}
        if(row.slurNext)slurs.push({a:heads[row.slurIndex??0],end:j+1});
        for(const q of slurs.filter(q=>q.end===j)){const a=q.a,b=heads[0],dy=Math.abs(a.cy-b.cy)<2?12:-12;score.append(svg("path",{d:"M "+(a.cx+7)+" "+(a.cy+dy)+" Q "+((a.cx+b.cx)/2)+" "+((a.cy+b.cy)/2+dy*2.7)+" "+(b.cx-7)+" "+(b.cy+dy),fill:"none",stroke:"#171717","stroke-width":1.5}));}
        const end=start+bw;score.append(line(end,top,end,top+4*r,1.3));
        if(row.repeatStart){score.append(line(start,top,start,top+4*r,3),line(start+5,top,start+5,top+4*r));for(const yy of [top+1.5*r,top+2.5*r])score.append(svg("circle",{cx:start+10,cy:yy,r:2,fill:"#171717"}));}
        if(row.repeatEnd){score.append(line(end-5,top,end-5,top+4*r,1.2),line(end,top,end,top+4*r,3));for(const yy of [top+1.5*r,top+2.5*r])score.append(svg("circle",{cx:end-10,cy:yy,r:2,fill:"#171717"}));}
        if(offset+j===song.rows.length-1&&!song.incomplete)score.append(line(end-5,top,end-5,top+4*r),line(end,top,end,top+4*r,4));
        start=end;
      }
      page.append(score);offset+=size;
    }
    const verses=el("div","vanocni-sloky");
    song.sloky.forEach((v,i)=>verses.append(el("p","",(i+2)+". "+v)));
    page.append(verses);if(song.incomplete)page.append(el("p","vanocni-neuplna","Pokračování na další stránce předlohy chybí. Zobrazena je melodie z dodané první strany."));rail.append(page);
  }
  box.ukonciStudovnu=()=>{token++;lock?.release?.();lock=null;};
  box.zpetZeTreninku=()=>false;
  box.obnovRozmerySkladby=()=>{rail.scrollTo({left:rail.clientWidth*index,behavior:"instant"});};
  box.pripravZvukSkladby=()=>{jdi(0,true);const t=++token;if(typeof navigator!=="undefined"&&navigator.wakeLock?.request&&!lock)navigator.wakeLock.request("screen").then(l=>{if(t!==token)l.release();else lock=l;}).catch(()=>{});};
  aktualizuj();return box;
}
function pridejVanocniKarty(cil){
  const card=prvekAkademie("button","academy-chapter-toggle song-card");card.type="button";
  const label=prvekAkademie("span","academy-chapter-label");label.append(prvekAkademie("strong","","🎄 Vánoční koledy"),prvekAkademie("span","","Zpěvník · "+vanocniRepertoar().length+" koled · listování prstem"));
  card.append(prvekAkademie("span","academy-chapter-symbol","♫"),label,prvekAkademie("span","academy-chapter-chevron","›"));
  card.addEventListener("click",()=>{zobrazObrazovku("scales","vanoce-zpevnik");if(typeof window!=="undefined"&&window.innerWidth>window.innerHeight&&typeof nastavOrientaci==="function")void nastavOrientaci("portrait",true);});cil.append(card);
}
function mobilniRepertoar(){
  return [
    {id:"mobile-minuet",title:"C. Petzold · Menuet G dur",nazev:"C. Petzold – Menuet G dur",fifths:1,obtiznost:2,data:()=>mobilniMenuetDveOsnovy()},
    {id:"mobile-minor",title:"C. Petzold · Menuet g moll",nazev:"C. Petzold – Menuet g moll",fifths:-2,obtiznost:3,data:()=>mobilniAranz([[[83,82,4],[81,81,4],[79,79,4]],[[81,81,4],[74,74,4],[74,74,4]],[[79,79,4],[67,67,2],[69,69,2],[71,70,2],[72,72,2]],[[74,74,12]],[[76,75,4],[77,77,2],[76,75,2],[74,74,2],[72,72,2]],[[77,77,4],[79,79,2],[77,77,2],[76,75,2],[74,74,2]],[[76,75,4],[77,77,2],[76,75,2],[74,74,2],[76,75,2]],[[69,69,12]],[[83,82,4],[81,81,4],[79,79,4]],[[81,81,4],[74,74,4],[74,74,4]],[[79,79,4],[67,67,2],[69,69,2],[71,70,2],[72,72,2]],[[74,74,12]],[[77,77,4],[77,77,2],[76,75,2],[74,73,2],[72,72,2]],[[74,74,4],[76,75,2],[74,74,2],[72,72,2],[71,70,2]],[[74,74,4],[79,79,4],[72,72,4]],[[71,70,12]],[[74,74,4],[71,70,2],[72,72,2],[74,74,2],[76,76,2]],[[77,77,4],[79,79,4],[81,81,4]],[[83,82,4],[79,79,2],[81,81,2],[83,83,2],[79,79,2]],[[81,81,4],[79,79,2],[81,81,2],[77,77,4]],[[69,69,2],[71,70,2],[72,72,2],[74,74,2],[76,75,2],[77,77,2]],[[76,75,4],[74,74,4],[72,72,4]],[[77,77,4],[71,70,4],[69,69,4]],[[71,70,12]],[[67,67,4],[62,62,2],[60,60,2],[62,62,4]],[[67,67,4],[64,63,2],[62,62,2],[64,63,4]],[[67,67,2],[74,74,2],[65,66,2],[72,72,2],[67,67,2],[71,70,2]],[[69,69,12]],[[62,62,2],[64,64,2],[65,66,2],[67,67,2],[69,69,2],[71,70,2]],[[72,72,4],[71,70,4],[69,69,4]],[[71,70,2],[72,72,1],[74,74,1],[67,67,4],[65,66,4]],[[67,67,12]]],[7,5,3,2,7,10,9,2,7,5,3,2,11,0,10,10,10,9,7,5,9,7,2,10,11,0,10,2,2,3,10,7],-2)},
    {id:"mobile-greensleeves",title:"Trad. · Greensleeves",nazev:"Tradiční – Greensleeves",fifths:0,obtiznost:2,data:()=>mobilniAranz([[[69,69,4]],[[72,72,8],[74,74,4]],[[76,76,6],[77,77,2],[76,76,4]],[[74,74,8],[71,71,4]],[[67,67,6],[69,69,2],[71,71,4]],[[72,72,8],[69,69,4]],[[69,69,6],[67,67,2],[69,69,4]],[[71,71,8],[67,67,4]],[[64,64,8],[69,69,4]],[[72,72,8],[74,74,4]],[[76,76,6],[77,77,2],[76,76,4]],[[74,74,8],[71,71,4]],[[67,67,6],[69,69,2],[71,71,4]],[[72,72,6],[71,71,2],[69,69,4]],[[67,67,6],[64,64,2],[67,67,4]],[[69,69,12]],[[69,69,12]],[[79,79,12]],[[79,79,6],[77,78,2],[76,76,4]],[[74,74,8],[71,71,4]],[[67,67,6],[69,69,2],[71,71,4]],[[72,72,8],[69,69,4]],[[69,69,6],[67,67,2],[69,69,4]],[[71,71,8],[67,67,4]],[[64,64,12]],[[79,79,12]],[[79,79,6],[77,78,2],[76,76,4]],[[74,74,8],[71,71,4]],[[67,67,6],[69,69,2],[71,71,4]],[[72,72,6],[71,71,2],[69,69,4]],[[67,67,6],[64,64,2],[67,67,4]],[[69,69,12]],[[69,69,8]]],[9,9,0,7,7,5,5,4,4,9,0,7,7,5,4,9,9,0,0,7,7,5,5,4,4,0,0,7,7,5,4,9,9],0)},
    {...{"id":"mobile-amazing-grace","title":"Trad. · Amazing Grace","nazev":"Tradiční – Amazing Grace","fifths":0,"obtiznost":1},data:()=>mobilniAranz([[[67,67,4]],[[72,72,8],[76,76,2],[72,72,2]],[[76,76,8],[74,74,4]],[[72,72,8],[69,69,4]],[[67,67,8],[67,67,4]],[[72,72,8],[76,76,2],[72,72,2]],[[76,76,8],[74,74,4]],[[79,79,12]],[[79,79,8],[76,76,4]],[[79,79,6],[76,76,2],[79,79,2],[76,76,2]],[[72,72,8],[67,67,4]],[[69,69,6],[72,72,2],[72,72,2],[69,69,2]],[[67,67,8],[67,67,4]],[[72,72,8],[76,76,2],[72,72,2]],[[76,76,8],[74,74,4]],[[72,72,12]]],[7,0,0,5,0,0,7,7,0,0,0,5,0,9,7,0],0)},
    {...{"id":"mobile-scarborough","title":"Trad. · Scarborough Fair","nazev":"Tradiční – Scarborough Fair","fifths":0,"obtiznost":2},data:()=>mobilniAranz([[[69,69,8],[69,69,4]],[[76,76,8],[76,76,4]],[[71,71,4],[72,72,4],[71,71,4]],[[69,69,12]],[[69,69,4],[76,76,4],[79,79,4]],[[81,81,8],[79,79,4]],[[76,76,4],[77,78,4],[74,74,4]],[[76,76,12]],[[76,76,8],[81,81,4]],[[81,81,8],[81,81,4]],[[79,79,8],[76,76,4]],[[76,76,4],[74,74,4],[72,72,4]],[[71,71,4],[67,67,8]],[[67,67,12]],[[69,69,8],[76,76,4]],[[74,74,8],[72,72,4]],[[71,71,4],[69,69,4],[67,67,4]],[[69,69,12]]],[9,9,7,9,9,9,2,4,9,9,7,0,7,7,9,5,7,9],0)}
  ];
}
function mobilniAranz(bars,basy,fifths){
  let id=0;
  const typ=d=>({1:"16th",2:"eighth",3:"eighth",4:"quarter",6:"quarter",8:"half",12:"half"})[d];
  const note=(y,m,t,d,s)=>({y,m,t,d,s,v:s+1,c:s?"F":"G",k:typ(d),u:s?y<50:y<71,id:id++,play:d,...([3,6,12].includes(d)?{dot:1}:{})});
  return bars.map((bar,i)=>{
    const notes=[];let t=i===0&&bar.reduce((a,n)=>a+n[2],0)<12?12-bar.reduce((a,n)=>a+n[2],0):0;
    for(const [yy,mm,d] of bar){const y=yy-12,m=mm-12;notes.push(note(y,m,t,d,m<60?1:0));t+=d;}
    const first=notes[0];
    if(first.s===0){const m=48+basy[i],y=m%12===3?m+1:m%12===10?m+1:m%12===6?m-1:m;notes.push(note(y,m,first.t,Math.min(4,first.d),1));}
    for(const staff of [0,1]){
      const played=notes.filter(n=>n.s===staff).sort((a,b)=>a.t-b.t);
      let cursor=0;
      const rest=(t,end)=>{
        if(t===0&&end===12){notes.push({t:0,d:12,s:staff,v:staff+1,c:staff?"F":"G",k:"whole",rest:true});return;}
        while(t<end){const d=[8,4,2,1].find(d=>d<=end-t&&t%d===0)||1;notes.push({t,d,s:staff,v:staff+1,c:staff?"F":"G",k:typ(d),rest:true});t+=d;}
      };
      for(const n of played){if(n.t>cursor)rest(cursor,n.t);cursor=n.t+n.d;}
      if(cursor<12)rest(cursor,12);
    }
    notes.sort((a,b)=>a.t-b.t||a.s-b.s);
    const events=[];
    for(const n of notes){if(n.rest)continue;let e=events.at(-1);if(!e||e.t!==n.t){e={t:n.t,notes:[]};events.push(e);}e.notes.push({m:n.m,d:n.play,id:n.id});}
    return {notes,events,dirs:[],fifths};
  });
}
function vykresliSeznamLekci(volby={}) {
  const seznam=ui.academyLessons, posun=seznam.scrollTop||0;
  const detail=ui.academyCards;
  const naSirku=Boolean(detail&&typeof window!=="undefined"&&window.matchMedia("(orientation: landscape)").matches);
  const posunDetailu=detail?.scrollTop||0;
  seznam.replaceChildren();
  if(detail){detail.replaceChildren();detail.hidden=!naSirku;}
  const cilKaret=naSirku?detail:seznam;
  const model=modelAkademie(),vetev=model.find(v=>v.id===vetevAkademie)||model[0];
  const slabe=LEKCE.map((_,i)=>(typeof slabinaLekce==="function"?slabinaLekce(i):slabeNotyTrenera(i).length)?i:-1).filter(i=>i>=0);
  const pocty=v=>{const ids=polozkyAkademie(v).filter(p=>Number.isInteger(p.id)).map(p=>p.id);return [ids.filter(i=>postupAkademie.zkousky[i]===2).length,ids.length];};
  for(const b of document.querySelectorAll("button[data-academy-branch]")){
    const v=model.find(v=>v.id===b.dataset.academyBranch),[hotovo,celkem]=pocty(v);
    b.setAttribute("aria-pressed",String(filtrLekci==="all"&&v.id===vetev.id));
    const pocet=b.querySelector("small");if(pocet)pocet.textContent=v.id==="songs"?((typeof midiVstup!=="undefined"&&midiVstup&&midiVstup.state!=="disconnected")?((2+(typeof vanocniRepertoar==="function"?vanocniRepertoar().length:0))+" skladeb"):(typeof mobilniRepertoar==="function"?(mobilniRepertoar().length+(typeof vanocniRepertoar==="function"?vanocniRepertoar().length:0))+" skladeb":"1 melodie")):hotovo+" / "+celkem+" lekcí"+(v.id==="extra"?" + studovny":"");
    const progress=b.querySelector("progress");if(progress){progress.max=celkem||1;progress.value=hotovo;}
  }
  for(const b of document.querySelectorAll("button[data-lesson-filter]"))b.setAttribute("aria-pressed",String(b.dataset.lessonFilter===filtrLekci));
  const hlavicka=prvekAkademie("div","academy-path-heading");
  const titulek=prvekAkademie("div","academy-path-heading-text");
  const title=filtrLekci==="favorites"?"Uložené lekce":filtrLekci==="weak"?"Slabiny":vetev.nazev;
  const popis=filtrLekci==="favorites"?"Lekce označené hvězdičkou":filtrLekci==="weak"?"Co doporučuje trenér zopakovat":vetev.popis;
  titulek.append(prvekAkademie("h2","",title),prvekAkademie("p","",popis));hlavicka.append(titulek);
  if(filtrLekci==="all"&&vetev.id!=="songs"){const [a,b]=pocty(vetev);hlavicka.append(prvekAkademie("span","academy-path-count",a+" / "+b));}
  seznam.append(hlavicka);
  if(filtrLekci!=="all"){
    const ids=model.flatMap(v=>polozkyAkademie(v)).filter(p=>Number.isInteger(p.id)&&odpovidaFiltruLekce(p.id,filtrLekci,navigaceAkademie.oblibene,slabe)).map(p=>p.id);
    if(ids.length)cilKaret.append(vytvorObsahKapitoly({},ids,false));
    else cilKaret.append(prvekAkademie("p","academy-empty",filtrLekci==="favorites"?"Zatím nemáš uložené lekce. Ulož si je hvězdičkou.":"Trenér zatím nemá doporučení k opakování."));
    seznam.scrollTop=posun;if(naSirku)detail.scrollTop=volby.resetDetail?0:posunDetailu;return;
  }
  if(vetev.id==="songs"){
    if(!(typeof midiVstup!=="undefined"&&midiVstup&&midiVstup.state!=="disconnected")){
      const skladby=typeof mobilniRepertoar==="function"?mobilniRepertoar():[{id:"mobile-minuet",nazev:"C. Petzold – Menuet G dur",obtiznost:2}];
      for(const skladba of skladby){
        const card=prvekAkademie("button","academy-chapter-toggle song-card");card.type="button";card.append(prvekAkademie("span","academy-chapter-symbol","♫"));
        const label=prvekAkademie("span","academy-chapter-label");label.append(prvekAkademie("strong","",skladba.nazev),prvekAkademie("span","","Dotyková úprava · oba klíče · 2 oktávy"));
        const obtiznost=({1:"Lehká",2:"Střední",3:"Těžší"})[skladba.obtiznost]||"Střední";
        card.append(label,prvekAkademie("span","academy-chapter-right song-difficulty",obtiznost),prvekAkademie("span","academy-chapter-chevron","›"));
        card.addEventListener("click",()=>zobrazObrazovku("scales",skladba.id));cilKaret.append(card);
      }
      if(typeof pridejVanocniKarty==="function")pridejVanocniKarty(cilKaret);
      return;
    }
    const b=prvekAkademie("button","academy-chapter-toggle song-card");
    b.type="button";b.append(prvekAkademie("span","academy-chapter-symbol","♫"));
    const popis=prvekAkademie("span","academy-chapter-label");
    popis.append(prvekAkademie("strong","","J. S. Bach – Preludium C dur"),prvekAkademie("span","","BWV 846 · celá skladba · 35 taktů"));
    b.append(popis,prvekAkademie("span","academy-chapter-right song-difficulty","Střední"),prvekAkademie("span","academy-chapter-chevron","›"));
    b.addEventListener("click",()=>zobrazObrazovku("scales","bach-prelude"));
    cilKaret.append(b);
    const moon=prvekAkademie("button","academy-chapter-toggle song-card");moon.type="button";moon.append(prvekAkademie("span","academy-chapter-symbol","♫"));
    const mp=prvekAkademie("span","academy-chapter-label");mp.append(prvekAkademie("strong","","L. van Beethoven – Měsíční svit"),prvekAkademie("span","","Op. 27 č. 2 · I. Adagio sostenuto · 69 taktů"));moon.append(mp,prvekAkademie("span","academy-chapter-right song-difficulty","Těžší"),prvekAkademie("span","academy-chapter-chevron","›"));moon.addEventListener("click",()=>zobrazObrazovku("scales","moonlight"));cilKaret.append(moon);
    if(typeof pridejVanocniKarty==="function")pridejVanocniKarty(cilKaret);
    return;
  }
  if(vetev.id==="extra"&&typeof LubaTvorba!=="undefined"){
    const card=prvekAkademie("button","academy-chapter-toggle diktat-academy-card");card.type="button";const label=prvekAkademie("span","academy-chapter-label");const souhrn=LubaTvorba.souhrnDiktatu();label.append(prvekAkademie("strong","","Hudební diktát"),prvekAkademie("span","","Poslech a zápis melodie · "+souhrn.urovne+" úrovní"));card.append(prvekAkademie("span","academy-chapter-symbol","♫"),label,prvekAkademie("span","academy-chapter-right",souhrn.hotovo+"/"+souhrn.celkem),prvekAkademie("span","academy-chapter-chevron","›"));card.addEventListener("click",()=>zobrazObrazovku("composer","diktat"));seznam.append(card);
  }
  if(otevrenaKapitola&&!vetev.kapitoly.some(k=>k.id===otevrenaKapitola)){
    otevrenaKapitola=vetev.kapitoly.find(k=>k.lekce.includes(vybranaLekce))?.id||null;
  }
  let kotva=null, vybranaKapitola=null;
  for(const [poradi,k] of vetev.kapitoly.entries()){
    const rozbalena=!k.studovna&&!k.intro&&otevrenaKapitola===k.id;
    const hotovych=k.lekce.filter(i=>postupAkademie.zkousky[i]===2).length;
    const hotova=k.lekce.length>0&&hotovych===k.lekce.length;
    const sekce=prvekAkademie("section","academy-chapter"+(rozbalena?" is-open":"")+(hotova?" is-done":""));
    const nadpis=prvekAkademie("button","academy-chapter-toggle");nadpis.type="button";
    if(volby.kapitola===k.id)kotva=nadpis;
    if(rozbalena)vybranaKapitola=k;
    if(k.intro)nadpis.setAttribute("aria-label",typeof zakladyPovinne==="function"&&zakladyPovinne()?"Začít lekci 0":"Zopakovat lekci 0");
    if(!k.studovna&&!k.intro){nadpis.setAttribute("aria-expanded",String(rozbalena));nadpis.setAttribute("aria-controls","academy-chapter-"+k.id);}
    const ikona=prvekAkademie("span","academy-chapter-symbol",hotova?"✓":k.intro?"♫":k.studovna?({stupnice:"↗",akordy:"♬",vyraz:"𝆑"}[k.id]||"♫"):rozbalena?"●":"○");
    const leva=prvekAkademie("span","academy-chapter-label");
    const n=k.intro?0:k.studovna?cisloAkademie(k.id):poradi;
    leva.append(prvekAkademie("strong","",(k.intro||vetev.id==="basic"?n+". ":"")+k.nazev),prvekAkademie("span","",k.popis));
    const stav=k.intro?(typeof zakladyPovinne==="function"&&zakladyPovinne()?"Začít":"Zopakovat"):k.studovna?"Výuka":hotovych+"/"+k.lekce.length+(hotova?" ✓":"");
    nadpis.append(ikona,leva,prvekAkademie("span","academy-chapter-right",stav),prvekAkademie("span","academy-chapter-chevron",k.studovna||k.intro?"›":rozbalena?"⌃":"⌄"));
    nadpis.addEventListener("click",()=>{
      if(k.intro){otevriZaklady();return;}
      if(k.studovna){zobrazObrazovku("scales",k.id);return;}
      // Zachováme polohu právě stisknutého nadpisu, ne starou výšku seznamu.
      const y=nadpis.getBoundingClientRect?.().top;
      otevrenaKapitola=rozbalena?null:k.id;navigaceAkademie.otevrenaKapitola=otevrenaKapitola;ulozNavigaciAkademie();
      vykresliSeznamLekci({kapitola:k.id,y,resetDetail:true});
    });
    sekce.append(nadpis);
    if(!k.studovna&&!k.intro){
      const obsah=vytvorObsahKapitoly(k,rozbalena?k.lekce:[],false);
      obsah.id="academy-chapter-"+k.id;obsah.hidden = !rozbalena;
      if(naSirku&&rozbalena){
        const nadpisDetailu=prvekAkademie("div","academy-selected-heading");
        nadpisDetailu.append(prvekAkademie("strong","",k.nazev),prvekAkademie("span","",hotovych+" / "+k.lekce.length+" lekcí"));
        detail.append(nadpisDetailu,obsah);
      }else sekce.append(obsah);
    }
    seznam.append(sekce);
  }
  if(naSirku&&!vybranaKapitola)detail.append(prvekAkademie("p","academy-empty","Vyber kapitolu vlevo a zobrazí se její lekce."));
  if(kotva&&Number.isFinite(volby.y)&&kotva.getBoundingClientRect){
    seznam.scrollTop+=kotva.getBoundingClientRect().top-volby.y;
    // Při sbalení může být nový seznam kratší; prohlížeč posun omezí.
  }else seznam.scrollTop=posun;
  if(naSirku)detail.scrollTop=volby.resetDetail?0:posunDetailu;
}

function vykresliAkademii() {
  vykresliSeznamLekci();
  const hotovych = postupAkademie.zkousky.filter((p,i) => p === 2 && !LEKCE[i]?.nepovinna).length;
  ui.academyOverview.textContent = `${hotovych} / ${LEKCE.filter(l=>!l.nepovinna).length} ${LEKCE.some(l=>l.nepovinna)?"hlavních":"lekcí"}`;
  ui.academyOverview.title="Hlavní výuka; Bonusové výzvy mají vlastní počítadlo.";
  ui.academyLessonTitle.textContent = `Lekce ${typeof cisloAkademie==="function"?cisloAkademie(vybranaLekce):vybranaLekce+1}: ${LEKCE[vybranaLekce].nazev}`;
  ui.lessonLandscapeTitle.textContent = ui.academyLessonTitle.textContent;
  if(ui.lessonHeaderTitle){ui.lessonHeaderTitle.textContent=ui.academyLessonTitle.textContent;ui.lessonHeaderTitle.title=ui.academyLessonTitle.textContent;}
  ui.academyMastered.textContent = postupAkademie.zkousky[vybranaLekce] === 2
    ? "✓ Lekce zvládnuta — můžeš se k ní kdykoli vrátit"
    : `Bezchybné zkoušky: ${postupAkademie.zkousky[vybranaLekce]} / 2`;
  ui.lessonMasteryCompact.textContent = postupAkademie.zkousky[vybranaLekce] === 2
    ? "✓ Lekce zvládnuta"
    : `Bezchybné zkoušky: ${postupAkademie.zkousky[vybranaLekce]} / 2`;
  if(ui.lessonExam)ui.lessonExam.textContent="Zkouška 🎓";
  ui.lessonPractice.textContent = postupAkademie.zkousky[vybranaLekce] === 2 ? "Procvičit znovu 🎹" : "Procvičovat 🎹";
  vykresliTempoVyukyDelek();
  if (typeof vykresliKrokMelodie === "function") vykresliKrokMelodie();
  if (typeof vykresliProfilUcitel === "function") vykresliProfilUcitel();
  if (vybranaLekce === 28 && typeof melodieKrok !== "undefined") ui.lessonPractice.textContent = melodieKrok === "read" ? "1. Čtení v klidu 🎹" : melodieKrok === "onset" ? "2. Tóny a rytmus 🎹" : "3. Rytmus a délky 🎹";
  if(typeof jeLekcePomlk==="function" && jeLekcePomlk()&&!(typeof jeZaverecnyRytmus==="function"&&jeZaverecnyRytmus()))ui.lessonPractice.textContent=`${pomlkyKrok+1}. ${((typeof jednotkaKratkychPomlk==="function"?jednotkaKratkychPomlk():1)===.25?(typeof kratkePomlkyNazvy==="function"?kratkePomlkyNazvy():["Osminové pomlky","Krátké pomlky","Nápověda na rozjezd","Bez nápovědy"]):["Čtvrťové pomlky","Všechny pomlky","Nápověda na rozjezd","Bez nápovědy"])[pomlkyKrok]} 🎹`;
  vykresliTrenera();
  if(typeof vykresliBonus==="function")vykresliBonus();
  if(typeof vykresliUvodAkordu==="function")vykresliUvodAkordu();
  if(typeof vykresliUvodDvojic==="function")vykresliUvodDvojic();
  if(typeof aktualizujNastaveniLekce==="function")aktualizujNastaveniLekce();
}

// Samostatná studovna: bez zkoušek, bez změny uloženého pokroku Akademie.
function toninyStudovny(moll=false){
  return moll?["a","e","h","fis","cis","gis","dis","ais","d","g","c","f","b","es","as"]:
    ["C","G","D","A","E","H","Fis","Cis","F","B","Es","As","Des","Ges","Ces"];
}
function modelStupnice(tonina,druh="dur",dolu=false){
  const zaklady=[60,62,64,65,67,69,71],pismena=["C","D","E","F","G","A","H"];
  const t=tonina.toLowerCase(),j=t==="b"?6:pismena.indexOf(t[0].toUpperCase());
  if(j<0)return [];
  const z=t==="b"||t==="as"||t.endsWith("es")?-1:t.endsWith("is")?1:0;
  // Ces, Ges atd. mají běžnou českou diatonickou výšku.
  const vzor=druh==="dur"?[0,2,4,5,7,9,11,12]:druh==="harmonicka"?[0,2,3,5,7,8,11,12]:druh==="melodicka"&&!dolu?[0,2,3,5,7,9,11,12]:[0,2,3,5,7,8,10,12];
  const a=vzor.map((p,i)=>{
    const stupen=j+i,b=zaklady[stupen%7]+12*Math.floor(stupen/7),midi=zaklady[j]+z+p,d=midi-b;
    const k=pismena[stupen%7];
    const nazev=d===0?k:d===1?k+"is":d===2?k+"isis":d===-2?k+"eses":({E:"Es",A:"As",H:"B"}[k]||k+"es");
    return {midi,zaklad:b,znak:d===1?"♯":d===-1?"♭":d===2?"𝄪":d===-2?"𝄫":null,nazev};
  });
  return dolu?a.reverse():a;
}
// Pevný rozsah C4–H5, 14 bílých kláves jako v širokém běžném tréninku.
// Ces (MIDI 59) se učí o oktávu výše, aby se vešel bez změny klaviatury.
function stupniceProKlaviaturu(a){
  const posun=a.some(n=>n.midi<60)?12:0;
  return a.map(n=>({...n,midi:n.midi+posun,zaklad:n.zaklad+posun}));
}
function rozlozeniOsnovyStupnic(sirka,vyska){
  // Rezerva pro všechny tóniny: C4 až C6 (včetně pomocných linek).
  // Využijeme skutečnou šířku bez letterbox škálování původního 640×160.
  const r=Math.max(7,Math.min(17,(vyska-24)/9));
  const top=(vyska-2*r)/2-4;
  const leva=Math.min(100,Math.max(58,sirka*.12)),prava=sirka-15;
  return {r,top,leva,prava,krok:(prava-leva)/8,popisek:Math.min(vyska-5,top+5*r+16)};
}
// Výjimka pro stupnice: na výšku skutečný rozsah od tóniky k oktávě.
// U černé tóniky ponecháme sousední bílé klávesy, aby černé neležely
// mimo klaviaturu. Na šířku zůstává dosavadní rozsah dvou oktáv.
function rozsahKlaviaturyStupnic(sirka,vyska,noty=[]){
  const kompaktni=vyska>=sirka;
  if(!kompaktni)return {od:60,konec:83,bilych:14,kompaktni};
  const bila=m=>[0,2,4,5,7,9,11].includes((m%12+12)%12);
  let od=noty.length?Math.min(...noty.map(n=>n.midi)):60;
  let konec=noty.length?Math.max(...noty.map(n=>n.midi)):72;
  while(!bila(od))od--;
  while(!bila(konec))konec++;
  let bilych=0;for(let m=od;m<=konec;m++)if(bila(m))bilych++;
  return {od,konec,bilych,kompaktni};
}
function jeSoustredeniStupnic(sirka,vyska){
  return sirka>=560&&sirka>vyska&&vyska<=650;
}
// Na výšku stejná svislá geometrie jako v běžném jednoosnovovém
// cvičení (HORE=64, výchozí viewBox výšky 215, rozteč 17).
function rozlozeniOsnovyStupnicNaVysku(sirka,vyska){
  const r=Math.max(7,Math.min(17,(vyska-24)/9));
  const top=Math.max(24,64-Math.round((215-vyska)/2));
  const leva=Math.min(100,Math.max(66,sirka*.12)),prava=sirka-15;
  return {r,top,leva,prava,krok:(prava-leva)/8,popisek:Math.min(vyska-5,top+5*r+16),nadpis:Math.max(18,top-5*r-8)};
}
// Předznamenání je společné pro všechny tři druhy moll téže tóniny.
function predznamenaniStupnice(tonina,druh){
  const dur=["C","G","D","A","E","H","Fis","Cis","F","B","Es","As","Des","Ges","Ces"];
  const moll=["a","e","h","fis","cis","gis","dis","ais","d","g","c","f","b","es","as"];
  const i=(druh==="dur"?dur:moll).indexOf(tonina);
  const pocet=i<0?0:i<8?i:-(i-7);
  const poradi=pocet<0?[71,76,69,74,67,72,65]:[77,72,79,74,69,76,71];
  return poradi.slice(0,Math.abs(pocet)).map(midi=>({midi,znak:pocet<0?"♭":"♯"}));
}
function zapisNotyStupnice(n,predznamenani){
  const znak=predznamenani.find(p=>p.midi%12===n.zaklad%12)?.znak||null;
  return {...n,znak:n.znak===znak?null:n.znak||"♮"};
}
function geometriePredznamenaniStupnice(sirka,r,leva,prava,pocet){
  const krokZnaku=Math.min(11,Math.max(7,r*.65));
  const zacatek=Math.max(43,8+r*2.7);
  const zacatekNot=Math.max(leva,zacatek+pocet*krokZnaku+10);
  return {zacatek,krokZnaku,leva:zacatekNot,krok:(prava-zacatekNot)/8};
}
// Portrait: zachovat čitelnou výšku klíče a not, šetřit jen vodorovný prostor.
function geometrieStupniceNaVysku(sirka,r,pocet){
  const zacatek=Math.max(43,5+r*2.9),krokZnaku=Math.min(8.5,Math.max(6.5,r*.5));
  const prava=sirka-2;
  const leva=Math.max(56,pocet?zacatek+(pocet-1)*krokZnaku+13:zacatek);
  return {zacatek,krokZnaku,leva,prava,krok:(prava-leva)/8};
}
// Trénink využívá celou šířku. Předznamenání začíná až za skutečným
// pravým okrajem glyfu klíče, nikoli uvnitř něj.
function geometrieTreninkuStupnic(sirka,r,pocet,puvodni,pravyOkrajKlice){
  const prava=sirka-1;
  const zacatek=Math.max(puvodni.zacatek,pravyOkrajKlice+Math.max(9,r*.65));
  const krokZnaku=puvodni.krokZnaku;
  const leva=Math.max(puvodni.leva,pocet?zacatek+(pocet-1)*krokZnaku+13:pravyOkrajKlice+12);
  return {zacatek,krokZnaku,leva,prava,krok:(prava-leva)/8};
}
function vykresliPredznamenaniStupnice(score,predznamenani,g,top,r){
  for(const [i,p] of predznamenani.entries()){
    score.append(svg("text",{x:g.zacatek+i*g.krokZnaku,y:vyskaNoty(p.midi,"treble",top,r)+r*.28,"font-size":Math.min(23,r*1.35),"font-family":"Noto Music, Segoe UI Symbol, serif","text-anchor":"middle",fill:"#eaf9fb",class:"scale-key-signature"},p.znak));
  }
}
// Doporučený jedno-oktávový prstoklad pravé ruky. Enharmonické
// tóniny mají stejnou klaviaturu. Zdroj hlavních vzorů: UWF Piano
// Proficiency Requirements, Scale Fingering Chart, a běžné školní prstoklady.
function prstokladStupnice(tonina,druh,dolu=false){
  const dur={C:"12312345",G:"12312345",D:"12312345",A:"12312345",E:"12312345",H:"12312345",Ces:"12312345",F:"12341234",Fis:"23412312",Ges:"23412312",Cis:"23123412",Des:"23123412",B:"41231234",Es:"31234123",As:"34123123"};
  const moll={a:"12312345",e:"12312345",h:"12312345",d:"12312345",g:"12312345",c:"12312345",f:"12341234",fis:"34123123",cis:"34123123",gis:"34123123",as:"34123123",dis:"31234123",es:"31234123",ais:"41231234",b:"41231234"};
  let vzor=druh==="dur"?dur[tonina]:moll[tonina];
  if(druh==="melodicka"&&!dolu&&(tonina==="cis"||tonina==="fis"))vzor="23123412";
  if(!vzor)return [];
  const prsty=Array.from(vzor,Number);
  return dolu?prsty.reverse():prsty;
}
// Popisky nesmí zasahovat do hlaviček ani dolů mířících stonků.
// V landscape posouváme notový systém vzhůru, ale neměníme rozteč linek.
function rozlozeniPopiskuStupnic(top,r,vyska,puvodniPopisek,naVysku,ys){
  const spodek=Math.max(top+4*r,...ys.map(y=>y>=top+2*r?y+8:y+4+Math.max(34,r*2.9)));
  const cil=Math.max(puvodniPopisek+3,spodek+14);
  const posun=Math.max(naVysku?0:3,cil-(vyska-(naVysku?20:5)));
  return {top:top-posun,popisek:cil-posun,prstoklad:cil-posun+(naVysku?14:0),posun};
}
function vykladEnharmonie(noty){
  const nazvy=["C","Cis","D","Dis","E","F","Fis","G","Gis","A","B","H"];
  const alternativy={Cis:"Des",Dis:"Es",Fis:"Ges",Gis:"As",B:"Ais"};
  const dvojice=[...new Set(noty.map(n=>{
    const bezny=nazvy[(n.midi%12+12)%12];
    const jiny=n.nazev===bezny?alternativy[bezny]:bezny;
    return jiny&&jiny!==n.nazev?n.nazev+" = "+jiny:null;
  }).filter(Boolean))];
  return "Enharmonická záměna: dva různě zapsané tóny mohou na pianu znít stejně a používají stejnou klávesu. Například Ces = H a Eis = F. "+(dvojice.length?"V tomto zápisu: "+dvojice.join(", ")+". ":"")+"Název tónu určuje jeho místo ve stupnici nebo akordu, ne pouze klávesa.";
}
function vykladObratuAkordu(zaklad,obrat){
  const jmena=zaklad.map(n=>n.nazev);
  const polohy=[jmena,[jmena[1],jmena[2],jmena[0]],[jmena[2],jmena[0],jmena[1]]];
  return ["Základní poloha","1. obrat","2. obrat"].map((p,i)=>(i===Number(obrat)?"Právě hraješ: ":"")+p+" "+polohy[i].join(" – ")+". Nejnižší tón je "+polohy[i][0]+".").join(" ")+" Obraty mají stejné tóny, jen jiný nejnižší tón. Přesuneme spodní tón o oktávu výš. Obraty pomáhají navazovat akordy bez velkých skoků ruky, například C–E–G → C–F–A (F dur ve 2. obratu).";
}
function vykladStupnice(tonina,druh,dolu,noty,predznamenani){
  const nazev=tonina+(druh==="dur"?" dur":" moll");
  const druhNazev={dur:"durová",prirozena:"přirozená mollová",harmonicka:"harmonická mollová",melodicka:"melodická mollová"}[druh];
  const vysvetleni={
    dur:"Durová stupnice má velkou tercii – její třetí tón je o čtyři půltóny výš než základní tón. Často působí jasně a otevřeně.",
    prirozena:"Přirozená moll má malou tercii. Často působí jemněji nebo melancholicky. Hraje se stejně nahoru i dolů.",
    harmonicka:"Harmonická moll vychází z přirozené moll, ale zvyšuje sedmý stupeň o půltón v obou směrech. Ten silně směřuje k základnímu tónu.",
    melodicka:dolu?"Klasická melodická moll se při sestupu vrací k přirozené moll. Šestý a sedmý stupeň už nejsou zvýšené.":"Klasická melodická moll při vzestupu zvyšuje šestý a sedmý stupeň přirozené moll. Při sestupu se oba vracejí do původní podoby."
  }[druh];
  const zaklad=noty[dolu?noty.length-1:0].nazev;
  const pred=predznamenani.length?("Za houslovým klíčem je "+predznamenani.length+" "+(predznamenani[0].znak==="♯"?"♯":"♭")+". Platí pro příslušné tóny ve všech oktávách."):"Za houslovým klíčem není žádné předznamenání.";
  const dodatecne=noty.filter(n=>zapisNotyStupnice(n,predznamenani).znak).map(n=>n.nazev);
  const posuvky=dodatecne.length?" V této podobě navíc sleduj posuvky u tónů "+dodatecne.join(", ")+".":"";
  const prsty=prstokladStupnice(tonina,druh,dolu);
  const rada="Doporučený prstoklad pravé ruky "+(dolu?"dolů":"nahoru")+": "+prsty.join("–")+". Číslo 1 je palec, 5 malíček. Čísla u not v tréninku označují prsty pravé ruky. Hraj pomalu a uvolněně.";
  return {nazev,odstavce:[
    nazev+" je "+druhNazev+" stupnice se základním tónem "+zaklad+". "+vysvetleni,
    "Tóny "+(dolu?"dolů":"nahoru")+": "+noty.map(n=>n.nazev).join(" – ")+".",
    pred+posuvky,
    ...(typeof vykladEnharmonie==="function"?[vykladEnharmonie(noty)]:[]),
    "Na klaviatuře jsou barevně označené všechny tóny této stupnice; tyrkysově její základní tón v obou oktávách. "+rada+" Pak si ji poslechni a zkus zahrát podle not."
  ]};
}
// Akordy používají stejný rám studovny, nikoli novou povinnou lekci.
function modelAkordu(tonina,druh,obrat,model,ruka="leva"){
  const a=model(tonina,druh==="dur"?"dur":"prirozena");
  if(a.length<5)return [];
  const n=[a[0],a[2],a[4]].map(q=>({...q,midi:q.midi-12,zaklad:q.zaklad-12}));
  for(let i=0;i<Number(obrat||0);i++){const q=n.shift();n.push({...q,midi:q.midi+12,zaklad:q.zaklad+12});}
  if(n.at(-1).midi>65)for(const q of n){q.midi-=12;q.zaklad-=12;}
  if(ruka==="prava"){const posun=n[0].midi+12<60?24:12;for(const q of n){q.midi+=posun;q.zaklad+=posun;}}
  return n;
}
function prstokladAkordu(ruka,obrat){
  const stred=ruka==="prava"?(Number(obrat)===1?2:3):(Number(obrat)===2?2:3);
  return ruka==="prava"?[1,stred,5,stred]:[5,stred,1,stred];
}
function rozkladAkordu(n){
  return n.length===3?[n[0],n[1],n[2],n[1]].map(q=>({...q})):[];
}
function rozsahAkordoveKlaviatury(sirka,vyska,n){
  const bila=m=>[0,2,4,5,7,9,11].includes((m%12+12)%12),kompaktni=vyska>=sirka;
  let od=Math.min(...n.map(q=>q.midi)),konec=Math.max(...n.map(q=>q.midi));
  if(!kompaktni){od=Math.floor(od/12)*12;konec=od+23;}
  else{while(!bila(od))od--;while(!bila(konec))konec++;while(konec-od<11){konec++;while(!bila(konec))konec++;}}
  let bilych=0;for(let m=od;m<=konec;m++)if(bila(m))bilych++;
  return {od,konec,bilych,kompaktni};
}
function vykresliSlozenyAkord(n,top,r,klic="bass"){
  const g=svg("g"),ys=n.map(q=>vyskaNoty(q.zaklad,klic,top,r)),min=Math.min(...ys),max=Math.max(...ys);
  const nahoru=(min+max)/2>=top+2*r;
  let posuvka=0;
  for(const q of n){
    const nota=kresliJednuNotu(q.midi,klic,top,r,true,{...q,znak:null});
    nota.hlavicka.setAttribute("fill","#eaf9fb");nota.stonek.setAttribute("visibility","hidden");g.append(nota.skupina);
    if(q.znak){g.append(svg("text",{x:-18-11*posuvka++,y:vyskaNoty(q.zaklad,klic,top,r)+5,"font-size":19,"text-anchor":"middle",fill:"#eaf9fb"},q.znak));}
  }
  const x=(nahoru?1:-1)*9*Math.cos(21*Math.PI/180),d=9*Math.sin(21*Math.PI/180),delka=Math.max(34,r*2.9);
  g.append(svg("line",{x1:x,x2:x,y1:nahoru?max-d:min+d,y2:nahoru?min-d-delka:max+d+delka,stroke:"#eaf9fb","stroke-width":1.8,class:"chord-shared-stem"}));
  return g;
}

/* Hudební výraz: vizuální studovna bez zkoušek a bez zápisu do pokroku. */
function modelDynamiky(){
  return [
    {id:"pp",znak:"pp",nazev:"Pianissimo",vyznam:"Velmi tiše",popis:"Hraj velmi jemně. Každý tón musí být slyšet, ale melodie má působit tiše a lehce.",sily:[.13,.13,.13,.13]},
    {id:"p",znak:"p",nazev:"Piano",vyznam:"Tiše",popis:"Hraj tiše, ale ne beze zvuku. Piano označuje hlasitost, nikoli pomalé tempo.",sily:[.24,.24,.24,.24]},
    {id:"mp",znak:"mp",nazev:"Mezzo piano",vyznam:"Středně tiše",popis:"O něco hlasitěji než piano, ale stále spíše jemně.",sily:[.38,.38,.38,.38]},
    {id:"mf",znak:"mf",nazev:"Mezzo forte",vyznam:"Středně silně",popis:"O něco silněji než mezzo piano, bez potřeby hrát naplno.",sily:[.55,.55,.55,.55]},
    {id:"f",znak:"f",nazev:"Forte",vyznam:"Silně",popis:"Hraj výrazně a silně, ne však křečovitě. Tempo ani délka not se nemění.",sily:[.77,.77,.77,.77]},
    {id:"ff",znak:"ff",nazev:"Fortissimo",vyznam:"Velmi silně",popis:"Velmi silná dynamika. Na skutečném pianu záleží na kontrolovaném úhozu, nikoli na tlačení do kláves.",sily:[1,1,1,1]},
    {id:"cresc",znak:"<",nazev:"Crescendo",vyznam:"Postupně zesiluj",popis:"Od užšího konce rozevřené značky k širšímu postupně zesiluj. Nemění se tempo, jen hlasitost.",sily:[.24,.40,.58,.77]},
    {id:"dim",znak:">",nazev:"Diminuendo",vyznam:"Postupně zeslabuj",popis:"Od širšího konce značky k užšímu postupně zeslabuj. Můžeš také potkat slovo decrescendo.",sily:[.77,.58,.40,.24]}
  ];
}
function modelArtikulace(){
  return [
    {id:"legato",znak:"⌣",nazev:"Legato",vyznam:"Plynule",popis:"Spojuj tóny bez slyšitelné mezery. Oblouček nad nebo pod různými tóny ukazuje jejich spojení či hudební frázi. Na rozdíl od ligatury mezi stejnými tóny hraješ každý tón znovu.",sily:[.55,.55,.55,.55],drzeni:600,dozvuk:.045},
    {id:"staccato",znak:"•",nazev:"Staccato",vyznam:"Krátce",popis:"Tečka nad nebo pod hlavičkou znamená krátce a odděleně. Zvedni prst dřív, ale další tón začni stále ve správné době. Není to tečka prodlužující notu.",sily:[.55,.55,.55,.55],drzeni:230,dozvuk:.045},
    {id:"tenuto",znak:"—",nazev:"Tenuto",vyznam:"Plná délka",popis:"Krátká vodorovná čárka říká, abys tón podržel v jeho plné hodnotě, případně mu dal jemný důraz. Neznamená automaticky prodloužení taktu.",sily:[.55,.55,.55,.55],drzeni:565,dozvuk:.035},
    {id:"accent",znak:">",nazev:"Akcent",vyznam:"Důraz",popis:"Značka > u noty znamená zvýrazni tento tón proti okolním. V ukázce mají akcent první a třetí nota. Nemění se jejich zapsaná délka ani tempo.",sily:[.85,.45,.85,.45],drzeni:480,dozvuk:.08},
    {id:"portato",znak:"⌣ ·",nazev:"Portato",vyznam:"Jemně odděleně",popis:"Tečky pod společným obloučkem označují jemně oddělované tóny. Každý tón má vlastní měkký začátek, přitom melodie zůstává plynulá. Hraje se méně krátce než staccato. Setkáš se i s kombinací tečky a čárky.",sily:[.55,.55,.55,.55],drzeni:420,dozvuk:.05}
  ];
}
function modelTempa(){
  return [
    {id:"adagio",znak:"Adagio",nazev:"Adagio",vyznam:"Pomalu",bpm:[60,60,60,60],popis:"Hraj pomalu a klidně. Každá doba má v ukázce jednu sekundu."},
    {id:"andante",znak:"Andante",nazev:"Andante",vyznam:"Krokem",bpm:[80,80,80,80],popis:"Přirozené tempo připomínající klidnou chůzi. Hraj pravidelně, bez spěchu."},
    {id:"moderato",znak:"Moderato",nazev:"Moderato",vyznam:"Mírně rychle",bpm:[100,100,100,100],popis:"Mírné, střední tempo. Není ani příliš pomalé, ani rychlé."},
    {id:"allegro",znak:"Allegro",nazev:"Allegro",vyznam:"Rychle",bpm:[132,132,132,132],popis:"Hraj rychleji, živě a lehce. Čtvrťové noty stále trvají jednu dobu, pouze doby jsou kratší."},
    {id:"presto",znak:"Presto",nazev:"Presto",vyznam:"Velmi rychle",bpm:[180,180,180,180],popis:"Velmi rychlé tempo. Poslechni si, jak blízko za sebou tóny znějí. Při učení skladby můžeš začít pomaleji."},
    {id:"rit",znak:"rit.",nazev:"Ritardando",vyznam:"Zpomaluj",bpm:[100,85,70,55],popis:"Postupně zpomaluj, nikoli náhle. Značka rit. nebo ritardando mění rychlost dob, ne jejich zapsané hodnoty. A tempo znamená návrat k předchozímu tempu."},
    {id:"accel",znak:"accel.",nazev:"Accelerando",vyznam:"Zrychluj",bpm:[55,70,85,100],popis:"Postupně zrychluj. Doby se zkracují, i když noty v osnově zůstávají čtvrťové. A tempo znamená návrat k předchozímu tempu."},
    {id:"fermata",znak:"𝄐",nazev:"Fermata (koruna)",vyznam:"Podrž tón",bpm:[100,100,100,100],koruna:true,popis:"Oblouček s tečkou nad nebo pod notou znamená podrž ji déle, než říká její běžná hodnota. Může být i nad pomlkou. Délka záleží na hudebním výrazu; v ukázce podržíme poslední tón dvakrát déle."}
  ].map(m=>({...m,sily:[.55,.55,.55,.55]}));
}
function casTempa(volba,i){
  const doba=Math.round(60000/volba.bpm[i])*(volba.koruna&&i===3?2:1);
  return {doba,drzeni:Math.round(doba*.92),dozvuk:Math.min(.035,doba*.08/1000)};
}
function modelOrientace(){
  return [
    {id:"repeat",znak:"Repetice",nazev:"Repetice",vyznam:"Opakuj úsek",poradi:[1,2,1,2,3,4],popis:"Dvojité taktové čáry se dvěma tečkami vymezují opakovaný úsek. Zahraj takty 1 a 2, vrať se k úvodní repetici, zahraj je znovu a pokračuj dál. Bez uvedeného počtu se obvykle opakuje jednou."},
    {id:"endings",znak:"1. / 2.",nazev:"První a druhý závěr",vyznam:"Prima a seconda volta",poradi:[1,2,1,3,4],popis:"Poprvé zahraj takt pod závorkou 1. a vrať se na začátek opakování. Podruhé tento první závěr přeskoč a hraj takt pod závorkou 2. Poté pokračuj dál."},
    {id:"dc",znak:"D.C.",nazev:"Da capo",vyznam:"Na začátek",poradi:[1,2,3,4,1,2,3,4],popis:"D.C. znamená návrat na úplný začátek skladby. V této ukázce se po návratu hraje až do konce, bez dalšího opakování příkazu D.C."},
    {id:"ds",znak:"D.S.",nazev:"Dal segno",vyznam:"Ke značce",poradi:[1,2,3,4,2,3,4],popis:"D.S. znamená návrat ke značce segno, ne na úplný začátek. V ukázce je segno na začátku druhého taktu. Po návratu dohraješ do konce."},
    {id:"fine",znak:"Fine",nazev:"D.C. al Fine",vyznam:"Konec po návratu",poradi:[1,2,3,4,1,2],popis:"Při prvním průchodu kolem Fine pokračuj. Na konci čti D.C. al Fine: vrať se na začátek a tentokrát skonči tam, kde je Fine."},
    {id:"coda",znak:"Coda",nazev:"D.C. al Coda",vyznam:"Skok do závěru",poradi:[1,2,3,1,2,4],popis:"Nejdřív zahraj takty 1–3. D.C. al Coda tě vrátí na začátek. Teprve při návratu poslechni To Coda a přeskoč na značku Coda, zde do taktu 4. Coda je samostatný závěrečný úsek."}
  ];
}
function modelPedalu(){
  return [
    {id:"without",znak:"Bez pedálu",nazev:"Bez pedálu",vyznam:"Oddělený zvuk",pedal:false,sily:[.55,.55,.55,.55],popis:"Po uvolnění klávesy se tón utlumí. Poslechni si čtyři tóny rozloženého akordu C dur s krátkými mezerami."},
    {id:"with",znak:"S pedálem",nazev:"S pedálem",vyznam:"Spojený zvuk",pedal:true,sily:[.55,.55,.55,.55],popis:"Pravý pedál (sustain) umožňuje tónům znít i po uvolnění kláves. Ped. znamená sešlápnout, hvězdička znamená uvolnit. Setkáš se také s vodorovnou pedálovou linkou. Zahrané tóny se spojí do harmonie."}
  ];
}
function modelDalsichZnacek(){
  const noty=[64,65,67,65];
  const bezne=(n)=>n.map((m,i)=>[m,i,600]);
  const ozdoba=(id,znak,nazev,vyznam,tony,delky,popis)=>({id,znak,nazev,vyznam,noty,udalosti:[[64,0,600],[65,1,600],...tony.map((m,i)=>[m,2,delky[i]]),[65,3,600]],popis});
  return [
    {id:"8va",znak:"8va",nazev:"O oktávu výš",vyznam:"12 půltónů výš",noty,udalosti:bezne(noty.map(m=>m+12)),popis:"Značka 8va nad osnovou znamená, že noty pod přerušovanou čarou hraješ o oktávu výš, než jsou napsané. Po skončení čáry opět hraješ podle běžného zápisu. V ukázce E4 zní jako E5."},
    {id:"8vb",znak:"8vb",nazev:"O oktávu níž",vyznam:"12 půltónů níž",noty,udalosti:bezne(noty.map(m=>m-12)),popis:"Značka 8vb pod osnovou znamená hrát o oktávu níž. Noty zůstávají na stejných linkách a mezerách, mění se skutečná výška zvuku. V ukázce E4 zní jako E3. Podobně 15ma znamená posun o dvě oktávy nahoru."},
    {id:"pickup",znak:"Předtakt",nazev:"Předtakt",vyznam:"Neúplný začátek",noty:[67,64,65,67,65,64],udalosti:bezne([67,64,65,67,65,64]),popis:"Skladba může začít ještě před první těžkou dobou. V této ukázce ve 3/4 taktu má předtakt jednu čtvrťovou notu (počítej 3), následuje celý takt (1–2–3) a závěrečný takt má dvě doby (1–2). První a poslední takt tu dohromady tvoří tři doby; není to ale povinné u každé skladby."},
    ozdoba("trill","tr","Trylek","Rychlé střídání",[67,69,67,69,67,69],[100,100,100,100,100,100],"Značka tr označuje rychlé střídání hlavního tónu a jeho horního souseda. V ukázce G–A–G–A–G–A vyplní jednu čtvrťovou dobu. Počet střídání ani počáteční tón nejsou univerzální, záleží na stylu a tempu."),
    ozdoba("mordent","Mordent","Mordent (náraz)","Dolní soused",[67,65,67],[100,100,400],"Krátká lomená značka s příčnou svislou čárkou znamená v běžném moderním zápisu mordent: hlavní tón, spodní soused, návrat na hlavní tón. Poslechni si G–F–G v jedné době. Historické značení se může lišit."),
    ozdoba("grace","Příraz","Krátký příraz","Drobná notička",[69,67],[90,510],"Malá přeškrtnutá notička před hlavní notou označuje krátký příraz. V ukázce zazní rychlé A a hned poté hlavní G. Příraz zde zabere malou část doby hlavní noty; v různých stylech se načasování může lišit.")
  ];
}
function vytvorVyukuVyrazu(){
  const el=(tag,txt="",cls="")=>{const p=document.createElement(tag);p.textContent=txt;if(cls)p.className=cls;return p;};
  const btn=(txt,cls="secondary-button")=>{const b=el("button",txt,cls);b.type="button";return b;};
  const box=el("section","","scale-study scale-workspace expression-workspace");
  const karta=el("section","","expression-card"),temata=el("div","","expression-topics"),volby=el("div","","expression-options");
  const nadpisTematu=el("h2","Dynamika · hlasitost hraní"),prepinac=el("div","","expression-tabs");
  const dynamikaBtn=btn("Dynamika","segment"),artikulaceBtn=btn("Artikulace","segment"),tempoBtn=btn("Tempo","segment"),orientaceBtn=btn("Orientace","segment"),znackyBtn=btn("Další značky","segment");
  prepinac.append(dynamikaBtn,artikulaceBtn,tempoBtn,orientaceBtn,znackyBtn);
  const navigace=el("div","","expression-tab-nav"),vlevo=btn("‹","expression-tab-arrow"),vpravo=btn("›","expression-tab-arrow");
  vlevo.setAttribute("aria-label","Posunout témata doleva");vpravo.setAttribute("aria-label","Posunout témata doprava");
  const stavSipek=()=>{
    const max=Math.max(0,(prepinac.scrollWidth||0)-(prepinac.clientWidth||0)),x=prepinac.scrollLeft||0;
    vlevo.disabled=x<=2;vpravo.disabled=x>=max-2;
  };
  vlevo.onclick=()=>prepinac.scrollBy?.({left:-Math.max(100,prepinac.clientWidth*.7),behavior:"smooth"});
  vpravo.onclick=()=>prepinac.scrollBy?.({left:Math.max(100,prepinac.clientWidth*.7),behavior:"smooth"});
  prepinac.addEventListener?.("scroll",stavSipek,{passive:true});
  if(typeof ResizeObserver==="function")new ResizeObserver(stavSipek).observe(prepinac);
  navigace.append(vlevo,prepinac,vpravo);
  temata.append(el("p","TVŮJ OSOBNÍ UČITEL","eyebrow"),navigace,nadpisTematu);
  const demo=el("div","","expression-demo"),titulek=el("h3"),osnova=svg("svg",{viewBox:"0 0 340 142",role:"img","aria-label":"Čtyři čtvrťové noty v houslovém klíči"});
  const stav=el("p","","expression-status");stav.setAttribute("aria-live","polite");
  const poslech=btn("▶ Poslechnout","primary-button");
  demo.append(titulek,osnova,stav,poslech);
  const vyklad=el("div","","expression-copy");vyklad.setAttribute("tabindex","0");vyklad.setAttribute("aria-label","Výklad učitele");
  const model=modelDynamiky(),artikulace=modelArtikulace(),tempa=modelTempa(),orientace=modelOrientace(),pedal=[...modelPedalu(),...modelDalsichZnacek()],noty=[64,65,67,65],kroky=[],volici=[];
  const notyPedalu=[60,64,67,72],pedalHlasy=new Set();
  const notyOrientace=[64,65,67,64];
  const posledni={dynamika:model[1],artikulace:artikulace[0],tempo:tempa[2],orientace:orientace[0],znacky:pedal[0]};
  let tema="dynamika",volba=model[1],generace=0,casovac=null,hlas=null,prehrava=false,syntetika=null;
  function zrus(){
    generace++;clearTimeout(casovac);casovac=null;
    if(hlas){ukonciDrzenyZvuk(hlas,.035);hlas=null;}
    for(const h of pedalHlasy)ukonciDrzenyZvuk(h,.12);pedalHlasy.clear();
    prehrava=false;poslech.textContent="▶ Poslechnout";kroky.forEach(n=>obarvi(n,false));
  }
  function obarvi(n,aktivni){
    const c=aktivni?"#65deeb":"#eaf9fb";
    n.hlavicka.setAttribute("fill",n.duta?"none":c);
    n.hlavicka.setAttribute("stroke",n.duta?c:"none");n.stonek.setAttribute("stroke",c);
    if(n.pozadi)n.pozadi.setAttribute("fill",aktivni?"#65deeb22":"transparent");
    if(n.cislo)n.cislo.setAttribute("fill",aktivni?"#65deeb":"#abc2c8");
  }
  function vychoziStav(){return "";}
  function kresliOrientaci(){
    const top=30,r=12,barva="#65deeb",hranice=[64,130,196,262,334];
    osnova.setAttribute("viewBox","0 0 340 120");
    for(let i=0;i<4;i++){
      const l=hranice[i],p=hranice[i+1];
      const pozadi=svg("rect",{x:l+2,y:top-2,width:p-l-4,height:52,rx:3,fill:"transparent","data-bar-bg":i+1});
      osnova.append(pozadi);
      const n=kresliJednuNotu(notyOrientace[i],"treble",top,r,true);
      n.duta=true;n.pozadi=pozadi;n.hlavicka.setAttribute("stroke-width",2);
      n.skupina.setAttribute("transform","translate("+((l+p)/2)+" 0)");
      n.cislo=svg("text",{x:(l+p)/2,y:101,"font-size":12,"text-anchor":"middle",fill:"#abc2c8","data-bar-number":i+1},String(i+1));
      obarvi(n,false);kroky.push(n);
    }
    for(let i=0;i<5;i++){
      const y=top+i*r;
      if(volba.id==="coda"){osnova.append(svg("line",{x1:6,x2:254,y1:y,y2:y,stroke:"#abc2c8","stroke-width":1.2}),svg("line",{x1:266,x2:334,y1:y,y2:y,stroke:"#abc2c8","stroke-width":1.2}));}
      else osnova.append(svg("line",{x1:6,x2:334,y1:y,y2:y,stroke:"#abc2c8","stroke-width":1.2}));
    }
    osnova.append(svg("text",{x:5,y:top+4.15*r,"font-size":r*4.5,"font-family":"Noto Music, Segoe UI Symbol, serif",fill:"#eaf9fb"},"𝄞"));
    osnova.append(svg("text",{x:47,y:48,"font-size":19,fill:"#eaf9fb","text-anchor":"middle"},"2"),svg("text",{x:47,y:72,"font-size":19,fill:"#eaf9fb","text-anchor":"middle"},"4"));
    const cara=(x,w=1.2,c="#abc2c8")=>osnova.append(svg("line",{x1:x,x2:x,y1:top,y2:top+4*r,stroke:c,"stroke-width":w}));
    for(const x of hranice.slice(1,-1))if(!(volba.id==="coda"&&x===262))cara(x);
    cara(330);cara(334,3);
    const repetice=(x,zacatek)=>{
      const smer=zacatek?1:-1;cara(x,3,barva);cara(x+smer*4,1.1,barva);
      for(const y of [top+1.5*r,top+2.5*r])osnova.append(svg("circle",{cx:x+smer*9,cy:y,r:2.1,fill:barva,"data-nav":"repeat"}));
    };
    const textNad=(x,znak,id,kotva="middle",vel=12)=>osnova.append(svg("text",{x,y:17,"font-size":vel,"text-anchor":kotva,fill:barva,"font-weight":"600","data-nav":id},znak));
    if(volba.id==="repeat"||volba.id==="endings"){repetice(64,true);repetice(196,false);}
    if(volba.id==="endings"){
      for(const [l,p,znak] of [[130,196,"1."],[196,262,"2."]]){
        osnova.append(svg("path",{d:"M"+(l+3)+" 23 V8 H"+(p-3)+(znak==="1."?" V23":""),stroke:barva,"stroke-width":1.4,fill:"none","data-nav":"ending"}));
        osnova.append(svg("text",{x:l+8,y:20,"font-size":11,fill:barva},znak));
      }
    }
    if(volba.id==="dc")textNad(330,"D.C.","dc","end");
    if(volba.id==="ds"){textNad(137,"𝄋","segno","start",20);textNad(330,"D.S.","ds","end");}
    if(volba.id==="fine"){textNad(190,"Fine","fine","end");textNad(330,"D.C. al Fine","dc","end");}
    if(volba.id==="coda"){
      textNad(190,"To Coda","to-coda","end",10);
      osnova.append(svg("text",{x:254,y:111,"font-size":10,"text-anchor":"end",fill:barva,"data-nav":"dc"},"D.C. al Coda"));
      textNad(300,"𝄌 Coda","coda","middle",12);
    }
    for(const n of kroky)osnova.append(n.skupina,n.cislo);
    osnova.setAttribute("aria-label",volba.nazev+". Pořadí taktů "+volba.poradi.join(", "));
    vyklad.replaceChildren(el("h3",volba.nazev),el("p",volba.popis),el("p","Pořadí hraných taktů: "+volba.poradi.join(" → ")+".","expression-order"),el("p","Stiskni Poslechnout a sleduj zvýrazněný takt. Čísla pod osnovou jsou pomůcka k orientaci. Každý takt obsahuje jednu půlovou notu ve 2/4 taktu."));
    vyklad.scrollTop=0;
  }
  function kresliDalsiZnacku(){
    const top=36,r=12,barva="#65deeb",predtakt=volba.id==="pickup",x=predtakt?[84,146,184,222,279,315]:[94,164,234,304];
    osnova.setAttribute("viewBox","0 0 340 142");
    for(let i=0;i<5;i++)osnova.append(svg("line",{x1:6,x2:334,y1:top+i*r,y2:top+i*r,stroke:"#abc2c8","stroke-width":1.2}));
    osnova.append(svg("text",{x:9,y:top+4.15*r,"font-size":r*4.5,"font-family":"Noto Music, Segoe UI Symbol, serif",fill:"#eaf9fb"},"𝄞"),svg("text",{x:52,y:top+19,"font-size":19,fill:"#eaf9fb","text-anchor":"middle"},predtakt?"3":"4"),svg("text",{x:52,y:top+43,"font-size":19,fill:"#eaf9fb","text-anchor":"middle"},"4"));
    for(const [i,m] of volba.noty.entries()){
      const n=kresliJednuNotu(m,"treble",top,r,true);n.skupina.setAttribute("transform","translate("+x[i]+" 0)");obarvi(n,false);osnova.append(n.skupina);kroky.push(n);
    }
    for(const l of predtakt?[112,251,330,334]:[334])osnova.append(svg("line",{x1:l,x2:l,y1:top,y2:top+4*r,stroke:"#abc2c8","stroke-width":predtakt&&l===334?3:1.2}));
    const napis=(x,y,t,vel=13)=>osnova.append(svg("text",{x,y,"font-size":vel,"text-anchor":"middle",fill:barva,"data-extra":volba.id},t));
    if(volba.id==="8va"||volba.id==="8vb"){
      const nahoru=volba.id==="8va",y=nahoru?10:128;
      napis(94,y+5,volba.id,15);osnova.append(svg("path",{d:"M113 "+y+" H326 V"+(y+(nahoru?9:-9)),stroke:barva,"stroke-width":1.6,"stroke-dasharray":"5 3",fill:"none","data-extra":volba.id}));
    }else if(predtakt){
      for(const [i,t] of ["3","1","2","3","1","2"].entries())napis(x[i],110,t);
      napis(84,131,"1 doba",10);napis(184,131,"3 doby",10);napis(297,131,"2 doby",10);
    }else if(volba.id==="trill")napis(234,18,"tr",22);
    else if(volba.id==="mordent")osnova.append(svg("path",{d:"M215 17 L221 11 L227 17 L233 11 L239 17 L245 11 L251 17 M233 5 V23",stroke:barva,"stroke-width":1.8,fill:"none","data-extra":"mordent"}));
    else if(volba.id==="grace"){
      const y=top+30;osnova.append(svg("ellipse",{cx:204,cy:y,rx:5,ry:3.3,transform:"rotate(-21 204 "+y+")",fill:barva,"data-extra":"grace"}),svg("path",{d:"M208 "+(y-2)+" V"+(y-23)+" Q220 "+(y-18)+" 216 "+(y-8)+" M201 "+(y-10)+" L215 "+(y-20),stroke:barva,"stroke-width":1.5,fill:"none"}),svg("path",{d:"M204 "+(y+7)+" Q218 "+(y+24)+" 234 "+(y+14),stroke:barva,"stroke-width":1.2,fill:"none"}));
    }
    osnova.setAttribute("aria-label",volba.nazev+". "+volba.popis);
    vyklad.replaceChildren(el("h3",volba.nazev),el("p",volba.popis),el("p",predtakt?"Čísla pod notami ukazují, jak počítat doby.":volba.id.startsWith("8")?"Všimni si, že notový zápis zůstává stejný pro 8va i 8vb. Poslechni si, jak daleko od sebe znějí.":"Sleduj zvýrazněnou hlavní notu. Ozdobné tóny uslyšíš v rámci její doby. Jde o názorné provedení, ne jediný možný způsob hry."));vyklad.scrollTop=0;
  }
  function kresli(){
    zrus();stav.textContent=vychoziStav();
    for(const [m,b] of volici)b.setAttribute("aria-pressed",String(m===volba));
    titulek.textContent=volba.nazev+" · "+volba.vyznam;
    osnova.replaceChildren();kroky.length=0;
    if(tema==="orientace"){kresliOrientaci();return;}
    if(tema==="znacky"&&volba.udalosti){kresliDalsiZnacku();return;}
    osnova.setAttribute("viewBox",tema==="tempo"?"0 0 340 105":"0 0 340 128");
    const top=25,r=12;
    for(let i=0;i<5;i++)osnova.append(svg("line",{x1:6,x2:334,y1:top+i*r,y2:top+i*r,stroke:"#abc2c8","stroke-width":1.2}));
    osnova.append(svg("text",{x:9,y:top+4.15*r,"font-size":r*4.5,"font-family":"Noto Music, Segoe UI Symbol, serif",fill:"#eaf9fb"},"𝄞"));
    osnova.append(svg("text",{x:52,y:44,"font-size":19,fill:"#eaf9fb","text-anchor":"middle"},"4"),svg("text",{x:52,y:68,"font-size":19,fill:"#eaf9fb","text-anchor":"middle"},"4"));
    for(const [i,m] of (tema==="znacky"?notyPedalu:noty).entries()){
      const n=kresliJednuNotu(m,"treble",top,r,true);
      n.skupina.setAttribute("transform","translate("+(94+i*70)+" 0)");
      n.hlavicka.setAttribute("fill","#eaf9fb");n.stonek.setAttribute("stroke","#eaf9fb");osnova.append(n.skupina);kroky.push(n);
    }
    osnova.append(svg("line",{x1:334,x2:334,y1:top,y2:top+4*r,stroke:"#abc2c8"}));
    if(tema==="znacky"){
      if(volba.pedal)osnova.append(svg("text",{x:82,y:116,"font-size":23,"font-style":"italic","font-family":"serif",fill:"#65deeb","data-pedal":"down"},"Ped."),svg("text",{x:326,y:116,"font-size":24,"text-anchor":"middle",fill:"#65deeb","data-pedal":"up"},"✱"));
    }else if(tema==="tempo"){
      const barva="#65deeb";
      if(volba.koruna){
        osnova.append(svg("path",{d:"M292 15 Q304 -3 316 15",stroke:barva,"stroke-width":2,fill:"none","data-tempo":"fermata"}),svg("circle",{cx:304,cy:12,r:2.5,fill:barva,"data-tempo":"dot"}));
      }else{
        osnova.append(svg("text",{x:87,y:17,"font-size":15,"font-weight":volba.id==="rit"||volba.id==="accel"?"normal":"bold","font-style":volba.id==="rit"||volba.id==="accel"?"italic":"normal",fill:barva,"data-tempo":volba.id},volba.znak));
      }
    }else if(tema==="artikulace"){
      // Všechny čtvrťové noty mají v ukázce stonky vzhůru; značky jsou na straně hlaviček.
      const barva="#65deeb",ys=[73,67,61,67];
      if(volba.id==="legato"||volba.id==="portato"){
        const y=volba.id==="portato"?104:91;
        osnova.append(svg("path",{d:"M94 "+y+" Q199 "+(y+28)+" 304 "+(y-6),stroke:barva,"stroke-width":2,fill:"none","data-articulation":"slur"}));
      }
      for(let i=0;i<4;i++){
        const x=94+i*70,y=Math.max(79,ys[i]+10);
        if(volba.id==="staccato"||volba.id==="portato")osnova.append(svg("circle",{cx:x,cy:y,r:2.6,fill:barva,"data-articulation":"dot"}));
        if(volba.id==="tenuto")osnova.append(svg("line",{x1:x-8,x2:x+8,y1:y,y2:y,stroke:barva,"stroke-width":2.2,"data-articulation":"tenuto"}));
        if(volba.id==="accent"&&(i===0||i===2))osnova.append(svg("path",{d:"M"+(x-8)+" "+(y-4)+" L"+(x+8)+" "+y+" L"+(x-8)+" "+(y+4),stroke:barva,"stroke-width":2,fill:"none","data-articulation":"accent"}));
      }
    }else if(volba.id==="cresc"||volba.id==="dim"){
      const a=volba.id==="cresc"?0:12,b=volba.id==="cresc"?12:0;
      osnova.append(svg("path",{d:"M86 "+(109-a)+" L313 "+(109-b)+" M86 "+(109+a)+" L313 "+(109+b),stroke:"#65deeb","stroke-width":2,fill:"none"}));
    }else osnova.append(svg("text",{x:88,y:119,"font-size":27,"font-family":"serif","font-style":"italic","font-weight":"bold",fill:"#65deeb"},volba.znak));
    osnova.setAttribute("aria-label","Stejná melodie, "+tema+" "+volba.nazev);
    if(tema==="znacky"){
      vyklad.replaceChildren(el("h3",volba.nazev),el("p",volba.popis),el("p","Obě ukázky mají stejné tóny, tempo i délku stisků. Rozdíl je pouze v doznívání. Při změně harmonie obvykle pedál uvolni a znovu sešlápni, aby se neslévaly nesouvisející tóny."),el("p","Ve Volném tréninku můžeš pravý pedál napodobit tlačítkem P. Na skutečném pianu vyzkoušej jeho vlastní pedál. Ukázka prodlužuje zvuk vzorků, nesimuluje rezonanci celého nástroje."));
    }else if(tema==="tempo"){
      vyklad.replaceChildren(el("h3",volba.nazev),el("p",volba.popis),el("p","Tempo určuje rychlost dob. BPM je počet dob za minutu; například ♩ = 60 říká, že čtvrťová nota je jedna sekunda. Italské výrazy popisují přibližnou rychlost a charakter, nemají jedinou pevnou hodnotu BPM."),el("p","Porovnej Adagio a Allegro. Tóny i hlasitost zůstávají stejné. Pak vyzkoušej rit. a accel. Koruna není změnou základního tempa, ale místním prodloužením."));
    }else if(tema==="artikulace"){
      vyklad.replaceChildren(el("h3",volba.nazev),el("p",volba.popis),el("p","Artikulace určuje, jak se tóny spojují, oddělují nebo zdůrazňují. Porovnej legato, staccato a portato. V každé ukázce zůstávají čtyři stejné čtvrťové noty a tempo 100 BPM."),el("p","Délky znějících tónů jsou v ukázce zvolené názorně. Při skutečné hře záleží na tempu, stylu a hudebním výrazu; nejde o pevná procenta."));
    }else vyklad.replaceChildren(el("h3",volba.nazev+" ("+(volba.id==="cresc"?"cresc.":volba.id==="dim"?"dim.":volba.znak)+")"),el("p",volba.popis),el("p","Dynamika určuje, jak tiše nebo silně hraješ. Značka obvykle platí až do další změny. Uši mají přednost před čísly – hlasitosti jsou relativní, ne pevně dané."),el("p","Vyber například p a potom f. Uslyšíš úplně stejné noty ve stejném tempu, pouze jinak hlasitě. Na mobilu se síla úhozu nehodnotí. Ukázka mění hlasitost, skutečný klavír při různém úhozu mění i barvu tónu."));
    vyklad.scrollTop=0;
  }
  async function spust(){
    if(prehrava){zrus();stav.textContent="";return;}
    if(!zvukZapnuty){stav.textContent="Zapni zvuk v nastavení aplikace.";return;}
    zrus();const g=generace;prehrava=true;poslech.textContent="■ Zastavit";stav.textContent="";
    const udalosti=tema==="znacky"?volba.udalosti:null;
    const trasa=udalosti?udalosti.map(u=>u[1]):tema==="orientace"?volba.poradi.map(i=>i-1):[0,1,2,3];
    const zvukoveNoty=tema==="orientace"?notyOrientace:tema==="znacky"?notyPedalu:noty;
    const vzorky=udalosti?udalosti.map(u=>u[0]):zvukoveNoty;
    try{
      if(!(typeof pouzijMidiZvuk==="function"&&pouzijMidiZvuk())){
      const ctx=ziskejZvukovyKontext();if(!ctx)throw Error("Zvuk nedostupný");
      if(ctx.state==="suspended")await ctx.resume();
      if(g!==generace)return;
      if(syntetika===null||(tema==="znacky"&&!syntetika&&!vzorky.every(m=>klavirniVzorky.has(m)))){
        const priprav=Promise.all([...new Set(vzorky)].map(m=>Promise.resolve(nactiKlavirniVzorek(m))));
        await Promise.race([priprav,new Promise(r=>setTimeout(r,1200))]);
        if(g!==generace)return;
        syntetika=!vzorky.every(m=>klavirniVzorky.has(m));
      }
      }else if(!vyberMidiZvukPort())throw Error("MIDI výstup není připojen");
      let i=0;
      function dalsi(){
        if(g!==generace)return;
        if(!zvukZapnuty||document.hidden){zrus();stav.textContent="";return;}
        if(i===trasa.length){zrus();stav.textContent="";return;}
        if(!(typeof pouzijMidiZvuk==="function"&&pouzijMidiZvuk())&&!syntetika&&!vzorky.every(m=>klavirniVzorky.has(m))){syntetika=true;zrus();stav.textContent="Zvukové vzorky nejsou dostupné. Zkus poslech znovu.";return;}
        const index=trasa[i],n=kroky[index];obarvi(n,true);
        hlas=udalosti?vytvorZvukovyHlas(udalosti[i][0],true,.55,syntetika):vytvorZvukovyHlas(zvukoveNoty[index],true,tema==="orientace"?.55:volba.sily[i],syntetika);
        if(!hlas){zrus();stav.textContent="Zvuk se nepodařilo přehrát.";return;}
        const cas=udalosti?{doba:udalosti[i][2],drzeni:udalosti[i][2]*.9,dozvuk:.035}:tema==="znacky"?{doba:600,drzeni:280,dozvuk:.10}:tema==="orientace"?{doba:1200,drzeni:1100,dozvuk:.07}:tema==="tempo"?casTempa(volba,i):{doba:600,drzeni:volba.drzeni??480,dozvuk:volba.dozvuk??.08};
        stav.textContent="";
        i++;
        casovac=setTimeout(()=>{
          if(g!==generace)return;
          if(hlas){if(tema==="znacky"&&volba.pedal)podrzPedalovyHlas(pedalHlasy,hlas);else ukonciDrzenyZvuk(hlas,cas.dozvuk);hlas=null;}
          if(!(tema==="znacky"&&volba.pedal))obarvi(n,false);
          casovac=setTimeout(dalsi,cas.doba-cas.drzeni);
        },cas.drzeni);
      }
      dalsi();
    }catch{if(g===generace){zrus();stav.textContent="Zvuk se nepodařilo spustit. Zkus poslech znovu.";}}
  }
  function vyberTema(nove){
    zrus();tema=nove;volba=posledni[tema];
    dynamikaBtn.setAttribute("aria-pressed",String(tema==="dynamika"));
    artikulaceBtn.setAttribute("aria-pressed",String(tema==="artikulace"));
    tempoBtn.setAttribute("aria-pressed",String(tema==="tempo"));
    orientaceBtn.setAttribute("aria-pressed",String(tema==="orientace"));
    znackyBtn.setAttribute("aria-pressed",String(tema==="znacky"));
    nadpisTematu.textContent=tema==="znacky"?"Další klavírní značky":tema==="dynamika"?"Dynamika · hlasitost hraní":tema==="tempo"?"Tempo · rychlost hraní":tema==="orientace"?"Orientace ve skladbě":"Artikulace · způsob hraní";
    volby.setAttribute("data-topic",tema);
    volby.replaceChildren();volici.length=0;
    for(const m of tema==="dynamika"?model:tema==="tempo"?tempa:tema==="orientace"?orientace:tema==="znacky"?pedal:artikulace){
      const b=btn("","segment");b.setAttribute("aria-label",m.nazev+" – "+m.vyznam);
      const znak=el("span",tema==="artikulace"?m.nazev:m.id==="cresc"?"cresc.":m.id==="dim"?"dim.":m.znak,"expression-sign");
      b.append(znak,el("small",m.vyznam));b.onclick=()=>{volba=m;posledni[tema]=m;kresli();};
      volici.push([m,b]);volby.append(b);
    }
    kresli();
  }
  dynamikaBtn.onclick=()=>vyberTema("dynamika");
  artikulaceBtn.onclick=()=>vyberTema("artikulace");
  tempoBtn.onclick=()=>vyberTema("tempo");
  orientaceBtn.onclick=()=>vyberTema("orientace");
  znackyBtn.onclick=()=>vyberTema("znacky");
  stavSipek();
  poslech.onclick=spust;
  karta.append(temata,volby,demo,vyklad);box.append(karta);vyberTema("dynamika");
  box.ukonciStudovnu=()=>{zrus();stav.textContent=vychoziStav();};
  box.zpetZeTreninku=()=>false;
  box.prijmiMidiStudovny=()=>{};
  document.addEventListener("visibilitychange",()=>{if(document.hidden&&prehrava)box.ukonciStudovnu();});
  return box;
}

function vytvorVyukuStupnic(akordy=false){
  const el=(tag,txt,cls)=>{const a=document.createElement(tag);if(txt)a.textContent=txt;if(cls)a.className=cls;return a;};
  const btn=(txt,cls="secondary-button")=>{const b=el("button",txt,cls);b.type="button";return b;};
  const box=el("section","","scale-study scale-workspace");
  if(akordy)box.classList.add("chord-workspace");
  const ucitel=el("section","","scale-teacher"),hra=el("section","","scale-training");hra.hidden=true;
  const vyklad=el("div","","scale-explanation"),textUcitel=el("div","","scale-teacher-copy");
  vyklad.setAttribute("tabindex","0");vyklad.setAttribute("aria-label","Výklad učitele");
  vyklad.append(el("p","TVŮJ OSOBNÍ UČITEL","eyebrow"),textUcitel);
  const nahledKlaviatury=svg("svg",{viewBox:"0 0 340 78",class:"scale-teacher-piano",role:"img","aria-label":"Klávesy vybrané stupnice"});
  const nahledOsnovy=svg("svg",{viewBox:"0 0 340 142",class:"scale-teacher-score",role:"img","aria-label":"Notový zápis vybrané stupnice"});
  const volby=el("div","","scale-options"),zacni=btn("Začít trénink","primary-button");
  const nast={druh:"dur",tonina:"C",smer:akordy?"0":"nahoru",ruka:"prava"},druhy=akordy?[["dur","Dur"],["prirozena","Moll"]]:[["dur","Dur"],["prirozena","Moll přirozená"],["harmonicka","Moll harmonická"],["melodicka","Moll melodická"]],smery=akordy?[["0","Základní poloha"],["1","1. obrat"],["2","2. obrat"]]:[["nahoru","Nahoru ↑"],["dolu","Dolů ↓"]];
  const skupiny=[];let otevrena=null;
  const vytvorVolbu=(id,titulek,moznosti)=>{
    const pole=el("div","","scale-choice"),toggle=btn("","free-setting-toggle"),levy=el("span"),hodnota=el("strong"),sipka=el("span","⌄","free-setting-chevron"),nabidka=el("div","","scale-choice-options");
    levy.append(el("small",titulek),hodnota);toggle.append(levy,sipka);toggle.setAttribute("aria-controls","scale-choice-"+id);nabidka.id="scale-choice-"+id;nabidka.setAttribute("role","group");nabidka.setAttribute("aria-label",titulek);pole.append(toggle,nabidka);volby.append(pole);
    toggle.onclick=()=>{otevrena=otevrena===id?null:id;aktualizujVolby();};
    skupiny.push({id,toggle,hodnota,nabidka,moznosti});
  };
  vytvorVolbu("druh","Druh",()=>druhy);
  vytvorVolbu("tonina","Tónina",()=>toninyStudovny(nast.druh!=="dur").map(t=>[t,t+(nast.druh==="dur"?" dur":" moll")]));
  vytvorVolbu("smer",akordy?"Poloha":"Směr",()=>smery);
  if(akordy)vytvorVolbu("ruka","Ruka",()=>[["prava","Pravá"],["leva","Levá"]]);
  function aktualizujVolby(){
    for(const g of skupiny){
      const seznam=g.moznosti();g.hodnota.textContent=seznam.find(x=>x[0]===nast[g.id])?.[1]||nast[g.id];
      const rozbaleno=otevrena===g.id;g.toggle.setAttribute("aria-expanded",String(rozbaleno));g.nabidka.hidden=!rozbaleno;g.nabidka.replaceChildren();
      if(rozbaleno)for(const [v,t] of seznam){const b=btn(t,"segment");b.setAttribute("aria-pressed",String(nast[g.id]===v));b.onclick=()=>{nast[g.id]=v;if(g.id==="druh"&&!toninyStudovny(v!=="dur").includes(nast.tonina))nast.tonina=toninyStudovny(v!=="dur")[0];otevrena=null;aktualizujVolby();uvolniKlavesy();kresli();g.toggle.focus?.();};g.nabidka.append(b);}
    }
  }
  ucitel.append(volby,nahledKlaviatury,nahledOsnovy,vyklad,zacni);
  // Stejné stavební prvky a rozměry klaviatury jako běžné cvičení.
  // Učitel a trénink jsou dva oddělené pohledy, nikoli jeden rolovací formulář.
  const cviceniBox=el("div","","practice-area scale-practice"),karta=el("div","","score-card scale-score-card"),hlavicka=el("div","","scale-training-header"),titulek=el("strong"),stav=el("span","","scale-status"),actions=el("div","","scale-actions"),poslech=btn("▶ Poslechnout"),cvic=btn("Zkusit","primary-button");
  stav.setAttribute("aria-live","polite");actions.append(poslech,cvic);hlavicka.append(titulek,stav,actions);
  const holder=el("div","","sheet-holder scale-sheet-holder"),score=svg("svg",{viewBox:"0 0 640 160",class:"music-sheet",role:"group","aria-label":"Stupnice v houslovém klíči"});
  const menu=btn("","score-controls-button scale-menu-toggle");menu.setAttribute("aria-label","Zobrazit horní ovládací panel");menu.setAttribute("aria-expanded","false");
  holder.append(score,menu);karta.append(hlavicka,holder);cviceniBox.append(karta);
  const input=el("div","","input-card scale-input"),keys=el("div","","virtual-keyboard scale-piano");keys.setAttribute("aria-label","Dotyková klaviatura stupnice");input.append(keys);hra.append(cviceniBox,input);box.append(ucitel,hra);
  let a=[],znacky=[],krok=0,aktivni=false,seq=0,casovac=null,kompaktni=false,bezNapovedy=false,chyba=false,prehrava=false;const uvolneni=[];
  const zastav=()=>{seq++;clearTimeout(casovac);aktivni=false;prehrava=false;poslech.textContent="▶ Poslechnout";};
  const nastavStav=(t)=>{stav.textContent=t;stav.dataset.idle=String(t==="Připraveno");};
  const popisekCviceni=()=>"Zkusit";
  const nazevAkordu=()=>nast.tonina+(nast.druh==="dur"?" dur":" moll");
  const nazevPolohy=()=>smery.find(q=>q[0]===nast.smer)?.[1]||"";
  const akord=()=>modelAkordu(nast.tonina,nast.druh,nast.smer,modelStupnice,nast.ruka);
  const klicStudovny=()=>akordy&&nast.ruka==="leva"?"bass":"treble";
  const oznac=()=>{
    for(const k of keys.children)k.classList.toggle("scale-target",aktivni&&!bezNapovedy&&Number(k.dataset.midi)===a[krok]?.midi);
    for(const [i,n] of znacky.entries()){const barva=i<krok?"#6ee0b4":aktivni&&i===krok?(chyba?"#ff9b9b":"#65deeb"):"#eaf9fb";n.hlavicka.setAttribute("fill",barva);n.stonek.setAttribute("stroke",barva);n.popisek.setAttribute("fill",barva);n.popisek.setAttribute("visibility",bezNapovedy?"hidden":"visible");n.prstoklad.setAttribute("fill",barva);if(n.naVysku)n.prstoklad.setAttribute("y",bezNapovedy?n.yPopisku:n.yPrstokladu);else n.prstoklad.setAttribute("x",bezNapovedy?n.x:n.xPrstokladu);}
  };
  const zahraj=m=>zahrajZvukNoty(m);
  const prijmi=m=>{
    if(!aktivni)return;
    if(m!==a[krok]?.midi){
      if(bezNapovedy){chyba=true;nastavStav("Nesprávný tón · zkus znovu");oznac();}
      else nastavStav("Zkus "+a[krok].nazev);
      return;
    }
    chyba=false;krok++;
    if(krok===a.length){aktivni=false;nastavStav(akordy?"✓ Celý rozložený akord":"✓ Celá stupnice");cvic.textContent="Zopakovat";}
    else nastavStav(bezNapovedy?"Správně · "+krok+"/"+a.length:"Další tón: "+a[krok].nazev);
    oznac();
  };
  function kresli(){
    zastav();krok=0;bezNapovedy=false;chyba=false;a=akordy?rozkladAkordu(akord()):stupniceProKlaviaturu(modelStupnice(nast.tonina,nast.druh,nast.smer==="dolu"));if(!a.length)return;
    kresliNahledUcitel();
    titulek.textContent=akordy?nazevAkordu()+" · "+nazevPolohy():nast.tonina+(nast.druh==="dur"?" dur":" moll")+" · "+(nast.smer==="dolu"?"↓":"↑");
    kresliOsnovuStupnic();
    if(!hra.hidden)obnovRozlozeniStupnic();
    nastavStav("Připraveno");cvic.textContent=popisekCviceni();oznac();
  }
  let nahledNaVysku=null;
  function kresliNahledUcitel(){
    nahledNaVysku=window.innerHeight>=window.innerWidth;
    nahledKlaviatury.setAttribute("viewBox",nahledNaVysku?"0 0 340 126":"0 0 340 78");
    const pred=akordy?[]:predznamenaniStupnice(nast.tonina,nast.druh);
    const obsah=akordy?{nazev:nazevAkordu(),odstavce:[
      "Trojzvuk tvoří tři tóny. V základní poloze má "+(nast.druh==="dur"?"4 + 3":"3 + 4")+" půltóny mezi sousedními tóny. V obratu se mění nejnižší tón, ne složení akordu.",
      nazevPolohy()+": "+akord().map(n=>n.nazev).join(" – ")+". Souzvuk zahraj najednou na pianu; na mobilu si ho poslechni.",
      vykladObratuAkordu(modelAkordu(nast.tonina,nast.druh,0,modelStupnice,nast.ruka),nast.smer),
      "Rozložený akord "+(nast.ruka==="leva"?"levou":"pravou")+" rukou: "+a.map(n=>n.nazev).join(" – ")+". Hraj jeden tón za druhým. Doporučené prsty: "+prstokladAkordu(nast.ruka,nast.smer).join("–")+". Na skutečném pianu se nejprve uč každou ruku zvlášť.",
      vykladEnharmonie(akord())+" U trojzvuku zapisujeme 1., 3. a 5. stupeň: Ces dur = Ces–Es–Ges, zatímco H dur = H–Dis–Fis. Na pianu jsou to stejné klávesy, zápis je ale jiný."
    ]}:vykladStupnice(nast.tonina,nast.druh,nast.smer==="dolu",a,pred);
    textUcitel.replaceChildren(el("h3",obsah.nazev),...obsah.odstavce.map(t=>el("p",t)));
    if(akordy){
      const ak=btn("▶ Poslechnout souzvuk"),roz=btn("▶ Poslechnout rozklad");
      ak.onclick=()=>{zastav();akord().forEach(n=>zahraj(n.midi));};
      roz.onclick=()=>{zastav();const id=seq,noty=a.slice();let i=0;const hraj=()=>{if(id!==seq||!box.isConnected||ucitel.hidden||!box.getClientRects().length)return;if(i<noty.length){zahraj(noty[i++].midi);casovac=setTimeout(hraj,650);}};hraj();};
      textUcitel.append(ak,roz);
    }
    vyklad.scrollTop=0;
    nahledKlaviatury.replaceChildren();nahledKlaviatury.setAttribute("aria-label","Klávesy "+obsah.nazev+": "+a.map(n=>n.nazev).join(", "));
    const {od,konec,bilych}=akordy?rozsahAkordoveKlaviatury(375,834,a):rozsahKlaviaturyStupnic(375,834,a),bile=Array.from({length:konec-od+1},(_,i)=>od+i).filter(m=>BILE.has(m%12)),w=336/bilych;
    for(const bila of [true,false])for(let m=od;m<=konec;m++){
      if(BILE.has(m%12)!==bila)continue;
      const i=bile.filter(x=>x<m).length,x=2+(bila?i*w:i*w-w*.315),sirka=bila?w:w*.63,vyska=nahledNaVysku?(bila?122:74):(bila?74:45),n=a.find(n=>n.midi===m),tonika=m===a[0].midi||m===a.at(-1).midi;
      nahledKlaviatury.append(svg("rect",{x,y:2,width:sirka,height:vyska,rx:3,fill:n?(tonika?"#65deeb":"#6ee0b4"):(bila?"#eaf3f6":"#18252b"),stroke:bila?"#91afb8":"#10202a","stroke-width":1}));
      if(n)nahledKlaviatury.append(svg("text",{x:x+sirka/2,y:vyska-5,"font-size":bila?11:10,"font-weight":700,"text-anchor":"middle",fill:"#082934"},n.nazev));
    }
    nahledOsnovy.replaceChildren();
    if(akordy){
      const r=11,top=53,klicNot=klicStudovny(),bas=klicNot==="bass";
      nahledOsnovy.setAttribute("aria-label","Souzvuk a rozklad v "+(bas?"basovém":"houslovém")+" klíči");
      for(let i=0;i<5;i++)nahledOsnovy.append(svg("line",{x1:8,x2:334,y1:top+i*r,y2:top+i*r,stroke:"#abc2c8","stroke-width":1.1}));
      nahledOsnovy.append(svg("text",{x:8,y:top+(bas?2.9:4.15)*r,"font-size":r*(bas?3.9:4.5),"font-family":"Noto Music, Segoe UI Symbol, serif",fill:"#eaf9fb"},bas?"𝄢":"𝄞"));
      const g=vykresliSlozenyAkord(akord(),top,r,klicNot);g.setAttribute("transform","translate(88 0)");nahledOsnovy.append(g);
      nahledOsnovy.append(svg("line",{x1:119,x2:119,y1:top,y2:top+4*r,stroke:"#abc2c8"}),svg("text",{x:85,y:14,"font-size":11,"text-anchor":"middle",fill:"#bcecf0"},"Souzvuk"),svg("text",{x:230,y:14,"font-size":11,"text-anchor":"middle",fill:"#bcecf0"},"Rozklad"));
      for(const [i,n] of a.entries()){const x=150+i*54,q=kresliJednuNotu(n.midi,klicNot,top,r,true,n);q.skupina.setAttribute("transform","translate("+x+" 0)");q.hlavicka.setAttribute("fill","#eaf9fb");q.stonek.setAttribute("stroke","#eaf9fb");nahledOsnovy.append(q.skupina,svg("text",{x,y:133,"font-size":11,"text-anchor":"middle",fill:"#bcecf0"},n.nazev));}
      return;
    }
    const r=11,top=48,prava=325,g=geometriePredznamenaniStupnice(340,r,58,prava,pred.length);
    for(let i=0;i<5;i++)nahledOsnovy.append(svg("line",{x1:8,x2:prava+4,y1:top+i*r,y2:top+i*r,stroke:"#abc2c8","stroke-width":1.1}));
    nahledOsnovy.append(svg("text",{x:8,y:top+4.15*r,"font-size":r*4.5,"font-family":"Noto Music, Segoe UI Symbol, serif",fill:"#eaf9fb"},"𝄞"));
    vykresliPredznamenaniStupnice(nahledOsnovy,pred,g,top,r);
    for(const [i,n] of a.entries()){
      const x=g.leva+(i+.5)*g.krok,q=kresliJednuNotu(n.midi,"treble",top,r,true,zapisNotyStupnice(n,pred));
      q.skupina.setAttribute("transform","translate("+x+" 0) scale("+Math.min(.8,g.krok/34)+" 1)");q.hlavicka.setAttribute("fill","#eaf9fb");q.stonek.setAttribute("stroke","#eaf9fb");
      nahledOsnovy.append(q.skupina,svg("text",{x,y:133,"font-size":11,"text-anchor":"middle",fill:"#bcecf0"},n.nazev));
    }
  }
  function kresliOsnovuStupnic(){
    if(hra.hidden)return;
    const rect=holder.getBoundingClientRect(),sirka=Math.round(rect.width),vyska=Math.round(rect.height);
    if(!sirka||!vyska)return;
    const naVysku=window.innerHeight>=window.innerWidth;
    const {r,top:puvodniTop,leva,prava,popisek:puvodniPopisek,nadpis}=naVysku?rozlozeniOsnovyStupnicNaVysku(sirka,vyska):rozlozeniOsnovyStupnic(sirka,vyska);
    const klicNot=klicStudovny(),bas=klicNot==="bass";
    const ys=a.map(n=>vyskaNoty(n.zaklad,klicNot,puvodniTop,r));
    const {top,popisek:yPopisku,prstoklad:yPrstokladu}=rozlozeniPopiskuStupnic(puvodniTop,r,vyska,puvodniPopisek,naVysku,ys);
    const prsty=akordy?prstokladAkordu(nast.ruka,nast.smer):prstokladStupnice(nast.tonina,nast.druh,nast.smer==="dolu");
    score.setAttribute("viewBox","0 0 "+sirka+" "+vyska);
    score.replaceChildren();znacky=[];
    score.setAttribute("aria-label",(akordy?"Rozložený akord":"Stupnice")+" v "+(bas?"basovém":"houslovém")+" klíči");
    const nazev=akordy?nazevAkordu()+" · "+nazevPolohy():nast.tonina+(nast.druh==="dur"?" dur":" moll");
    if(naVysku)score.append(svg("text",{x:sirka/2,y:nadpis,"font-size":18,"font-weight":700,"text-anchor":"middle",fill:"#eaf9fb"},nazev));
    else score.append(svg("text",{x:8,y:16,"font-size":14,"font-weight":700,fill:"#eaf9fb",class:"scale-score-title"},nazev));
    const pred=akordy?[]:predznamenaniStupnice(nast.tonina,nast.druh),puvodni=naVysku?geometrieStupniceNaVysku(sirka,r,pred.length):geometriePredznamenaniStupnice(sirka,r,leva,prava,pred.length);
    for(let i=0;i<5;i++)score.append(svg("line",{x1:1,x2:sirka-1,y1:top+i*r,y2:top+i*r,stroke:"#abc2c8","stroke-width":1.35}));
    const klic=svg("text",{x:naVysku?1:5,y:top+(bas?2.9:4.15)*r,"font-size":r*(bas?3.9:4.5),"font-family":"Noto Music, Segoe UI Symbol, serif",fill:"#eaf9fb"},bas?"𝄢":"𝄞");
    score.append(klic);
    let pravyOkrajKlice=(naVysku?1:5)+r*3.1;
    try{const b=klic.getBBox();if(b.width>0)pravyOkrajKlice=b.x+b.width;}catch{}
    const g=geometrieTreninkuStupnic(sirka,r,pred.length,puvodni,pravyOkrajKlice);
    if(akordy)g.krok=(g.prava-g.leva)/a.length;
    vykresliPredznamenaniStupnice(score,pred,g,top,r);
    for(const [i,n] of a.entries()){
      const x=g.leva+(i+.5)*g.krok,q=kresliJednuNotu(n.midi,klicNot,top,r,true,zapisNotyStupnice(n,pred));q.skupina.setAttribute("transform","translate("+x+" 0) scale("+Math.min(1,g.krok/(naVysku&&!zapisNotyStupnice(n,pred).znak?26:34))+" 1)");q.skupina.setAttribute("role","button");q.skupina.setAttribute("tabindex","0");q.skupina.setAttribute("aria-label","Poslechnout "+n.nazev);q.skupina.addEventListener("click",()=>{if(!bezNapovedy)zahraj(n.midi);});q.skupina.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();if(!bezNapovedy)zahraj(n.midi);}});
      const xPopisku=naVysku?x:x-5,xPrstokladu=naVysku?x:x+n.nazev.length*3.3+3;
      const popisek=svg("text",{x:xPopisku,y:yPopisku,"font-size":12,"text-anchor":"middle",fill:"#eaf9fb"},n.nazev);
      const prstoklad=svg("text",{x:xPrstokladu,y:yPrstokladu,"font-size":11,"text-anchor":"middle",fill:"#eaf9fb",class:"scale-fingering","aria-label":(bas?"Levá":"Pravá")+" ruka, prst "+prsty[i]},String(prsty[i]??""));
      score.append(q.skupina,popisek,prstoklad);znacky.push({...q,popisek,prstoklad,naVysku,x,xPrstokladu,yPopisku,yPrstokladu});
    }
    oznac();
  }
  function postavKlaviaturu(rozsah){
    uvolniKlavesy();uvolneni.length=0;keys.replaceChildren();
    const {od,konec,bilych}=rozsah;kompaktni=rozsah.kompaktni;
    keys.dataset.oktavy=kompaktni?"1":"2";
    keys.dataset.od=String(od);keys.dataset.konec=String(konec);
    const bile=Array.from({length:konec-od+1},(_,i)=>od+i).filter(m=>BILE.has(m%12)),w=100/bilych;
    for(let m=od;m<=konec;m++){
      const bila=BILE.has(m%12),i=bile.filter(x=>x<m).length,k=btn("","piano-key "+(bila?"white":"black"));k.dataset.midi=String(m);k.style.left=(bila?i*w:i*w-w*.315)+"%";k.style.width=(bila?w:w*.63)+"%";k.setAttribute("aria-label",nazevNoty(m));const krajni=kompaktni&&bila&&(m===od||m===konec);
      if(bila&&(m%12===0||krajni))k.append(el("span",NAZVY[m%12],"piano-label"));
      const hlasy=new Map();let pointer=false;
      uvolneni.push(()=>{for(const hlas of hlasy.values())ukonciDrzenyZvuk(hlas);hlasy.clear();k.classList.remove("active");pointer=false;});
      k.addEventListener("pointerdown",e=>{if(e.pointerType==="mouse"&&e.button!==0||hlasy.has(e.pointerId))return;pointer=true;const ton=m;const hlas=vytvorZvukovyHlas(ton,true);hlasy.set(e.pointerId,hlas);k.classList.add("active");try{k.setPointerCapture?.(e.pointerId);}catch{}prijmi(ton);});
      const pust=e=>{if(!hlasy.has(e.pointerId))return;ukonciDrzenyZvuk(hlasy.get(e.pointerId));hlasy.delete(e.pointerId);if(!hlasy.size)k.classList.remove("active");};
      k.addEventListener("pointerup",pust);k.addEventListener("lostpointercapture",pust);k.addEventListener("pointercancel",e=>{pust(e);pointer=false;});
      k.addEventListener("click",e=>{if(pointer&&e.detail!==0){pointer=false;return;}pointer=false;const ton=m;zahraj(ton);prijmi(ton);});keys.append(k);
    }
    pripravVzorkyKlaviatury(od,konec);
  }
  const uvolniKlavesy=()=>uvolneni.forEach(fn=>fn());
  function nastavMenuStupnic(otevrit){
    const ukaz=otevrit&&!hra.hidden&&jeSoustredeniStupnic(window.innerWidth,window.innerHeight);
    ui.shell.classList.toggle("scale-menu-open",ukaz);
    menu.setAttribute("aria-expanded",String(ukaz));
    menu.setAttribute("aria-label",ukaz?"Skrýt horní ovládací panel":"Zobrazit horní ovládací panel");
  }
  menu.onclick=()=>nastavMenuStupnic(!ui.shell.classList.contains("scale-menu-open"));
  box.zavriMenuStupnic=()=>nastavMenuStupnic(false);
  function obnovRozlozeniStupnic(){
    if(hra.hidden)return;
    const rozsah=akordy?rozsahAkordoveKlaviatury(window.innerWidth,window.innerHeight,a):rozsahKlaviaturyStupnic(window.innerWidth,window.innerHeight,a);
    if(!keys.children.length||kompaktni!==rozsah.kompaktni||Number(keys.dataset.od)!==rozsah.od||Number(keys.dataset.konec)!==rozsah.konec)postavKlaviaturu(rozsah);
    if(!jeSoustredeniStupnic(window.innerWidth,window.innerHeight))nastavMenuStupnic(false);
    if(!aktivni&&!prehrava&&krok===0)cvic.textContent=popisekCviceni();
    oznac();kresliOsnovuStupnic();
  }
  if(typeof ResizeObserver==="function"){const observer=new ResizeObserver(obnovRozlozeniStupnic);observer.observe(holder);}
  window.addEventListener("resize",()=>{if(!box.isConnected)return;obnovRozlozeniStupnic();if(a.length&&nahledNaVysku!==(window.innerHeight>=window.innerWidth))kresliNahledUcitel();});
  zacni.onclick=()=>{otevrena=null;aktualizujVolby();hlavicka.insertBefore(volby,actions);ucitel.hidden=true;hra.hidden=false;box.classList.add("scale-playing");ui.scalesPanel.classList.add("scale-playing");ui.scalesPanel.parentElement.scrollTop=0;kresli();cvic.focus?.();};
  cvic.onclick=()=>{zastav();uvolniKlavesy();krok=0;bezNapovedy=true;chyba=false;aktivni=true;cvic.textContent="Začít znovu";nastavStav(bezNapovedy?"0/"+a.length:"Začni: "+a[0].nazev);oznac();};
  poslech.onclick=()=>{
    if(prehrava){zastav();krok=0;oznac();nastavStav("Připraveno");return;}
    zastav();uvolniKlavesy();krok=0;bezNapovedy=false;chyba=false;oznac();const id=seq;prehrava=true;cvic.textContent=popisekCviceni();poslech.textContent="■ Zastavit";nastavStav("Poslech");let i=0;
    const hraj=()=>{if(seq!==id)return;if(!box.isConnected||hra.hidden||!box.getClientRects().length){zastav();return;}if(i===a.length){zastav();krok=0;oznac();nastavStav("Připraveno");return;}aktivni=true;krok=i;oznac();aktivni=false;zahraj(a[i++].midi);casovac=setTimeout(hraj,650);};hraj();
  };
  box.zpetZeTreninku=()=>{if(hra.hidden)return false;nastavMenuStupnic(false);zastav();uvolniKlavesy();krok=0;oznac();otevrena=null;aktualizujVolby();ucitel.insertBefore(volby,nahledKlaviatury);hra.hidden=true;ucitel.hidden=false;box.classList.remove("scale-playing");ui.scalesPanel.classList.remove("scale-playing");return true;};
  box.ukonciStudovnu=()=>{box.zpetZeTreninku();zastav();};
  if(akordy)box.prijmiMidiStudovny=m=>{if(!hra.hidden)prijmi(m);};
  aktualizujVolby();kresli();return box;
}
function vykresliUvodDvojic(){
  const panel=document.getElementById("pairStudy");if(!panel)return;
  panel.hidden=!jeLekceDvojic();
  const prepinace=document.getElementById("pairModeOptions");
  if(prepinace)prepinace.hidden=panel.hidden;
  ui.lessonPractice.disabled=false;
  if(panel.hidden||!prepinace)return;
  const profil=ucitelProfil();
  zastavDoprovodUkazku();
  const povolene=rezimyLekceSouhry(LEKCE[vybranaLekce]);
  if(!povolene.includes(doprovodRezim))doprovodRezim=povolene[0];
  const vyberRezim=modelDoprovodu().filter(m=>povolene.includes(m.id));
  const posunVoleb=prepinace.scrollLeft||0;
  prepinace.replaceChildren();
  for(const m of vyberRezim){
    const b=document.createElement("button");b.type="button";b.className="segment";b.textContent=m.nazev;b.setAttribute("aria-pressed",String(doprovodRezim===m.id));
    b.onclick=()=>{zastavDoprovodUkazku();if(doprovodRezim==="souhra")souhraVlastniPocet=souhraPocet;doprovodRezim=m.id;if(m.id==="souhra")souhraPocet=souhraVlastniPocet;vykresliUvodDvojic();panel.scrollTop=0;};
    prepinace.append(b);
  }
  prepinace.scrollLeft=posunVoleb;
  panel.querySelector("p").scrollTop=0;
  const volny=doprovodRezim==="souhra";
  panel.querySelector(".souhra-choice").hidden=!volny;
  if(!volny){
    souhraPocet=doprovodRezim==="akord"&&profil==="midi"?4:2;
    const m=vyberRezim.find(m=>m.id===doprovodRezim),noty=serieDoprovodu(doprovodRezim==="metronom-ctvrt"?4:/^(rytmus|metronom)-/.test(doprovodRezim)?8:4,doprovodRezim,()=>0);
    panel.querySelector("h3").textContent=LEKCE[vybranaLekce].nazev+" · "+m.nazev;
    panel.querySelector("[data-souhra-device]").textContent=doprovodRezim==="akord"?(profil==="midi"?"MIDI · čtyři tóny současně":"Mobil · pouze poslech celého akordu"):"Mobil · dva palce nebo MIDI";
    panel.querySelector("p").textContent=m.popis+(noty[0]?.ctvrtiSouhra?" Tempo "+tempoSouhry()+" BPM. Jeden souzvuk na každou dobu.":noty[0]?.metronomRukou?" Tempo "+tempoSouhry()+" BPM · tolerance nástupu ±"+parametryCasovaneSouhry(tempoSouhry()).tolerance+" ms. Hodnotíme držení čtvrťové do druhé osminové. Při chybě zopakuješ dobu. Přesné délky zatím neměříme.":noty[0]?.rytmusRukou?" Poslech je v tempu 60 BPM. Zatím hraj vlastním tempem: kontrolujeme pořadí tónů a držení čtvrťové až do druhého stisku, nikoli přesný čas.":noty[0]?.drzeni?" Hraj vlastním tempem. Délku zatím neměříme v sekundách; kontrolujeme, že dlouhý tón nepustíš před čtvrtým stiskem.":" Hraj vlastním tempem, bez měření rytmu a délek.")+" Zkouška není potřeba. "+(profil==="midi"?"S MIDI můžeš hrát v obou orientacích.":"Při hraní na mobilu použij zobrazení na šířku; pokud se displej neotočí automaticky, otoč jej ručně.");
    const osnova=panel.querySelector("svg");osnova.replaceChildren();osnova.setAttribute("aria-label",m.nazev+" – ukázka jednoho taktu");
    const r=noty[0]?.rytmusRukou?8:10,barva="#eaf9fb";
    for(const [k,top] of [["treble",14],["bass",88]]){
      for(let j=0;j<5;j++)osnova.append(svg("line",{x1:8,x2:312,y1:top+j*r,y2:top+j*r,stroke:"#abc2c8","stroke-width":1.2}));
      osnova.append(svg("text",{x:10,y:top+(k==="treble"?4.15:2.9)*r,"font-size":r*4.1,"font-family":"Noto Music, Segoe UI Symbol, serif",fill:barva},k==="treble"?"𝄞":"𝄢"));
      for(let j=0;j<2;j++)osnova.append(svg("text",{x:49,y:top+(j?3.5:1.75)*r,"font-size":14,"text-anchor":"middle",fill:barva},"4"));
      osnova.append(svg("line",{x1:312,x2:312,y1:top,y2:top+4*r,stroke:"#abc2c8"}));
      for(const [i,n] of noty.entries()){
        const x=n.rytmusRukou?78+i*31:83+i*65;
        if(n.rytmusRukou){if(n.drzeni.klic!==k||n.dobaDrzeni===0)osnova.append(kresliNotuRytmuRukou(k==="treble"?n.midi:n.druhaMidi,k,top,r,x,barva,n.drzeni.klic!==k));continue;}
        if(n.drzeni?.klic===k){
          if(n.dobaDrzeni===0)osnova.append(kresliDrzenouNotu(n.drzeni.midi,k,top,r,x,barva));
          continue;
        }
        if(k==="bass"&&doprovodRezim==="akord"){
          const g=kresliSouzvukPrave(n.druhaMidi,n.tretiMidi,top,r,barva,n.ctvrtaMidi,"bass");g.setAttribute("transform","translate("+x+" 0)");osnova.append(g);
        }else{
          const g=kresliJednuNotu(k==="treble"?n.midi:n.druhaMidi,k,top,r,true);g.skupina.setAttribute("transform","translate("+x+" 0)");g.hlavicka.setAttribute("fill",barva);g.stonek.setAttribute("stroke",barva);osnova.append(g.skupina);
        }
      }
    }
    osnova.setAttribute("viewBox","0 0 320 157");
    const b=panel.querySelector("[data-souhra-listen]");b.textContent="▶ Poslechnout ukázku";b.onclick=()=>poslechDoprovodu(noty,b);
    ui.lessonExam.hidden=true;ui.lessonMasteryCompact.textContent=postupAkademie.souhraRezimy?.[doprovodRezim]?"✓ Procvičeno":"Dobrovolný trénink";ui.academyMastered.textContent=ui.lessonMasteryCompact.textContent;
    if(ui.pairStudyStatus)ui.pairStudyStatus.textContent=ui.lessonMasteryCompact.textContent;
    ui.lessonPractice.disabled=doprovodRezim==="akord"&&profil!=="midi";
    ui.lessonPractice.textContent=ui.lessonPractice.disabled?"Pro hraní připoj MIDI":"Procvičovat 🎹";
    return;
  }
  ui.lessonExam.hidden=false;
  ui.lessonPractice.textContent=postupAkademie.zkousky[vybranaLekce]===2?"Procvičit znovu 🎹":"Procvičovat 🎹";
  souhraPocet=nastavPocetSouhry(souhraPocet,profil);
  const volic=panel.querySelector("select"),volby=povoleneSouhry(profil);
  volic.replaceChildren();
  for(const p of volby){const o=document.createElement("option");o.value=String(p);o.textContent=p+" "+(p===5?"tónů":"tóny")+" · "+["","","základní souhra","bas a dvojzvuk","bas a trojzvuk","akordy oběma rukama"][p];volic.append(o);}
  volic.value=String(souhraPocet);volic.disabled=profil!=="midi";
  volic.onchange=()=>{souhraPocet=nastavPocetSouhry(volic.value,ucitelProfil());vykresliUvodDvojic();};
  panel.querySelector("[data-souhra-device]").textContent=profil==="midi"?"MIDI piano připojeno · vyber obtížnost":"Mobil · dva palce. Po připojení MIDI se zpřístupní další obtížnosti.";
  const n=vzorSouhry(souhraPocet),prava=[n.midi,n.tretiMidi,n.ctvrtaMidi].filter(Number.isInteger),leva=[n.druhaMidi,n.pataMidi].filter(Number.isInteger);
  const osnova=panel.querySelector("svg");osnova.replaceChildren();
  osnova.setAttribute("viewBox","0 0 320 157");
  osnova.setAttribute("aria-label",souhraPocet+" tónů současně");
  panel.querySelector("h3").textContent="Souhra obou rukou";
  panel.querySelector("p").textContent="Levou rukou "+leva.map(nazevNoty).join(" + ")+", pravou "+prava.map(nazevNoty).join(" + ")+". Noty přesně nad sebou zahraj současně, potom klávesy uvolni. Bez metronomu a měření délek. "+(profil==="midi"?"S MIDI můžeš zvolit až pět tónů a hrát v obou orientacích.":"Na mobilu hraj dvěma palci. Při spuštění se displej pokusí otočit na šířku; pokud ne, otoč jej ručně.")+" Zkouška je dobrovolná.";
  for(const [k,top,tony] of [["treble",12,prava],["bass",94,leva]]){
    const r=12;
    for(let i=0;i<5;i++)osnova.append(svg("line",{x1:10,x2:310,y1:top+i*r,y2:top+i*r,stroke:"#abc2c8","stroke-width":1.2}));
    osnova.append(svg("text",{x:15,y:top+(k==="treble"?4.15:2.9)*r,"font-size":r*4.1,"font-family":"Noto Music, Segoe UI Symbol, serif",fill:"#eaf9fb"},k==="treble"?"𝄞":"𝄢"));
    if(tony.length>1){const g=kresliSouzvukPrave(tony[0],tony[1],top,r,"#65deeb",tony[2],k);g.setAttribute("transform","translate(125 0)");osnova.append(g);}
    else{const n=kresliJednuNotu(tony[0],k,top,r,true);n.skupina.setAttribute("transform","translate(125 0)");n.hlavicka.setAttribute("fill","#65deeb");n.stonek.setAttribute("stroke","#65deeb");osnova.append(n.skupina);}
    osnova.append(svg("text",{x:155,y:top+30,"font-size":13,fill:"#eaf9fb"},tony.map(nazevNoty).join(" + ")));
  }
  osnova.append(svg("line",{x1:125,x2:125,y1:66,y2:90,stroke:"#65deeb","stroke-dasharray":"3 3"}));
  const tlacitko=panel.querySelector("[data-souhra-listen]");tlacitko.textContent="▶ Poslechnout souzvuk";
  tlacitko.onclick=()=>[...leva,...prava].forEach(zahrajZvukNoty);
  const zk=souhraPocet===2?postupAkademie.zkousky[vybranaLekce]:(postupAkademie.souhra?.[souhraPocet]??0);
  ui.lessonMasteryCompact.textContent=zk===2?"✓ Zvládnuto · "+souhraPocet+" tóny":"Zkoušky "+souhraPocet+" tónů: "+zk+" / 2";
  ui.academyMastered.textContent=ui.lessonMasteryCompact.textContent;
  if(ui.pairStudyStatus)ui.pairStudyStatus.textContent=ui.lessonMasteryCompact.textContent;
  ui.lessonExam.textContent="Dobrovolná zkouška 🎓";
}
function vykresliUvodAkordu(){
  const panel=document.getElementById("chordStudy");if(!panel)return;
  panel.hidden=LEKCE[vybranaLekce]?.krok!=="triad-quality-quiz";
  if(panel.hidden)return;
  const ukazky=panel.querySelector("[data-chord-examples]");ukazky.replaceChildren();
  for(const [nazev,noty,nazvy,rozestupy] of [["C dur",[60,64,67],"C – E – G","4 + 3 půltóny"],["c moll",[60,63,67],"C – Es – G","3 + 4 půltóny"],["G dur",[67,71,74],"G – H – D","4 + 3 půltóny"],["g moll",[67,70,74],"G – B – D","3 + 4 půltóny"]]){
    const karta=document.createElement("section");karta.className="chord-example";
    const title=document.createElement("strong");title.textContent=nazev;
    const popis=document.createElement("p");popis.textContent=nazvy+" · "+rozestupy;
    const b=document.createElement("button");b.type="button";b.className="secondary-button";b.textContent="▶ Poslechnout";b.onclick=()=>noty.forEach(zahrajZvukNoty);
    const klavesy=document.createElement("div");klavesy.className="scale-notes";
    for(const [i,m] of noty.entries()){const k=document.createElement("button");k.type="button";k.className="secondary-button";k.textContent=nazvy.split(" – ")[i];k.onclick=()=>zahrajZvukNoty(m);klavesy.append(k);}
    karta.append(title,popis,klavesy,b);ukazky.append(karta);
  }
}
function maZobrazitVizualniVyklad(cislo){
  if(!lzeOtevritVizualniTrioly(cislo)||vizualniVykladViden.has(cislo))return false;
  try{return localStorage.getItem("lubapiano-vizualni-vyklad-"+cislo+"-v1")!=="1";}catch{return true;}
}
function oznacVizualniVyklad(cislo){
  vizualniVykladViden.add(cislo);
  try{localStorage.setItem("lubapiano-vizualni-vyklad-"+cislo+"-v1","1");}catch{}
}
function jeKlidZaveru(){
  return typeof finaleRezim!=="undefined"&&finaleRezim==="still"&&typeof akademieAktivni!=="undefined"&&akademieAktivni&&typeof jeZaverecnyRytmus==="function"&&jeZaverecnyRytmus();
}
function rozdelZaverecneTakty(n){
  const takty=[];
  for(let i=0;i<n.length;i+=16)takty.push(n.slice(i,i+16).map(p=>({...p,zacatekNoty:p.zacatekNoty-i})));
  return takty;
}
function cistyZaverecnyTakt(takt){
  return takt.map(p=>({...p,stav:null,odchylkaRytmu:null,odchylkaDelky:null,chybaTonu:false,chybaDetail:null,rusena:false,kresba:null}));
}
function spojZaverecneTakty(takty){
  return takty.flatMap((t,i)=>t.map(p=>({...p,zacatekNoty:p.zacatekNoty+i*16})));
}
function rozhodniZaverecnyTakt(takt,exam,poradi,pocet){
  const spravne=takt.filter(p=>p.delkaDoby).every(p=>p.stav==="ok");
  return {spravne,akce:!spravne&&!exam?"retry":poradi+1>=pocet?"finish":"next"};
}
function chybyZaverecnehoTaktu(takt){
  let poradi=0;const vysledky=[];
  for(const n of takt){
    if(!n.delkaDoby)continue;
    poradi++;
    if(n.stav==="ok")continue;
    const duvod=n.pomlka?"Při pomlce zazněl tón":n.chybaDetail??(n.chybaTonu?"Nesprávný tón":n.stav==="miss"?"Vynechaná nota":Number.isFinite(n.odchylkaDelky)?(n.odchylkaDelky<0?"Brzké puštění":"Pozdní puštění")+" o "+Math.abs(n.odchylkaDelky)+" ms":"Nesprávně zahraná nota");
    vysledky.push(poradi+". "+(n.pomlka?"pomlka":({60:"C",62:"D",64:"E",65:"F",67:"G"}[n.midi]??"nota"))+": "+duvod);
  }
  return vysledky;
}
function stavZaverecnehoTaktu(text){
  if(typeof document==="undefined")return;
  const panel=document.getElementById("finalBarStatus");
  if(!panel)return;
  panel.hidden=!jeKlidZaveru()||!finaleTakty;
  const prehled=document.getElementById("finalBarErrors");
  if(prehled){
    const ukaz=!panel.hidden&&["retry","next"].includes(finaleTakty.faze);
    const chyby=ukaz?chybyZaverecnehoTaktu(cviceni):[];
    prehled.hidden=!chyby.length;
    prehled.replaceChildren(...chyby.map(chyba=>{
      const radek=document.createElement("span");
      radek.className="final-bar-error-item";
      radek.textContent=chyba;
      return radek;
    }));
    if(ukaz&&ui.rhythmHelpArea)ui.rhythmHelpArea.hidden=true;
  }
  if(panel.hidden)return;
  panel.querySelector("[data-final-bar]").textContent="Takt "+(finaleTakty.poradi+1)+" / "+finaleTakty.takty.length;
  panel.querySelector("[data-final-phase]").textContent=text;
  panel.dataset.phase=/^[1-4]$/.test(text)?"countdown":"status";
  if(text==="4")panel.style.setProperty("--countdown-progress","360deg");
}
function pripravZaverecnyTakt(poradi){
  finaleTakty.poradi=poradi;finaleTakty.faze="ready";
  cviceni=cistyZaverecnyTakt(finaleTakty.takty[poradi]);index=0;
  spusteno=false;bezi=false;rucnePozastaveno=false;hotovo=false;
  ui.rhythmTry.disabled=false;ui.rhythmTry.textContent="🎹 Spustit takt";
  ui.rhythmListen.disabled=lekceRezim==="exam";
  ui.rhythmListen.textContent=lekceRezim==="exam"?"Bez poslechu":"▶ Poslechnout takt";
  stavZaverecnehoTaktu("Přečti si noty");
  zmenaStatistik();if(typeof vykresliPomocnouLinkuRytmu==="function")vykresliPomocnouLinkuRytmu();aktualizujPomocnouLinkuRytmu();vykresliOsnovuRytmu();
  zpetnaVazba("Prohlédni si celý takt. Až budeš připravený, spusť odpočet.");
}
function ukonciZaverecnyTakt(){
  const f=finaleTakty;
  if(!f||f.faze!=="run")return;
  const rozhodnuti=rozhodniZaverecnyTakt(cviceni,lekceRezim==="exam",f.poradi,f.takty.length);
  // Uložíme dokončené takty až po výsledku, nikoli během rozběhu.
  zastavRytmus();bezi=false;spusteno=false;rucnePozastaveno=false;
  if(rozhodnuti.akce!=="retry")f.hotove[f.poradi]=cviceni.map(p=>({...p}));
  if(rozhodnuti.akce==="finish"){
    cviceni=spojZaverecneTakty(f.hotove);index=cviceni.length;f.faze="done";
    stavZaverecnehoTaktu("Hotovo");konciCviceni();return;
  }
  f.faze=rozhodnuti.akce;
  ui.rhythmTry.textContent=rozhodnuti.akce==="retry"?"↻ Zopakovat takt":"Další takt →";
  ui.rhythmListen.disabled=true;
  const chyba=cviceni.find(p=>p.delkaDoby&&p.stav!=="ok");
  const duvod=chyba?.pomlka?"Chybná pomlka":chyba?.chybaTonu?"Nesprávný tón":chyba?.stav==="miss"?"Vynechaná nota":Number.isFinite(chyba?.odchylkaDelky)&&chyba.odchylkaDelky<0?"Příliš krátká nota":Number.isFinite(chyba?.odchylkaDelky)&&chyba.odchylkaDelky>0?"Příliš dlouhá nota":"Takt obsahuje chybu";
  stavZaverecnehoTaktu(rozhodnuti.spravne?"✓ Takt zvládnutý":"Zkontroluj chyby pod osnovou");
  zmenaStatistik();vykresliOsnovuRytmu();
  zpetnaVazba(rozhodnuti.spravne?"Výborně! Pokračuj, až budeš připravený.":duvod+". "+(rozhodnuti.akce==="retry"?"Zopakujeme pouze tento takt.":"Výsledek je zaznamenaný. Pokračuj dalším taktem."),rozhodnuti.spravne?"good":"bad");
}
function rozlozeniZaverecnychTaktu(sirka,poradi,pocet){
  const kapacita=sirka>=1200?4:sirka>=900?3:sirka>=540?2:1;
  const od=Math.floor(poradi/kapacita)*kapacita,doTaktu=Math.min(pocet,od+kapacita);
  const prvni=105,konec=sirka-16,krok=(konec-prvni)/Math.max(1,doTaktu-od);
  return Array.from({length:doTaktu-od},(_,i)=>({poradi:od+i,zacatek:i===0?16:prvni+i*krok,konec:prvni+(i+1)*krok,prvni:i===0}));
}
function vykresliStatickyTakt(osnova,polozky,sirka,vyska,vrch,roztec,volby={}){
  const zacatky=polozky.map((n,i)=>n.delkaDoby?i:-1).filter(i=>i>=0);
  const kroky={60:0,62:1,64:2,65:3,67:4};
  const prvni=volby.prvni!==false,aktualni=volby.aktualni!==false;
  const zacatek=volby.zacatek??16,konec=volby.konec??sirka-16;
  const leva=prvni?105:zacatek+10,prava=konec-12;
  // Rovnoměrná, neměnná vzdálenost symbolů; ligatura má prostor navíc.
  const sloty=zacatky.reduce((a,i)=>a+(polozky[i].vazba?2:1),0);
  const krok=Math.max(1,(prava-leva)/Math.max(1,sloty));
  const meritko=Math.min(1,krok/34,roztec/17),rx=10*meritko,ry=6.5*meritko,stem=Math.min(36,roztec*2.4);
  if(prvni)osnova.append(svg("text",{x:87,y:vrch+roztec*1.7,"font-size":roztec*1.55,"font-weight":700,"text-anchor":"middle",fill:"#eaf9fb"},"4"));
  if(prvni)osnova.append(svg("text",{x:87,y:vrch+roztec*3.5,"font-size":roztec*1.55,"font-weight":700,"text-anchor":"middle",fill:"#eaf9fb"},"4"));
  let slot=0;
  for(const i of zacatky){
    const n=polozky[i],d=n.delkaDoby/4,x=leva+(slot+.5)*krok,ny=vrch+roztec*(5-(kroky[n.midi]??2)/2);
    const g=svg("g",{class:"rhythm-note"+(!n.pomlka&&!n.vazba?(d===4?" is-whole":d===2||d===3?" is-half":""):"")+(n.pomlka?" is-rest":"")+(n.stav==="ok"?" is-correct":n.stav==="bad"||n.stav==="miss"?" is-incorrect":""),"data-rhythm-note":i,"data-final-current":String(aktualni)});
    if(n.pomlka)g.append(vytvorSymbolPomlky(x,vrch,roztec,d));
    else{
      const xs=n.vazba?[x,x+krok]:[x];
      for(const xx of xs){
        if(n.midi===60)g.append(svg("line",{x1:xx-14*meritko,x2:xx+14*meritko,y1:ny,y2:ny,stroke:"#bbdce2","stroke-width":1.5}));
        g.append(svg("ellipse",{class:"rhythm-note-head",cx:xx,cy:ny,rx,ry,transform:`rotate(-22 ${xx} ${ny})`}));
        if(d!==4||n.vazba)g.append(svg("line",{class:"rhythm-note-stem",x1:xx+rx,x2:xx+rx,y1:ny-3,y2:ny-stem,"stroke-width":2.4,"stroke-linecap":"round"}));
        if(!n.vazba&&(d===.5||d===.25||d===.75||d===.125)){
          for(let f=0;f<(d===.125?3:d===.25?2:1);f++){
            const yy=ny-stem+f*8;
            g.append(svg("path",{class:"rhythm-eighth-flag",d:`M ${xx+rx} ${yy} Q ${xx+rx+16*meritko} ${yy+7} ${xx+rx+8*meritko} ${yy+17}`,fill:"none",stroke:"#eaf9fb","stroke-width":2.5}));
          }
        }
        if(!n.vazba&&[.75,1.5,3].includes(d))g.append(svg("circle",{class:"rhythm-note-dot",cx:xx+rx+6,cy:ny-roztec/2,r:2.6,fill:"#eaf9fb"}));
      }
      if(n.vazba)g.append(svg("path",{class:"rhythm-tie",d:`M ${x+4} ${ny+8} Q ${x+krok/2} ${ny+21} ${x+krok-4} ${ny+8}`,stroke:"#eaf9fb","stroke-width":2,fill:"none"}));
    }
    osnova.append(g);slot+=n.vazba?2:1;
  }
  osnova.append(svg("line",{x1:konec,x2:konec,y1:vrch,y2:vrch+4*roztec,stroke:"#bbdce2","stroke-width":2}));
}

function jeZaverecnyRytmus(cislo=vybranaLekce){
  return typeof LEKCE!=="undefined"&&LEKCE[cislo]?.krok==="rhythm-final";
}
function vygenerujZaverecnouMelodii(nahoda=Math.random){
  // Čtyři čtvrtiny na takt. Hodnoty jsou v šestnáctinách.
  // Každý pokus obsahuje celé a půlové noty, tečky, ligaturu, osminy,
  // jednu dvojici šestnáctin a čtvrťovou/půlovou pomlku.
  const vzory=[
    [[8,4,4],[4,4,8]],
    [[4,2,2,4,4],[2,2,4,8]],
    [[6,2,4,4],[4,6,2,4]],
    [[4,-4,4,4],[4,4,-4,4]],
    [[4,2,1,1,8],[8,1,1,2,4]],
    [[{vazba:[4,4]},8],[8,{vazba:[4,4]}]],
    [[-8,4,4],[4,4,-8]],
    [[16]]
  ];
  const kroky=[60,62,64,65,67],noty=[];
  let pozice=2;
  for(let t=0;t<vzory.length;t++){
    const varianty=vzory[t],vzor=varianty[Math.floor(nahoda()*varianty.length)];
    for(const h of vzor){
      const vazba=typeof h==="object"?h.vazba:null;
      const d=vazba?vazba.reduce((a,b)=>a+b,0):Math.abs(h);
      const pomlka=typeof h==="number"&&h<0;
      if(!pomlka){pozice=t===7?0:Math.max(0,Math.min(4,pozice+Math.floor(nahoda()*3)-1));}
      const zacatekNoty=noty.length;
      for(let j=0;j<d;j++)noty.push({midi:kroky[pozice],klic:"treble",stav:null,odchylkaRytmu:null,odchylkaDelky:null,delkaDoby:j===0?d:0,zacatekNoty,pomlka,vazba:j===0?vazba:null,kresba:null});
    }
  }
  return noty;
}
function vykresliKratkePomlkyVyklad(osnova,deleni){
  osnova.setAttribute("viewBox","0 0 320 116");osnova.replaceChildren();
  for(let i=0;i<5;i++)osnova.append(svg("line",{x1:12,x2:308,y1:24+i*12,y2:24+i*12,stroke:"#bbdce2","stroke-width":1.1}));
  osnova.append(svg("text",{x:18,y:77,"font-size":60,"font-family":"Noto Music, Segoe UI Symbol, serif",fill:"#eaf9fb"},"𝄞"));
  const x=127,y=72,top=28;
  osnova.append(svg("ellipse",{cx:x,cy:y,rx:11,ry:7,transform:`rotate(-22 ${x} ${y})`,fill:"#eaf9fb"}));
  osnova.append(svg("line",{x1:x+10,x2:x+10,y1:y-4,y2:top,stroke:"#eaf9fb","stroke-width":2.5}));
  for(let i=0;i<deleni;i++){const yy=top+i*10;osnova.append(svg("path",{d:`M ${x+10} ${yy} Q ${x+27} ${yy+7} ${x+19} ${yy+19}`,fill:"none",stroke:"#eaf9fb","stroke-width":3,"stroke-linecap":"round"}));}
  osnova.append(vytvorSymbolPomlky(239,24,12,1/2**deleni));
  osnova.append(svg("text",{x:127,y:105,"font-size":12,"text-anchor":"middle",fill:"#bbdce2"},"nota"));
  osnova.append(svg("text",{x:239,y:105,"font-size":12,"text-anchor":"middle",fill:"#bbdce2"},"pomlka"));
}

function jeTeoretickaLekce(cislo=vybranaLekce) {
  return LEKCE[cislo]?.typ==="theory";
}
function lzeOtevritVizualniTrioly(cislo) {
  const typ={33:"triplet-only",34:"meter-quarter",35:"meter-compound",36:"short-rest-theory"}[cislo];
  if(!typ||LEKCE[cislo]?.krok!==typ)return false;
  if(typeof lekceOdemcena==="function")return lekceOdemcena(cislo);
  if(LEKCE[cislo]?.nepovinna&&postupAkademie.zkousky[cislo]===2)return true;
  let pred=cislo-1;while(pred>=0&&LEKCE[pred]?.nepovinna)pred--;
  return pred<0||postupAkademie.zkousky[pred]===2;
}
function dokonceniTeorie(cislo,lekce,postup,uloz) {
  if(lekce[cislo]?.typ!=="theory")return false;
  let pred=cislo-1;while(pred>=0&&lekce[pred]?.nepovinna)pred--;
  if(pred>=0&&postup.zkousky[pred]!==2&&!(typeof debugVsechnyLekce!=="undefined"&&debugVsechnyLekce))return false;
  const puvodni=postup.zkousky[cislo];
  if(puvodni===2)return true;
  // Hodnota 2 je historický příznak dokončení, nikoli nově vytvořené výsledky zkoušek.
  postup.zkousky[cislo]=2;
  if(uloz())return true;
  postup.zkousky[cislo]=puvodni;
  return false;
}
function pokracujZVykladu(){
  if(!vizualniTrioly)return;
  if(!jeTeoretickaLekce()){zavriVizualniTrioly();return;}
  if(!dokonceniTeorie(vybranaLekce,LEKCE,postupAkademie,ulozPostupAkademie)){
    const stav=document.getElementById("visualRhythmStatus");
    if(stav)stav.textContent="Dokončení se nepodařilo uložit. Zkus tlačítko znovu.";
    return;
  }
  const dalsi=typeof dalsiHlavniLekce==="function"?dalsiHlavniLekce(vybranaLekce,LEKCE):vybranaLekce+1;
  zavriVizualniTrioly();
  if(dalsi>=0&&dalsi<LEKCE.length&&lekceOdemcena(dalsi)&&postupAkademie.zkousky[dalsi]<2)vyberLekci(dalsi);
  else zobrazObrazovku("academy");
  if(aktualniObrazovka==="academy")vykresliAkademii();
}
function vizualniSlozenyTaktPlan(skupina,bpm) {
  if(![2,3].includes(skupina)||!Number.isFinite(bpm)||bpm<=0)return [];
  const osmina=30000/bpm;
  return Array.from({length:12},(_,i)=>({cas:i*osmina,index:i%6,hlavni:i%6===0,duraz:i%skupina===0,delka:osmina}));
}
function vykresliSlozenyTakt(osnova,skupina){
  osnova.setAttribute("viewBox","0 0 320 118");osnova.replaceChildren();
  for(let i=0;i<5;i++)osnova.append(svg("line",{x1:8,x2:312,y1:26+i*12,y2:26+i*12,stroke:"#bbdce2","stroke-width":1.1}));
  osnova.append(svg("text",{x:12,y:79,"font-size":60,"font-family":"Noto Music, Segoe UI Symbol, serif",fill:"#eaf9fb"},"𝄞"));
  const znacka=skupina===2?[3,4]:[6,8];
  for(const [i,n] of znacka.entries())osnova.append(svg("text",{x:72,y:48+i*25,"font-size":28,"font-weight":700,"text-anchor":"middle",fill:"#eaf9fb"},String(n)));
  const x=i=>100+i*38,top=31,y=74;
  for(let i=0;i<6;i++){
    const g=svg("g",{class:"visual-rhythm-note","data-visual-note":i,fill:"#eaf9fb",stroke:"#eaf9fb"});
    g.append(svg("line",{x1:x(i)+8,x2:x(i)+8,y1:y-4,y2:top,"stroke-width":2.5}));
    g.append(svg("ellipse",{cx:x(i),cy:y,rx:9,ry:6,transform:`rotate(-22 ${x(i)} ${y})`}));
    osnova.append(g);
    if(i%skupina===skupina-1)osnova.append(svg("line",{x1:x(i-skupina+1)+8,x2:x(i)+8,y1:top,y2:top,stroke:"#eaf9fb","stroke-width":5}));
  }
  osnova.append(svg("line",{x1:310,x2:310,y1:26,y2:74,stroke:"#eaf9fb","stroke-width":2}));
}

function vygenerujTakty(zkouska=false,nahoda=Math.random) {
  const druhy=[2,3,4];
  if(zkouska)for(let i=druhy.length-1;i>0;i--){const j=Math.floor(nahoda()*(i+1));[druhy[i],druhy[j]]=[druhy[j],druhy[i]];}
  return druhy.flatMap((takt,skupina)=>Array.from({length:takt},(_,i)=>({midi:64,klic:"treble",stav:null,odchylkaRytmu:null,kresba:null,takt,skupina,doba:i+1})));
}
function vizualniTaktPlan(takt,bpm) {
  if(![2,3,4].includes(takt)||!Number.isFinite(bpm)||bpm<=0)return [];
  const doba=60000/bpm;
  return Array.from({length:takt*2},(_,i)=>({cas:i*doba,index:i%takt,hlavni:i%takt===0,delka:doba}));
}
function vykresliVizualniTakt(osnova,takt,ukazZnacku=true) {
  osnova.setAttribute("viewBox","0 0 320 118");
  osnova.replaceChildren();
  for(let i=0;i<5;i++)osnova.append(svg("line",{x1:12,x2:308,y1:26+i*12,y2:26+i*12,stroke:"#bbdce2","stroke-width":1.1}));
  osnova.append(svg("text",{x:20,y:79,"font-size":60,"font-family":"Noto Music, Segoe UI Symbol, serif",fill:"#eaf9fb"},"𝄞"));
  if(ukazZnacku)for(const [i,n] of [takt,4].entries())osnova.append(svg("text",{x:80,y:48+i*25,"font-size":28,"font-weight":700,"text-anchor":"middle",fill:"#eaf9fb"},String(n)));
  for(let i=0;i<takt;i++){
    const x=110+(i+.5)*186/takt,y=74;
    const g=svg("g",{class:"visual-rhythm-note","data-visual-note":i,fill:"#eaf9fb",stroke:"#eaf9fb"});
    g.append(svg("line",{x1:x+10,x2:x+10,y1:y-4,y2:30,"stroke-width":2.7,"stroke-linecap":"round"}));
    g.append(svg("ellipse",{cx:x,cy:y,rx:11,ry:7,transform:`rotate(-22 ${x} ${y})`}));
    osnova.append(g);
  }
  osnova.append(svg("line",{x1:308,x2:308,y1:26,y2:74,stroke:"#eaf9fb","stroke-width":2}));
}
function pripravKvizTaktu(panel,takt=2) {
  const osnova=panel.querySelector("svg"),zpetna=panel.querySelector("[data-meter-feedback]");
  vykresliVizualniTakt(osnova,takt,false);
  zpetna.textContent="Kolik čtvrťových dob je v tomto taktu?";
  panel.querySelectorAll("button[data-meter-answer]").forEach(b=>{
    b.setAttribute("aria-pressed","false");
    b.onclick=()=>{
      const dobre=Number(b.dataset.meterAnswer)===takt;
      zpetna.textContent=dobre?"Správně! "+takt+"/4 má "+takt+" čtvrťové doby.":"Zkus spočítat všechny čtvrťové noty ještě jednou.";
      b.setAttribute("aria-pressed",String(dobre));
    };
  });
  panel.querySelector("[data-meter-next]").onclick=()=>pripravKvizTaktu(panel,takt===4?2:takt+1);
}
function vykresliProudTaktu(osnova,noty,sirka,zkouska=false) {
  const leva=140,krok=64;
  osnova.setAttribute("viewBox",`0 0 ${sirka} 126`);
  osnova.setAttribute("aria-label","Čtvrťové noty seskupené do taktů 2/4, 3/4 a 4/4");
  osnova.replaceChildren();
  for(let i=0;i<5;i++)osnova.append(svg("line",{x1:12,x2:sirka-8,y1:34+i*12,y2:34+i*12,stroke:"#bbdce2","stroke-width":1.1}));
  osnova.append(svg("text",{x:18,y:87,"font-size":60,"font-family":"Noto Music, Segoe UI Symbol, serif",fill:"#eaf9fb"},"𝄞"));
  const defs=svg("defs"),clip=svg("clipPath",{id:"meter-stream-clip"});
  clip.append(svg("rect",{x:76,y:0,width:sirka-84,height:126}));defs.append(clip);osnova.append(defs);
  const orez=svg("g",{"clip-path":"url(#meter-stream-clip)"}),proud=svg("g",{class:"meter-note-stream"});
  noty.forEach((n,i)=>{
    const x=leva+i*krok,y=82;
    if(n.doba===1){
      if(i)proud.append(svg("line",{x1:x-39,x2:x-39,y1:34,y2:82,stroke:"#eaf9fb","stroke-width":1.6}));
      for(const [j,z] of [n.takt,4].entries())proud.append(svg("text",{x:x-22,y:56+j*24,"font-size":23,"font-weight":700,"text-anchor":"middle",fill:"#eaf9fb"},String(z)));
    }
    const g=svg("g",{class:"visual-rhythm-note","data-visual-note":i,fill:"#eaf9fb",stroke:"#eaf9fb"});
    g.append(svg("line",{x1:x+10,x2:x+10,y1:y-4,y2:40,"stroke-width":2.7,"stroke-linecap":"round"}));
    g.append(svg("ellipse",{cx:x,cy:y,rx:11,ry:7,transform:`rotate(-22 ${x} ${y})`}));
    if(!zkouska)g.append(svg("text",{x,y:17,"font-size":13,"text-anchor":"middle",stroke:"none",fill:n.doba===1?"#62d5e0":"#bbdce2"},String(n.doba)));
    proud.append(g);
  });
  const konec=leva+(noty.length-1)*krok+30;
  proud.append(svg("line",{x1:konec,x2:konec,y1:34,y2:82,stroke:"#eaf9fb","stroke-width":2}));
  orez.append(proud);osnova.append(orez);
  osnova.append(svg("line",{class:"meter-read-line",x1:leva,x2:leva,y1:27,y2:94,stroke:"#62d5e0","stroke-width":2,opacity:.65}));
}
function aktualizujProudTaktu(cas,stav) {
  const dobaMs=60000/RYTMUS_TEMPO;
  const ubehlo=stav?cas-stav.zacatek-(stav.typ==="run"?OSMINA_UVODNI_DOBY*dobaMs:0):0;
  const posun=Math.max(0,Math.min(cviceni.length,ubehlo/dobaMs)),i=Math.min(cviceni.length-1,Math.floor(posun));
  const proud=ui.svg.querySelector(".meter-note-stream");
  if(proud)proud.setAttribute("transform",`translate(${(-64*posun).toFixed(2)} 0)`);
  if(!cviceni[i])return;
  ui.clefCaption.textContent=`Takt ${cviceni[i].takt}/4`;
  const ukaz=lekceRezim!=="exam";
  for(const [j,n] of [...ui.svg.querySelectorAll(".visual-rhythm-note")].entries()){
    n.classList.toggle("is-playing",ukaz&&!!stav&&ubehlo>=0&&posun<cviceni.length&&j===i);
    n.classList.toggle("is-correct",ukaz&&cviceni[j]?.stav==="ok");
    n.classList.toggle("is-incorrect",ukaz&&["bad","miss"].includes(cviceni[j]?.stav));
  }
}

function vizualniRytmusPlan(deleni,bpm,doby=4) {
  if(![2,3].includes(deleni)||!Number.isFinite(bpm)||bpm<=0)return [];
  const doba=60000/bpm;
  return Array.from({length:deleni*doby},(_,i)=>({cas:i*doba/deleni,index:i%deleni,hlavni:i%deleni===0,delka:doba/deleni}));
}
function vykresliVizualniRytmus(osnova,deleni) {
  const x0=98,sirka=210,y=74,top=30;
  osnova.setAttribute("viewBox","0 0 320 118");
  osnova.replaceChildren();
  for(let i=0;i<5;i++)osnova.append(svg("line",{x1:12,x2:308,y1:26+i*12,y2:26+i*12,stroke:"#bbdce2","stroke-width":1.1}));
  osnova.append(svg("text",{x:20,y:79,"font-size":60,"font-family":"Noto Music, Segoe UI Symbol, serif",fill:"#eaf9fb"},"𝄞"));
  const body=[];
  for(let i=0;i<deleni;i++){
    const x=x0+(i+.5)*sirka/deleni;
    const g=svg("g",{class:"visual-rhythm-note","data-visual-note":i,fill:"#eaf9fb",stroke:"#eaf9fb"});
    g.append(svg("line",{x1:x+10,x2:x+10,y1:y-4,y2:top,"stroke-width":2.7,"stroke-linecap":"round"}));
    g.append(svg("ellipse",{cx:x,cy:y,rx:11,ry:7,transform:`rotate(-22 ${x} ${y})`}));
    osnova.append(g);body.push(x);
  }
  osnova.append(svg("line",{x1:body[0]+10,x2:body.at(-1)+10,y1:top,y2:top,stroke:"#eaf9fb","stroke-width":5}));
  if(deleni===3)osnova.append(svg("text",{x:(body[0]+body.at(-1))/2+10,y:20,"font-size":15,"text-anchor":"middle",fill:"#eaf9fb"},"3"));
}
function oznacVizualniRytmus(panel,index) {
  panel.querySelectorAll("[data-visual-note],[data-visual-part]").forEach(n=>{
    const i=Number(n.dataset.visualNote??n.dataset.visualPart);
    n.classList.toggle("is-playing",i===index);
  });
}
function zastavVizualniPoslech() {
  const p=vizualniPoslech;
  if(!p)return;
  vizualniPoslech=null;
  for(const id of p.casovace)clearTimeout(id);
  if(p.hlas)ukonciDrzenyZvuk(p.hlas,.035);
  oznacVizualniRytmus(p.panel,-1);
  p.tlacitko.textContent=p.popisek;
  p.tlacitko.setAttribute("aria-pressed","false");
}
function spustVizualniPoslech(panel,deleni) {
  const stejny=vizualniPoslech?.panel===panel;
  zastavVizualniPoslech();
  if(stejny||!vizualniTrioly)return;
  const tlacitko=panel.querySelector("button");
  const stav=document.getElementById("visualRhythmStatus");
  const bpm=Number(akademieVolby.rytmusTempo)||60;
  const takt=Number(panel.dataset?.visualMeter)||0;
  const slozeny=Number(panel.dataset?.visualCompound)||0;
  const plan=slozeny?vizualniSlozenyTaktPlan(slozeny,bpm):takt?vizualniTaktPlan(takt,bpm):vizualniRytmusPlan(deleni,bpm);
  const pocetDob=slozeny?6:takt?takt*2:4;
  if(!plan.length)return;
  const p={panel,tlacitko,popisek:tlacitko.textContent,hlas:null,casovace:[]};
  vizualniPoslech=p;
  tlacitko.textContent="■ Zastavit";
  tlacitko.setAttribute("aria-pressed","true");
  if(stav)stav.textContent=(zvukZapnuty?"Poslech":"Zvuk vypnutý · vizuální ukázka")+(slozeny?" · stejné osminy v obou ukázkách":" · "+bpm+" dob/min · "+pocetDob+" dob");
  const krok=u=>{
    if(vizualniPoslech!==p)return;
    if(p.hlas)ukonciDrzenyZvuk(p.hlas,.025);
    oznacVizualniRytmus(panel,u.index);
    if(slozeny){if(u.duraz)zahrajKlikRytmu(u.hlavni);}
    else if(takt)zahrajKlikRytmu(u.hlavni);
    else if(u.hlavni)zahrajKlikRytmu(true);
    const hlas=vytvorZvukovyHlas(64,true);
    p.hlas=hlas;
    p.casovace.push(setTimeout(()=>{
      if(vizualniPoslech===p&&p.hlas===hlas){ukonciDrzenyZvuk(hlas,.025);p.hlas=null;}
    },u.delka*.82));
  };
  krok(plan[0]);
  for(const u of plan.slice(1))p.casovace.push(setTimeout(()=>krok(u),u.cas));
  p.casovace.push(setTimeout(()=>{if(vizualniPoslech===p){zastavVizualniPoslech();if(stav)stav.textContent=slozeny?"Slyšíš seskupení "+(slozeny===2?"2 + 2 + 2":"3 + 3")+".":takt?"Slyšel jsi dva takty. První doba každého taktu je výraznější.":"Celkový čas je stejný. Zkus si poslechnout druhý příklad."; }},pocetDob*60000/bpm));
}
function otevriVizualniTrioly() {
  if(!lzeOtevritVizualniTrioly(vybranaLekce))return;
  const takt=vybranaLekce===34,slozeny=vybranaLekce===35,kratke=vybranaLekce===36;
  const panel=document.getElementById("visualRhythmTeacher");
  if(!panel)return;
  zastavVizualniPoslech();
  zobrazObrazovku("lesson");
  vizualniTrioly=true;
  ui.lessonPanel.classList.add("visual-teacher-preview");
  ui.lessonLandscapeTitle.textContent=`Lekce ${typeof cisloAkademie==="function"?cisloAkademie(vybranaLekce):vybranaLekce+1}: ${LEKCE[vybranaLekce].nazev}`;
  ui.academyLessonTitle.textContent=`Lekce ${typeof cisloAkademie==="function"?cisloAkademie(vybranaLekce):vybranaLekce+1}: ${LEKCE[vybranaLekce].nazev}`;
  if(ui.lessonHeaderTitle){ui.lessonHeaderTitle.textContent=ui.academyLessonTitle.textContent;ui.lessonHeaderTitle.title=ui.academyLessonTitle.textContent;}
  ui.pageHeading.textContent="Vizuální učitel";
  panel.hidden=false;
  const obsahTaktu=panel.querySelector("#visualMeterContent");
  if(obsahTaktu)obsahTaktu.hidden=!takt;
  const obsahSlozeneho=panel.querySelector("#visualCompoundContent");
  if(obsahSlozeneho)obsahSlozeneho.hidden=!slozeny;
  const obsahPomlk=panel.querySelector("#visualShortRestContent");
  if(obsahPomlk)obsahPomlk.hidden=!kratke;
  if(kratke&&obsahPomlk)for(const karta of obsahPomlk.querySelectorAll("[data-rest-explain]"))vykresliKratkePomlkyVyklad(karta.querySelector("svg"),Number(karta.dataset.restExplain));
  panel.querySelectorAll("[data-triplet-content],[data-visual-rhythm]").forEach(n=>n.hidden=takt||slozeny||kratke);
  if(slozeny&&obsahSlozeneho)for(const karta of obsahSlozeneho.querySelectorAll("[data-visual-compound]")){
    const skupina=Number(karta.dataset.visualCompound);
    vykresliSlozenyTakt(karta.querySelector("svg"),skupina);
    karta.querySelector("button").onclick=()=>spustVizualniPoslech(karta,skupina);
  }
  const pokracovat=document.getElementById("lessonVisualContinue");
  if(pokracovat)pokracovat.textContent=jeTeoretickaLekce()?(postupAkademie.zkousky[vybranaLekce]===2?"Rozumím, pokračovat ✓":"Rozumím, pokračovat ✓"):"Pokračovat k lekci →";
  if(takt&&obsahTaktu){
    for(const karta of obsahTaktu.querySelectorAll("[data-visual-meter]")){
      const n=Number(karta.dataset.visualMeter);
      vykresliVizualniTakt(karta.querySelector("svg"),n);
      karta.querySelector("button").onclick=()=>spustVizualniPoslech(karta,n);
    }
    pripravKvizTaktu(obsahTaktu.querySelector("[data-meter-quiz]"));
  }
  for(const karta of panel.querySelectorAll("[data-visual-rhythm]")){
    const deleni=Number(karta.dataset.visualRhythm);
    vykresliVizualniRytmus(karta.querySelector("svg"),deleni);
    karta.querySelector("button").onclick=()=>spustVizualniPoslech(karta,deleni);
  }
  const stav=document.getElementById("visualRhythmStatus");
  if(stav)stav.textContent=kratke?"Krátké pomlky stačí poznat. V melodiích nech prostor pro ticho.":slozeny?"Obě ukázky mají stejně dlouhé osminy; důraz se liší.":"Poslech ve zvoleném tempu: "+(Number(akademieVolby.rytmusTempo)||60)+" dob/min.";
  panel.scrollTop=0;
  oznacVizualniVyklad(vybranaLekce);
}
function zavriVizualniTrioly() {
  if(!vizualniTrioly)return;
  zastavVizualniPoslech();
  vizualniTrioly=false;
  ui.lessonPanel.classList.remove("visual-teacher-preview");
  const panel=document.getElementById("visualRhythmTeacher");
  if(panel)panel.hidden=true;
  if(aktualniObrazovka==="lesson")ui.pageHeading.textContent=NAZVY_OBRAZOVEK.lesson;
}

function vyberLekci(cislo) {
  if(typeof zakladyPovinne==="function"&&zakladyPovinne()&&!LEKCE[cislo]?.volnePristupna&&!LEKCE[cislo]?.nepovinna){otevriZaklady();return;}
  if (!lekceOdemcena(cislo)) return;
  if(cislo!==vybranaLekce&&typeof pomlkyKrok!=="undefined")pomlkyKrok=0;
  if(cislo!==vybranaLekce&&LEKCE[cislo]?.krok==="two-hands-pair"&&typeof rezimyLekceSouhry==="function"){if(doprovodRezim==="souhra")souhraVlastniPocet=souhraPocet;doprovodRezim=rezimyLekceSouhry(LEKCE[cislo])[0];if(doprovodRezim==="souhra")souhraPocet=souhraVlastniPocet;}
  vybranaLekce = cislo;
  nastavKlicAktualniLekce();
  navigaceAkademie.posledni = cislo;
  otevrenaKapitola = kapitolaProLekci(cislo);
  if(typeof vetevProLekciAkademie==="function"&&typeof vetevAkademie!=="undefined"&&filtrLekci==="all")vetevAkademie=vetevProLekciAkademie(cislo);
  if (typeof filtrLekci === "undefined" || filtrLekci === "all") navigaceAkademie.otevrenaKapitola = otevrenaKapitola;
  ulozNavigaciAkademie();
  lekceRezim = "practice";
  ui.academyCoach.textContent = LEKCE[cislo].rada;
  if (typeof aktualizujRezimAkademie === "function") aktualizujRezimAkademie();
  vykresliAkademii();
  if(typeof jeTeoretickaLekce==="function"&&jeTeoretickaLekce(cislo)){zobrazObrazovku("lesson");otevriVizualniTrioly();return;}
  pripravCviceni();
  zobrazObrazovku("lesson");
  if(typeof maZobrazitVizualniVyklad==="function"&&maZobrazitVizualniVyklad(cislo))otevriVizualniTrioly();
}

function prepniVyuku(rezim) {
  const novaAkademie = rezim === "academy";
  if (novaAkademie !== akademieAktivni) {
    if (novaAkademie) {
      volnaNastaveni = {...volba};
      Object.assign(volba, {mode: akademieVolby.mode, tempo: akademieVolby.tempo, clef: "treble", answer: "keyboard"});
      vybranaLekce = typeof domaciCil==="function"?domaciCil():postupAkademie.zkousky.findIndex((p) => p < 2);
      if (vybranaLekce < 0) vybranaLekce = LEKCE.length - 1;
      if(typeof pomlkyKrok!=="undefined")pomlkyKrok=0;
      volba.clef = klicLekce(vybranaLekce);
      lekceRezim = "practice";
    } else {
      Object.assign(volba, volnaNastaveni);
    }
    akademieAktivni = novaAkademie;
  }
  bezi = false;
  if (ui.shell.classList.contains("focus")) nastavSoustredeni(false);
  ui.shell.classList.toggle("academy-mode", akademieAktivni);
  for (const typ of ["mode", "clef", "answer", "error"]) vyberTlacitko(typ, volba[typ]);
  document.querySelectorAll("button[data-academy-answer]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.academyAnswer === volba.answer)));
  aktualizujRezimAkademie();
  nastavTempo(volba.tempo);
  vykresliAkademii();
  ui.academyCoach.textContent = LEKCE[vybranaLekce].rada;
  vytvorKlaviaturu();
  vytvorNazvy();
  prepniOdpoved();
  pripravCviceni();
}

function spustLekci(rezim) {
  if(typeof vizualniTrioly!=="undefined"&&vizualniTrioly)return;
  if (!akademieAktivni) return;
  if(typeof jeLekceDvojic==="function"&&jeLekceDvojic()&&typeof doprovodRezim!=="undefined"&&doprovodRezim!=="souhra"){
    if(doprovodRezim==="akord"&&ucitelProfil()!=="midi")return;
    rezim="practice";
  }
  if(typeof jeTeoretickaLekce==="function"&&jeTeoretickaLekce()){otevriVizualniTrioly();return;}
  const bonus=typeof bonusProLekci==="function"?bonusProLekci():null;
  if(bonus){spustBonus(bonus);return;}
  lekceRezim = typeof ucitelRidiCteni==="function"&&ucitelRidiCteni()?planCteniUcitel().rezim:rezim;
  if (vybranaLekce === 28) melodieVzor = null;
  pripravCviceni();
  soustredeniRucne = false;
  navratPoHrani = "lesson";
  zobrazObrazovku("play");
  // Rytmus používá stejnou pevnou hrací plochu jako čtení not.
  // Klaviatura zůstává dole i během poslechu a před prvním pokusem.
  if (jeRytmickaLekce() && jeKompaktniDisplej(window.innerWidth, window.innerHeight)) nastavSoustredeni(true);
  // Rytmus začíná didaktickým poslechem; hráč si sám spustí čtyři doby.
  if (!jeRytmickaLekce()) spustCviceni();
}

function zaznamenejRezimSouhry(postup,lekce,id,rezim){
  if(!lekce?.skupinaSouhry||!rezimyLekceSouhry(lekce).includes(rezim))return false;
  const mapa=postup.souhraRezimy??={};mapa[rezim]=true;
  if(rezimyLekceSouhry(lekce).filter(x=>x!=="akord"&&x!=="metronom-ctvrt").every(x=>mapa[x]===true))postup.zkousky[id]=2;
  return true;
}
function vyhodnotLekci(spravne, presnost) {
  if (!akademieAktivni) return;
  if(typeof bonusAktivni!=="undefined"&&bonusAktivni){bonusVyhodnot(spravne,presnost);return;}
  if(typeof ucitelRidiCteni==="function"&&ucitelRidiCteni()){vyhodnotCteniUcitel(spravne,presnost);return;}
  if(typeof ucitelRidiPolohy==="function"&&ucitelRidiPolohy()){
    const k=krokMidiPoloh();
    const postup=presnost===100&&ucitelPokus?.dokonceny===true&&LubaPrstoklad.posunKroku(localStorage,vybranaLekce,k);
    dalsiKrokAkademie=postup&&k===2?"exam":"practice";
    ui.resultTitle.textContent=postup?"Poloha procvičena! ✓":"Ještě procvičíme polohu";
    ui.resultSummary.textContent=spravne+" z "+cviceni.length+" not na první pokus. "+(postup?(k===2?"Teď můžeš zkusit zkoušku čtení.":"Pokračujeme další polohou. Před hraním si přečti výklad učitele."):"Zopakuj stejný krok bez spěchu. Pokrok v poloze vyžaduje bezchybnou sérii.");
    ui.resultAgain.textContent=postup?(k===2?"Zkusit zkoušku 🎓":"Další poloha 🎹"):"Zopakovat 🎹";
    ui.resultRecord.hidden=true;
    return;
  }
  if(typeof jeLekceDvojic==="function"&&jeLekceDvojic()){
    if(cviceni[0]?.doprovod){
      if(presnost===100&&typeof zaznamenejRezimSouhry==="function"&&typeof LEKCE!=="undefined"&&LEKCE[vybranaLekce]?.skupinaSouhry){
        const pred={...postupAkademie.souhraRezimy},zk=postupAkademie.zkousky[vybranaLekce];
        if(zaznamenejRezimSouhry(postupAkademie,LEKCE[vybranaLekce],vybranaLekce,cviceni[0].doprovod)&&!ulozPostupAkademie()){postupAkademie.souhraRezimy=pred;postupAkademie.zkousky[vybranaLekce]=zk;}
      }
      dalsiKrokAkademie="practice";ui.resultTitle.textContent=presnost===100?"Melodie a doprovod! ✓":"Souhra krok za krokem";
      ui.resultSummary.textContent=spravne+" z "+cviceni.length+(cviceni[0]?.metronomRukou?" kroků na první pokus v tempu "+tempoSouhry()+" BPM.":cviceni[0]?.drzeni?" kroků na první pokus. Trénuješ držení tónu, zatím bez měření tempa.":" souzvuků na první pokus. Pokračuj vlastním tempem, bez zkoušky.");
      ui.resultAgain.textContent="Nová melodie 🎹";ui.resultRecord.hidden=true;return;
    }
    const zk=lekceRezim==="exam",p=souhraPocet===2?postupAkademie.zkousky:(postupAkademie.souhra??={3:0,4:0,5:0}),i=souhraPocet===2?vybranaLekce:souhraPocet;let ulozeno=true;
    if(zk&&presnost===100&&p[i]<2){p[i]++;ulozeno=ulozPostupAkademie();if(!ulozeno)p[i]--;}
    const hotova=p[i]===2;dalsiKrokAkademie=presnost===100&&!hotova?"exam":"practice";
    ui.resultTitle.textContent=hotova?"Souhra zvládnuta! 🎹":presnost===100?"Obě ruce spolu! ✓":"Souhra krok za krokem";
    ui.resultSummary.textContent=spravne+" z "+cviceni.length+(typeof jeLekceTrojic==="function"&&jeLekceTrojic()?" souzvuků":" dvojic")+" na první pokus. "+(hotova?"Dobrovolná lekce dokončena.":presnost===100?"Můžeš zkusit dobrovolnou zkoušku s novým pořadím.":"Zkus znovu v klidu.")+(ulozeno?"":" Postup se nepodařilo uložit.");
    ui.resultAgain.textContent=dalsiKrokAkademie==="exam"?"Dobrovolná zkouška 🎓":"Procvičit znovu 🎹";ui.resultRecord.hidden=true;vykresliAkademii();return;
  }
  const zkouska = lekceRezim === "exam";
  const hotovaPredPokusem = postupAkademie.zkousky[vybranaLekce] === 2;
  let ulozeno = true;
  if (typeof jeMelodieCteni === "function" && jeMelodieCteni()) {
    const noty = cviceni.filter(n => n.delkaDoby);
    const pocet = noty.filter(n => n.stav === "ok").length;
    const pripraven = pocet >= Math.ceil(noty.length * .8);
    dalsiKrokAkademie = pripraven ? "melody-onset" : "practice";
    ui.resultTitle.textContent = pripraven ? "Melodii jsi přečetl! ✓" : "Čtení not se zlepšuje 🎵";
    ui.resultSummary.textContent = `${pocet} z ${noty.length} not na první pokus. ${pripraven ? "Teď přidáme metronom k nové melodii." : "Zkus další krátkou melodii v klidu."}`;
    ui.resultAgain.textContent = pripraven ? "2. Přidat rytmus 🎹" : "Nová melodie 🎹";
    ui.resultRecord.hidden = true;
    if (ui.resultCorrectLabel) ui.resultCorrectLabel.textContent = `Správně z ${noty.length}`;
    if (ui.resultCorrect) ui.resultCorrect.textContent = String(pocet);
    if (ui.resultWrong) ui.resultWrong.textContent = String(noty.length - pocet);
    if (ui.resultAccuracy) ui.resultAccuracy.textContent = `${Math.round(pocet / noty.length * 100)} %`;
    return;
  }
  if (typeof jeMelodieJenStisky === "function" && jeMelodieJenStisky()) {
    // Počítáme skutečné noty, nikoli doby půlové. Nepřimícháváme jednodušší
    // pokus do statistik plného rytmu ani do zkoušek.
    const noty = cviceni.filter(n => n.delkaDoby);
    const pocet = noty.filter(n => n.stav === "ok").length;
    const pripraven = pocet >= Math.ceil(noty.length * .8);
    dalsiKrokAkademie = pripraven ? "melody-full" : "practice";
    ui.resultTitle.textContent = pripraven ? "Tóny a rytmus zvládáš! 🎵" : "Učíme se rytmus krok za krokem";
    ui.resultSummary.textContent = `${pocet} z ${noty.length} správných nástupů. Délku držení jsme nehodnotili. ${pripraven ? "Teď zkus přidat délky not." : "Poslouchej tik a zkus znovu; nikam nespěcháme."}`;
    ui.resultAgain.textContent = pripraven ? "3. Přidat délky not 🎹" : "Nová melodie 🎹";
    if (ui.resultCorrectLabel) ui.resultCorrectLabel.textContent = `Správně z ${noty.length}`;
    if (ui.resultCorrect) ui.resultCorrect.textContent = String(pocet);
    if (ui.resultWrong) ui.resultWrong.textContent = String(noty.length - pocet);
    if (ui.resultAccuracy) ui.resultAccuracy.textContent = `${Math.round(pocet / noty.length * 100)} %`;
    ui.resultRecord.hidden = true;
    return;
  }
  if(typeof kratkePomlkyHodnocene==="function"&&jednotkaKratkychPomlk()===.25&&!zkouska&&!(typeof jeZaverecnyRytmus==="function"&&jeZaverecnyRytmus())){
    const pocet=kratkePomlkyHodnocene(cviceni).length;
    const dalsi=pomlkyKrok<5&&presnost>=80;
    dalsiKrokAkademie=dalsi?"rest-next":pomlkyKrok===5&&presnost===100?"exam":"practice";
    ui.resultTitle.textContent=presnost===100?"Pomlky správně! ✓":"Pomlky krok za krokem";
    ui.resultSummary.textContent=`${spravne} z ${pocet} not a pomlk správně. ${dalsi?"Zkus další stupeň.":dalsiKrokAkademie==="exam"?"Můžeš zkusit zkoušku bez nápovědy.":"Zkus stejný stupeň, případně zpomal tempo."}`;
    ui.resultAgain.textContent=dalsi?"Další stupeň 🎹":dalsiKrokAkademie==="exam"?"Zkusit zkoušku 🎓":"Zopakovat 🎹";
    ui.resultRecord.hidden=true;return;
  }
  if(typeof jeLekcePomlk==="function" && jeLekcePomlk() && !zkouska&&!(typeof jeZaverecnyRytmus==="function"&&jeZaverecnyRytmus())){
    const dalsi=pomlkyKrok<3 && presnost>=80;
    dalsiKrokAkademie=dalsi?"rest-next":pomlkyKrok===3 && presnost===100?"exam":"practice";
    ui.resultTitle.textContent=presnost===100?"Pomlky správně! ✓":"Pomlky krok za krokem";
    ui.resultSummary.textContent=`${spravne} z ${cviceni.length} ${(typeof jednotkaKratkychPomlk==="function"?jednotkaKratkychPomlk():1)===.25?"čtvrtin doby":"dob"} správně. ${dalsi?"Zkus další stupeň.":dalsiKrokAkademie==="exam"?"Můžeš zkusit zkoušku bez nápovědy.":"Zopakuj stejný stupeň."}`;
    ui.resultAgain.textContent=dalsi?"Další stupeň 🎹":dalsiKrokAkademie==="exam"?"Zkusit zkoušku 🎓":"Zopakovat 🎹";
    ui.resultRecord.hidden=true;
    return;
  }
  const hodnocene=typeof kratkePomlkyHodnocene==="function"?kratkePomlkyHodnocene(cviceni):cviceni;
  const ulozenTrener = ulozVysledekTrenera(vybranaLekce, hodnocene, lekceRezim, presnost);
  if (zkouska && presnost === 100 && postupAkademie.zkousky[vybranaLekce] < 2) {
    postupAkademie.zkousky[vybranaLekce] += 1;
    ulozeno = ulozPostupAkademie();
  }
  const hotova = postupAkademie.zkousky[vybranaLekce] === 2;
  const dalsiCislo=typeof dalsiHlavniLekce==="function"?dalsiHlavniLekce(vybranaLekce,LEKCE):vybranaLekce+1;
  const dalsi = hotova && !hotovaPredPokusem && dalsiCislo>=0 && dalsiCislo<LEKCE.length && !LEKCE[dalsiCislo].pripravujeme;
  if(typeof jeHarmonickyKviz==="function"&&jeHarmonickyKviz()){
    dalsiKrokAkademie=hotova?(dalsi?"next":"practice"):presnost===100?"exam":"practice";
    ui.resultTitle.textContent=hotova?"Lekce zvládnuta! 🏆":presnost===100?(zkouska?"Bezchybná zkouška!":"Kvíz zvládnutý!"):"Ještě si to procvičíme";
    ui.resultSummary.textContent=spravne+" z "+cviceni.length+" otázek správně na první pokus. "+(hotova?"Dvě bezchybné zkoušky.":presnost===100?(zkouska?"Zbývá druhá zkouška.":"Zkus zkoušku bez nápovědy."):"Přečti si znovu vysvětlení učitele.");
    ui.resultAgain.textContent=dalsi?"Další lekce 🎹":hotova||presnost<100?"Procvičit znovu":zkouska?"Druhá zkouška 🎓":"Zkusit zkoušku 🎓";
    if(!ulozeno)ui.resultSummary.textContent+=" Pozor: postup se nepodařilo uložit.";
    if(!ulozenTrener)ui.resultSummary.textContent+=" Statistiky se nepodařilo uložit.";
    ui.resultRecord.hidden=true;vykresliAkademii();return;
  }
  const spatneNoty = [...new Set(cviceni.filter((n) => n.stav !== "ok").map((n) => jmenoBezOktavy(n.midi)))];
  const problemove = slabeNotyTrenera(vybranaLekce).slice(0, 2).map(nazevNoty);
  if (["pulse", "duration"].includes(LEKCE[vybranaLekce].typ)) {
    const delky = jeLekceDelek();
    const drzeni = jeLekceDrzeni();
    const osminy = typeof jeLekceOsminova === "function" && jeLekceOsminova();
    const triola=typeof jeLekceTriol==="function"&&jeLekceTriol();
    const takt=typeof jeLekceTaktu==="function"&&jeLekceTaktu();
    const celkem = hodnocene.length;
    const jednotka = drzeni || osminy ? "not" : (typeof jednotkaKratkychPomlk==="function"?jednotkaKratkychPomlk():1)===.25?"not a pomlk":"dob";
    const tolerance = delky ? toleranceDelky() : DELKA_TOLERANCE_MS;
    const chyby = hodnocene.filter((p) => p.stav !== "ok");
    const kratce = chyby.filter((p) => p.stav === "bad" && p.odchylkaDelky < -tolerance).length;
    const dlouze = chyby.filter((p) => p.stav === "bad" && p.odchylkaDelky > tolerance).length;
    const brzy = chyby.filter((p) => p.stav === "bad" && !(Math.abs(p.odchylkaDelky ?? 0) > tolerance) && p.odchylkaRytmu < 0).length;
    const pozde = chyby.filter((p) => p.stav === "bad" && !(Math.abs(p.odchylkaDelky ?? 0) > tolerance) && p.odchylkaRytmu >= 0).length;
    const vynechano = chyby.filter((p) => p.stav === "miss").length;
    const rada = (typeof jeZaverecnyRytmus==="function"&&jeZaverecnyRytmus()&&chyby.some(p=>p.chybaTonu)) ? "Přečti si výšku not ještě jednou." : (typeof jednotkaKratkychPomlk==="function"&&jednotkaKratkychPomlk()===.25&&chyby.length) ? (chyby.some(p=>p.pomlka)?"Zkontroluj ticho během pomlky. Počítej čtyři stejné díly každé doby.":"Sleduj krátké hodnoty a načasuj stisk i uvolnění podle poddělení doby.") : chyby.some(p=>p.chybaTonu) ? "Některé tóny nebyly správné. Při čtení sleduj linky a mezery." : drzeni && kratce ? "Klávesu pouštíš příliš brzy. Počkej na oranžovou zónu nebo konec linky."
      : drzeni && dlouze ? "Klávesu držíš moc dlouho. Uvolni ji na konci linky."
        : vynechano ? "Zkus počítat nahlas raz, dva, tři, čtyři."
      : delky && kratce > dlouze && kratce ? "Některé noty pouštíš předčasně. Půlovou podrž i přes druhou dobu." : delky && dlouze ? "Některé tóny držíš moc dlouho. Uvolni je včas."
        : brzy > pozde ? "Trochu předbíháš – vyčkej na kliknutí." : pozde ? "Hraj o chloupek dříve, přesně s kliknutím." : "Všechny doby sedí!";
    if (!zkouska && typeof jeMelodieRytmu === "function" && jeMelodieRytmu()) {
      dalsiKrokAkademie = presnost === 100 && !hotova ? "exam" : "practice";
      ui.resultTitle.textContent = presnost === 100 ? "Melodie zahraná! ✓" : "Zkusíme melodii znovu";
      ui.resultSummary.textContent = `${spravne} z ${celkem} ${typeof jeZaverecnyRytmus==="function"&&jeZaverecnyRytmus()?"not a pomlk":"dob"} správně. ${rada} ${dalsiKrokAkademie === "exam" ? "Můžeš zkusit zkoušku tónů, nástupů a délek." : "Zkus novou melodii nebo si tuto zopakuj."}`;
      ui.resultAgain.textContent = dalsiKrokAkademie === "exam" ? "Zkusit zkoušku 🎓" : "Nová melodie 🎹";
    } else if (!zkouska) {
      dalsiKrokAkademie = hotova ? "practice" : presnost === 100 ? "exam" : "practice";
      ui.resultTitle.textContent = presnost === 100 ? (osminy ? (takt?"Takty v rytmu! 🥳":triola?"Trioly už zvládáš! 🥳":"Osminové už zvládáš! 🥳") : drzeni ? (typeof jeSmisenaLekceDelek === "function" && jeSmisenaLekceDelek() ? "Délky už umíš střídat! 🥳" : `${pocetDobDrzeni() === 4 ? "Čtyři doby" : pocetDobDrzeni() === 2 ? "Dvě doby" : "Jednu dobu"} už držíš! 🥳`) : delky ? "Délky not zvládáš! 🥳" : "To je pravidelný puls! 🥳") : "Rytmus se začíná usazovat! 🎵";
      ui.resultSummary.textContent = `${spravne} z ${celkem} ${jednotka} správně. ${rada} ${hotova ? "Lekce zůstává dokončená; můžeš cvičit znovu, kolikrát chceš." : presnost === 100 ? "Teď můžeš zkusit zkoušku." : osminy ? (takt?"Zkus znovu tři jednoduché takty.":triola?"Ještě si procvičíme tři tóny na dobu.":"Ještě si procvičíme dvě osminové na dobu.") : delky ? "Ještě společně procvičíme držení kláves." : "Ještě společně procvičíme pravidelnou dobu."}`;
      ui.resultAgain.textContent = hotova || presnost < 100 ? "Procvičit znovu 🎹" : "Zkusit zkoušku 🎓";
    } else if (presnost < 100) {
      dalsiKrokAkademie = "practice";
      if (typeof jeMelodieRytmu === "function" && jeMelodieRytmu()) melodieKrok = "full";
      ui.resultTitle.textContent = "Zkouška je užitečná i s chybou ❤️";
      ui.resultSummary.textContent = `${spravne} z ${celkem} ${jednotka}. ${rada} Ke splnění potřebuješ všech ${celkem} ${jednotka} správně. Teď si to zopakujeme.`;
      ui.resultAgain.textContent = typeof jeMelodieRytmu === "function" && jeMelodieRytmu() ? "Procvičit novou melodii 🎹" : osminy ? (takt?"Procvičit takty 🎹":triola?"Procvičit trioly 🎹":"Procvičit osminové 🎹") : delky ? "Procvičit délky 🎹" : "Procvičit puls 🎹";
    } else {
      dalsiKrokAkademie = dalsi ? "next" : hotova ? "practice" : "exam";
      ui.resultTitle.textContent = hotova ? (osminy ? (takt?"Takty zvládnuté! 🏆":triola?"Trioly zvládnuté! 🏆":"Osminové zvládnuté! 🏆") : delky ? "Délky not zvládnuté! 🏆" : "Rytmus zvládnutý! 🏆") : (osminy ? (takt?"První bezchybná série taktů! 🥳":triola?"První bezchybná série triol! 🥳":"První bezchybná osminová série! 🥳") : delky ? "První bezchybná délka! 🥳" : "První bezchybný puls! 🥳");
      ui.resultSummary.textContent = hotova
        ? (hotovaPredPokusem ? "Bezchybná opakovací zkouška! Původní splnění i další lekce zůstávají zachované." : dalsi ? "Dvě bezchybné zkoušky! Další lekce je odemčená." : LEKCE[vybranaLekce].nepovinna?"Bonusová výzva zvládnutá! Můžeš se vrátit do Akademie.":"Dvě bezchybné zkoušky! Další lekci společně připravíme.")
        : osminy ? (takt?"První zkouška zvládnutá. Ještě jednou všechny tři takty.":triola?"První zkouška zvládnutá. Ještě jednou čtyři trioly.":"První zkouška zvládnutá. Ještě jednou šestnáct osminových ve správném rytmu!")
        : drzeni ? (typeof jeSmisenaLekceDelek === "function" && jeSmisenaLekceDelek() ? "První zkouška zvládnutá. Ještě jednou deset správně rozpoznaných délek!" : `První zkouška zvládnutá. Ještě jednou deset správně držených ${pocetDobDrzeni() === 4 ? "celých" : pocetDobDrzeni() === 2 ? "půlových" : "čtvrťových"} not!`)
          : (typeof jednotkaKratkychPomlk==="function"?jednotkaKratkychPomlk():1)===.25?(typeof jeZaverecnyRytmus==="function"&&jeZaverecnyRytmus()?"První zkouška zvládnutá. Ještě jedna nová melodie!":"První zkouška zvládnutá. Ještě jedna nová série krátkých pomlk!"): delky ? "První zkouška zvládnutá. Ještě jednou dvacet správně zahraných a držených dob!" : "První zkouška zvládnutá. Ještě jednou dvacet stejně pravidelných dob!";
      ui.resultAgain.textContent = dalsi ? "Další lekce 🎹" : hotova ? "Procvičit znovu" : "Druhá zkouška 🎓";
      if(hotova&&!LEKCE[vybranaLekce].nepovinna&&typeof dostupnaVyukaHotova==="function"&&dostupnaVyukaHotova()){
        dalsiKrokAkademie="available-done";ui.resultTitle.textContent=typeof jeZaverecnyRytmus==="function"&&jeZaverecnyRytmus()?"Délky not a rytmus zvládnuté! 🏆":"Hlavní výuka zvládnutá! 🏆";ui.resultSummary.textContent="Další lekce připravujeme. Zkoušku už nemusíš opakovat. Tvůj pokrok je zachovaný.";ui.resultAgain.textContent="Zpět do Akademie 🎓";
      }
    }
    if (!ulozeno) ui.resultSummary.textContent += " Pozor: postup se nepodařilo uložit.";
    if (!ulozenTrener) ui.resultSummary.textContent += " Statistiky trenéra se nepodařilo uložit.";
    ui.resultRecord.hidden = true;
    ui.academyCoach.textContent = LEKCE[vybranaLekce].rada;
    vykresliAkademii();
    if(typeof bonusProLekci==="function"&&bonusProLekci()&&presnost<100){
      dalsiKrokAkademie="bonus";
      ui.resultTitle.textContent="Připravil jsem ti bonus 🎯";
      ui.resultSummary.textContent+=" Teď si samostatně procvičíme okamžik uvolnění a potom se vrátíme.";
      ui.resultAgain.textContent="Bonusové cvičení 🎯";
      if(ui.resultRepeatMelody)ui.resultRepeatMelody.hidden=true;
    }
    return;
  }
  if (!zkouska) {
    dalsiKrokAkademie = hotova ? "practice" : presnost === 100 ? "exam" : "practice";
    ui.resultTitle.textContent = presnost === 100 ? "To už vypadá skvěle! 🥳" : "Každá nota tě posouvá! 🎹";
    ui.resultSummary.textContent = presnost === 100
      ? `Procvičeno ${spravne} z ${CELKEM} not. Můžeš zkusit zkoušku${volba.mode === "moving" ? " ve zvoleném tempu" : " bez časového tlaku"}.`
      : `Procvičeno ${spravne} z ${CELKEM} not. Ještě si to spolu zopakujeme.${problemove.length ? ` Příště se víc zaměříme na ${problemove.join(" a ")}.` : ""}`;
    ui.resultAgain.textContent = hotova || presnost < 100 ? "Procvičit znovu 🎹" : "Zkusit zkoušku 🎓";
  } else if (presnost < 100) {
    dalsiKrokAkademie = "practice";
    ui.resultTitle.textContent = "Tohle ještě doladíme ❤️";
    ui.resultSummary.textContent = `K odemčení potřebuješ bezchybnou zkoušku. ${spatneNoty.length ? `Zkus zopakovat: ${spatneNoty.join(", ")}.` : "Zkus to znovu."} Připravím ti cílené procvičování.`;
    ui.resultAgain.textContent = "Procvičit slabé noty 🎹";
  } else {
    dalsiKrokAkademie = dalsi ? "next" : hotova ? "practice" : "exam";
    ui.resultTitle.textContent = hotova ? "Lekce zvládnuta! 🏆" : "Bezchybná zkouška! 🥳";
    ui.resultSummary.textContent = hotova ? (dalsiCislo>=0?"Dvě samostatné bezchybné zkoušky! Další lekce je odemčená.":"Dvě samostatné bezchybné zkoušky! Lekce je zvládnutá.") : "Paráda! Jednu bezchybnou zkoušku máš. Ještě druhá, s jiným pořadím not.";
    ui.resultAgain.textContent = dalsi ? "Další lekce 🎹" : hotova ? "Procvičit znovu" : "Druhá zkouška 🎓";
  }
  if (!ulozeno) ui.resultSummary.textContent += " Pozor: prohlížeč neumožnil uložit postup.";
  if (!ulozenTrener) ui.resultSummary.textContent += " Statistiky trenéra se nepodařilo uložit.";
  ui.resultRecord.hidden = true;
  ui.academyCoach.textContent = LEKCE[vybranaLekce].rada;
  vykresliAkademii();
}

function svg(tag, atributy = {}, text = "") {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [nazev, hodnota] of Object.entries(atributy)) el.setAttribute(nazev, String(hodnota));
  if (text) el.textContent = text;
  return el;
}

function nazevNoty(midi) {
  return `${NAZVY[midi % 12]}${Math.floor(midi / 12) - 1}`;
}

function jmenoBezOktavy(midi) { return NAZVY[midi % 12]; }

function sediNota(zahrana, cilova, jenNazev) {
  return jenNazev ? zahrana % 12 === cilova % 12 : zahrana === cilova;
}

function rozsahProCviceni(klic, obaKlice, naSirku) {
  return obaKlice && naSirku ? NOTY_BEZ_POMOCNYCH[klic] : PRAHA_NOT[klic];
}

function omezTempo(tempo, minimum = 20) {
  return Math.max(minimum, Math.min(140, Math.round(tempo / 5) * 5));
}

function jeKompaktniDisplej(sirka, vyska) {
  return sirka <= 760 || (sirka > vyska && vyska <= 650);
}

function jenJednaOktava(sirkaKlaviatury, sirkaOkna, vyskaOkna) {
  return sirkaKlaviatury < 616;
}

function presnaDotykovaOdpoved(sirkaKlaviatury, sirkaOkna, vyskaOkna, klic) {
  // Jen při hře na šířku, kdy obě oktávy opravdu vidíme. Střídání obou
  // klíčů zatím přesahuje rozsah této dvouoktávové klaviatury.
  return sirkaOkna > vyskaOkna && !jenJednaOktava(sirkaKlaviatury, sirkaOkna, vyskaOkna) && klic !== "both";
}

// Rozestupy přizpůsobujeme šířce tak, aby se další nota vždy přihnala
// zpoza pravého okraje, a ne náhle objevila uprostřed osnovy.
function rozvrhOsnovy(sirka, preview) {
  // O 7 % skutečné šířky více doprava než dříve, bez změny tempa nebo
  // počtu not v náhledu. Na širokém displeji stále zůstává většina prostoru vpravo.
  // Nejmenší šířky musí stále pojmout čtyři noty s minimálním
  // rozestupem 39. Poloha čáry zůstává stejná pro všechny volby náhledu.
  const caraX = Math.min(sirka - 5 - 4 * 39, Math.max(104, Math.min(152, sirka * .31)) + sirka * .07);
  const nastup = Math.max(1, Math.min(4, Math.round(preview))) + 1;
  // U čtecí čáry zbývá místo pro daný počet následujících not.
  // Další nota (i první nota na startu) začíná za pravým okrajem.
  const posuvky=typeof akademieAktivni!=="undefined"&&akademieAktivni&&typeof LEKCE!=="undefined"&&typeof vybranaLekce!=="undefined"&&["sharp-reading","flat-reading"].includes(LEKCE[vybranaLekce]?.krok);
  const rozestup = Math.max(posuvky?57:39, (sirka - caraX + 22) / nastup);
  return {caraX, rozestup, nastup};
}

function vyskaNoty(midi, klic, horni = HORE, roztec = VYSKA_LINKY) {
  const jmeno = NAZVY[midi % 12];
  const diatonicke = PRIROZENE.indexOf(jmeno);
  if (diatonicke < 0) return horni + 2 * roztec;
  const oktava = Math.floor(midi / 12) - 1;
  const odspodu = klic === "treble" ? 4 * 7 + 2 : 2 * 7 + 4;
  return horni + 4 * roztec - (oktava * 7 + diatonicke - odspodu) * (roztec / 2);
}

function barvaNoty(polozka, aktualni) {
  if (polozka.stav === "ok") return "#6ee0b4";
  if (polozka.stav === "bad" || polozka.stav === "miss") return "#ff9e9e";
  return aktualni ? "#65deeb" : "#f1f7f8";
}

function kresliJednuNotu(midi, klic, horni, roztec, mala = false, zapis=null) {
  const y = vyskaNoty(zapis?.zaklad??midi, klic, horni, roztec);
  const skupina = svg("g");
  const linky = svg("g", {stroke: "#9dbcc3", "stroke-width": mala ? 1.2 : 1.7});
  const spodni = horni + 4 * roztec;
  const polovina = mala ? 12 : 17;
  if (y > spodni) {
    for (let linka = spodni + roztec; linka <= y + .2; linka += roztec) {
      linky.append(svg("line", {x1: -polovina, x2: polovina, y1: linka, y2: linka}));
    }
  }
  if (y < horni) {
    for (let linka = horni - roztec; linka >= y - .2; linka -= roztec) {
      linky.append(svg("line", {x1: -polovina, x2: polovina, y1: linka, y2: linka}));
    }
  }
  const nahoru = y >= horni + 2 * roztec;
  const radius = mala ? 9 : 12;
  const delkaStonku = mala ? Math.max(34, roztec * 2.9) : 45;
  const hlavicka = svg("ellipse", {cx: 0, cy: y, rx: radius, ry: mala ? 5.8 : 8, transform: `rotate(-21 0 ${y})`});
  // Napojení až na obvodu hlavičky: nahoru zprava, dolů zleva.
  // Původní y1=y protínalo ovál a nožička vypadala posunutá i u čtení not.
  const stonekX = (nahoru ? 1 : -1) * radius * Math.cos(21 * Math.PI / 180);
  const stonekY = y + (nahoru ? -1 : 1) * radius * Math.sin(21 * Math.PI / 180);
  const stonek = svg("line", {
    x1: stonekX,
    x2: stonekX,
    y1: stonekY,
    y2: nahoru ? stonekY - delkaStonku : stonekY + delkaStonku,
    "stroke-width": mala ? 1.8 : 2.6, "stroke-linecap": "round",
  });
  skupina.append(linky, hlavicka, stonek);
  if(zapis?.znak)skupina.append(svg("text",{x:mala?-18:-23,y:y+(mala?5:7),"font-size":mala?22:27,"font-family":"Noto Music, Segoe UI Symbol, serif","text-anchor":"middle",fill:"#eaf9fb",class:"score-accidental"},zapis.znak));
  return {skupina, hlavicka, stonek, klic};
}

let polohyPredchoziVolba=null;
function midiPolohy(){
  return typeof LubaPrstoklad!=="undefined"&&ucitelProfil()==="midi"&&akademieAktivni&&LubaPrstoklad.vicePoloh(vybranaLekce);
}
function krokMidiPoloh(){return midiPolohy()?LubaPrstoklad.krok(localStorage,vybranaLekce):3;}
function ucitelRidiPolohy(){return midiPolohy()&&krokMidiPoloh()<3;}
function pouzijPlanPoloh(){
  if(ucitelRidiPolohy()){
    if(!polohyPredchoziVolba)polohyPredchoziVolba={mode:volba.mode,answer:volba.answer,error:volba.error};
    lekceRezim="practice";volba.mode="still";volba.answer="keyboard";volba.error="stop";
    prepniOdpoved();
  }else if(polohyPredchoziVolba){
    if(akademieAktivni&&!ucitelRidiCteni())Object.assign(volba,polohyPredchoziVolba);
    polohyPredchoziVolba=null;
    prepniOdpoved();
  }
}
function zobrazitPrstokladMidi(){
  return typeof LubaPrstoklad!=="undefined"&&LubaPrstoklad.zapnuto(localStorage)&&(!akademieAktivni?ucitelProfil()==="midi":LubaPrstoklad.aktivni(ucitelProfil()==="midi",akademieAktivni,vybranaLekce,true));
}
function aktualizujRaduPrstokladu(){
  if(!ui.academyCoach||!LEKCE[vybranaLekce])return;
  const rada=(zobrazitPrstokladMidi()||midiPolohy())?LubaPrstoklad.rada(vybranaLekce,nazevNoty,krokMidiPoloh()):"";
  ui.academyCoach.textContent=(rada?rada+"\n\n":"")+LEKCE[vybranaLekce].rada;
}
function aktualizujTlacitkoPrstokladu(){
  const b=document.getElementById("midiFingering");
  if(!b||typeof LubaPrstoklad==="undefined")return;
  const zap=LubaPrstoklad.zapnuto(localStorage);
  b.setAttribute("aria-pressed",String(zap));b.textContent=zap?"Prstoklad: zapnuto":"Prstoklad: vypnuto";
}
function vytvorNotu(polozka, rozvrh, prstoklad=null) {
  const skupina = svg("g");
  const klic = polozka.klic || volba.clef;
  // Obě osnovy jsou stále viditelné, ale jedno místo obsahuje pouze
  // jednu aktivní notu – náhodně v houslovém nebo basovém klíči.
  const noty = volba.clef === "both"
    ? [kresliJednuNotu(polozka.midi, klic, klic === "treble" ? rozvrh.trebleTop : rozvrh.bassTop, rozvrh.dualRoztec, true, polozka.zapis)]
    : [kresliJednuNotu(polozka.midi, klic, HORE, VYSKA_LINKY, false, polozka.zapis)];
  if(volba.clef==="both"&&Number.isInteger(polozka.druhaMidi))noty.push(kresliJednuNotu(polozka.druhaMidi,"bass",rozvrh.bassTop,rozvrh.dualRoztec,true));
  for (const nota of noty) skupina.append(nota.skupina);
  if(prstoklad){
    const y=volba.clef==="both"?(klic==="treble"?rozvrh.trebleY:rozvrh.bassY):rozvrh.singleY;
    skupina.append(svg("text",{x:0,y,"text-anchor":"middle","font-size":volba.clef==="both"?13:15,"font-weight":700,fill:"#bcecf0",class:"score-fingering"},(prstoklad.posun?"↔ ":"")+prstoklad.prst));
  }
  if(Number.isInteger(polozka.druhaMidi)&&polozka.druhyPrstoklad&&rozvrh.bassY!==undefined){const p=polozka.druhyPrstoklad;skupina.append(svg("text",{x:0,y:rozvrh.bassY,"text-anchor":"middle","font-size":13,"font-weight":700,fill:"#bcecf0",class:"score-fingering"},(p.posun?"↔ ":"")+p.prst));}
  polozka.kresba = {skupina, noty};
  return skupina;
}

// U prstokladu má každá osnova vlastní čtecí úsek. Mezi nimi je
// bezpečný pás pro čísla: svislá čára ani její podbarvení tam nepatří.
function usekyCteciCary(osnovy,dvojita,vyska,prstoklad){
  const horni=dvojita?Math.max(4,osnovy[0].top-9):34;
  const dolni=dvojita?Math.min(vyska-4,osnovy.at(-1).top+4*osnovy.at(-1).roztec+9):165;
  if(!prstoklad||!dvojita)return [[horni,dolni]];
  return osnovy.map(o=>[Math.max(4,o.top-9),Math.min(vyska-4,o.top+4*o.roztec+9)]);
}
// Volný trénink: pevná stránka jednoho nebo dvou čtyřdobých taktů.
// Rozměry jsou nezávislé na indexu a výsledku; mění se jen barva a stránka.
function rozlozeniVolnychTaktu(sirka,vyska,index,pocet,naSirku,dvojita,rytmusRukou=false){
  const kapacita=rytmusRukou?1:naSirku?2:1,velikost=kapacita*(rytmusRukou?8:4);
  const od=Math.min(Math.floor(index/velikost)*velikost,Math.floor(Math.max(0,pocet-1)/velikost)*velikost);
  const roztec=Math.max(8,Math.min(17,dvojita?(vyska-24)/13:(vyska-30)/8));
  const mezera=roztec*3,top=dvojita?(vyska-8*roztec-mezera)/2:(vyska-4*roztec)/2;
  const leva=Math.min(100,Math.max(66,sirka*.23)),prava=sirka-14;
  const krok=(prava-leva)/velikost;
  return {od,velikost,kapacita,roztec,top,bassTop:dvojita?top+4*roztec+mezera:top,leva,prava,krok};
}
// Dvojzvuk pravé ruky: dvě hlavičky tercií a jediný společný stonek.
function kresliSouzvukPrave(midi,treti,top,r,barva,ctvrta=null,klic="treble"){
  const g=svg("g"),tony=[midi,treti,ctvrta].filter(Number.isInteger);
  const ys=tony.map(m=>vyskaNoty(m,klic,top,r));
  const min=Math.min(...ys),max=Math.max(...ys),nahoru=(min+max)/2>=top+2*r;
  for(const m of tony){
    const n=kresliJednuNotu(m,klic,top,r,true);
    n.hlavicka.setAttribute("fill",barva);n.stonek.setAttribute("visibility","hidden");
    g.append(n.skupina);
  }
  const x=(nahoru?1:-1)*9*Math.cos(21*Math.PI/180),d=9*Math.sin(21*Math.PI/180),delka=Math.max(34,r*2.9);
  g.append(svg("line",{x1:x,x2:x,y1:nahoru?max-d:min+d,y2:nahoru?min-d-delka:max+d+delka,stroke:barva,"stroke-width":1.8,"stroke-linecap":"round",class:"chord-shared-stem"}));
  return g;
}
function kresliNotuRytmuRukou(midi,klic,top,r,x,barva,osmina){
  const n=kresliJednuNotu(midi,klic,top,r,true);
  // Stejná hlavička a stonek jako u ostatních not. Pouze přidáme praporek.
  const y=Number(n.hlavicka.getAttribute("cy")),nahoru=y>=top+2*r;
  const sx=Number(n.stonek.getAttribute("x2")),ey=Number(n.stonek.getAttribute("y2"));
  n.hlavicka.setAttribute("fill",barva);n.stonek.setAttribute("stroke",barva);
  if(osmina){
    const smer=nahoru?1:-1,meritko=Math.min(1,r/12);
    n.skupina.append(svg("path",{d:`M ${sx} ${ey} C ${sx+2*meritko} ${ey+smer*5*meritko} ${sx+18*meritko} ${ey+smer*8*meritko} ${sx+9*meritko} ${ey+smer*23*meritko}`,fill:"none",stroke:barva,"stroke-width":2.4,"stroke-linecap":"round"}));
  }
  n.skupina.setAttribute("transform","translate("+x+" 0)");return n.skupina;
}
function kresliDrzenouNotu(midi,klic,top,r,x,barva){
  const n=kresliJednuNotu(midi,klic,top,r,true);
  n.skupina.setAttribute("transform","translate("+x+" 0)");
  n.hlavicka.setAttribute("fill","none");n.hlavicka.setAttribute("stroke",barva);
  n.hlavicka.setAttribute("stroke-width","2.6");n.hlavicka.removeAttribute("transform");
  n.hlavicka.setAttribute("rx",Math.min(11,Math.max(8,r*.83)));n.hlavicka.setAttribute("ry",Math.min(6,Math.max(4,r*.45)));
  n.stonek.setAttribute("visibility","hidden");
  return n.skupina;
}
function vykresliVolneTakty(){
  const rect=ui.svg.getBoundingClientRect();
  const sirka=Math.round(rect.width),vyska=Math.round(rect.height);
  if(sirka<1||vyska<1)return;
  const rytmusRukou=Boolean(cviceni[0]?.rytmusRukou),krokuTaktu=rytmusRukou?8:4;
  const dvojita=volba.clef==="both",p=rozlozeniVolnychTaktu(sirka,vyska,index,cviceni.length,window.innerWidth>window.innerHeight,dvojita,rytmusRukou);
  stavSvg=null;animaceKlidu=null;
  ui.svg.setAttribute("viewBox","0 0 "+sirka+" "+vyska);
  ui.svg.setAttribute("aria-label","Pevné čtyřdobé takty pro čtení not");ui.svg.replaceChildren();
  const osnovy=dvojita?[["treble",p.top],["bass",p.bassTop]]:[[volba.clef,p.top]];
  const od=p.od,doKonce=Math.min(cviceni.length,od+p.velikost);
  for(const [k,top] of osnovy){
    for(let i=0;i<5;i++)ui.svg.append(svg("line",{x1:12,x2:p.prava,y1:top+i*p.roztec,y2:top+i*p.roztec,stroke:"#abc2c8","stroke-width":1.35}));
    ui.svg.append(svg("text",{x:15,y:top+(k==="treble"?4.15:2.9)*p.roztec,"font-size":p.roztec*(k==="treble"?4.1:3.9),"font-family":"Noto Music, Segoe UI Symbol, serif",fill:"#eaf9fb"},k==="treble"?"𝄞":"𝄢"));
    for(let j=0;j<2;j++)ui.svg.append(svg("text",{x:p.leva-19,y:top+(j?3.5:1.75)*p.roztec,"font-size":p.roztec*1.35,"font-weight":700,"text-anchor":"middle",fill:"#eaf9fb"},"4"));
    for(let j=1;j<=p.kapacita;j++){const x=p.leva+j*krokuTaktu*p.krok;ui.svg.append(svg("line",{x1:x,x2:x,y1:top,y2:top+4*p.roztec,stroke:"#abc2c8","stroke-width":1.5}));}
  }
  for(let i=od;i<doKonce;i++){
    const n=cviceni[i],x=p.leva+(i-od+.5)*p.krok;
    const barva=barvaNoty(n,i===index);
    for(const [k,top] of osnovy){
      const midi=k===(n.klic||volba.clef)?n.midi:k==="bass"&&Number.isInteger(n.druhaMidi)?n.druhaMidi:null;
      if(midi===null){
        const g=vytvorSymbolPomlky(x,top,p.roztec,1);g.setAttribute("opacity",".45");ui.svg.append(g);continue;
      }
      if(n.rytmusRukou){const drzi=n.drzeni.klic===k;if(!drzi||n.dobaDrzeni===0){const b=drzi&&index>=i&&index<i+2?(n.drzeni.id?"#6ee0b4":"#65deeb"):barva;ui.svg.append(kresliNotuRytmuRukou(midi,k,top,p.roztec,x,b,!drzi));}continue;}
      if(n.drzeni?.klic===k){
        if(n.dobaDrzeni===0){const aktualni=index>=i&&index<i+4;const drzi=n.drzeni.id;ui.svg.append(kresliDrzenouNotu(n.drzeni.midi,k,top,p.roztec,x,aktualni?(drzi?"#6ee0b4":"#65deeb"):barva));}
        continue;
      }
      if(n.doprovod==="akord"&&k==="bass"){
        const g=kresliSouzvukPrave(n.druhaMidi,n.tretiMidi,top,p.roztec,barva,n.ctvrtaMidi,"bass");g.setAttribute("transform","translate("+x+" 0)");ui.svg.append(g);continue;
      }
      if(k==="treble"&&Number.isInteger(n.tretiMidi)){
        if(n.doprovod==="akord"){const g=kresliJednuNotu(midi,k,top,p.roztec,true);g.skupina.setAttribute("transform","translate("+x+" 0)");g.hlavicka.setAttribute("fill",barva);g.stonek.setAttribute("stroke",barva);ui.svg.append(g.skupina);continue;}
        const g=kresliSouzvukPrave(midi,n.tretiMidi,top,p.roztec,barva,n.ctvrtaMidi);g.setAttribute("transform","translate("+x+" 0)");ui.svg.append(g);continue;
      }
      if(k==="bass"&&Number.isInteger(n.pataMidi)){const g=kresliSouzvukPrave(midi,n.pataMidi,top,p.roztec,barva,null,"bass");g.setAttribute("transform","translate("+x+" 0)");ui.svg.append(g);continue;}
      const nota=kresliJednuNotu(midi,k,top,p.roztec,true,n.zapis);
      nota.skupina.setAttribute("transform","translate("+x+" 0)");
      nota.hlavicka.setAttribute("fill",barva);nota.stonek.setAttribute("stroke",barva);ui.svg.append(nota.skupina);
      const prst=k===n.klic?n.prstoklad:n.druhyPrstoklad;
      if(prst&&typeof zobrazitPrstokladMidi==="function"&&zobrazitPrstokladMidi()){
        const y=k==="treble"&&dvojita?top-7:Math.min(vyska-4,top+6*p.roztec);
        ui.svg.append(svg("text",{x,y,"font-size":11,"text-anchor":"middle",fill:"#bcecf0",class:"score-fingering"},(prst.posun?"↔ ":"")+prst.prst));
      }
    }
  }
  for(let j=0;j<p.kapacita&&od+j*krokuTaktu<cviceni.length;j++)ui.svg.append(svg("text",{x:p.leva+(j*krokuTaktu+krokuTaktu/2)*p.krok,y:Math.max(11,p.top-16),"font-size":11,"text-anchor":"middle",fill:"#abc2c8"},"Takt "+(od/krokuTaktu+j+1)));
}
function vykresliOsnovu() {
  if(typeof jeLekceDvojic==="function"&&jeLekceDvojic()){vykresliVolneTakty();return;}
  if(typeof akademieAktivni!=="undefined"&&!akademieAktivni&&volba.mode==="bars"){vykresliVolneTakty();return;}
  if(typeof jeKontextoveCteni==="function"&&jeKontextoveCteni()){vykresliKontextoveCteni();return;}
  if (typeof jeRytmickaLekce === "function" && jeRytmickaLekce()) {
    vykresliOsnovuRytmu();
    return;
  }
  // Při otočení nebo změně rozměrů starý animační snímek nesmí
  // přesunout nově vytvořenou SVG osnovu.
  animaceKlidu = null;
  const sirka = Math.max(280, Math.round(ui.svg.getBoundingClientRect().width || 720));
  const prstoklad=typeof zobrazitPrstokladMidi==="function"&&zobrazitPrstokladMidi();
  const skutecnaVyska=Math.max(125,Math.round(ui.svg.getBoundingClientRect().height||215));
  const prstRozvrh=prstoklad?LubaPrstoklad.rozlozeni(volba.clef==="both",skutecnaVyska):null;
  const vyska=prstRozvrh?.vyska??skutecnaVyska;
  const {caraX, rozestup, nastup} = rozvrhOsnovy(sirka, volba.preview);
  const dvojita = volba.clef === "both";
  // Velké fontové symboly klíčů nesmí zasahovat do druhé osnovy.
  // Na krátkém landscape se proto zmenšuje rozteč, mezera mezi
  // osnovami však zůstává větší než dva řádky notové osnovy.
  const dualRoztec = prstRozvrh?.dualRoztec??Math.max(9, Math.min(17, (vyska - 42) / 11));
  const mezera = Math.max(25, dualRoztec * 2.6);
  const trebleTop = prstRozvrh?.trebleTop??Math.max(8, (vyska - 8 * dualRoztec - mezera) / 2);
  const bassTop = prstRozvrh?.bassTop??trebleTop + 4 * dualRoztec + mezera;
  const rozvrh = {trebleTop, bassTop, dualRoztec,...prstRozvrh};
  if (stavSvg && spusteno && !hotovo && volba.mode === "moving") {
    // Otočení telefonu ani změna výhledu nesmí přeskočit právě čtenou notu.
    pozice += nastup - stavSvg.nastup;
  }
  // Poměr viewBoxu odpovídá skutečnému prostoru: noty se při změně výšky
  // obrazovky neškálují a na úzkém telefonu zůstává využitá celá šířka.
  ui.svg.setAttribute("viewBox", dvojita ? `0 0 ${sirka} ${vyska}` : `0 ${Math.round(((prstoklad?238:215) - vyska) / 2)} ${sirka} ${vyska}`);
  ui.svg.replaceChildren();

  const podklad = svg("g");
  const osnovy = dvojita
    ? [{klic: "treble", top: trebleTop, roztec: dualRoztec}, {klic: "bass", top: bassTop, roztec: dualRoztec}]
    : [{klic: volba.clef, top: HORE, roztec: VYSKA_LINKY}];
  const prvniTop = osnovy[0].top;
  const posledniSpodek = osnovy.at(-1).top + 4 * osnovy.at(-1).roztec;
  const useky=usekyCteciCary(osnovy,dvojita,vyska,prstoklad);
  if(prstoklad){
    for(const [od,doY] of useky)podklad.append(svg("rect",{x:caraX-17,y:od,width:34,height:doY-od,rx:14,fill:"#55d6e6",opacity:".12"}));
  }else{
    podklad.append(svg("rect", {x: caraX - 17, y: prvniTop - 9, width: 34, height: posledniSpodek - prvniTop + 18, rx: 14, fill: "#55d6e6", opacity: ".12"}));
  }
  for (const osnova of osnovy) {
    for (let i = 0; i < 5; i += 1) {
      podklad.append(svg("line", {x1: 12, x2: sirka - 12, y1: osnova.top + i * osnova.roztec, y2: osnova.top + i * osnova.roztec, stroke: "#abc2c8", "stroke-width": 1.35}));
    }
    const houslovy = osnova.klic === "treble";
    const glyphY = dvojita ? osnova.top + (houslovy ? 4.15 : 2.9) * osnova.roztec : (houslovy ? 146 : 108);
    const glyphSize = dvojita ? Math.min(houslovy ? 59 : 47, osnova.roztec * (houslovy ? 4.5 : 3.9)) : (houslovy ? 82 : 76);
    podklad.append(svg("text", {x: 18, y: glyphY, "font-family": "Noto Music, Segoe UI Symbol, serif", "font-size": glyphSize, fill: "#e9f5f6"}, houslovy ? "𝄞" : "𝄢"));
  }
  if (!dvojita) podklad.append(svg("text", {x: 33, y: 185, "text-anchor": "middle", "font-size": 11, "font-weight": "700", fill: "#9abdc5"}, volba.clef === "treble" ? "G" : "F"));
  ui.svg.append(podklad);

  const skupinaNot = svg("g", {class: "score-notes"});
  const volny=typeof akademieAktivni!=="undefined"&&!akademieAktivni;
  const prstoklady=prstoklad&&!volny?LubaPrstoklad.plan(vybranaLekce,cviceni):null;
  const od=typeof casovyTrenink!=="undefined"&&casovyTrenink?Math.max(0,index-2):0;
  for (let i = od; i < cviceni.length; i += 1) {
    const skupina = vytvorNotu(cviceni[i], rozvrh, prstoklad&&volny?cviceni[i].prstoklad:prstoklady?.[i]);
    // Každá nota zůstane na pevné místní souřadnici. V každém snímku
    // pak posouváme jen společného rodiče, ne všech 20 SVG skupin.
    skupina.setAttribute("transform", `translate(${(i * rozestup).toFixed(2)} 0)`);
    skupinaNot.append(skupina);
  }
  ui.svg.append(skupinaNot);
  const caraHorni=useky[0][0];
  for(const [od,doY] of useky){
    ui.svg.append(svg("line",{class:"score-read-line",x1:caraX,x2:caraX,y1:od,y2:doY,stroke:"#61dce9","stroke-width":2.8,"stroke-linecap":"round"}));
  }
  ui.svg.append(svg("path", {d: `M ${caraX-7} ${caraHorni-4} L ${caraX+7} ${caraHorni-4} L ${caraX} ${caraHorni+5} Z`, fill: "#61dce9"}));
  stavSvg = {sirka, caraX, rozestup, nastup, skupinaNot};
  posunNot();
}

// U statické osnovy musí viewBox sledovat skutečný rozměr SVG, nikoli
// starý rozměr z okamžiku před změnou výukové linky či panelu výsledků.
function rozmeryKlidoveOsnovy(rect){
  const sirka=Math.round(rect.width),vyska=Math.round(rect.height);
  if(!(sirka>0&&vyska>0))return null;
  return {sirka,vyska,viewBox:`0 0 ${sirka} ${vyska}`};
}
function obnovRozmeryKlidoveOsnovy(){
  if(aktualniObrazovka!=="play")return;
  if(typeof jeLekceDvojic==="function"&&jeLekceDvojic()){const r=rozmeryKlidoveOsnovy(ui.svg.getBoundingClientRect());if(r&&ui.svg.getAttribute("viewBox")!==r.viewBox)vykresliVolneTakty();return;}
  if(typeof akademieAktivni!=="undefined"&&!akademieAktivni&&volba.mode==="bars"){const r=rozmeryKlidoveOsnovy(ui.svg.getBoundingClientRect());if(r&&ui.svg.getAttribute("viewBox")!==r.viewBox)vykresliVolneTakty();return;}
  if(!jeKlidZaveru()||!finaleTakty)return;
  const r=rozmeryKlidoveOsnovy(ui.svg.getBoundingClientRect());
  if(r&&ui.svg.getAttribute("viewBox")!==r.viewBox)vykresliOsnovuRytmu();
}
function vykresliOsnovuRytmu() {
  const delky = typeof jeLekceDelek === "function" && jeLekceDelek();
  const samostatnaDelka = typeof jeLekceDrzeni === "function" && jeLekceDrzeni();
  const osminy = typeof jeLekceOsminova === "function" && jeLekceOsminova();
  const klid=typeof jeKlidZaveru==="function"&&jeKlidZaveru()&&finaleTakty;
  const rect=ui.svg.getBoundingClientRect();
  const skutecne=klid?rozmeryKlidoveOsnovy(rect):null;
  if(klid&&!skutecne)return; // skrytá obrazovka: překreslí ji ResizeObserver po zobrazení
  const sirka=skutecne?.sirka??Math.max(280,Math.round(rect.width||720));
  const vyska=skutecne?.vyska??Math.max(90,Math.round(rect.height||138));
  const roztec = klid?Math.min(17,Math.max(8,(vyska-24)/6)):Math.min(17, (vyska - 32) / 4);
  const vrch = (vyska - roztec * 4) / 2;
  ui.svg.setAttribute("viewBox", `0 0 ${sirka} ${vyska}`);
  ui.svg.setAttribute("aria-label", osminy ? "Houslová osnova: čtyři dvojice osminových not, dvě rovnoměrné noty na každou dobu" : samostatnaDelka
    ? `Houslová osnova: jedna ${pocetDobDrzeni() === 3 ? "půlová nota s tečkou, tři doby" : pocetDobDrzeni() === 1.5 ? "čtvrťová nota s tečkou, jedna a půl doby" : pocetDobDrzeni() === .75 ? "osminová nota s tečkou, tři čtvrtiny doby" : pocetDobDrzeni() === 0.125 ? "dvaatřicetinová nota trvající osminu doby" : pocetDobDrzeni() === 0.25 ? "šestnáctinová nota trvající čtvrtinu doby" : pocetDobDrzeni() === 0.5 ? "osminová nota trvající půl doby" : pocetDobDrzeni() === 4 ? "celá nota trvající čtyři doby" : pocetDobDrzeni() === 2 ? "půlová nota trvající dvě doby" : "čtvrťová nota trvající jednu dobu"}` : delky
    ? "Houslová osnova: čtvrťové noty trvají jednu dobu a půlové dvě doby"
    : "Houslová osnova se čtyřmi čtvrťovými notami: každá představuje jednu dobu");
  ui.svg.replaceChildren();
  for (let i = 0; i < 5; i += 1) {
    const y = vrch + i * roztec;
    ui.svg.append(svg("line", {x1: 16, x2: sirka - 16, y1: y, y2: y, stroke: "#bbdce2", "stroke-width": 1.6}));
  }
  ui.svg.append(svg("text", {x: klid?20:25, y: vrch + roztec * 4.4, "font-size": klid?Math.min(66,roztec*4):Math.min(82, roztec * 5), "font-family": "Noto Music, Segoe UI Symbol, serif", fill: "#eaf9fb"}, "𝄞"));
  const y = vrch + roztec * 3;
  if(klid){
    const f=finaleTakty;
    for(const pozice of rozlozeniZaverecnychTaktu(sirka,f.poradi,f.takty.length)){
      const aktualni=pozice.poradi===f.poradi;
      const zdroj=aktualni&&f.faze!=="done"?cviceni:f.hotove[pozice.poradi]??f.takty[pozice.poradi];
      const n=lekceRezim==="exam"&&f.faze==="run"&&aktualni?zdroj.map(p=>({...p,stav:null})):zdroj;
      vykresliStatickyTakt(ui.svg,n,sirka,vyska,vrch,roztec,{...pozice,aktualni});
      if(aktualni&&rozlozeniZaverecnychTaktu(sirka,f.poradi,f.takty.length).length>1)ui.svg.append(svg("text",{x:(pozice.zacatek+pozice.konec)/2,y:Math.max(10,vrch-roztec*1.5),"text-anchor":"middle","font-size":10,fill:"#72e7f0"},"Takt "+(pozice.poradi+1)));
    }
    stavSvg=null;zmenZvyraznenouDobu();return;
  }
  if (typeof jeMelodieCteni === "function" && jeMelodieCteni()) {
    // Jeden statický čtyřdobý takt; stránku změní pouze dokončení taktu.
    const takt = Math.floor(Math.min(index, Math.max(0,cviceni.length-1))/4)*4;
    const leva = Math.max(105, sirka*.23);
    const prava = Math.min(sirka-30, leva+240);
    const kroky = {60:0,62:1,64:2,65:3,67:4};
    for (let i=takt;i<Math.min(takt+4,cviceni.length);i++) {
      const n=cviceni[i];
      if (!n.delkaDoby) continue;
      const x=leva+(i-takt)*(prava-leva)/3;
      const ny=vrch+roztec*(5-kroky[n.midi]/2);
      const g=svg("g",{class:`rhythm-note${n.delkaDoby===2?" is-half":""}${i===index?" is-active":""}${n.stav==="ok"?" is-correct":n.stav==="bad"?" is-incorrect":""}`,"data-rhythm-note":i});
      if(n.midi===60)g.append(svg("line",{x1:x-17,x2:x+17,y1:ny,y2:ny,stroke:"#bbdce2","stroke-width":1.6}));
      g.append(svg("line",{class:"rhythm-note-stem",x1:x+11.1,x2:x+11.1,y1:ny-4.5,y2:ny-Math.min(43,roztec*2.9),"stroke-width":2.7,"stroke-linecap":"round"}));
      g.append(svg("ellipse",{class:"rhythm-note-head",cx:x,cy:ny,rx:12,ry:7.5,transform:`rotate(-22 ${x} ${ny})`}));
      ui.svg.append(g);
    }
    stavSvg=null;
    return;
  }
  if(osminy&&typeof jeLekceTaktu==="function"&&jeLekceTaktu()){
    vykresliProudTaktu(ui.svg,cviceni,sirka,lekceRezim==="exam");stavSvg=null;aktualizujZvyrazneniOsmin(performance.now());return;
  }
  if(osminy&&typeof jeLekceTriol==="function"&&jeLekceTriol()){
    vykresliVizualniRytmus(ui.svg,3);
    ui.svg.setAttribute("aria-label","Osminová triola: tři tóny v jedné době, čtyřikrát za sebou.");
    stavSvg=null;aktualizujZvyrazneniOsmin(performance.now());return;
  }
  if (osminy) {
    // Dva čtyřdobé takty, na obrazovce vždy jedna skupina osmi osmin.
    // Trámce spojují dvojice, ale barvíme každou zahranou notu zvlášť.
    const dobaMs = 60000 / RYTMUS_TEMPO;
    const ubehlo = rytmusStav ? performance.now() - rytmusStav.zacatek - OSMINA_UVODNI_DOBY * dobaMs : -1;
    const cislo = Math.max(0, Math.floor(ubehlo / (dobaMs / 2)));
    const takt = rytmusStav?.typ === "run" ? Math.min(1, Math.floor(cislo / 8)) : 0;
    ui.svg.dataset.rhythmBar = String(takt);
    // Na široké obrazovce zůstane osm osminových ve čitelném kompaktním bloku.
    // Portrait využije skoro původní šířku, bez zásahu do klávesnice.
    const sirkaNot = Math.min(420, Math.max(180, sirka - 130));
    const leva = Math.max(94, (sirka - sirkaNot) / 2);
    const prava = Math.min(sirka - 26, leva + sirkaNot);
    const rozestup = (prava - leva) / 7;
    const nohaTop = y - Math.min(40, roztec * 2.8);
    for (let i = 0; i < 8; i += 1) {
      const x = leva + i * rozestup;
      const nota = svg("g", {class: "rhythm-note is-eighth", "data-rhythm-note": i});
      nota.append(svg("line", {class: "rhythm-note-stem", x1: x + 10, x2: x + 10, y1: y - 4, y2: nohaTop, "stroke-width": 2.5, "stroke-linecap": "round"}));
      nota.append(svg("ellipse", {class: "rhythm-note-head", cx: x, cy: y, rx: 11, ry: 7, transform: `rotate(-22 ${x} ${y})`}));
      ui.svg.append(nota);
      if (i % 2 === 1) {
        const xPredchozi = leva + (i - 1) * rozestup;
        ui.svg.append(svg("line", {class: "rhythm-eighth-beam", x1: xPredchozi + 10, x2: x + 10, y1: nohaTop, y2: nohaTop, stroke: "#f4fafb", "stroke-width": 5}));
      }
    }
    stavSvg = null;
    aktualizujZvyrazneniOsmin(performance.now());
    return;
  }
  if (samostatnaDelka) {
    const poradi=typeof rytmusStav!=="undefined"&&rytmusStav?.cekamNaDalsi?Math.max(0,index-1):index;
    const vazba=typeof cviceni!=="undefined"?cviceni[Math.min(poradi,cviceni.length-1)]?.vazba:null;
    if(vazba){
      const x1=Math.max(108,sirka*.43),x2=Math.min(sirka-45,x1+Math.min(96,sirka*.24));
      const skupina=svg("g",{class:"rhythm-note is-tied","data-rhythm-note":poradi});
      for(const [j,x] of [x1,x2].entries()){
        const d=vazba[j],g=svg("g",{class:d===2?"tied-half":"tied-filled"});
        g.append(svg("line",{class:"rhythm-note-stem",x1:x+13,x2:x+13,y1:y-4.6,y2:y-Math.min(43,roztec*2.9),"stroke-width":3,"stroke-linecap":"round"}));
        if(d===.5){const yy=y-Math.min(43,roztec*2.9);g.append(svg("path",{class:"rhythm-eighth-flag",d:`M ${x+13} ${yy} Q ${x+38} ${yy+11} ${x+23} ${yy+25}`,fill:"none",stroke:"#eaf9fb","stroke-width":4,"stroke-linecap":"round"}));}
        g.append(svg("ellipse",{class:"rhythm-note-head",cx:x,cy:y,rx:14,ry:8.5,transform:`rotate(-22 ${x} ${y})`}));
        skupina.append(g);
      }
      skupina.append(svg("path",{class:"rhythm-tie",d:`M ${x1+8} ${y+12} Q ${(x1+x2)/2} ${y+31} ${x2-8} ${y+12}`,fill:"none",stroke:"#eaf9fb","stroke-width":2.5,"stroke-linecap":"round"}));
      ui.svg.setAttribute("aria-label","Dvě noty stejné výšky spojené ligaturou. Drž jeden tón "+(vazba[0]+vazba[1])+" doby.");
      ui.svg.append(skupina);stavSvg=null;return;
    }
    const x = sirka * .55;
    const skutecneDoby = pocetDobDrzeni();
    const tecka=[3,1.5,.75].includes(skutecneDoby);
    const doby=tecka?skutecneDoby/1.5:skutecneDoby;
    const nota = svg("g", {class: doby === 4 ? "rhythm-note is-whole" : doby === 2 ? "rhythm-note is-half" : doby === 0.5 ? "rhythm-note is-eighth" : doby === 0.25 ? "rhythm-note is-sixteenth" : doby === 0.125 ? "rhythm-note is-thirtysecond" : "rhythm-note", "data-rhythm-note": index});
    // Všechny tři délky mají stejně velkou hlavičku. Celou poznáme
    // podle chybějící nožičky, ne podle přehnané velikosti.
    const hlavicka = svg("ellipse", {class: "rhythm-note-head", cx: x, cy: y, rx: 14, ry: 8.5, transform: `rotate(-22 ${x} ${y})`});
    // Nožičku vykreslíme pod hlavičku. Začíná malý kousek uvnitř oválu,
    // takže nevznikne ani pixelová mezera, ani viditelný přesah do hlavičky.
    const vrcholNozicky = y - (doby === 0.125 ? Math.min(53, roztec * 3.25) : Math.min(43, roztec * 2.9));
    if (doby !== 4) nota.append(svg("line", {class: "rhythm-note-stem", x1: x + 13, x2: x + 13, y1: y - 4.6, y2: vrcholNozicky, "stroke-width": 3, "stroke-linecap": "round"}));
    if (doby === 0.5 || doby === 0.25 || doby === 0.125) {
      // Jeden praporek = osmina, dva = šestnáctina, tři = dvaatřicetina.
      // Vyrůstají z horního konce stejné nožičky; velikost osnovy se nemění.
      const praporku = doby === 0.125 ? 3 : doby === 0.25 ? 2 : 1;
      for (let praporek = 0; praporek < praporku; praporek += 1) {
        const zacatekY = vrcholNozicky + praporek * 11;
        nota.append(svg("path", {class: "rhythm-eighth-flag", d: `M ${x + 13} ${zacatekY} Q ${x + 38} ${zacatekY + 11} ${x + 23} ${zacatekY + 25}`, fill: "none", stroke: "#eaf9fb", "stroke-width": 4, "stroke-linecap": "round"}));
      }
    }
    nota.append(hlavicka);
    if(tecka)nota.append(svg("circle",{class:"rhythm-note-dot",cx:x+23,cy:y-roztec/2,r:3.1,fill:"#eaf9fb"}));
    ui.svg.append(nota);
    stavSvg = null;
    return;
  }
  if (typeof jeLekceRytmuBezLinky === "function" && jeLekceRytmuBezLinky()) {
    // Všechny souvislé rytmické lekce včetně pomlk: neodkrývat náhle nový takt. Celá vygenerovaná řada
    // 20 dob je na jednom pruhu a během hry plynule přijíždí zprava.
    // U pevné tyrkysové čáry leží právě hraná doba; doprava jsou vidět
    // další noty včetně začátku následujícího taktu.
    const kratke=typeof jednotkaKratkychPomlk==="function"&&jednotkaKratkychPomlk()===.25;
    const caraX = kratke&&sirka<320?88:Math.max(108, Math.min(145, sirka * .19));
    const rozestup = Math.max(34, Math.min(64, (sirka - caraX - 28) / 4));
    const kratkeBody=kratke&&typeof kratkePomlkyRozlozeni==="function"?kratkePomlkyRozlozeni(cviceni,rozestup):null;
    const kratkeX=kratkeBody?new Map(kratkeBody.map(p=>[p.dilek,p.x])):null;
    const orezZleva = caraX - 24;
    const definice = svg("defs");
    const orez = svg("clipPath", {id: "rhythm-stream-clip"});
    orez.append(svg("rect", {x: orezZleva, y: 0, width: sirka - orezZleva - 8, height: vyska}));
    definice.append(orez);
    ui.svg.append(definice);
    // Ořez musí zůstat na nehybném rodiči. Kdyby byl přímo na
    // posouvaném proudu, odjížděl by s notami a překryl houslový klíč.
    const orezanyPruh = svg("g", {"clip-path": "url(#rhythm-stream-clip)"});
    const proud = svg("g", {class: "rhythm-note-stream"});
    for (let i = 0; i < cviceni.length; i += 1) {
      const trvani = cviceni[i]?.delkaDoby * (typeof jednotkaKratkychPomlk==="function"?jednotkaKratkychPomlk():1);
      if (i > 0 && i % (4 / (typeof jednotkaKratkychPomlk==="function"?jednotkaKratkychPomlk():1)) === 0) {
        const xTakt = caraX + (kratkeX?kratkeX.get(i)-17:(i-.5)*rozestup);
        proud.append(svg("line", {class: "rhythm-barline", x1: xTakt, x2: xTakt,
          y1: vrch - 2, y2: vrch + 4 * roztec + 2, stroke: "#8ab5bf", "stroke-width": 1.7, opacity: .8}));
      }
      if (!trvani) continue;
      const x = caraX + (kratkeX?kratkeX.get(i):i*rozestup);
      const melodie = typeof jeMelodieRytmu === "function" && jeMelodieRytmu();
      const kroky = {60:0,62:1,64:2,65:3,67:4};
      const notaY = melodie ? vrch + roztec * (5 - (kroky[cviceni[i].midi] ?? 2) / 2) : y;
      const nota = svg("g", {class: trvani === 4 ? "rhythm-note is-whole" : trvani === 2 || trvani===3 ? "rhythm-note is-half" : "rhythm-note", "data-rhythm-note": i});
      if(cviceni[i].vazba){
        nota.setAttribute("class","rhythm-note is-tied");
        const x2=x+Math.min(32,Math.max(24,(kratkeX?.get(i+cviceni[i].delkaDoby)-kratkeX?.get(i)||64)/2));
        for(const xx of [x,x2]){
          if(melodie&&cviceni[i].midi===60)nota.append(svg("line",{x1:xx-15,x2:xx+15,y1:notaY,y2:notaY,stroke:"#bbdce2","stroke-width":1.6}));
          nota.append(svg("ellipse",{class:"rhythm-note-head",cx:xx,cy:notaY,rx:10,ry:6.5,transform:`rotate(-22 ${xx} ${notaY})`}));
          nota.append(svg("line",{class:"rhythm-note-stem",x1:xx+9,x2:xx+9,y1:notaY-4,y2:notaY-34,"stroke-width":2.5}));
        }
        nota.append(svg("path",{class:"rhythm-tie",d:`M ${x+5} ${notaY+9} Q ${(x+x2)/2} ${notaY+24} ${x2-5} ${notaY+9}`,fill:"none",stroke:"#eaf9fb","stroke-width":2}));
      }else if(cviceni[i].pomlka){
        nota.setAttribute("class",`rhythm-note is-rest${trvani===2?" is-half":trvani===4?" is-whole":""}`);
        nota.append(vytvorSymbolPomlky(x,vrch,roztec,trvani));
      }else{
        if (melodie && cviceni[i].midi === 60) nota.append(svg("line", {x1:x-17,x2:x+17,y1:notaY,y2:notaY,stroke:"#bbdce2","stroke-width":1.6}));
        nota.append(svg("ellipse", {class: "rhythm-note-head", cx: x, cy: notaY, rx: 12, ry: 7.5, transform: `rotate(-22 ${x} ${notaY})`}));
        if (trvani !== 4) nota.append(svg("line", {class: "rhythm-note-stem", x1: x + 11.1, x2: x + 11.1,
          y1: notaY - 4.5, y2: notaY - Math.min(43, roztec * 2.9), "stroke-width": 2.7, "stroke-linecap": "round"}));
        if(trvani===1.5||trvani===3||trvani===.75)nota.append(svg("circle",{class:"rhythm-note-dot",cx:x+19,cy:notaY-roztec/2,r:3,fill:"#eaf9fb"}));
        if(trvani===.5||trvani===.25||trvani===.75)for(let f=0;f<(trvani===.25?2:1);f++){
          const yy=notaY-Math.min(43,roztec*2.9)+f*10;
          nota.append(svg("path",{class:"rhythm-eighth-flag",d:`M ${x+11} ${yy} Q ${x+28} ${yy+7} ${x+20} ${yy+19}`,fill:"none",stroke:"#eaf9fb","stroke-width":3,"stroke-linecap":"round"}));
        }
      }
      proud.append(nota);
      // Drobná značka nad přesným středem hlavičky, nikoliv nad nožičkou.
      // Při průchodu touto značkou čárou nastává plánovaný stisk.
      proud.append(svg("circle", {class: "rhythm-onset-marker", cx: x, cy: vrch - 8,
        r: 2.8, fill: "#d0e7eb", "data-rhythm-onset": i}));
    }
    orezanyPruh.append(proud);
    ui.svg.append(orezanyPruh);
    ui.svg.append(svg("line", {class: "rhythm-read-line", x1: caraX, x2: caraX,
      y1: vrch - 9, y2: vrch + 4 * roztec + 9, stroke: "#61dce9", "stroke-width": 2.8, "stroke-linecap": "round"}));
    ui.svg.append(svg("text", {class: "rhythm-read-label", x: caraX, y: Math.max(11, vrch - 15), "text-anchor": "middle",
      "font-size": 12, "font-weight": 800, fill: "#72e7f0"}, "ČEKEJ"));
    if (ui.svg.dataset) {
      ui.svg.dataset.rhythmBar = "0";
      ui.svg.dataset.rhythmStreamStep = String(rozestup);
      ui.svg.dataset.shortRestOffsets = kratkeBody?JSON.stringify(kratkeBody):"";
    }
    stavSvg = null;
    aktualizujProudRytmu(performance.now());
    if (typeof aktualizujPomocnouLinkuRytmu === "function") aktualizujPomocnouLinkuRytmu(performance.now());
    zmenZvyraznenouDobu(rytmusStav?.posledniTik >= 0 ? rytmusStav.posledniTik % 4 : -1);
    return;
  }
  // Čtyři čtvrťové noty kopírují šířku řady 1–4. Na úzkém telefonu
  // ponecháme vlevo prostor pro houslový klíč, aby se symboly nekryly.
  const sirkaRady = Math.min(780, sirka);
  const leva = Math.max(100, (sirka - sirkaRady) / 2 + sirkaRady * .13);
  const prava = Math.min(sirka - 33, (sirka - sirkaRady) / 2 + sirkaRady * .87);
  const posledniTik = rytmusStav?.posledniTik ?? -1;
  const takt = delky ? Math.max(0, Math.min(4, Math.floor((posledniTik - RYTMUS_ROZBEH) / 4))) : 0;
  if (ui.svg.dataset) ui.svg.dataset.rhythmBar = String(takt);
  for (let i = 0; i < 4; i += 1) {
    const polozka = delky ? cviceni[takt * 4 + i] : null;
    const trvani = delky ? polozka?.delkaDoby : 1;
    if (delky && ui.rhythmBeats?.children[i]) {
      ui.rhythmBeats.children[i].classList.toggle("is-half-start", trvani === 2);
      ui.rhythmBeats.children[i].classList.toggle("is-half-tail", trvani === 0);
    }
    if (trvani === 0) continue;
    const x = leva + i * (prava - leva) / 3;
    const nota = svg("g", {class: trvani === 4 ? "rhythm-note is-whole" : trvani === 2 ? "rhythm-note is-half" : "rhythm-note", "data-rhythm-note": i});
    nota.append(svg("ellipse", {class: "rhythm-note-head", cx: x, cy: y, rx: 12, ry: 7.5, transform: `rotate(-22 ${x} ${y})`}));
    if (trvani !== 4) nota.append(svg("line", {class: "rhythm-note-stem", x1: x + 11.1, x2: x + 11.1, y1: y - 4.5, y2: y - Math.min(43, roztec * 2.9), "stroke-width": 2.7, "stroke-linecap": "round"}));
    ui.svg.append(nota);
  }
  stavSvg = null;
  // Při otočení během hraní nesmí světlo zmizet do dalšího kliknutí.
  zmenZvyraznenouDobu(posledniTik >= 0 ? posledniTik % 4 : -1);
}

function aktualizujProudRytmu(cas = performance.now()) {
  if(typeof jeKlidZaveru==="function"&&jeKlidZaveru())return;
  if (typeof jeLekceRytmuBezLinky !== "function" || !jeLekceRytmuBezLinky()) return;
  const proud = ui.svg.querySelector(".rhythm-note-stream");
  if (!proud) return;
  const zacatek = rytmusStav && (rytmusStav.typ === "run" || rytmusStav.typ === "demo") ? rytmusStav.zacatek : null;
  // První nota čeká DVA rozestupy napravo od herní čáry, ne přímo na ní.
  // Po celé čtyři doby odpočtu se pomalu přibližuje a přesně na TEĎ dorazí.
  // V jedné chvíli tak lze číst tři následující noty; po startu proud
  // pokračuje běžným tempem jedna vzdálenost na dobu.
  const pomlky=typeof jeLekcePomlk==="function" && jeLekcePomlk();
  const casProudu=pomlky && rytmusStav?.pauzaOd && typeof rucnePozastaveno!=="undefined" && rucnePozastaveno ? rytmusStav.pauzaOd : cas;
  const ubehleDoby = zacatek === null ? -4 : (casProudu - zacatek) / (60000 / RYTMUS_TEMPO);
  const melodie = typeof jeMelodieRytmu === "function" && jeMelodieRytmu();
  const postupDob = ubehleDoby < 0
    ? Math.max(-2, Math.min(0, ubehleDoby * 2 / 4))
    : Math.max(0, Math.min(melodie || pomlky ? cviceni.length : CELKEM, ubehleDoby / (typeof jednotkaKratkychPomlk==="function"?jednotkaKratkychPomlk():1)));
  const rozestup = Number(ui.svg.dataset?.rhythmStreamStep) || 0;
  const kratke=typeof jednotkaKratkychPomlk==="function"&&jednotkaKratkychPomlk()===.25;
  const px=kratke&&typeof kratkePomlkyPosun==="function"&&ui.svg.dataset?.shortRestOffsets
    ?kratkePomlkyPosun(JSON.parse(ui.svg.dataset.shortRestOffsets),ubehleDoby*4):postupDob*rozestup;
  proud.setAttribute("transform", `translate(${(-px).toFixed(2)} 0)`);
  if(pomlky)aktualizujNapoveduPomlk(casProudu);
  if((typeof jednotkaKratkychPomlk==="function"?jednotkaKratkychPomlk():1)===.25&&typeof zmenZvyraznenouDobu==="function")zmenZvyraznenouDobu(rytmusStav?.posledniTik%4);
  if (rytmusStav) {
    const predchozi = rytmusStav.debugVizual;
    rytmusStav.debugVizual = {cas, doby: postupDob};
    if (predchozi && cas - predchozi.cas > 120 && typeof debugRytmusUdalost === "function") {
      debugRytmusUdalost("SNÍMEK", rytmusStav, cas, `mezera ${formatDebugMs(cas - predchozi.cas)}`);
    }
  }
}

function vykresliPomocnouLinkuRytmu() {
  if(typeof jeKlidZaveru==="function"&&jeKlidZaveru()){
    const zapnuta=lekceRezim!=="exam"&&(typeof finaleVoditko==="undefined"||finaleVoditko);
    ui.rhythmHelpArea.hidden=!zapnuta;ui.rhythmHelpArea.style.visibility="";
    ui.rhythmHelp.hidden=!zapnuta;ui.rhythmHelpToggle.hidden=true;return;
  }
  const lekce = jeLekceRytmuBezLinky();
  const melodie = typeof jeMelodieRytmu === "function" && jeMelodieRytmu();
  const pomlky=typeof jeLekcePomlk==="function" && jeLekcePomlk();
  const zkouska = typeof lekceRezim !== "undefined" && lekceRezim === "exam" && !pomlky;
  const bonus=typeof bonusAktivni!=="undefined"&&!!bonusAktivni;
  const zapnuta = !zkouska && (bonus || pomlky || melodie || akademieVolby.pomocnaLinkaRytmu !== false);
  ui.rhythmHelpArea.hidden = !lekce || (typeof jeMelodieCteni === "function" && jeMelodieCteni());
  if(ui.rhythmHelpArea.style)ui.rhythmHelpArea.style.visibility=zkouska || (pomlky&&!pomlkyNapoveda(rytmusStav,0))?"hidden":"";
  ui.rhythmHelp.hidden = !zapnuta && !zkouska;
  ui.rhythmHelpToggle.hidden = bonus || melodie || pomlky || zkouska;
  ui.rhythmHelpToggle.textContent = zapnuta ? "📏 Skrýt" : "📏 Ukázat";
  ui.rhythmHelpToggle.setAttribute("aria-pressed", String(zapnuta));
  ui.rhythmHelpToggle.setAttribute("aria-label", zapnuta ? "Skrýt pomocnou časovou linku" : "Ukázat pomocnou časovou linku");
}

function aktualizujPomocnouLinkuRytmu(cas = performance.now()) {
  const klid=typeof jeKlidZaveru==="function"&&jeKlidZaveru();
  if(klid&&(lekceRezim==="exam"||(typeof finaleVoditko!=="undefined"&&!finaleVoditko)))return;
  if(klid&&typeof finaleTakty!=="undefined"&&["retry","next","done"].includes(finaleTakty?.faze))return;
  if (typeof jeMelodieCteni === "function" && jeMelodieCteni()) return;
  if (!jeLekceRytmuBezLinky()) return;
  const pomlky=typeof jeLekcePomlk==="function" && jeLekcePomlk();
  if(pomlky){
    const stav=rytmusStav, doba=60000/RYTMUS_TEMPO*(typeof jednotkaKratkychPomlk==="function"?jednotkaKratkychPomlk():1);
    const t=stav?cas-stav.zacatek:-1, u=Math.max(0,t);
    const n=cviceni[Math.min(cviceni.length-1,Math.floor(u/doba))];
    if(!n)return;
    const i=n.zacatekNoty,p=cviceni[i], delka=p.delkaDoby*doba, od=u-i*doba;
    const napoveda=pomlkyNapoveda(stav,t/(60000/RYTMUS_TEMPO));
    ui.rhythmHelpArea.style.visibility=napoveda?"visible":"hidden";
    const hodnota=p.delkaDoby*(typeof jednotkaKratkychPomlk==="function"?jednotkaKratkychPomlk():1);
    ui.rhythmHelpLabel.textContent=`TEĎ: ${p.pomlka?"Pomlka":"Nota"} · ${hodnota===.25?"¼ doby":hodnota===.5?"½ doby":hodnota+(hodnota===1?" doba":" doby")}`;
    const dalsi=cviceni[i+p.delkaDoby];
    ui.rhythmHelpNext.textContent=dalsi?`DALŠÍ: ${dalsi.pomlka?"Pomlka":"Nota"}`:"KONEC";
    ui.rhythmHelpFill.style.width=`${Math.round(Math.max(0,Math.min(1,od/delka))*100)}%`;
    ui.rhythmHelpTrack.dataset.beats=String(hodnota);
    const okna=typeof zaverecnaOkna==="function"?zaverecnaOkna(i):null;
    const rez=p.pomlka?0:okna?okna.pustDrive:((typeof jednotkaKratkychPomlk==="function"?jednotkaKratkychPomlk():1)===.25?Math.min(toleranceDelky(),rezervaUvolneni(delka,true)):rezervaUvolneni(delka,true));
    const pust=rez>0 && od>=delka-rez;
    vykresliZonuUvolneni(ui.rhythmReleaseZone,delka,rez,pust);
    const kratke=(typeof jednotkaKratkychPomlk==="function"?jednotkaKratkychPomlk():1)===.25;
    const nastup=od<(okna?.pozde??Math.min(240,kratke?toleranceDelky():doba*.25));
    let pokyn=t<0?"PŘIPRAV SE":t>=cviceni.length*doba?"KONEC":p.pomlka?"POMLKA – NEHRAJ":pust?"ZVEDNI PRST":nastup?(kratke?"STISKNI":"HRAJ NA TIK"):"DRŽ";
    let faze=p.pomlka?"wait":pust?"lift":"hold";
    let cara=t<0?"ČEKEJ":p.pomlka?"TICHO":pust?"PUSŤ":nastup?"HRAJ":"DRŽ";
    if(kratke&&stav?.typ==="run"&&t>=0&&t<cviceni.length*doba){
      const drzeno=stav.drzeno;
      if(drzeno?.cislo>i){pokyn="STISK VČAS · DRŽ";cara="DRŽ";faze="hold";}
      else if(drzeno?.cislo<i){pokyn=p.pomlka?"ZVEDNI PRST · POMLKA":"PUSŤ → HRAJ";cara="PUSŤ";faze="release";}
      else if(p.pomlka){pokyn="POMLKA – NEHRAJ";cara="TICHO";faze="wait";}
      else if(drzeno){pokyn=pust?"ZVEDNI PRST":"DRŽ DO ORANŽOVÉ";cara=pust?"PUSŤ":"DRŽ";faze=pust?"lift":"hold";}
      else if(!p.stav&&od<=(okna?.pozde??toleranceDelky())){pokyn="STISKNI";cara="HRAJ";faze="start";}
      else{pokyn="ČEKEJ NA DALŠÍ NOTU";cara="ČEKEJ";faze="wait";}
    }
    if(klid&&t<0){pokyn="PŘIPRAV SE";faze="ready";}
    else if(klid&&t>=cviceni.length*doba){pokyn=stav?.drzeno?"PUSŤ":"KONEC";faze="release";}
    ui.rhythmHelpCue.textContent=pokyn;
    ui.rhythmHelpCue.dataset.phase=faze;
    const popisek=ui.svg.querySelector(".rhythm-read-label");
    if(popisek)popisek.textContent=cara;
    return;
  }
  const melodie = typeof jeMelodieRytmu === "function" && jeMelodieRytmu();
  const ukazLinku = (typeof lekceRezim === "undefined" || lekceRezim !== "exam") && ((typeof bonusAktivni!=="undefined"&&bonusAktivni) || melodie || akademieVolby.pomocnaLinkaRytmu !== false);
  const dobaMs = 60000 / RYTMUS_TEMPO;
  const stav = rytmusStav;
  const ubehlo = stav && (stav.typ === "run" || stav.typ === "demo") ? cas - stav.zacatek : -1;
  // Každá nota má vygenerovaný začátek v dobách; celá i půlová se musí
  // plnit plynule přes své další doby a nepřepnout na každém kliknutí.
  const pocetDob = stav?.typ === "demo" && !melodie ? Math.min(4, cviceni.length) : cviceni.length;
  const doba = Math.max(0, Math.min(pocetDob - 1, Math.floor(Math.max(0, ubehlo) / dobaMs)));
  const zacatek = cviceni[doba]?.zacatekNoty ?? 0;
  const delkaDoby = cviceni[zacatek]?.delkaDoby || 1;
  const casNoty = Math.max(0, ubehlo - zacatek * dobaMs);
  const podil = ubehlo < 0 ? 0 : Math.max(0, Math.min(1, casNoty / (delkaDoby * dobaMs)));
  const nazev = delka => delka === 4 ? "Celá" : delka === 2 ? "Půlová" : "Čtvrťová";
  const dalsiZacatek = zacatek + delkaDoby;
  const dalsiDelka = dalsiZacatek < pocetDob ? cviceni[dalsiZacatek]?.delkaDoby : 0;
  const ton = n => melodie ? `${jmenoBezOktavy(n.midi)} · ` : "";
  const textDelky = `TEĎ: ${ton(cviceni[zacatek])}${nazev(delkaDoby)} · ${delkaDoby} ${delkaDoby === 1 ? "doba" : "doby"}`;
  const textDalsi = dalsiDelka ? `DALŠÍ: ${ton(cviceni[dalsiZacatek])}${nazev(dalsiDelka)}` : "POSLEDNÍ NOTA";
  const cilMs = delkaDoby * dobaMs;
  // Poslední nota souvislé série nepotřebuje mezeru před dalším stiskem.
  const jenStisky = stav?.typ !== "demo" && typeof jeMelodieJenStisky === "function" && jeMelodieJenStisky();
  const rezerva = !jenStisky && dalsiDelka && typeof rezervaUvolneni === "function" ? rezervaUvolneni(cilMs, true) : 0;
  const uvolnit = rezerva > 0 && ubehlo >= 0 && casNoty >= cilMs - rezerva && casNoty < cilMs;
  if (ukazLinku && typeof vykresliZonuUvolneni === "function") vykresliZonuUvolneni(ui.rhythmReleaseZone, cilMs, rezerva, uvolnit);
  const procenta = Math.round(podil * 100);
  if (melodie && stav?.typ === "demo" && ui.progressFill) {
    const celkove = Math.max(0, Math.min(100, ubehlo / (pocetDob * dobaMs) * 100));
    ui.progressFill.style.width = `${celkove.toFixed(2)}%`;
  }
  if (ukazLinku) {
    if (ui.rhythmHelpLabel.textContent !== textDelky) ui.rhythmHelpLabel.textContent = textDelky;
    if (ui.rhythmHelpNext && ui.rhythmHelpNext.textContent !== textDalsi) ui.rhythmHelpNext.textContent = textDalsi;
    if (ui.rhythmHelpFill.style.width !== `${procenta}%`) ui.rhythmHelpFill.style.width = `${procenta}%`;
  }
  // Linka nikdy nepředbíhá metronom. Pokyn na začátku následující
  // noty vysvětluje zároveň uvolnění předchozí klávesy.
  const konecSerie = pocetDob * dobaMs;
  const drzeno = stav?.drzeno;
  const zacala = ubehlo >= 0;
  const novaNota = casNoty < Math.min(240, dobaMs * .25);
  const oknoStisku = typeof toleranceDelky === "function" ? Math.min(toleranceDelky(), dobaMs / 2) : Math.min(450, dobaMs * .45);
  let pokyn = "PŘIPRAV SE";
  let faze = "ready";
  if (zacala && ubehlo >= konecSerie) {
    pokyn = "PUSŤ";
    faze = "release";
  } else if (zacala) {
    if (stav.typ === "demo") {
      pokyn = uvolnit ? "UVOLNĚNÍ KLÁVESY" : novaNota ? (zacatek === 0 ? "STISKNI" : "PUSŤ → HRAJ") : "DRŽ DO KONCE";
      faze = uvolnit ? "lift" : novaNota ? "start" : "hold";
    } else if (drzeno && drzeno.cislo < zacatek) {
      pokyn = "PUSŤ → HRAJ";
      faze = "release";
    } else if (drzeno && drzeno.cislo > zacatek) {
      // Předčasně přijatý stisk patří NÁSLEDUJÍCÍ notě, zatímco linka
      // ještě měří předchozí. Nesmí vypadat jako pokyn k jejímu držení.
      pokyn = "STISK VČAS · DRŽ";
      faze = "hold";
    } else if (drzeno) {
      pokyn = uvolnit ? "ZVEDNI PRST" : rezerva > 0 ? "DRŽ DO ORANŽOVÉ" : "DRŽ DO KONCE";
      faze = uvolnit ? "lift" : "hold";
    } else if (cviceni[zacatek]?.stav) {
      pokyn = "ČEKEJ NA TIK";
      faze = "wait";
    } else if (novaNota || casNoty <= oknoStisku) {
      pokyn = zacatek === 0 ? "STISKNI" : "PUSŤ → HRAJ";
      faze = "start";
    } else {
      pokyn = "ČEKEJ NA TIK";
      faze = "wait";
    }
  }
  if (jenStisky && zacala) {
    // Bez úkolu držet: linka měří dobu, nikoli délku stisknuté klávesy.
    const dalsiVcas = dalsiDelka && ubehlo >= dalsiZacatek * dobaMs - oknoStisku
      && !cviceni[dalsiZacatek]?.stav;
    const aktualniVcas = !cviceni[zacatek]?.stav && casNoty <= oknoStisku;
    pokyn = ubehlo >= konecSerie ? "KONEC" : dalsiVcas || aktualniVcas ? "HRAJ NA TIK" : "POSLOUCHEJ TIK";
    faze = dalsiVcas || aktualniVcas ? "start" : "wait";
  }
  if (melodie && stav?.typ === "demo") {
    pokyn = !zacala ? "POSLECH" : ubehlo >= konecSerie ? "KONEC MELODIE" : uvolnit ? "UVOLNĚNÍ KLÁVESY" : "POSLOUCHEJ";
    faze = !zacala || ubehlo >= konecSerie ? "ready" : uvolnit ? "lift" : "hold";
  }
  if (ukazLinku && ui.rhythmHelpCue) {
    if (ui.rhythmHelpCue.textContent !== pokyn) ui.rhythmHelpCue.textContent = pokyn;
    if (ui.rhythmHelpCue.dataset.phase !== faze) ui.rhythmHelpCue.dataset.phase = faze;
  }
  if (ukazLinku && ui.rhythmHelpTrack && ui.rhythmHelpTrack.dataset.beats !== String(delkaDoby)) ui.rhythmHelpTrack.dataset.beats = String(delkaDoby);
  // Jediný stav pokynu řídí zároveň linku i čáru: už žádné stálé
  // HRAJ ve chvíli, kdy má žák čekat nebo držet předchozí notu.
  const textCary = melodie && stav?.typ === "demo" ? "POSLECH" : faze === "start" ? "HRAJ" : faze === "release" ? "PUSŤ"
    : faze === "lift" ? "PUSŤ" : faze === "hold" ? "DRŽ" : faze === "early" ? "BRZY" : "ČEKEJ";
  const popisekCary = ui.svg?.querySelector?.(".rhythm-read-label");
  if (popisekCary) {
    if (popisekCary.textContent !== textCary) popisekCary.textContent = textCary;
    popisekCary.setAttribute("data-phase", faze);
    ui.svg.querySelector(".rhythm-read-line")?.setAttribute("data-phase", faze);
  }
  if (stav) {
    const predchozi = stav.debugLinka;
    stav.debugLinka = {cas, zacatek, procenta, pokyn};
    if (predchozi?.pokyn !== pokyn && typeof debugRytmusUdalost === "function") {
      debugRytmusUdalost("POKYN", stav, cas, `nota@${zacatek + 1} · ${pokyn} · čára ${textCary} · další ${dalsiDelka ? dalsiZacatek + 1 : "konec"}`);
    }
  }
}

function zmenZvyraznenouDobu(cislo = -1) {
  if(typeof jeKlidZaveru==="function"&&jeKlidZaveru()&&finaleTakty){
    if(lekceRezim!=="exam"&&finaleTakty.faze!=="done")for(const g of ui.svg.querySelectorAll('.rhythm-note[data-final-current="true"]')){
      const i=Number(g.dataset.rhythmNote),p=cviceni[i];
      const drzi=typeof rytmusStav!=="undefined"&&rytmusStav?.typ==="run"&&rytmusStav.drzeno?.cislo===i&&!p?.stav;
      g.classList.toggle("is-active",!!drzi);g.classList.toggle("is-correct",p?.stav==="ok");g.classList.toggle("is-incorrect",p?.stav==="bad"||p?.stav==="miss");
    }
    return;
  }
  if (typeof jeMelodieCteni === "function" && jeMelodieCteni()) return;
  if (typeof jeLekceOsminova === "function" && jeLekceOsminova()) return;
  if (typeof jeLekceDrzeni === "function" && jeLekceDrzeni()) {
    // Po posledním uvolnění zůstane 1,2 s vidět právě poslední výsledek,
    // nikoliv barva první noty z původního čtyřdobého taktu.
    const posledni = cviceni[Math.max(0, index - 1)];
    const nota = ui.svg.querySelector(".rhythm-note");
    nota?.classList.toggle("is-correct", posledni?.stav === "ok");
    nota?.classList.toggle("is-incorrect", posledni?.stav === "bad");
    return;
  }
  const delky = typeof jeLekceDelek === "function" && jeLekceDelek();
  const proud = typeof jeLekceRytmuBezLinky === "function" && jeLekceRytmuBezLinky();
  const stav = typeof rytmusStav !== "undefined" ? rytmusStav : null;
  // Lekce 12–13 kreslí stejné čtyři noty stále dokola; hodnocení však patří
  // vždy aktuální čtveřici, jinak zelená světla z prvního taktu nezmizí.
  const takt = (!delky || proud) && stav?.typ === "run" && stav.posledniTik >= RYTMUS_ROZBEH
    ? Math.max(0, Math.min(Math.floor((cviceni.length - 1) / 4), Math.floor((stav.posledniTik - RYTMUS_ROZBEH) / 4)))
    : Number(ui.svg.dataset?.rhythmBar || 0);
  if (ui.svg.dataset) ui.svg.dataset.rhythmBar = String(takt);
  const vysledky = typeof cviceni !== "undefined" && (stav?.typ === "run" || (typeof hotovo !== "undefined" && hotovo));
  const ukazCas = typeof lekceRezim === "undefined" || lekceRezim !== "exam";
  for (const prvek of ui.rhythmBeats.children) {
    const doba = Number(prvek.dataset.rhythmBeat);
    prvek.classList.toggle("is-active", ukazCas && doba === cislo);
    const hodnoceni = vysledky ? cviceni[takt * 4 + doba]?.stav : null;
    prvek.classList.toggle("is-correct", hodnoceni === "ok");
    prvek.classList.toggle("is-incorrect", hodnoceni === "bad" || hodnoceni === "miss");
    if (proud) {
      const trvani = cviceni[takt * 4 + doba]?.delkaDoby;
      prvek.classList.toggle("is-half-start", trvani === 2);
      prvek.classList.toggle("is-half-tail", trvani === 0);
    }
  }
  const aktualniDoba = proud && (stav?.typ === "run" || stav?.typ === "demo") && stav.posledniTik >= RYTMUS_ROZBEH
    ? Math.min(cviceni.length - 1, (typeof jednotkaKratkychPomlk==="function"?jednotkaKratkychPomlk():1)===.25?Math.max(0,Math.floor((performance.now()-stav.zacatek)/(60000/RYTMUS_TEMPO*.25))):stav.posledniTik - RYTMUS_ROZBEH) : -1;
  const pomlky=typeof jeLekcePomlk==="function" && jeLekcePomlk();
  const videtNapovedu=!pomlky || pomlkyNapoveda(stav,stav?(performance.now()-stav.zacatek)/(60000/RYTMUS_TEMPO):-3);
  const aktualniZacatek = aktualniDoba >= 0 ? cviceni[aktualniDoba]?.zacatekNoty : -1;
  for (const nota of ui.svg.querySelectorAll(".rhythm-note")) {
    const poradi = Number(nota.dataset.rhythmNote);
    const odpovidajici = proud ? aktualniZacatek : delky && cislo >= 0 ? cviceni[takt * 4 + cislo]?.zacatekNoty - takt * 4 : cislo;
    nota.classList.toggle("is-active", ukazCas && videtNapovedu && poradi === odpovidajici);
    const hodnoceni = vysledky ? cviceni[proud ? poradi : takt * 4 + poradi]?.stav : null;
    nota.classList.toggle("is-correct", hodnoceni === "ok");
    nota.classList.toggle("is-incorrect", hodnoceni === "bad" || hodnoceni === "miss");
  }
}

function aktualizujZvyrazneniOsmin(cas = performance.now()) {
  if (typeof jeLekceOsminova !== "function" || !jeLekceOsminova()) return;
  const stav = rytmusStav;
  if(typeof jeLekceTaktu==="function"&&jeLekceTaktu()){
    aktualizujProudTaktu(stav?.pauzaOd&&typeof rucnePozastaveno!=="undefined"&&rucnePozastaveno?stav.pauzaOd:cas,stav);return;
  }
  const dobaMs = 60000 / RYTMUS_TEMPO;
  if(typeof jeLekceTriol==="function"&&jeLekceTriol()){
    const snimek=stav?.pauzaOd&&typeof rucnePozastaveno!=="undefined"&&rucnePozastaveno?stav.pauzaOd:cas;
    const aktivni=stav?Math.floor((snimek-stav.zacatek-(stav.typ==="run"?OSMINA_UVODNI_DOBY*dobaMs:0))/(dobaMs/3)):-1;
    const vIntervalu=aktivni>=0&&aktivni<12;
    const ukaz=lekceRezim!=="exam";
    for(const [i,n] of [...ui.svg.querySelectorAll(".visual-rhythm-note")].entries()){
      const hodnoceni=stav?.typ==="run"&&vIntervalu?cviceni[Math.floor(aktivni/3)*3+i]?.stav:null;
      n.classList.toggle("is-playing",ukaz&&vIntervalu&&aktivni%3===i);
      n.classList.toggle("is-correct",ukaz&&hodnoceni==="ok");
      n.classList.toggle("is-incorrect",ukaz&&(hodnoceni==="bad"||hodnoceni==="miss"));
    }
    for(const [i,n] of [...ui.rhythmBeats.children].entries())n.classList.toggle("is-active",ukaz&&vIntervalu&&Math.floor(aktivni/3)===i);
    aktualizujVoditkoOsmin(snimek,stav);return;
  }
  const polovinaMs = dobaMs / 2;
  const snimek = stav?.pauzaOd && typeof rucnePozastaveno !== "undefined" && rucnePozastaveno ? stav.pauzaOd : cas;
  const ubehlo = stav ? snimek - stav.zacatek : -1;
  const aktivni = stav?.typ === "demo" ? Math.floor(ubehlo / polovinaMs)
    : stav?.typ === "run" ? Math.floor((ubehlo - OSMINA_UVODNI_DOBY * dobaMs) / polovinaMs) : -1;
  const jeVIntervalu = aktivni >= 0 && (stav.typ === "demo" ? aktivni < 8 : aktivni < cviceni.length);
  const takt = stav?.typ === "run" ? Math.min(1, Math.max(0, Math.floor(aktivni / 8))) : 0;
  const ukazCas = typeof lekceRezim === "undefined" || lekceRezim !== "exam";
  for (const [i, prvek] of [...ui.svg.querySelectorAll(".rhythm-note.is-eighth")].entries()) {
    const stavNoty = stav?.typ === "run" ? cviceni[takt * 8 + i]?.stav : null;
    prvek.classList.toggle("is-active", ukazCas && jeVIntervalu && i === aktivni % 8);
    prvek.classList.toggle("is-correct", stavNoty === "ok");
    prvek.classList.toggle("is-incorrect", stavNoty === "bad" || stavNoty === "miss");
  }
  for (const [i, prvek] of [...ui.rhythmBeats.children].entries()) {
    prvek.classList.toggle("is-active", ukazCas && jeVIntervalu && i === Math.floor(aktivni % 8 / 2));
    prvek.classList.remove("is-correct", "is-incorrect", "is-half-start", "is-half-tail");
  }
  if (typeof aktualizujVoditkoOsmin === "function") aktualizujVoditkoOsmin(snimek, stav);
}

// Jedna doba, dvě osminy, společný časový základ s metronomem.
function aktualizujVoditkoOsmin(cas, stav = null) {
  if (!ui.eighthGuide || !ui.eighthGuideFill || typeof jeLekceOsminova !== "function" || !jeLekceOsminova()) return;
  const doba = 60000 / RYTMUS_TEMPO;
  const casDoby = stav ? cas - stav.zacatek - (stav.typ === "run" ? OSMINA_UVODNI_DOBY * doba : 0) : -1;
  const triola=typeof jeLekceTriol==="function"&&jeLekceTriol();
  const pocet = stav?.typ === "demo" ? 4 : cviceni.length / (triola?3:2);
  const aktivni = casDoby >= 0 && casDoby < pocet * doba && (stav?.typ === "run" || stav?.typ === "demo");
  const cislo = aktivni ? Math.floor(casDoby / doba) % 4 : 0;
  const faze = aktivni ? (casDoby % doba) / doba : 0;
  const slabiky = ["RAZ", "DVA", "TŘI", "ČTYŘI"];
  ui.eighthGuideFill.style.width = (faze * 100).toFixed(2) + "%";
  ui.eighthGuideStart.textContent = slabiky[cislo];
  ui.eighthGuideEnd.textContent = slabiky[(cislo + 1) % 4];
  if(triola){ui.eighthGuideStart.textContent="TRI";ui.eighthGuideEnd.textContent="další TRI";}
  ui.eighthGuide.style.visibility = lekceRezim === "exam" ? "hidden" : "";
}

function oknaZaverecneNoty(polozky,i,dilek,exam=false){
  const n=polozky[i];if(!n?.delkaDoby||!(dilek>0))return null;
  const trvani=n.delkaDoby*dilek;
  const pred=i>0?polozky[i-1]?.zacatekNoty:null;
  const mezeraPred=Number.isInteger(pred)?(i-pred)*dilek:Infinity;
  const po=polozky[i+n.delkaDoby];
  const strop=exam?240:300, podil=exam?.40:.48;
  const zaklad=Math.min(strop,trvani*podil);
  return {
    drive:Math.min(zaklad,mezeraPred*podil),
    pozde:zaklad,
    pustDrive:Math.min(exam?220:300,trvani*(exam?.30:.35)),
    pustPozde:Math.min(exam?140:180,trvani*.25,po?.delkaDoby?po.delkaDoby*dilek*.35:Infinity),
    minDrzeni:trvani*.5,
    maxDrzeni:trvani+Math.min(exam?220:300,trvani*.5)
  };
}
function zaverecnaOkna(cislo){
  if(typeof jeZaverecnyRytmus!=="function"||!jeZaverecnyRytmus())return null;
  return oknaZaverecneNoty(cviceni,cislo,60000/RYTMUS_TEMPO*.25,lekceRezim==="exam");
}
function vyberZaverecnyNastup(polozky,od,dilek,exam=false){
  // Nejbližší skutečný symbol, nikoli náhodný vnitřní dílek dlouhé noty.
  // Zahrnujeme již hodnocené noty a pomlky, aby nevznikaly skoky po chybě.
  let nej=-1,rozdil=Infinity;
  for(let i=0;i<polozky.length;i++){
    if(!polozky[i].delkaDoby)continue;
    const d=Math.abs(od-i*dilek);
    if(d<rozdil){nej=i;rozdil=d;}
  }
  return nej;
}
function zaverecneHranicePomlky(polozky,i,dilek,exam=false){
  const n=polozky[i];if(!n?.pomlka||!n.delkaDoby)return null;
  const trvani=n.delkaDoby*dilek;
  const pred=i>0?polozky[i-1]?.zacatekNoty:null,konec=i+n.delkaDoby;
  const a=Number.isInteger(pred)&&!polozky[pred]?.pomlka?oknaZaverecneNoty(polozky,pred,dilek,exam)?.pustPozde:0;
  const b=polozky[konec]&&!polozky[konec].pomlka?oknaZaverecneNoty(polozky,konec,dilek,exam)?.drive:0;
  return {zacatek:Math.min(a||0,trvani*.30),konec:Math.min(b||0,trvani*.30)};
}

function toleranceDelky() {
  if(typeof jeZaverecnyRytmus==="function"&&jeZaverecnyRytmus())return Math.min(lekceRezim==="exam"?320:450,60000/RYTMUS_TEMPO*.25*(lekceRezim==="exam"?.44:.48));
  if(typeof jeLekceDrzeni==="function"&&jeLekceDrzeni()&&typeof pocetDobDrzeni==="function"&&pocetDobDrzeni()===.75)return Math.min(lekceRezim==="exam"?320:450,60000/RYTMUS_TEMPO*.75*.4);
  if((typeof jednotkaKratkychPomlk==="function"?jednotkaKratkychPomlk():1)===.25){
    const osminy=lekceRezim!=="exam"&&typeof pomlkyKrok!=="undefined"&&pomlkyKrok<2;
    const nejkratsi=60000/RYTMUS_TEMPO*(osminy?.5:.25);
    return Math.min(lekceRezim==="exam"?320:450,nejkratsi*(lekceRezim==="exam"?.40:.48));
  }
  // Krátká osminová (500 ms) nesmí mít původní toleranci 450 ms.
  // Jinak by šlo uvolnit klávesu téměř ihned a aplikace by to uznala.
  // Starší rytmické testy vyhodnocují toleranci izolovaně bez učebních helperů.
  if (typeof jeLekceDrzeni === "function" && jeLekceDrzeni()
    && typeof pocetDobDrzeni === "function" && pocetDobDrzeni() === 0.125)
    return lekceRezim === "exam" ? 70 : 105;
  if (typeof jeLekceDrzeni === "function" && jeLekceDrzeni()
    && typeof pocetDobDrzeni === "function" && pocetDobDrzeni() === 0.25)
    return lekceRezim === "exam" ? 100 : 130;
  if (typeof jeLekceDrzeni === "function" && jeLekceDrzeni()
    && typeof pocetDobDrzeni === "function" && pocetDobDrzeni() === 0.5)
    return lekceRezim === "exam" ? 160 : 200;
  // Souvislé hraní: při pomalém tempu má začátečník širší okno nástupu.
  // Zkouška a samostatné držení si ponechávají původní toleranci.
  if (lekceRezim !== "exam" && typeof jeLekceRytmuBezLinky === "function" && jeLekceRytmuBezLinky())
    return Math.max(DELKA_TOLERANCE_TRENING_MS, Math.min(750, 60000 / RYTMUS_TEMPO * .25));
  return lekceRezim === "exam" ? DELKA_TOLERANCE_MS : DELKA_TOLERANCE_TRENING_MS;
}

// Čísla dob mají pevné pozice nad linkou. Při držení se mění jen zvýraznění,
// nikoli jejich poloha, velikost ani samotná délková linka.
function aktualizujCislaDobDrzeni(pocetDob, drzeneMs, beziDoba) {
  const radek = ui.durationBeatNumbers;
  if (!radek) return;
  const kratka = pocetDob < 1;
  const popisky = pocetDob === .75 ? ["RAZ", "¾"] : pocetDob === 1.5 ? ["RAZ", "DVA"] : pocetDob === 0.125 ? ["RAZ", "⅛"] : pocetDob === 0.25 ? ["RAZ", "¼"] : pocetDob === 0.5 ? ["RAZ", "A"] : ["RAZ", "DVA", "TŘI", "ČTYŘI"].slice(0, pocetDob);
  const klic = String(pocetDob);
  if (radek.dataset.delka !== klic) {
    radek.dataset.delka = klic;
    const polozky = popisky.map((popisek, i) => {
      const prvek = document.createElement("span");
      prvek.className = kratka ? "duration-beat-item is-syllable" : "duration-beat-item";
      const cislo = document.createElement("strong");
      cislo.textContent = kratka ? popisek : String(i + 1);
      const slovo = document.createElement("small");
      slovo.textContent = kratka ? (i === 0 ? "začátek" : "pusť") : popisek;
      prvek.append(cislo, slovo);
      return prvek;
    });
    radek.replaceChildren(...polozky);
  }
  radek.hidden = false;
  const dobaMs = 60000 / RYTMUS_TEMPO;
  const aktualni = kratka ? (drzeneMs >= dobaMs * pocetDob ? 1 : 0)
    : Math.min(Math.floor(Math.max(0, drzeneMs - 0.001) / dobaMs), popisky.length - 1);
  for (let i = 0; i < radek.children.length; i += 1) {
    radek.children[i].classList.toggle("is-active", beziDoba && i === aktualni);
    radek.children[i].classList.toggle("is-done", beziDoba && i < aktualni);
  }
}

function vykresliMetronomDelek() {
  const tlacitko = ui.durationMetronomeToggle;
  if (!tlacitko) return;
  tlacitko.hidden = !jeLekceDrzeni();
  const zapnuty = akademieVolby.metronomDelek !== false;
  tlacitko.textContent = zapnuty ? "🔊" : "🔇";
  tlacitko.setAttribute("aria-pressed", String(zapnuty));
  tlacitko.setAttribute("aria-label", zapnuty ? "Vypnout metronom při hraní délek" : "Zapnout metronom při hraní délek");
  tlacitko.title = zapnuty ? "Metronom: zapnuto" : "Metronom: vypnuto";
}

// První RAZ se ozve přesně při stisku (bez odpočtu). Další tiky patří
// na hranice dob, poslední tik označí konec držení. U osminové je A v půlce.
// Použijeme stejný monotónní čas jako linka; ani přepnutí zvuku nepřidá body.
function aktualizujMetronomDrzeni(drzeno, cas, pocetDob) {
  const dobaMs = 60000 / RYTMUS_TEMPO;
  const krokMs = pocetDob < 1 ? dobaMs * pocetDob : dobaMs;
  const maximum = pocetDob < 1 ? 1 : pocetDob;
  const novyTik = Math.min(maximum, Math.floor(Math.max(0, cas - drzeno.casStart) / krokMs));
  const posledniTik = drzeno.posledniTikMetronomu ?? -1;
  drzeno.posledniTikMetronomu = Math.max(posledniTik, novyTik);
  if (akademieVolby.metronomDelek !== false && novyTik > posledniTik) {
    zahrajKlikRytmu(novyTik === 0);
  }
}

// Výuková artikulace: krátká mezera pro uvolnění klávesy, bez posunu další doby.
// Zóna je vždy menší než tolerance i než podstatná část hodnoty noty.
function rezervaUvolneni(cilMs, proud = false) {
  return Math.max(0, Math.min(proud ? 450 : 150, cilMs * .15));
}
function dozvukRytmu(cilMs) {
  return Math.max(.008, Math.min(.035, rezervaUvolneni(cilMs) / 2000));
}
function vykresliZonuUvolneni(prvek, cilMs, rezerva, aktivni) {
  if (!prvek) return;
  const sirka = cilMs > 0 ? 100 * rezerva / cilMs : 0;
  prvek.hidden = rezerva <= 0;
  prvek.style.width = `${sirka.toFixed(3)}%`;
  prvek.classList.toggle("is-release-now", aktivni);
}

function aktualizujVoditkoDelky(cas = performance.now()) {
  if (!ui.durationGuide || !jeLekceDelek()) return;
  if(typeof jednotkaKratkychPomlk==="function"&&jednotkaKratkychPomlk()===.25)return;
  const stav = rytmusStav;
  if (jeLekceDrzeni()) {
    const pocetDob = pocetDobDrzeni();
    const poradiVazby=stav?.cekamNaDalsi?Math.max(0,(typeof index==="number"?index:0)-1):typeof index==="number"?index:0;
    const vazba=typeof cviceni!=="undefined"?cviceni[Math.min(poradiVazby,cviceni.length-1)]?.vazba:null;
    const cilMs = pocetDob * 60000 / RYTMUS_TEMPO;
    const ukazka = stav?.typ === "demo";
    const vysledek = stav?.vysledekVoditka && !stav.drzeno && cas - stav.vysledekVoditka.cas < 850
      ? stav.vysledekVoditka : null;
    // Délková linka zobrazuje výhradně probíhající tón. Po puštění se
    // ihned vynuluje; ✓/✕ a barva noty zůstanou samostatně 850 ms.
    // Jinak by 2 s držení + 850 ms výsledku vypadalo jako téměř 3 s.
    const drzeneMs = stav?.drzeno ? cas - stav.drzeno.casStart
      : ukazka ? cas - stav.zacatek : 0;
    if (stav?.typ === "run" && stav.drzeno && typeof aktualizujMetronomDrzeni === "function") {
      aktualizujMetronomDrzeni(stav.drzeno, cas, pocetDob);
    }
    aktualizujCislaDobDrzeni(pocetDob, drzeneMs, Boolean(stav?.drzeno || ukazka));
    // Značky 50 % a 100 % zaznamenají také skutečný okamžik vykreslovacího
    // snímku. V Debug Hubu pak odlišíme měření klávesy od vykreslení linky.
    const postup = ukazka ? stav : stav?.drzeno;
    if (postup) {
      const vyplneno = drzeneMs >= cilMs ? 2 : drzeneMs >= cilMs / 2 ? 1 : 0;
      for (let znacka = (postup.zaznamenaneZnacky || 0) + 1; znacka <= vyplneno; znacka += 1) {
        if (typeof zapisDebug === "function") zapisDebug("LINKA", `${ukazka ? "ukázka" : "držení"} · ${znacka * 50} % · po ${formatDebugMs(drzeneMs)} · cíl ${formatDebugMs(cilMs)}`);
      }
      postup.zaznamenaneZnacky = Math.max(postup.zaznamenaneZnacky || 0, vyplneno);
    }
    ui.durationGuideMid.hidden = pocetDob < 2;
    if (ui.durationGuideQuarter1) ui.durationGuideQuarter1.hidden = pocetDob !== 4;
    if (ui.durationGuideQuarter3) ui.durationGuideQuarter3.hidden = pocetDob !== 4;
    // U tečkované hodnoty jsou značky skutečně v místech celých dob.
    if(ui.durationGuideMid.style)ui.durationGuideMid.style.left=pocetDob===3?"33.333%":pocetDob===1.5?"66.667%":"";
    if(pocetDob===1.5)ui.durationGuideMid.hidden=false;
    if(ui.durationGuideQuarter3?.style)ui.durationGuideQuarter3.style.left=pocetDob===3?"66.667%":"";
    if(pocetDob===3&&ui.durationGuideQuarter3)ui.durationGuideQuarter3.hidden=false;
    ui.durationGuideLabel.textContent = pocetDob === 3 ? "Půlová s tečkou · 3 doby" : pocetDob === 1.5 ? "Čtvrťová s tečkou · 1½ doby" : pocetDob === .75 ? "Osminová s tečkou · ¾ doby" : pocetDob === 0.125 ? "Dvaatřicetinová · ⅛ doby" : pocetDob === 0.25 ? "♬ Šestnáctinová · ¼ doby" : pocetDob === 0.5 ? "♪ Osminová · ½ doby" : pocetDob === 4 ? "𝅝 Celá · 4 doby" : pocetDob === 2 ? "𝅗𝅥 Půlová · 2 doby" : "♩ Čtvrťová · 1 doba";
    if(vazba){
      const cislo=n=>String(n).replace(".",",");
      ui.durationGuideLabel.textContent=`Ligatura · ${cislo(vazba[0])} + ${cislo(vazba[1])} = ${cislo(pocetDob)} doby`;
      // Značky ukazují pravidelné celé doby, nikoli nový stisk.
    }
    const rezerva = typeof rezervaUvolneni === "function" ? rezervaUvolneni(cilMs) : 0;
    const uvolnit = rezerva > 0 && drzeneMs >= cilMs - rezerva && drzeneMs < cilMs;
    if (typeof vykresliZonuUvolneni === "function") vykresliZonuUvolneni(ui.durationReleaseZone, cilMs, rezerva, uvolnit);
    ui.durationGuideFill.style.width = `${Math.round(Math.max(0, Math.min(1, drzeneMs / cilMs)) * 100)}%`;
    ui.durationGuideTarget.textContent = vysledek ? vysledek.spravne ? "✓ SPRÁVNĚ" : "✕ PŘÍŠTÍ NOTA"
      : ukazka ? uvolnit ? "UVOLNĚNÍ KLÁVESY" : "POSLOUCHEJ" : stav?.drzeno
        ? drzeneMs > cilMs + toleranceDelky() ? "PUSŤ — UŽ JE PO DOBĚ"
          : uvolnit || drzeneMs >= cilMs ? "ZVEDNI PRST" : pocetDob >= 2 && drzeneMs < cilMs / 2 ? "DRŽ — NEPOUŠTĚJ" : "DRŽ DO ORANŽOVÉ"
        : "STISKNI KLÁVESU";
    if(vazba&&!vysledek&&(stav?.drzeno||ukazka)&&drzeneMs>=vazba[0]*60000/RYTMUS_TEMPO&&!uvolnit&&drzeneMs<cilMs)ui.durationGuideTarget.textContent=ukazka?"TÓN ZNÍ DÁL":"DRŽ DÁL — NESTISKEJ ZNOVU";
    ui.durationGuide.classList.toggle("is-correct", Boolean(vysledek?.spravne));
    ui.durationGuide.classList.toggle("is-incorrect", Boolean(vysledek && !vysledek.spravne));
    const nota = ui.svg.querySelector(".rhythm-note");
    nota?.classList.toggle("is-correct", Boolean(vysledek?.spravne));
    nota?.classList.toggle("is-incorrect", Boolean(vysledek && !vysledek.spravne));
    return;
  }
  const dobaMs = 60000 / RYTMUS_TEMPO;
  const beziUkazka = stav?.typ === "demo";
  const beziCviceni = stav?.typ === "run" && cas >= stav.zacatek + RYTMUS_ROZBEH * dobaMs;
  const nedavnyVysledek = stav?.vysledekVoditka && !stav.drzeno && cas - stav.vysledekVoditka.cas < 650
    ? stav.vysledekVoditka : null;
  const doba = beziUkazka ? Math.max(0, Math.min(3, Math.floor((cas - stav.zacatek) / dobaMs)))
    : beziCviceni ? Math.max(0, Math.min(CELKEM - 1, stav.posledniTik - RYTMUS_ROZBEH)) : 0;
  const cislo = stav?.drzeno?.cislo ?? nedavnyVysledek?.cislo ?? cviceni[doba]?.zacatekNoty ?? 0;
  const nota = cviceni[cislo];
  const pocetDob = nota?.delkaDoby || 1;
  ui.durationGuideMid.hidden = pocetDob !== 2;
  if (ui.durationGuideQuarter1) ui.durationGuideQuarter1.hidden = true;
  if (ui.durationGuideQuarter3) ui.durationGuideQuarter3.hidden = true;
  ui.durationGuideLabel.textContent = `${pocetDob === 2 ? "𝅗𝅥 Půlová" : "♩ Čtvrťová"} · ${pocetDob} ${pocetDob === 1 ? "doba" : "doby"}`;
  const odZacatku = stav?.drzeno ? cas - stav.drzeno.casStart
    : nedavnyVysledek ? nedavnyVysledek.delkaDrzeni
      : beziUkazka && cas >= stav.zacatek ? cas - stav.zacatek - cislo * dobaMs : 0;
  const pomer = Math.max(0, Math.min(1, odZacatku / (pocetDob * dobaMs)));
  const cilMs = pocetDob * dobaMs;
  const rezerva = typeof rezervaUvolneni === "function" ? rezervaUvolneni(cilMs) : 0;
  const uvolnit = rezerva > 0 && pomer >= 1 - rezerva / cilMs;
  if (typeof vykresliZonuUvolneni === "function") vykresliZonuUvolneni(ui.durationReleaseZone, cilMs, rezerva, uvolnit);
  ui.durationGuideFill.style.width = `${Math.round(pomer * 100)}%`;
  ui.durationGuideTarget.textContent = stav?.drzeno ? uvolnit ? "ZVEDNI PRST" : "DRŽ DO ORANŽOVÉ"
    : nedavnyVysledek ? nedavnyVysledek.spravne ? "✓ SPRÁVNĚ" : "✕ ZKUS PŘÍŠTÍ NOTU"
      : beziUkazka ? "POSLOUCHEJ" : "PUSŤ NA ZNAČCE";
  ui.durationGuide.classList.toggle("is-correct", Boolean(nedavnyVysledek?.spravne));
  ui.durationGuide.classList.toggle("is-incorrect", Boolean(nedavnyVysledek && !nedavnyVysledek.spravne));
}

function zahrajKlikRytmu(duraz, meziklik = false, zaverecny = false) {
  if (!zvukZapnuty) return;
  if(typeof pouzijMidiZvuk==='function'&&pouzijMidiZvuk()&&arguments[3]!==true){
    const uroven=typeof akademieVolby!=='undefined'?akademieVolby.metronomHlasitost??2:2;
    vytvorMidiZvuk(zaverecny?100:meziklik?89:duraz?96:91,false,(uroven===3?.85:uroven===1?.4:.6)*(duraz?1:meziklik?.45:.8),90);return;
  }
  try {
    const ctx = ziskejZvukovyKontext();
    if (!ctx) return;
    if (ctx.state === "suspended") void ctx.resume();
    const oscilator = ctx.createOscillator();
    const hlasitost = ctx.createGain();
    const uroven=typeof akademieVolby!=="undefined"?akademieVolby.metronomHlasitost??2:2;
    oscilator.type = uroven===1?"sine":"triangle";
    oscilator.frequency.setValueAtTime(zaverecny?1450:meziklik?480:duraz ? 1050 : 780, ctx.currentTime);
    hlasitost.gain.setValueAtTime(0.0001, ctx.currentTime);
    const amplituda=uroven===3?(duraz?.60:.42):uroven===2?(duraz?.36:.25):(duraz?.19:.12);
    hlasitost.gain.exponentialRampToValueAtTime(amplituda*(meziklik?.35:1), ctx.currentTime + .006);
    hlasitost.gain.exponentialRampToValueAtTime(.0001, ctx.currentTime + .085);
    oscilator.connect(hlasitost).connect(ctx.destination);
    oscilator.start(ctx.currentTime);
    oscilator.stop(ctx.currentTime + .09);
  } catch { /* Bez Web Audio zůstává vizuální metronom použitelný. */ }
}

function aktualizujKruhDoby(cas, stav = null) {
  const kolecka = ui.rhythmBeats;
  if (!kolecka?.classList || !kolecka.style) return;
  const ubehlo = stav ? cas - stav.zacatek : -1;
  const delka = 60000 / RYTMUS_TEMPO;
  const jednoduchyPuls = (typeof jeUvodniDoba === "function" && jeUvodniDoba()) ||
    (typeof jeRytmickaLekce === "function" && jeRytmickaLekce() && typeof jeLekceDelek === "function" && !jeLekceDelek() && !(typeof jeLekceOsminova === "function" && jeLekceOsminova()));
  const aktivni = jednoduchyPuls
    && lekceRezim === "practice" && stav?.typ === "run"
    && ubehlo >= 0 && ubehlo < CELKEM * delka;
  kolecka.classList.toggle("has-beat-progress", Boolean(aktivni));
  if (!aktivni) {
    kolecka.style.removeProperty("--beat-progress");
    return;
  }
  // Stejný časový základ jako metronom; na začátku plný kruh, pak ubývá.
  const faze = (ubehlo % delka) / delka;
  kolecka.style.setProperty("--beat-progress", `${(1 - faze) * 360}deg`);
}

function zastavRytmus() {
  rytmusToken += 1;
  if (rytmusStav?.ukazkovyCasovac) clearTimeout(rytmusStav.ukazkovyCasovac);
  if (rytmusStav?.ukazkovyHlas) ukonciDrzenyZvuk(rytmusStav.ukazkovyHlas, typeof jeLekceDelek === "function" && jeLekceDelek() ? .035 : jeLekceDrzeni());
  rytmusStav = null;
  if(typeof jeLekceTaktu==="function"&&jeLekceTaktu()&&typeof aktualizujProudTaktu==="function")aktualizujProudTaktu(0,null);
  if (typeof aktualizujKruhDoby === "function") aktualizujKruhDoby(0);
  if (typeof aktualizujVoditkoOsmin === "function") aktualizujVoditkoOsmin(0);
  if (ui.durationBeatNumbers) {
    for (const prvek of ui.durationBeatNumbers.children) prvek.classList.remove("is-active", "is-done");
  }
  ui.instructions?.classList.remove("is-countdown");
  ui.instructions?.classList.remove("is-go");
  if (ui.rhythmBeats) zmenZvyraznenouDobu();
  if (ui.rhythmListen) ui.rhythmListen.disabled = ((typeof jednotkaKratkychPomlk==="function"?jednotkaKratkychPomlk():1)===.25&&lekceRezim==="exam") || (typeof bonusAktivni!=="undefined"&&bonusAktivni?.plan.krok===3) || (typeof jeMelodieCteni === "function" && jeMelodieCteni()) || (typeof jeMelodieRytmu === "function" && jeMelodieRytmu() && typeof lekceRezim !== "undefined" && lekceRezim === "exam");
  if (ui.rhythmTry) { ui.rhythmTry.disabled = false; ui.rhythmTry.textContent = "🎹 Zkusit"; }
}

function toleranceDoby() {
  return typeof jeUvodniDoba === "function" && jeUvodniDoba() && lekceRezim === "practice" ? 450 : RYTMUS_TOLERANCE_MS;
}

function vyhodnotDobu(odchylka) {
  return Math.abs(odchylka) <= (typeof toleranceDoby === "function" ? toleranceDoby() : RYTMUS_TOLERANCE_MS) ? "ok" : "bad";
}

function odpovezNaOsminu(casStisku = performance.now(), identifikator = "klavesa", typUdalosti = "stisk") {
  const stav = rytmusStav;
  if (!stav || stav.typ !== "run" || !bezi || rucnePozastaveno || hotovo) return;
  const dobaMs = 60000 / RYTMUS_TEMPO;
  const triola=typeof jeLekceTriol==="function"&&jeLekceTriol();
  const takt=typeof jeLekceTaktu==="function"&&jeLekceTaktu();
  const pulDobyMs = dobaMs / (takt?1:triola?3:2);
  const ubehlo = casStisku - stav.zacatek - OSMINA_UVODNI_DOBY * dobaMs;
  if (ubehlo < -toleranceOsminy()) {
    zpetnaVazba("Počkej na konec odpočtu 4, 3, 2, 1. Potom hraj hned s úderem. 🎵");
    return;
  }
  const cislo = Math.round(ubehlo / pulDobyMs);
  if (cislo < 0 || cislo >= cviceni.length) return;
  const nota = cviceni[cislo];
  if (!nota || nota.stav) return;
  const odchylka = Math.round(ubehlo - cislo * pulDobyMs);
  nota.odchylkaRytmu = odchylka;
  nota.stav = Math.abs(odchylka) <= toleranceOsminy() ? "ok" : "bad";
  if (typeof zapisDebug === "function") {
    const zdroj = identifikator.startsWith("midi:") ? "MIDI" : identifikator.startsWith("dotyk:") ? "dotyk" : "klávesnice";
    zapisDebug("OSMINA", `nota ${cislo + 1}/${cviceni.length} · ${zdroj} (${typUdalosti}) · odchylka ${formatDebugMs(odchylka, true)} · tolerance ±${toleranceOsminy()} ms · ${nota.stav === "ok" ? "OK" : "MIMO"} · obsluha +${Math.max(0, Math.round(performance.now() - casStisku))} ms`);
  }
  if(takt)zpetnaVazba(nota.stav==="ok"?"Doba správně! ✓":"Zkus hrát společně s klikem.",nota.stav==="ok"?"good":"bad");
  else if(triola)zpetnaVazba(nota.stav==="ok"?"Tón včas! ✓":odchylka<0?"Trochu brzy. Počítej TRI–O–LA.":"Trochu pozdě. Počítej TRI–O–LA.",nota.stav==="ok"?"good":"bad");
  else zpetnaVazba(nota.stav === "ok" ? "Osminová přesně! ✓"
    : odchylka < 0 ? "Trochu brzy. Druhá osminová patří doprostřed doby."
      : "Trochu pozdě. Počítej raz-a, dva-a…", nota.stav === "ok" ? "good" : "bad");
  zmenaStatistik();
  aktualizujZvyrazneniOsmin(casStisku);
}

function zahrajOsminuUkazky(stav) {
  const takt=typeof jeLekceTaktu==="function"&&jeLekceTaktu();
  const triola=typeof jeLekceTriol==="function"&&jeLekceTriol();
  if (stav.ukazkovyCasovac) clearTimeout(stav.ukazkovyCasovac);
  if (stav.ukazkovyHlas) ukonciDrzenyZvuk(stav.ukazkovyHlas,(takt||triola)?.035:false);
  const hlas = vytvorZvukovyHlas(64, true);
  stav.ukazkovyHlas = hlas;
  stav.ukazkovyCasovac = setTimeout(() => {
    if (stav.ukazkovyHlas === hlas) {
      ukonciDrzenyZvuk(hlas,(takt||triola)?.035:false);
      stav.ukazkovyHlas = null;
    }
  }, 60000 / RYTMUS_TEMPO / (takt?1:triola?3:2) - 40);
}

function aktualizujOsminy(cas, token) {
  const stav = rytmusStav;
  if (!stav || token !== rytmusToken || hotovo) return;
  const dobaMs = 60000 / RYTMUS_TEMPO;
  const triola=typeof jeLekceTriol==="function"&&jeLekceTriol();
  const takt=typeof jeLekceTaktu==="function"&&jeLekceTaktu();
  const deleni=takt?1:triola?3:2;
  const demoDob=takt?cviceni.length:4;
  const pulDobyMs = dobaMs / deleni;
  if (cas < stav.zacatek) {
    if(takt)aktualizujZvyrazneniOsmin(cas);
    if (stav.typ === "run") {
      const zbyvaMs = stav.zacatek - cas;
      const zbyva = Math.min(4, Math.max(1, Math.ceil(zbyvaMs / dobaMs)));
      const uhel = Math.max(0, Math.min(360, (zbyvaMs - (zbyva - 1) * dobaMs) / dobaMs * 360));
      ui.instructions.style.setProperty("--countdown-progress", `${uhel}deg`);
      if (stav.posledniOdpocet !== zbyva) {
        stav.posledniOdpocet = zbyva;
        ui.instructions.textContent = String(zbyva);
        zpetnaVazba(`Za ${zbyva}… Po jedničce hraj hned s prvním úderem.`);
        zahrajKlikRytmu(false);
      }
    }
    requestAnimationFrame((dalsiCas) => aktualizujRytmus(dalsiCas, token));
    return;
  }
  const ubehlo = cas - stav.zacatek;
  const aktualniDoba = Math.floor(ubehlo / dobaMs);
  const posledniDoba = stav.typ === "demo" ? demoDob-1 : OSMINA_UVODNI_DOBY + cviceni.length / deleni - 1;
  while (stav.posledniTik < Math.min(aktualniDoba, posledniDoba)) {
    stav.posledniTik += 1;
    zahrajKlikRytmu(takt?cviceni[stav.posledniTik]?.doba===1:stav.posledniTik % 4 === 0);
    if (stav.typ === "run" && stav.posledniTik === OSMINA_UVODNI_DOBY) {
      ui.instructions.classList.remove("is-countdown");
      ui.instructions.classList.add("is-go");
      ui.instructions.textContent = "TEĎ!";
      zpetnaVazba(takt?"TEĎ! Jedna čtvrťová na každý klik.":triola?"TEĎ! TRI–O–LA, tři rovnoměrné tóny.":"TEĎ! První osminová společně s úderem. 🎹");
      if(!takt)vykresliOsnovuRytmu();
    }
    if (!takt && !triola && stav.typ === "run" && stav.posledniTik === OSMINA_UVODNI_DOBY + 4) {
      vykresliOsnovuRytmu();
    }
  }
  if (stav.typ === "demo") {
    const posledni = Math.min(demoDob*deleni-1, Math.floor(ubehlo / pulDobyMs));
    while ((stav.posledniOsmina ?? -1) < posledni) {
      stav.posledniOsmina = (stav.posledniOsmina ?? -1) + 1;
      zahrajOsminuUkazky(stav);
    }
    aktualizujZvyrazneniOsmin(cas);
    if (ubehlo >= demoDob * dobaMs) {
      zastavRytmus();
      zpetnaVazba(takt?"Slyšel jsi všechny tři druhy taktů. Zkus je zahrát.":triola?"Slyšel jsi čtyři trioly. Zkus tři tóny na každý klik!":"Slyšel jsi osm osminových ve čtyřech dobách. Zkus dvě na každé kliknutí! ❤️", "good");
      return;
    }
  } else {
    if (stav.posledniTik >= OSMINA_UVODNI_DOBY && !stav.zobrazenoTed && ubehlo >= pulDobyMs) {
      stav.zobrazenoTed = true;
      ui.instructions.classList.remove("is-go");
      ui.instructions.textContent = takt?"Jedna nota na každý klik. První doba je výraznější.":triola?"Tři stejné části: TRI–O–LA.":"Dvě osminové na každou dobu: raz-a, dva-a…";
    }
    while (index < cviceni.length && ubehlo > OSMINA_UVODNI_DOBY * dobaMs + index * pulDobyMs + toleranceOsminy()) {
      if (!cviceni[index].stav) {
        cviceni[index].stav = "miss";
        if (typeof zapisDebug === "function") zapisDebug("OSMINA", `nota ${index + 1}/${cviceni.length} · bez stisku · ZMEŠKÁNO (±${toleranceOsminy()} ms)`);
        zpetnaVazba(takt?"Doba chyběla, pokračuj s kliky.":triola?"Tón chyběl. Počítej dál TRI–O–LA.":"Tahle osminová chyběla. Počítej dál: raz-a, dva-a…", "bad");
      }
      index += 1;
      zmenaStatistik();
    }
    aktualizujZvyrazneniOsmin(cas);
    if (index >= cviceni.length) { konciCviceni(); return; }
  }
  requestAnimationFrame((dalsiCas) => aktualizujRytmus(dalsiCas, token));
}

function oznacDelkuNoty(cislo, stav, odchylkaRytmu = null, odchylkaDelky = null) {
  const zacatek = cviceni[cislo];
  if (!zacatek || !zacatek.delkaDoby || zacatek.stav) return false;
  for (let i = cislo; i < cislo + zacatek.delkaDoby; i += 1) {
    cviceni[i].stav = stav;
    cviceni[i].odchylkaRytmu = odchylkaRytmu;
    cviceni[i].odchylkaDelky = odchylkaDelky;
  }
  zmenaStatistik();
  if (rytmusStav) zmenZvyraznenouDobu(rytmusStav.posledniTik % 4);
  return true;
}

function odpovezNaDelkuZacatek(identifikator, casStisku = performance.now(), typUdalosti = "stisk", midi = null) {
  const stav = rytmusStav;
  if (!stav || stav.typ !== "run" || !bezi || rucnePozastaveno || hotovo) return;
  const cas = casStisku;
  const pomlky=typeof jeLekcePomlk==="function" && jeLekcePomlk();
  if(pomlky)pomlkyStisk(stav,identifikator,cas);
  if (typeof jeMelodieCteni === "function" && jeMelodieCteni()) {
    const nota = cviceni[index];
    if (!nota?.delkaDoby) return;
    if (midi !== nota.midi) {
      nota.prvniChyba = true;
      zpetnaVazba("Zkus ještě jednou. Podívej se, na které lince nebo v mezeře nota leží.", "bad");
      return;
    }
    oznacDelkuNoty(index, nota.prvniChyba ? "bad" : "ok");
    index += nota.delkaDoby;
    zmenaStatistik();
    vykresliOsnovuRytmu();
    zpetnaVazba("Správný tón! Pokračuj, až budeš připravený. ✓","good");
    if (index >= cviceni.length) konciCviceni();
    return;
  }
  if (jeLekceDrzeni()) {
    if (stav.cekamNaDalsi) {
      zpetnaVazba("Chvilku počkej, než se ukáže další nota. 🎵");
      return;
    }
    if (stav.drzeno) {
      zpetnaVazba("Nejdřív uvolni jednu klávesu. Pro délku stačí jediný tón.");
      return;
    }
    if (index >= cviceni.length) return;
    stav.vysledekVoditka = null;
    stav.drzeno = {identifikator, cislo: index, casStart: cas};
    const zpozdeni = Math.max(0, performance.now() - cas);
    const pauzaMs = Number.isFinite(stav.posledniUvolneniCas) ? cas - stav.posledniUvolneniCas : null;
    if (typeof zapisDebug === "function") zapisDebug("STISK", `nota ${index + 1}/${cviceni.length} · ${typUdalosti} · ${identifikator.startsWith("midi:") ? "MIDI" : "dotyk"} · zpoždění obsluhy ${formatDebugMs(zpozdeni)}${pauzaMs === null ? "" : ` · pauza od předchozí noty ${formatDebugMs(pauzaMs)}`}`);
    aktualizujVoditkoDelky(cas);
    zpetnaVazba("Počítej pravidelně.");
    return;
  }
  const delka = 60000 / RYTMUS_TEMPO * (typeof jednotkaKratkychPomlk==="function"?jednotkaKratkychPomlk():1);
  const proud = typeof jeLekceRytmuBezLinky === "function" && jeLekceRytmuBezLinky();
  const tolerance = toleranceDelky();
  const zaver=typeof jeZaverecnyRytmus==="function"&&jeZaverecnyRytmus();
  // Stejná tolerance začátku platí i pro první notu těsně před čárou.
  // Math.round(-0.05) vrací -0; pořadí první noty musí být vždy +0.
  const cislo = zaver?vyberZaverecnyNastup(cviceni,cas-stav.zacatek,delka,lekceRezim==="exam"):typeof kratkePomlkyNastup==="function"&&typeof jednotkaKratkychPomlk==="function"&&jednotkaKratkychPomlk()===.25
    ? kratkePomlkyNastup(cas,stav,delka,tolerance) : Math.round((cas - stav.zacatek) / delka - RYTMUS_ROZBEH) || 0;
  const odchylkaRytmu = Math.round(cas - stav.zacatek - (RYTMUS_ROZBEH + cislo) * delka);
  const nota = cviceni[cislo];
  const melodie = typeof jeMelodieRytmu === "function" && jeMelodieRytmu();
  const okna=zaver?zaverecnaOkna(cislo):null;
  const vcas=okna?odchylkaRytmu>=-okna.drive&&odchylkaRytmu<=okna.pozde:Math.abs(odchylkaRytmu)<=tolerance;
  // Při skutečném dalším nástupu neblokuj celou melodii starou drženou notou.
  if(zaver&&vcas&&nota?.delkaDoby&&!nota.pomlka&&!nota.stav&&midi===nota.midi&&stav.drzeno&&stav.drzeno.cislo<cislo&&stav.drzeno.identifikator!==identifikator){
    const stara=stav.drzeno;stav.drzeno=null;
    if(typeof jeKlidZaveru==="function"&&jeKlidZaveru())cviceni[stara.cislo].chybaDetail="Předchozí klávesa zůstala držená";
    oznacDelkuNoty(stara.cislo,"bad",stara.odchylkaRytmu,Math.round(cas-stav.zacatek-(stara.cislo+cviceni[stara.cislo].delkaDoby)*delka));
    if(typeof debugRytmusUdalost==="function")debugRytmusUdalost("OBNOVA",stav,cas,`nota@${stara.cislo+1} zůstala držená; další nota@${cislo+1} se hodnotí samostatně`);
  }
  const duvod = cas < stav.zacatek && (!proud || cas < stav.zacatek - (okna?.drive??tolerance)) ? "odpočet"
    : cislo < 0 || cislo >= cviceni.length ? "mimo rozsah"
    : stav.drzeno ? "jiná klávesa stále držena"
    : pomlky && nota?.pomlka ? "pomlka"
    : !nota?.delkaDoby ? "pokračování delší noty"
    : nota.stav ? "nota již vyhodnocena"
    : proud && !vcas ? (odchylkaRytmu < 0 ? "příliš brzy" : "příliš pozdě")
    : melodie && midi !== nota.midi ? "nesprávný tón" : "";
  if (proud && typeof debugRytmusUdalost === "function") {
    debugRytmusUdalost("STISK", stav, cas, `${typUdalosti} · ${identifikator.startsWith("midi:") ? "MIDI" : "dotyk"} · doba ${cislo + 1} · plán ${formatDebugMs((RYTMUS_ROZBEH + cislo) * delka)} · odchylka ${formatDebugMs(odchylkaRytmu, true)} · obsluha +${formatDebugMs(Math.max(0, performance.now() - cas))} · ${duvod || "PŘIJAT"}${okna?` · okno nástupu -${Math.round(okna.drive)}/+${Math.round(okna.pozde)} ms`:""}${melodie ? ` · MIDI vstup ${midi}, cíl ${nota?.midi ?? "—"}` : ""}`);
  }
  if (duvod) {
    if(typeof jeKlidZaveru==="function"&&jeKlidZaveru()&&nota?.delkaDoby&&!nota.stav&&(duvod==="nesprávný tón"||duvod==="příliš brzy"||duvod==="příliš pozdě"))nota.chybaDetail=duvod==="nesprávný tón"?"Nesprávný tón":(odchylkaRytmu<0?"Brzký stisk":"Pozdní stisk")+" o "+Math.abs(odchylkaRytmu)+" ms";
    if (duvod === "nesprávný tón" && lekceRezim === "exam") {
      for (let i=cislo;i<cislo+nota.delkaDoby;i++) cviceni[i].chybaTonu=true;
      oznacDelkuNoty(cislo, "bad");
      zpetnaVazba("Nesprávný tón. Pokračuj další notou.", "bad");
      return;
    }
    if (duvod === "odpočet") zpetnaVazba("Ještě běží odpočet. Zahraj, až nota přijede k čáře.");
    else if (duvod === "jiná klávesa stále držena") zpetnaVazba("Nejdřív uvolni předchozí klávesu, potom stiskni další.");
    else if (duvod === "pokračování delší noty") zpetnaVazba("Tady ještě trvá delší nota. Teď znovu nemačkej.");
    else if (duvod === "nota již vyhodnocena") zpetnaVazba("Tato nota už je vyhodnocená. Sleduj další notu u čáry.");
    else if (duvod === "pomlka") zpetnaVazba("Během pomlky nehraj.","bad");
    else if (duvod === "příliš brzy") zpetnaVazba("Ještě počkej na úder. Uvolni klávesu a zkus znovu.");
    else if (duvod === "příliš pozdě") zpetnaVazba("Tento úder už minul. Sleduj další notu.");
    else if (duvod === "nesprávný tón") zpetnaVazba(`Zkus ${jmenoBezOktavy(nota.midi)}.`, "bad");
    return;
  }
  if (typeof jeMelodieJenStisky === "function" && jeMelodieJenStisky()) {
    // Správný tón v okně je definitivně správně; note-off už ho nezmění.
    oznacDelkuNoty(cislo, "ok", odchylkaRytmu, null);
    zpetnaVazba("Správný tón v rytmu! ✓ Poslouchej další tik.", "good");
    return;
  }
  stav.vysledekVoditka = null;
  stav.drzeno = {identifikator, cislo, casStart: cas, odchylkaRytmu};
  if(typeof jeKlidZaveru==="function"&&jeKlidZaveru()&&lekceRezim!=="exam")zmenZvyraznenouDobu();
  if (proud && Number.isFinite(stav.posledniUvolneniCas) && typeof debugRytmusUdalost === "function") debugRytmusUdalost("MEZERA", stav, cas, `nota@${cislo+1} · od uvolnění ${formatDebugMs(cas-stav.posledniUvolneniCas)}`);
  const dalsi = cislo + nota.delkaDoby < cviceni.length;
  if ((melodie || (typeof bonusAktivni!=="undefined"&&bonusAktivni)) && lekceRezim === "exam") { zpetnaVazba("Správný nástup. Počítej doby."); return; }
  if((typeof jednotkaKratkychPomlk==="function"?jednotkaKratkychPomlk():1)===.25){zpetnaVazba("Stisk včas. Drž podle délky noty.");return;}
  zpetnaVazba(`${proud ? "Stisk včas — " : ""}${nota.delkaDoby === 4 ? "drž čtyři doby." : nota.delkaDoby === 2 ? "drž dvě doby." : "drž jednu dobu."} ${dalsi ? "V oranžové zóně zvedni prst, další tón až na tik." : "Poslední notu pusť na konci."}`);
}

function odpovezNaDelkuKonec(identifikator, casUvolneni = performance.now(), typUdalosti = "uvolnění") {
  const stav = rytmusStav;
  if (!stav || stav.typ !== "run") return;
  if(typeof jeLekcePomlk==="function" && jeLekcePomlk())pomlkyPust(stav,identifikator,casUvolneni);
  if ((typeof jeMelodieCteni === "function" && jeMelodieCteni()) || (typeof jeMelodieJenStisky === "function" && jeMelodieJenStisky())) return;
  if (!stav.drzeno || stav.drzeno.identifikator !== identifikator) {
    if (typeof debugRytmusUdalost === "function") debugRytmusUdalost("PUST", stav, casUvolneni, `${typUdalosti} · bez odpovídajícího přijatého stisku`);
    return;
  }
  const drzeno = stav.drzeno;
  stav.drzeno = null;
  if (rucnePozastaveno || hotovo) return;
  const nota = cviceni[drzeno.cislo];
  if (!nota || nota.stav) return;
  if (jeLekceDrzeni()) {
    const cas = casUvolneni;
    const delkaDrzeni = cas - drzeno.casStart;
    const cilMs = pocetDobDrzeni() * 60000 / RYTMUS_TEMPO;
    const odchylkaPresne = delkaDrzeni - cilMs;
    const odchylka = Math.round(odchylkaPresne);
    const spravne = Math.abs(odchylka) <= toleranceDelky();
    nota.odchylkaDelky = odchylka;
    nota.stav = spravne ? "ok" : "bad";
    index += 1;
    if (typeof jeSmisenaLekceDelek === "function" && jeSmisenaLekceDelek() && index < cviceni.length) {
      // Nejdřív necháme krátce vidět správnou či chybnou notu; potom se
      // bez posouvání klaviatury překreslí jediná další značka v osnově.
      stav.cekamNaDalsi = true;
      stav.casDalsiNoty = cas + 700;
    }
    stav.vysledekVoditka = {cas, cislo: drzeno.cislo, delkaDrzeni, spravne};
    stav.posledniUvolneniCas = cas;
    posledniMereniDrzeni = {cilMs, drzeneMs: delkaDrzeni, odchylkaMs: odchylkaPresne,
      spravne, zdroj: identifikator.startsWith("midi:") ? "MIDI" : "dotyk",
      rezim: lekceRezim === "exam" ? "zkouška" : "trénink", toleranceMs: toleranceDelky()};
    if (typeof zapisDebug === "function") zapisDebug("DÉLKA", `nota ${index}/${cviceni.length} · ${typUdalosti} · cíl ${formatDebugMs(cilMs)} · skutečně ${formatDebugMs(delkaDrzeni)} · odchylka ${formatDebugMs(odchylkaPresne, true)} · ${spravne ? "OK" : "CHYBA"} · zpoždění uvolnění ${formatDebugMs(Math.max(0, performance.now() - cas))}`);
    zmenaStatistik();
    aktualizujVoditkoDelky(cas);
    const mereni = `${(delkaDrzeni / 1000).toFixed(3).replace(".", ",")} / ${(cilMs / 1000).toFixed(3).replace(".", ",")} s`;
    zpetnaVazba(`${spravne ? "Správně!" : odchylka < 0 ? "Příliš krátce" : "Příliš dlouho"} · ${mereni}`, spravne ? "good" : "bad");
    if (index >= cviceni.length) konciCviceni();
    return;
  }
  const delka = 60000 / RYTMUS_TEMPO * (typeof jednotkaKratkychPomlk==="function"?jednotkaKratkychPomlk():1);
  // Použijeme stejnou monotónní časovou základnu vstupu jako při stisku.
  // Zpoždění JavaScriptu nesmí prodloužit už uvolněnou klávesu.
  const cilMs = nota.delkaDoby * delka;
  const delkaDrzeni = casUvolneni - drzeno.casStart;
  const proud = typeof jeLekceRytmuBezLinky === "function" && jeLekceRytmuBezLinky();
  const tolerance = toleranceDelky();
  const okna=typeof zaverecnaOkna==="function"?zaverecnaOkna(drzeno.cislo):null;
  const cilKonec = (RYTMUS_ROZBEH + drzeno.cislo + nota.delkaDoby) * delka;
  const odchylkaKonce = casUvolneni - stav.zacatek - cilKonec;
  const dalsi = drzeno.cislo + nota.delkaDoby < cviceni.length;
  const rezerva = proud && dalsi && typeof rezervaUvolneni === "function" ? ((typeof jednotkaKratkychPomlk==="function"?jednotkaKratkychPomlk():1)===.25?Math.min(tolerance,rezervaUvolneni(cilMs,true)):rezervaUvolneni(cilMs, true)) : 0;
  // V proudu je cílem uvolnění vůči metronomu, nikoli nová časová osa od stisku.
  // Celá oranžová zóna je platná i ve zkoušce. Skutečné držení dál měří Debug Hub.
  const odchylkaDelky = Math.round(proud ? odchylkaKonce : delkaDrzeni - cilMs);
  const konecDrive=okna?.pustDrive??Math.max(tolerance,rezerva),konecPozde=okna?.pustPozde??tolerance;
  const spravnyKonec = odchylkaDelky >= -konecDrive && odchylkaDelky <= konecPozde && (!okna||delkaDrzeni>=okna.minDrzeni&&delkaDrzeni<=okna.maxDrzeni);
  const spravnyNastup=okna?drzeno.odchylkaRytmu>=-okna.drive&&drzeno.odchylkaRytmu<=okna.pozde:Math.abs(drzeno.odchylkaRytmu)<=tolerance;
  const spravne = spravnyNastup && spravnyKonec;
  if(!spravne&&typeof jeKlidZaveru==="function"&&jeKlidZaveru()){
    nota.chybaDetail=!spravnyNastup?(drzeno.odchylkaRytmu<0?"Brzký stisk":"Pozdní stisk")+" "+Math.abs(drzeno.odchylkaRytmu)+" ms":odchylkaDelky < -konecDrive?"Brzké puštění o "+Math.abs(odchylkaDelky)+" ms":odchylkaDelky>konecPozde?"Pozdní puštění o "+Math.abs(odchylkaDelky)+" ms":delkaDrzeni< (okna?.minDrzeni??0)?"Krátké držení ("+Math.round(delkaDrzeni)+" / "+Math.round(cilMs)+" ms)":"Dlouhé držení ("+Math.round(delkaDrzeni)+" / "+Math.round(cilMs)+" ms)";
  }
  oznacDelkuNoty(drzeno.cislo, spravne ? "ok" : "bad", drzeno.odchylkaRytmu, odchylkaDelky);
  stav.vysledekVoditka = {cas: casUvolneni, cislo: drzeno.cislo, delkaDrzeni, spravne};
  stav.posledniUvolneniCas = casUvolneni;
  if (typeof jeLekceRytmuBezLinky === "function" && jeLekceRytmuBezLinky()) {
    posledniMereniDrzeni = {cilMs, drzeneMs: delkaDrzeni, odchylkaMs: delkaDrzeni - cilMs, odchylkaKonceMs: odchylkaKonce,
      spravne, zdroj: identifikator.startsWith("midi:") ? "MIDI" : "dotyk",
      rezim: lekceRezim === "exam" ? "zkouška" : "trénink", toleranceMs: okna?Math.max(konecDrive,konecPozde):toleranceDelky()};
    if (typeof debugRytmusUdalost === "function") debugRytmusUdalost("PUST", stav, casUvolneni,
      `${typUdalosti} · nota@${drzeno.cislo + 1} · cíl držení ${formatDebugMs(cilMs)} · skutečně ${formatDebugMs(delkaDrzeni)} · odchylka délky ${formatDebugMs(delkaDrzeni - cilMs, true)} · plán konce ${formatDebugMs(cilKonec)} · odchylka konce ${formatDebugMs(odchylkaKonce, true)} · platné okno konce -${Math.round(konecDrive)}/+${Math.round(konecPozde)} ms · obsluha +${formatDebugMs(Math.max(0, performance.now() - casUvolneni))} · ${spravne ? "OK" : "CHYBA"}`);
  }
  aktualizujVoditkoDelky(casUvolneni);
  const rada = !spravnyKonec && typeof jeKlidZaveru==="function"&&jeKlidZaveru()? (odchylkaDelky<0?"Pustil jsi klávesu příliš brzy. Drž podle délky noty.":"Držel jsi klávesu příliš dlouho. Uvolni ji na konci její délky.") : !spravnyKonec && typeof lekceRezim !== "undefined" && lekceRezim === "exam" ? (odchylkaDelky < 0 ? "Pustil jsi klávesu příliš brzy." : "Držel jsi klávesu příliš dlouho.") : !spravnyKonec
    ? odchylkaDelky < 0 ? "Pustil jsi klávesu moc brzy. Počkej na oranžovou zónu nebo konec linky." : "Držel jsi klávesu příliš dlouho. Uvolni ji nejpozději s koncem linky."
    : drzeno.odchylkaRytmu < 0 ? "Tón začal příliš brzy. Počkej na úder."
      : "Tón začal pozdě. Zkus jej příště stisknout s kliknutím.";
  if((typeof jednotkaKratkychPomlk==="function"?jednotkaKratkychPomlk():1)===.25){zpetnaVazba(spravne?"Stisk i uvolnění včas. ✓":rada,spravne?"good":"bad");return;}
  zpetnaVazba(spravne ? (proud ? `${nota.delkaDoby === 4 ? "Celá — čtyři doby" : nota.delkaDoby === 2 ? "Půlová — dvě doby" : "Čtvrťová — jedna doba"}: stisk i uvolnění včas. ✓` : nota.delkaDoby === 4 ? "Celá zněla přesně čtyři doby! ✓" : nota.delkaDoby === 2 ? "Půlová zněla přesně dvě doby! ✓" : "Čtvrťová zněla přesně jednu dobu! ✓") : rada, spravne ? "good" : "bad");
}

function zahrajUkazkuDelky(tik, stav) {
  const nota = cviceni[tik];
  if (!nota?.delkaDoby) return;
  if(nota.pomlka){
    if(stav.ukazkovyCasovac)clearTimeout(stav.ukazkovyCasovac);
    if(stav.ukazkovyHlas)ukonciDrzenyZvuk(stav.ukazkovyHlas,.015);
    stav.ukazkovyHlas=null;stav.ukazkovyCasovac=null;return;
  }
  if (stav.ukazkovyCasovac) clearTimeout(stav.ukazkovyCasovac);
  if (stav.ukazkovyHlas) ukonciDrzenyZvuk(stav.ukazkovyHlas, .035);
  stav.ukazkovyHlas = vytvorZvukovyHlas(nota.midi ?? 64, true);
  const hlas = stav.ukazkovyHlas;
  const cilMs = nota.delkaDoby * 60000 / RYTMUS_TEMPO * (typeof jednotkaKratkychPomlk==="function"?jednotkaKratkychPomlk():1);
  const delkaUkazky = (typeof jeMelodieRytmu === "function" && jeMelodieRytmu()) || (typeof jeLekcePomlk==="function" && jeLekcePomlk()) ? cviceni.length : Math.min(4,cviceni.length);
  const dalsi = tik + nota.delkaDoby < delkaUkazky;
  const okna=typeof zaverecnaOkna==="function"?zaverecnaOkna(tik):null;
  const rezerva = okna&&dalsi?Math.min(okna.pustDrive,cilMs*.12):dalsi && typeof rezervaUvolneni === "function" ? ((typeof jednotkaKratkychPomlk==="function"?jednotkaKratkychPomlk():1)===.25?Math.min(toleranceDelky(),rezervaUvolneni(cilMs,true)):rezervaUvolneni(cilMs, typeof jeLekceRytmuBezLinky === "function" && jeLekceRytmuBezLinky())) : 0;
  stav.ukazkovyCasovac = setTimeout(() => {
    if (stav.ukazkovyHlas === hlas) {
      ukonciDrzenyZvuk(hlas, typeof dozvukRytmu === "function" ? dozvukRytmu(cilMs) : .035);
      stav.ukazkovyHlas = null;
    }
  }, cilMs - rezerva);
}

function oznamDobyUkazkyDrzeni(stav, cas) {
  const dobaMs = 60000 / RYTMUS_TEMPO;
  const celkem = pocetDobDrzeni();
  while ((stav.odehraneDoby || 0) < celkem && cas - stav.zacatek >= (stav.odehraneDoby || 0) * dobaMs) {
    const poradi = stav.odehraneDoby || 0;
    if (typeof akademieVolby === "undefined" || akademieVolby.metronomDelek !== false) {
      zahrajKlikRytmu(poradi === 0);
    }
    if (typeof zapisDebug === "function") zapisDebug("DOBA", `ukázka · ${poradi + 1}/${celkem} · po ${formatDebugMs(cas - stav.zacatek)}`);
    stav.odehraneDoby = poradi + 1;
  }
}

function aktualizujRytmus(cas, token) {
  const stav = rytmusStav;
  if (token !== rytmusToken || !stav || hotovo) return;
  if (rucnePozastaveno) { requestAnimationFrame((dalsiCas) => aktualizujRytmus(dalsiCas, token)); return; }
  if (typeof jeLekceOsminova === "function" && jeLekceOsminova()) { aktualizujOsminy(cas, token); return; }
  if (jeLekceDrzeni()) {
    if (stav.cekamNaDalsi && cas >= stav.casDalsiNoty) {
      stav.cekamNaDalsi = false;
      stav.vysledekVoditka = null;
      vykresliOsnovuRytmu();
    }
    if (stav.typ === "demo") oznamDobyUkazkyDrzeni(stav, cas);
    aktualizujVoditkoDelky(cas);
    if (stav.typ === "demo" && cas - stav.zacatek >= pocetDobDrzeni() * 60000 / RYTMUS_TEMPO) {
      zapisDebug("UKÁZKA", `cíl ${formatDebugMs(pocetDobDrzeni() * 60000 / RYTMUS_TEMPO)} · ukončení ${formatDebugMs(cas - stav.zacatek)} · krátký dozvuk 100 ms`);
      zastavRytmus();
      aktualizujVoditkoDelky(cas);
      zpetnaVazba(`Slyšel jsi ${nazevDrzeneNoty()} notu dlouhou ${dobyDrzeniSlovy()}. Až budeš připravený, zkus ji podržet. ❤️`, "good");
      return;
    }
    requestAnimationFrame((dalsiCas) => aktualizujRytmus(dalsiCas, token));
    return;
  }
  if (typeof jeLekceRytmuBezLinky === "function" && jeLekceRytmuBezLinky()) aktualizujPomocnouLinkuRytmu(cas);
  if (cas < stav.zacatek) {
    if (typeof jeLekceRytmuBezLinky === "function" && jeLekceRytmuBezLinky()) aktualizujProudRytmu(cas);
    if (stav.typ === "run") {
      const zbyvaMs = stav.zacatek - cas;
      const dobaOdpocetMs = 60000 / RYTMUS_TEMPO;
      const zbyva = Math.min(4, Math.max(1, Math.ceil(zbyvaMs / dobaOdpocetMs)));
      const uhel = Math.max(0, Math.min(360, (zbyvaMs - (zbyva - 1) * dobaOdpocetMs) / dobaOdpocetMs * 360));
      ui.instructions.style.setProperty("--countdown-progress", `${uhel}deg`);
      if(typeof jeKlidZaveru==="function"&&jeKlidZaveru()&&typeof document!=="undefined")document.getElementById("finalBarStatus")?.style.setProperty("--countdown-progress",`${uhel}deg`);
      if (stav.posledniOdpocet !== zbyva) {
        stav.posledniOdpocet = zbyva;
        ui.instructions.textContent = String(zbyva);
        if(typeof jeKlidZaveru==="function"&&jeKlidZaveru())stavZaverecnehoTaktu(String(zbyva));
        zpetnaVazba(`Za ${zbyva}… Po jedničce hraj hned s prvním úderem.`);
        zahrajKlikRytmu(false);
      }
    }
    requestAnimationFrame((dalsiCas) => aktualizujRytmus(dalsiCas, token));
    return;
  }
  if (typeof jeLekceRytmuBezLinky === "function" && jeLekceRytmuBezLinky()) aktualizujProudRytmu(cas);
  if (typeof jeLekceDelek === "function" && jeLekceDelek()) aktualizujVoditkoDelky(cas);
  const delka = 60000 / RYTMUS_TEMPO;
  const ubehlo = cas - stav.zacatek;
  const doba = Math.floor(ubehlo / delka);
  const melodie = typeof jeMelodieRytmu === "function" && jeMelodieRytmu();
  const pomlky=typeof jeLekcePomlk==="function" && jeLekcePomlk();
  const celkemRytmu = melodie || pomlky ? cviceni.length : CELKEM;
  const delkaUkazky = melodie || pomlky ? cviceni.length : 4;
  const jednotka=(typeof jednotkaKratkychPomlk==="function"?jednotkaKratkychPomlk():1);
  const posledni = stav.typ === "demo" ? delkaUkazky*jednotka - 1 : RYTMUS_ROZBEH + celkemRytmu*jednotka - 1;
  while (stav.posledniTik < Math.min(doba, posledni)) {
    stav.posledniTik += 1;
    zahrajKlikRytmu(stav.posledniTik % 4 === 0);
    if (typeof debugRytmusUdalost === "function") debugRytmusUdalost("TIK", stav, performance.now(),
      `doba ${stav.posledniTik + 1} · plán ${formatDebugMs(stav.posledniTik * delka)} · odchylka snímku ${formatDebugMs(ubehlo - stav.posledniTik * delka, true)}`);
    if (typeof jeLekceDelek === "function" && jeLekceDelek()
      && stav.typ === "demo" && jednotka===1) zahrajUkazkuDelky(stav.posledniTik, stav);
    if (typeof jeLekceDelek === "function" && jeLekceDelek()
      && stav.typ === "run" && stav.posledniTik >= RYTMUS_ROZBEH
      && (stav.posledniTik - RYTMUS_ROZBEH) % 4 === 0
      && !(typeof jeLekceRytmuBezLinky === "function" && jeLekceRytmuBezLinky())) vykresliOsnovuRytmu();
    zmenZvyraznenouDobu(stav.posledniTik % 4);
    if(typeof jeKlidZaveru==="function"&&jeKlidZaveru())stavZaverecnehoTaktu(stav.typ==="demo"?"Poslech": "HRAJ");
    if (stav.typ === "run" && stav.posledniTik === 0) {
      ui.instructions.classList.remove("is-countdown");
      ui.instructions.classList.add("is-go");
      ui.instructions.textContent = typeof jeUvodniDoba === "function" && jeUvodniDoba() ? "HRAJ!" : "TEĎ!";
    }
    if (stav.typ === "run" && stav.posledniTik === RYTMUS_ROZBEH) {
      const delky = typeof jeLekceDelek === "function" && jeLekceDelek();
      zpetnaVazba(pomlky ? "TEĎ! Počítej doby, během pomlky nehraj." : melodie ? "TEĎ! Zahraj první notu na tik." : delky ? "TEĎ! Hraj notu u tyrkysové čáry. Další už přijíždějí zprava. 🎹" : "TEĎ! Hraj na první úder. Libovolnou klávesu. 🎹");
    }
  }
  const deleni=jednotka<1&&typeof kratkePomlkyDeleni==="function"?kratkePomlkyDeleni():1;
  if(deleni>1&&ubehlo<celkemRytmu*delka*jednotka){
    const pulz=Math.floor(ubehlo/(delka/deleni));
    if(pulz!==(stav.posledniMeziklik??-1)){
      stav.posledniMeziklik=pulz;
      if(pulz%deleni!==0)zahrajKlikRytmu(false,true);
    }
  }
  if(stav.typ==="demo"&&jednotka<1){
    const cil=Math.min(delkaUkazky-1,Math.floor(ubehlo/(delka*jednotka)));
    while((stav.posledniDilek??-1)<cil){stav.posledniDilek=(stav.posledniDilek??-1)+1;zahrajUkazkuDelky(stav.posledniDilek,stav);}
  }
  if (typeof aktualizujKruhDoby === "function") aktualizujKruhDoby(cas, stav);
  if (stav.typ === "run" && stav.posledniTik >= 0 && !stav.zobrazenoTed && ubehlo >= delka / 2) {
    stav.zobrazenoTed = true;
    ui.instructions.classList.remove("is-go");
    ui.instructions.textContent = jednotka===.25 ? "Sleduj začátky not. Při pomlce nech klávesu uvolněnou." : melodie ? (typeof jeMelodieJenStisky === "function" && jeMelodieJenStisky() ? "Hraj správný tón na tik. Délku zatím nehodnotíme." : "Čti noty a hraj jejich délky s metronomem.") : typeof jeLekceRytmuBezLinky === "function" && jeLekceRytmuBezLinky() ? (typeof lekceRezim !== "undefined" && lekceRezim === "exam" ? "Čti noty, počítej doby a hraj s metronomem." : "Zahraj u čáry na tik. V oranžové zóně zvedni prst, další stisk až na tik.") : "Hraj na každý další úder metronomu.";
  }
  // Samostatný závěrečný klik je hranice pro uvolnění poslední noty,
  // nikoli další hodnocená doba. Stejně funguje i v krátké ukázce.
  const proudKonec = typeof jeLekceRytmuBezLinky === "function" && jeLekceRytmuBezLinky();
  const hraniceKonce = (stav.typ === "demo" ? delkaUkazky : celkemRytmu) * delka * jednotka;
  if (proudKonec && !stav.zaverecnyTik && ubehlo >= hraniceKonce) {
    stav.zaverecnyTik = true;
    if(typeof jeKlidZaveru==="function"&&jeKlidZaveru())zahrajKlikRytmu(true,false,true);
    else zahrajKlikRytmu(true);
    if (typeof debugRytmusUdalost === "function") debugRytmusUdalost("TIK KONEC", stav, performance.now(), `plán ${formatDebugMs(hraniceKonce)} · odchylka snímku ${formatDebugMs(ubehlo - hraniceKonce, true)} · uvolni poslední notu`);
  }
  if (stav.typ === "demo" && ubehlo >= delkaUkazky * delka * jednotka) {
    if (typeof zastavRytmus === "function") zastavRytmus();
    if(typeof jeKlidZaveru==="function"&&jeKlidZaveru()&&finaleTakty){stavZaverecnehoTaktu("Přečti si noty");ui.rhythmTry.textContent="🎹 Spustit takt";zpetnaVazba("Poslech hotový. Zahraj, až budeš připravený.","good");return;}
    zpetnaVazba(typeof jeLekceRytmuBezLinky === "function" && jeLekceRytmuBezLinky()
      ? (melodie ? "Slyšel jsi tuto melodii. Zkus ji zahrát ve stejném rytmu." : "Slyšel jsi pravidelné doby i délky not. Pomocnou linku si klidně nech zapnutou a zkus je s metronomem! ❤️")
      : "Slyšel jsi čtyři stejně vzdálené údery. Teď je zkus zahrát! ❤️", "good");
    return;
  }
  if (stav.typ === "run") {
    if(pomlky && stav.pomlkyKlavesy) for(const od of stav.pomlkyKlavesy.values())pomlkyOznacPresah(stav,od,cas);
    if (typeof jeLekceDelek === "function" && jeLekceDelek()) {
      while (index < celkemRytmu) {
        const nota = cviceni[index];
        const zacatek = nota.zacatekNoty;
        const delkaNoty = cviceni[zacatek].delkaDoby;
        const proud = typeof jeLekceRytmuBezLinky === "function" && jeLekceRytmuBezLinky();
        const drzeno = stav.drzeno?.cislo === zacatek ? stav.drzeno : null;
        const cilZacatek = (RYTMUS_ROZBEH + zacatek) * delka * jednotka;
        const cilKonec = cilZacatek + delkaNoty * delka * jednotka;
        if(pomlky && cviceni[zacatek].pomlka){
          if(ubehlo<cilKonec+100)break;
          const rusena=cviceni[zacatek].rusena;
          oznacDelkuNoty(zacatek,rusena?"bad":"ok");
          index=zacatek+delkaNoty;zmenaStatistik();
          if(!(typeof jeZaverecnyRytmus==="function"&&jeZaverecnyRytmus()&&stav.drzeno?.cislo>zacatek))zpetnaVazba(rusena?"Během pomlky klávesa zněla.":"Pomlka správně. ✓",rusena?"bad":"good");
          continue;
        }
        // U proudu nečekáme s hlášením o nezahrané notě až po její celé délce.
        // Malá rezerva dovolí doručit již proběhlou dotykovou událost.
        const okna=typeof zaverecnaOkna==="function"?zaverecnaOkna(zacatek):null;
        const konec = (proud && !drzeno ? cilZacatek : cilKonec) + (okna?(drzeno?okna.pustPozde:okna.pozde):toleranceDelky()) + (proud ? 100 : 0);
        if (!(proud && nota.stav) && ubehlo <= konec) break;
        if (!nota.stav) {
          if(drzeno&&typeof jeKlidZaveru==="function"&&jeKlidZaveru())cviceni[zacatek].chybaDetail="Příliš dlouhé držení (nejméně "+Math.round(ubehlo-(drzeno.casStart-stav.zacatek))+" ms)";
          oznacDelkuNoty(zacatek, drzeno ? "bad" : "miss", drzeno?.odchylkaRytmu ?? null,
            drzeno ? Math.round(ubehlo - cilKonec) : null);
          if (drzeno) stav.drzeno = null;
          if (proud && typeof debugRytmusUdalost === "function") debugRytmusUdalost(drzeno ? "DLOUHO" : "MISS", stav, cas,
            `nota@${zacatek + 1} · plán start ${formatDebugMs(cilZacatek)} · plán konec ${formatDebugMs(cilKonec)} · hranice ${formatDebugMs(konec)}`);
          // Zpětná vazba ke staré notě nesmí přepsat pokyn k již hrané další.
          if (!proud || !stav.drzeno) zpetnaVazba(drzeno ? "Tón zněl příliš dlouho. Další notu začni včas." : "Tuhle notu jsme vynechali. Pokračuj s příští!", "bad");
        }
        index = zacatek + delkaNoty;
        zmenaStatistik();
      }
    } else while (index < CELKEM && ubehlo > (RYTMUS_ROZBEH + index) * delka + (typeof toleranceDoby === "function" ? toleranceDoby() : RYTMUS_TOLERANCE_MS)) {
      if (!cviceni[index].stav) {
        cviceni[index].stav = "miss";
        zpetnaVazba("Tuhle dobu jsme vynechali. Počítej dál, další úder přijde!", "bad");
      }
      index += 1;
      zmenaStatistik();
    }
    if (index >= celkemRytmu && (!(typeof jeLekceRytmuBezLinky === "function" && jeLekceRytmuBezLinky()) || ubehlo >= celkemRytmu * delka * jednotka)) {
      if (typeof debugRytmusUdalost === "function") debugRytmusUdalost("KONEC", stav, cas, "dokončená série");
      konciCviceni(); return;
    }
  }
  requestAnimationFrame((dalsiCas) => aktualizujRytmus(dalsiCas, token));
}

function spustRytmus(typ) {
  if (!jeRytmickaLekce() || aktualniObrazovka !== "play") return;
  if(typeof bonusAktivni!=="undefined"&&bonusAktivni){
    if(bonusAktivni.vyhodnoceno){zobrazObrazovku("lesson");return;}
    if(typ==="demo"&&bonusAktivni.plan.krok===3)return;
  }
  if(typ==="demo"&&(typeof jednotkaKratkychPomlk==="function"?jednotkaKratkychPomlk():1)===.25&&lekceRezim==="exam")return;
  if (typ === "demo" && typeof jeMelodieRytmu === "function" && jeMelodieRytmu() && lekceRezim === "exam") return;
  if (typeof jeMelodieCteni === "function" && jeMelodieCteni()) {
    if (typ !== "run") return;
    zastavRytmus();
    if ((spusteno || hotovo)&&!(typeof jeKlidZaveru==="function"&&jeKlidZaveru())) { melodieVzor = null; pripravCviceni(); }
    spusteno=true;bezi=true;rucnePozastaveno=false;
    if(typeof zacniPokusUcitel==="function")zacniPokusUcitel();
    rytmusStav={typ:"run",zacatek:performance.now(),posledniTik:-1};
    ui.rhythmListen.disabled=true;
    ui.rhythmTry.textContent="Pozastavit";
    ui.instructions.textContent="Přečti zvýrazněnou notu. Nikam nespěchej.";
    zpetnaVazba("Hraj ve vlastním tempu. Další nota počká. 🎵");
    vykresliOsnovuRytmu();
    return; // žádný metronom, odpočet ani animační smyčka
  }
  if(typeof jeKlidZaveru==="function"&&jeKlidZaveru()&&finaleTakty){
    const f=finaleTakty;
    if(f.faze==="done")return;
    if(f.faze==="retry"||f.faze==="next"){
      if(typ==="run")pripravZaverecnyTakt(f.poradi+(f.faze==="next"?1:0));return;
    }
    if(f.faze==="run")return;
    if(typ==="run"){f.faze="run";stavZaverecnehoTaktu("4");}
  }
  zastavRytmus();
  if (jeLekceDrzeni()) {
    zapisDebug("CÍL", `lekce ${vybranaLekce + 1} · ${typ === "demo" ? "ukázka" : lekceRezim === "exam" ? "zkouška" : "trénink"} · ${dobyDrzeniSlovy()} = ${formatDebugMs(pocetDobDrzeni() * 60000 / RYTMUS_TEMPO)} · tolerance ±${toleranceDelky()} ms`);
    if (typ === "run") {
      if (spusteno || hotovo) pripravCviceni();
      spusteno = true;
      bezi = true;
      rucnePozastaveno = false;
      if(typeof zacniPokusUcitel==="function")zacniPokusUcitel();
      ui.rhythmListen.disabled = true;
      ui.rhythmTry.textContent = "Pozastavit";
      ui.instructions.textContent = lekceRezim === "exam" ? "Zahraj délku noty bez časové linky." : jeSmisenaLekceDelek()
        ? "Každá nota má jinou délku. Nejdřív si ji přečti a pak drž podle linky."
        : `Stiskni libovolnou klávesu, až budeš připravený. Pak ji drž ${dobyDrzeniSlovy()}.`;
      zpetnaVazba("Začátek si určuješ sám.");
    } else {
      ui.rhythmListen.disabled = true;
      ui.rhythmTry.disabled = true;
      zpetnaVazba(lekceRezim === "exam" ? "Poslechni si délku noty." : `Poslechni si jednu ${nazevDrzeneNoty()} notu a sleduj, jak se linka naplní.`);
    }
    const ctx = ziskejZvukovyKontext();
    if (ctx?.state === "suspended") void ctx.resume();
    rytmusStav = {typ, zacatek: performance.now(), posledniTik: -1};
    if (typ === "demo") {
      const hlas = vytvorZvukovyHlas(64, true);
      const cilMs = pocetDobDrzeni() * 60000 / RYTMUS_TEMPO;
      rytmusStav.ukazkovyHlas = hlas;
      rytmusStav.ukazkovyCasovac = setTimeout(() => {
        if (rytmusStav?.ukazkovyHlas === hlas) {
          ukonciDrzenyZvuk(hlas, typeof dozvukRytmu === "function" ? dozvukRytmu(cilMs) : .035);
          rytmusStav.ukazkovyHlas = null;
        }
      }, cilMs - (typeof rezervaUvolneni === "function" ? rezervaUvolneni(cilMs) : 0));
    }
    const token = rytmusToken;
    requestAnimationFrame((cas) => aktualizujRytmus(cas, token));
    return;
  }
  if (typ === "run") {
    if (typeof jeMelodieRytmu === "function" && jeMelodieRytmu()) {
      posledniMereniDrzeni = null;
      if (ui.progressFill) ui.progressFill.style.width = "0%";
    }
    // Při opakování začínáme vždy čistou sérii, nedokončené zkoušky se neukládají.
    if (spusteno || hotovo) {
      if (typeof jeMelodieRytmu === "function" && jeMelodieRytmu()) melodieVzor = null;
      pripravCviceni();
    }
    spusteno = true;
    bezi = true;
    rucnePozastaveno = false;
    if(typeof zacniPokusUcitel==="function")zacniPokusUcitel();
    ui.rhythmListen.disabled = true;
    ui.rhythmTry.textContent = typeof jeKlidZaveru==="function"&&jeKlidZaveru()?(lekceRezim==="exam"?"Zrušit zkoušku":"Zrušit takt"):"Pozastavit";
    ui.instructions.classList.add("is-countdown");
    ui.instructions.textContent = "4";
    ui.instructions.style.setProperty("--countdown-progress", "360deg");
    zpetnaVazba(typeof jeLekceTaktu==="function"&&jeLekceTaktu()?"Jedna čtvrťová na každý klik, první doba s důrazem.":typeof jeLekceTriol==="function"&&jeLekceTriol()?"Připrav se… po jedničce zahraj TRI–O–LA.":typeof jeLekceOsminova === "function" && jeLekceOsminova() ? "Připrav se… 4, 3, 2, 1. Hned po jedničce zahraj první osminovou společně s úderem!"
      : typeof jeMelodieJenStisky === "function" && jeMelodieJenStisky() ? "Připrav se… 4, 3, 2, 1. Zahraj správný tón na první tik."
      : jeLekceDelek() ? "Připrav se… 4, 3, 2, 1. Pak zahraj a drž noty podle jejich délky." : "Připrav se… 4, 3, 2, 1. Hned po jedničce zahraj spolu s PRVNÍM úderem.");
  } else {
    ui.rhythmTry.disabled = true;
    zpetnaVazba(typeof jeLekceTaktu==="function"&&jeLekceTaktu()?"Jedna čtvrťová na každý klik, první doba s důrazem.":typeof jeLekceTriol==="function"&&jeLekceTriol()?"Poslouchej čtyři trioly, tři tóny na hlavní dobu.":typeof jeLekceOsminova === "function" && jeLekceOsminova() ? "Poslouchej osm osminových: dvě na každé kliknutí metronomu." : jeLekceDelek() ? "Poslouchej, kdy klavír zahraje novou notu a jak dlouho ji drží." : "Poslouchej čtyři stejně vzdálené údery a sleduj čísla.");
  }
  const ctx = ziskejZvukovyKontext();
  if (ctx?.state === "suspended") void ctx.resume();
  rytmusStav = {typ, zacatek: performance.now() + (typ === "run" ? RYTMUS_POCET_ODPOCTOVYCH_DOB * 60000 / RYTMUS_TEMPO : 180), posledniTik: -1};
  if(typeof jeLekceTaktu==="function"&&jeLekceTaktu())aktualizujProudTaktu(performance.now(),rytmusStav);
  if (typeof jeLekceRytmuBezLinky === "function" && jeLekceRytmuBezLinky() && typeof debugRytmusUdalost === "function") {
    const rozpis = cviceni.map((n, i) => n.delkaDoby ? `${i + 1}:${n.delkaDoby}${typeof jeMelodieRytmu === "function" && jeMelodieRytmu() ? `@${n.midi}` : ""}` : null).filter(Boolean).join(" ");
    debugRytmusUdalost("START", rytmusStav, performance.now(), `lekce ${vybranaLekce + 1} · ${typ} · ${RYTMUS_TEMPO} BPM · ${typeof jeZaverecnyRytmus==="function"&&jeZaverecnyRytmus()?"individuální okna":`tolerance ±${toleranceDelky()} ms`} · linka ${lekceRezim !== "exam" && ((typeof jeMelodieRytmu === "function" && jeMelodieRytmu()) || akademieVolby.pomocnaLinkaRytmu !== false) ? "ON" : "OFF"} · zvuk ${zvukZapnuty ? "ON" : "OFF"} · audio base/output ${formatDebugMs((ctx?.baseLatency ?? NaN) * 1000)}/${formatDebugMs((ctx?.outputLatency ?? NaN) * 1000)} · noty (doba:délka) ${rozpis}`);
  }
  const token = rytmusToken;
  requestAnimationFrame((cas) => aktualizujRytmus(cas, token));
}

function odpovezNaDobu(casStisku = performance.now(), identifikator = "klavesa", typUdalosti = "stisk") {
  if (!rytmusStav || rytmusStav.typ !== "run" || !bezi || rucnePozastaveno || hotovo) return;
  if (typeof jeLekceOsminova === "function" && jeLekceOsminova()) { odpovezNaOsminu(casStisku, identifikator, typUdalosti); return; }
  if (performance.now() < rytmusStav.zacatek) {
    zpetnaVazba("Ještě běží odpočet. Počkej na první úder. 🎵");
    return;
  }
  const delka = 60000 / RYTMUS_TEMPO;
  const ubehlo = performance.now() - rytmusStav.zacatek;
  const cislo = Math.round(ubehlo / delka - RYTMUS_ROZBEH);
  if (cislo < 0) { zpetnaVazba("Ještě běží odpočet. Počkej na první úder. 🎵"); return; }
  if (cislo >= CELKEM) return;
  const polozka = cviceni[cislo];
  if (!polozka || polozka.stav) return;
  const odchylka = Math.round(ubehlo - (RYTMUS_ROZBEH + cislo) * delka);
  polozka.odchylkaRytmu = odchylka;
  polozka.stav = vyhodnotDobu(odchylka);
  zpetnaVazba(polozka.stav === "ok" ? "Přesně do doby! ✓" : odchylka < 0 ? "Trochu brzy. Zkus počkat na úder." : "Trochu pozdě. Zkus příští dobu odhadnout včas.", polozka.stav === "ok" ? "good" : "bad");
  zmenaStatistik();
  zmenZvyraznenouDobu(rytmusStav.posledniTik % 4);
}

function posunNot() {
  if(typeof jeLekceDvojic==="function"&&jeLekceDvojic()){vykresliVolneTakty();return;}
  if(typeof akademieAktivni!=="undefined"&&!akademieAktivni&&volba.mode==="bars"){vykresliVolneTakty();return;}
  if(typeof jeKontextoveCteni==="function"&&jeKontextoveCteni()){vykresliKontextoveCteni();return;}
  if (!stavSvg) return;
  if(typeof ucitelPripravenaNota==="function")ucitelPripravenaNota();
  const posun = volba.mode === "moving"
    ? stavSvg.caraX + (stavSvg.nastup - pozice) * stavSvg.rozestup
    : animaceKlidu?.osnova === stavSvg ? animaceKlidu.aktualniX : stavSvg.caraX - index * stavSvg.rozestup;
  stavSvg.skupinaNot.setAttribute("transform", `translate(${posun.toFixed(2)} 0)`);
  const od=typeof casovyTrenink!=="undefined"&&casovyTrenink?Math.max(0,index-3):0;
  for (let i = od; i < cviceni.length; i += 1) {
    const polozka = cviceni[i];
    if(!polozka.kresba)continue;
    const x = posun + i * stavSvg.rozestup;
    // V pohybu rozhoduje skutečná poloha: počítadlo náhledu nesmí
    // další notu náhle odkrýt až uprostřed obrazovky.
    const viditelna = i >= index - 1 && (volba.mode === "moving" || i <= index + volba.preview) && x >= -35 && x <= stavSvg.sirka + 35;
    if (polozka.kresba.viditelna !== viditelna) {
      polozka.kresba.skupina.setAttribute("visibility", viditelna ? "visible" : "hidden");
      polozka.kresba.viditelna = viditelna;
    }
    if (!viditelna) continue;
    const barva = barvaNoty(polozka, i === index);
    for (const kresba of polozka.kresba.noty) {
      if (kresba.barva !== barva) {
        kresba.hlavicka.setAttribute("fill", barva);
        kresba.stonek.setAttribute("stroke", barva);
        kresba.barva = barva;
      }
    }
    const kryti = polozka.stav ? .75 : i === index ? 1 : .93;
    if (polozka.kresba.kryti !== kryti) {
      polozka.kresba.skupina.setAttribute("opacity", kryti);
      polozka.kresba.kryti = kryti;
    }
  }
}

function zahajPosunKlidu() {
  if(typeof jeKontextoveCteni==="function"&&jeKontextoveCteni()){posunNot();return;}
  if (!stavSvg || volba.mode !== "still" || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
    posunNot();
    return;
  }
  // Začínáme přesně na poloze před správnou odpovědí. Notová skupina
  // se celá posune o jeden rozestup, takže nic nepřeskakuje.
  const zacatekX = stavSvg.caraX - (index - 1) * stavSvg.rozestup;
  animaceKlidu = {
    osnova: stavSvg,
    zacatekX,
    cilX: zacatekX - stavSvg.rozestup,
    aktualniX: zacatekX,
    zacatekCas: null,
  };
  posunNot();
  requestAnimationFrame(animujKlid);
}

function animujKlid(cas) {
  const animace = animaceKlidu;
  if (!animace || animace.osnova !== stavSvg || volba.mode !== "still") return;
  if (animace.zacatekCas === null) animace.zacatekCas = cas;
  const ubehlo = Math.max(0, Math.min(1, (cas - animace.zacatekCas) / TRVANI_POSUNU_KLIDU));
  const hladce = ubehlo < .5 ? 4 * ubehlo ** 3 : 1 - (-2 * ubehlo + 2) ** 3 / 2;
  animace.aktualniX = animace.zacatekX + (animace.cilX - animace.zacatekX) * hladce;
  posunNot();
  if (ubehlo < 1) requestAnimationFrame(animujKlid);
  else { animaceKlidu = null; posunNot(); }
}

function notyLekceProKlic(cislo, klic) {
  const lekce = LEKCE[cislo];
  // Při střídání nesmí houslový klíč dostat basové MIDI noty a naopak.
  // Souhrnné pole noty se dál používá pro trenéra a ukládání slabin.
  return lekce.notyKlice?.[klic] ?? lekce.noty;
}

function vygenerujDelkyNot() {
  if(typeof jeZaverecnyRytmus==="function"&&jeZaverecnyRytmus())return vygenerujZaverecnouMelodii();
  if(typeof bonusAktivni!=="undefined"&&bonusAktivni){
    const vysledek=[];
    for(const delkaDoby of bonusVzor(bonusAktivni.plan.krok,bonusAktivni.puvodni===29)){
      const zacatekNoty=vysledek.length;
      for(let d=0;d<delkaDoby;d++)vysledek.push({midi:64,klic:"treble",stav:null,odchylkaRytmu:null,odchylkaDelky:null,delkaDoby:d===0?delkaDoby:0,zacatekNoty,kresba:null});
    }
    return vysledek;
  }
  if (typeof jeLekcePomlk === "function" && jeLekcePomlk()) return vygenerujPomlky(pomlkyKrok,lekceRezim==="exam");
  // Čtyři takty tréninku, pět taktů zkoušky.
  if (typeof jeMelodieRytmu === "function" && jeMelodieRytmu()) {
    const takty = lekceRezim === "exam" ? 5 : 4;
    if (!melodieVzor || melodieVzor.reduce((n,x)=>n+x[1],0)!==takty*4) {
      melodieVzor = novaMelodieKeCteni(takty, posledniMelodie);
      posledniMelodie = melodieVzor;
    }
    const melodie = melodieVzor;
    const noty = [];
    for (const [midi,delka] of melodie) {
      const zacatekNoty = noty.length;
      for (let d=0; d<delka; d++) noty.push({midi,klic:"treble",stav:null,
        odchylkaRytmu:null,odchylkaDelky:null,delkaDoby:d===0?delka:0,zacatekNoty,kresba:null});
    }
    return noty;
  }
  // Pět čtyřdobých taktů. Jeden stisk trvá jednu či dvě doby; součet
  // všech hodnot je vždy dvacet, i když počet not je menší.
  const pokrocilyPuls = typeof jeLekceRytmuBezLinky === "function" && jeLekceRytmuBezLinky()
    && typeof LEKCE !== "undefined" && LEKCE[vybranaLekce]?.krok === "pulse-extended";
  const moznosti = pokrocilyPuls
    ? [[1, 1, 2], [2, 1, 1], [1, 2, 1], [2, 2], [4], [1, 1, 1, 1]]
    : [[1, 1, 2], [2, 1, 1], [1, 2, 1], [2, 2]];
  const vysledek = [];
  for (let takt = 0; takt < CELKEM / 4; takt += 1) {
    // První takt při procvičování názorně navazuje na čtyři kolečka.
    const predpis = takt === 0 && lekceRezim === "practice"
      ? moznosti[0] : moznosti[Math.floor(Math.random() * moznosti.length)];
    for (const delkaDoby of predpis) {
      const zacatekNoty = vysledek.length;
      for (let doba = 0; doba < delkaDoby; doba += 1) {
        vysledek.push({midi: 64, klic: "treble", stav: null, odchylkaRytmu: null,
          odchylkaDelky: null, delkaDoby: doba === 0 ? delkaDoby : 0, zacatekNoty, kresba: null});
      }
    }
  }
  return vysledek;
}

// MIDI je zvuk; poloha hlavičky a posuvka jsou nezávislé údaje notového zápisu.
function zapisKrizku(midi){
  const zaklad={1:"C",3:"D",6:"F",8:"G",10:"A"}[midi%12];
  return zaklad?{zaklad:midi-1,znak:"♯",nazev:zaklad.toLowerCase()==="c"?"Cis":zaklad+"is"}:null;
}
function serieKrizku(pocet,zkouska=false,nahoda=Math.random){
  const pary=[60,61,62,63,65,66,67,68,69,70,64,71];
  const hodnoty=[];
  if(!zkouska)hodnoty.push(...pary.slice(0,pocet));
  while(hodnoty.length<pocet){
    const blok=[...pary];
    for(let i=blok.length-1;i>0;i--){const j=Math.floor(nahoda()*(i+1));[blok[i],blok[j]]=[blok[j],blok[i]];}
    if(hodnoty.length&&blok[0]===hodnoty.at(-1))[blok[0],blok[1]]=[blok[1],blok[0]];
    hodnoty.push(...blok.slice(0,pocet-hodnoty.length));
  }
  return hodnoty.map(midi=>({midi,klic:"treble",stav:null,kresba:null,zapis:zapisKrizku(midi)}));
}
function zapisBecka(midi){
  const nazev={1:"Des",3:"Es",6:"Ges",8:"As",10:"B"}[midi%12];
  return nazev?{zaklad:midi+1,znak:"♭",nazev}:null;
}
function serieBecek(pocet,zkouska=false,nahoda=Math.random){
  const pary=[62,61,64,63,67,66,69,68,71,70,60,65];
  const hodnoty=[];
  if(!zkouska)hodnoty.push(...pary.slice(0,pocet));
  while(hodnoty.length<pocet){
    const blok=[...pary];
    for(let i=blok.length-1;i>0;i--){const j=Math.floor(nahoda()*(i+1));[blok[i],blok[j]]=[blok[j],blok[i]];}
    if(hodnoty.length&&blok[0]===hodnoty.at(-1))[blok[0],blok[1]]=[blok[1],blok[0]];
    hodnoty.push(...blok.slice(0,pocet-hodnoty.length));
  }
  return hodnoty.map(midi=>({midi,klic:"treble",stav:null,kresba:null,zapis:zapisBecka(midi)}));
}
// Kontextové čtení: samostatné ukázky po čtyřech notách. V každé zůstává
// vidět předznamenání a všechny posuvky, dokud není dohraná.
// Teoretické rozpoznávání na skutečné osnově. MIDI vstup nesmí být
// zaměněn za volbu názvu intervalu nebo druhu akordu.
function jeHarmonickyKviz(){
  return typeof akademieAktivni!=="undefined"&&akademieAktivni&&typeof LEKCE!=="undefined"&&typeof vybranaLekce!=="undefined"&&["interval-number-quiz","interval-quality-quiz","triad-quality-quiz"].includes(LEKCE[vybranaLekce]?.krok);
}
function moznostiHarmonickehoKvizu(krok){
  return krok==="interval-number-quiz"?["Prima","Sekunda","Tercie","Kvarta","Kvinta","Sexta","Septima","Oktáva"]:
    krok==="interval-quality-quiz"?["Malý","Velký","Čistý"]:["Dur","Moll"];
}
function serieHarmonickehoKvizu(krok,zkouska=false,nahoda=Math.random){
  const bile=[60,62,64,65,67,69,71,72,74,76,77,79,81,83,84];
  const nota=(zaklad,zmena=0)=>({midi:zaklad+zmena,zapis:{zaklad,znak:zmena===1?"♯":zmena===-1?"♭":null}});
  const otazka=(noty,cil,napoveda,vysvetleni,druh)=>({midi:noty[0].midi,klic:"treble",stav:null,kresba:null,harmonie:{noty,cil,napoveda,vysvetleni,druh}});
  const vyber=a=>a[Math.floor(nahoda()*a.length)];
  const zamichej=a=>{const b=[...a];for(let i=b.length-1;i>0;i--){const j=Math.floor(nahoda()*(i+1));[b[i],b[j]]=[b[j],b[i]];}return b;};
  const pool=[];
  if(krok==="interval-number-quiz"){
    const nazvy=["Prima","Sekunda","Tercie","Kvarta","Kvinta","Sexta","Septima","Oktáva"];
    for(let n=1;n<=8;n++){
      for(let zac=0;zac<5;zac++){
        const a=bile[zac],b=bile[zac+n-1];
        pool.push(otazka([nota(a),nota(b)],nazvy[n-1],n+" stupňů včetně krajních not",nazvy[n-1]+" · "+n+" stupňů","interval"));
      }
    }
  }else if(krok==="interval-quality-quiz"){
    const tvary=[[1,0,"Čistý"],[2,1,"Malý"],[2,2,"Velký"],[3,3,"Malý"],[3,4,"Velký"],[4,5,"Čistý"],[5,7,"Čistý"],[6,8,"Malý"],[6,9,"Velký"],[7,10,"Malý"],[7,11,"Velký"],[8,12,"Čistý"]];
    const nazvy=["prima","sekunda","tercie","kvarta","kvinta","sexta","septima","oktáva"];
    for(const [n,p,cil] of tvary)for(let zac=0;zac<5;zac++){
      const a=bile[zac],b=bile[zac+n-1],z=a+p-b;
      if(Math.abs(z)>1)continue;
      pool.push(otazka([nota(a),nota(b,z)],cil,nazvy[n-1]+" · "+p+" půltónů",nazvy[n-1]+" · "+p+" půltónů · "+cil.toLowerCase()+" interval","interval"));
    }
  }else if(krok==="triad-quality-quiz"){
    // Pravopis tercie a kvinty se odvozuje od diatonických stupňů,
    // nikoli od názvu černé klávesy.
    for(let zac=0;zac<7;zac++)for(const r of [-1,0,1])for(const [tercie,cil] of [[4,"Dur"],[3,"Moll"]]){
      const a=bile[zac],b=bile[zac+2],d=bile[zac+4],t=a+r+tercie-b,k=a+r+7-d;
      if(Math.abs(t)>1||Math.abs(k)>1||a+r<60)continue;
      pool.push(otazka([nota(a,r),nota(b,t),nota(d,k)],cil,tercie+" + "+(7-tercie)+" půltónů",cil+" · "+tercie+" + "+(7-tercie)+" půltónů","akord"));
    }
  }else return [];
  const moznosti=moznostiHarmonickehoKvizu(krok);
  // Nejprve pokryjeme všechny názvy a u kvality každý z 12 druhů.
  // Celou zkoušku pak promícháme, aby nevznikal předvídatelný vzorec.
  const klic=q=>krok==="interval-quality-quiz"?q.harmonie.napoveda:q.harmonie.cil;
  const skupiny=[...new Set(pool.map(klic))];
  const a=skupiny.map(k=>vyber(pool.filter(q=>klic(q)===k)));
  while(a.length<20){
    const poradi=zamichej(moznosti);
    for(const cil of poradi){
      if(a.length>=20)break;
      const kandidati=pool.filter(x=>x.harmonie.cil===cil&&!a.includes(x));
      a.push(vyber(kandidati.length?kandidati:pool.filter(x=>x.harmonie.cil===cil)));
    }
  }
  const poradi=zkouska?zamichej(a):[...a.slice(0,skupiny.length),...zamichej(a.slice(skupiny.length))];
  return poradi.map(q=>({...q,harmonie:{...q.harmonie,noty:q.harmonie.noty.map(n=>({...n,zapis:{...n.zapis}}))}}));
}
function vykresliHarmonickyKviz(){
  const q=cviceni[Math.min(index,cviceni.length-1)]?.harmonie;
  if(!q)return;
  const rect=ui.svg.getBoundingClientRect(),w=Math.max(280,Math.round(rect.width||320)),h=Math.max(125,Math.round(rect.height||215));
  const r=Math.max(8,Math.min(17,(h-40)/10)),top=(h-4*r)/2;
  animaceKlidu=null;stavSvg=null;
  ui.svg.setAttribute("viewBox",`0 0 ${w} ${h}`);ui.svg.replaceChildren();
  for(let i=0;i<5;i++)ui.svg.append(svg("line",{x1:14,x2:w-14,y1:top+i*r,y2:top+i*r,stroke:"#abc2c8","stroke-width":1.35}));
  ui.svg.append(svg("text",{x:19,y:top+4.15*r,"font-size":r*4.1,"font-family":"Noto Music, Segoe UI Symbol, serif",fill:"#eaf9fb"},"𝄞"));
  const akord=q.druh==="akord";
  const x=akord?[w*.58,w*.58,w*.58]:[w*.42,w*.73];
  const polozka=cviceni[Math.min(index,cviceni.length-1)],barva=barvaNoty(polozka,true);
  for(const [i,n] of q.noty.entries()){
    const k=kresliJednuNotu(n.midi,"treble",top,r,true,n.zapis);
    k.skupina.setAttribute("transform",`translate(${x[i]} 0)`);
    k.hlavicka.setAttribute("fill",barva);k.stonek.setAttribute("stroke",barva);
    if(akord){
      k.hlavicka.setAttribute("rx",String(Math.min(9,r*.63)));k.hlavicka.setAttribute("ry",String(Math.min(5.8,r*.32)));
      k.stonek.setAttribute("visibility","hidden");
      // Stagger the signs so close accidentals cannot overlap.
      const znak=k.skupina.querySelector?.(".score-accidental");
      if(znak)znak.setAttribute("x",String(-20-i*13));
    }
    ui.svg.append(k.skupina);
  }
  if(akord){
    const ys=q.noty.map(n=>vyskaNoty(n.zapis.zaklad,"treble",top,r));
    const y=Math.max(...ys);
    const nahoru=(Math.min(...ys)+y)/2>=top+2*r;
    const sx=x[0]+(nahoru?1:-1)*Math.min(8,r*.55);
    ui.svg.append(svg("line",{x1:sx,x2:sx,y1:nahoru?y-2:Math.min(...ys)+2,y2:nahoru?Math.max(23,Math.min(...ys)-Math.max(22,r*2.4)):Math.min(h-5,y+Math.max(22,r*2.4)),stroke:barva,"stroke-width":1.8,"stroke-linecap":"round"}));
  }
  const popis=lekceRezim==="exam"?"Bez nápovědy":q.napoveda;
  ui.svg.append(svg("text",{x:w/2,y:14,"font-size":12,"text-anchor":"middle",fill:"#abc2c8"},popis));
}
function odpovezHarmonickyKviz(volbaOdpovedi){
  if(!jeHarmonickyKviz()||!spusteno||hotovo||!bezi||rucnePozastaveno)return;
  const n=cviceni[index];if(!n?.harmonie)return;
  if(!moznostiHarmonickehoKvizu(LEKCE[vybranaLekce].krok).includes(volbaOdpovedi))return;
  const spravne=volbaOdpovedi===n.harmonie.cil;
  if(!n.stav)n.stav=spravne?"ok":"bad";
  if(spravne){
    zpetnaVazba("Správně! "+n.harmonie.vysvetleni+" ✓","good");
    index++;
  }else zpetnaVazba("Ještě ne. "+n.harmonie.vysvetleni+". Zkus správnou odpověď.","bad");
  zmenaStatistik();vykresliHarmonickyKviz();
  if(index>=cviceni.length)konciCviceni();
}
function jeKontextoveCteni(){
  return typeof akademieAktivni!=="undefined"&&akademieAktivni&&typeof LEKCE!=="undefined"&&typeof vybranaLekce!=="undefined"&&["natural-reading","bar-accidentals","key-signature-reading","interval-number-quiz","interval-quality-quiz","triad-quality-quiz"].includes(LEKCE[vybranaLekce]?.krok);
}
function serieKontextovehoCteni(krok,zkouska=false,nahoda=Math.random){
  const pary=[
    {zaklad:60,zmena:1,nazev:"Cis",prirozeny:"C"},
    {zaklad:62,zmena:-1,nazev:"Des",prirozeny:"D"},
    {zaklad:65,zmena:1,nazev:"Fis",prirozeny:"F"},
    {zaklad:71,zmena:-1,nazev:"B",prirozeny:"H"},
    {zaklad:64,zmena:1,nazev:"Eis",prirozeny:"E"},
    {zaklad:65,zmena:-1,nazev:"Fes",prirozeny:"F"},
    {zaklad:67,zmena:1,nazev:"Gis",prirozeny:"G"},
    {zaklad:69,zmena:-1,nazev:"As",prirozeny:"A"},
    {zaklad:64,zmena:-1,nazev:"Es",prirozeny:"E"},
    {zaklad:67,zmena:-1,nazev:"Ges",prirozeny:"G"}
  ];
  const zamichej=a=>{const b=[...a];for(let i=b.length-1;i>0;i--){const j=Math.floor(nahoda()*(i+1));[b[i],b[j]]=[b[j],b[i]];}return b;};
  const udelej=(p,zmena,znak)=>({midi:p.zaklad+zmena,klic:"treble",stav:null,kresba:null,zapis:{zaklad:p.zaklad,znak,nazev:zmena?p.nazev:p.prirozeny}});
  const dvojice=p=>[udelej(p,p.zmena,p.zmena>0?"♯":"♭"),udelej(p,0,"♮")];
  const toniny=[
    {nazev:"G dur",znaky:[[77,"♯"]],zmeny:{65:[1,"Fis"]},noty:[65,67,69,65]},
    {nazev:"F dur",znaky:[[71,"♭"]],zmeny:{71:[-1,"B"]},noty:[69,71,65,71]},
    {nazev:"D dur",znaky:[[77,"♯"],[72,"♯"]],zmeny:{65:[1,"Fis"],60:[1,"Cis"]},noty:[60,62,65,60]},
    {nazev:"B dur",znaky:[[71,"♭"],[76,"♭"]],zmeny:{71:[-1,"B"],64:[-1,"Es"]},noty:[64,65,71,64]}
  ];
  let skupiny=[];
  if(krok==="natural-reading"){
    const p=zkouska?zamichej(pary):pary;
    for(let i=0;i<10;i+=2)skupiny.push([...dvojice(p[i]),...dvojice(p[i+1])]);
  }else if(krok==="bar-accidentals"){
    // Každý příklad: [posuvka, implicitní změna | přirozený tón, přirozený tón].
    const p=zkouska?zamichej(pary).slice(0,5):[pary[0],pary[1],pary[2],pary[3],pary[8]];
    skupiny=p.map(v=>[udelej(v,v.zmena,v.zmena>0?"♯":"♭"),udelej(v,v.zmena,null),udelej(v,0,null),udelej(v,0,null)]);
  }else if(krok==="key-signature-reading"){
    const vyber=zkouska?zamichej(toniny):toniny;
    for(const tonina of [...vyber,vyber[Math.floor(nahoda()*vyber.length)]]){
      const noty=zkouska?zamichej(tonina.noty):tonina.noty;
      skupiny.push(noty.map(zaklad=>{
        const z=tonina.zmeny[zaklad]??[0,{60:"C",62:"D",64:"E",65:"F",67:"G",69:"A",71:"H"}[zaklad]];
        return {...udelej({zaklad,nazev:z[1],prirozeny:z[1]},z[0],null),predznamenani:tonina.znaky,tonina:tonina.nazev};
      }));
    }
  }else return [];
  return skupiny.flatMap((noty,skupina)=>noty.map((nota,pozice)=>({...nota,skupina,pozice,takt:krok==="bar-accidentals"?2:4})));
}
function rozlozeniKontextovehoCteni(sirka,vyska){
  const roztec=Math.max(9,Math.min(17,(vyska-24)/7));
  const top=(vyska-4*roztec)/2;
  const leva=Math.max(119,Math.min(165,sirka*.25)),prava=sirka-15;
  const krok=(prava-leva)/4;
  return {roztec,top,leva,prava,krok,x:Array.from({length:4},(_,i)=>leva+(i+.5)*krok)};
}
function vykresliKontextoveCteni(){
  if(typeof jeHarmonickyKviz==="function"&&jeHarmonickyKviz()){vykresliHarmonickyKviz();return;}
  const rect=ui.svg.getBoundingClientRect();
  const sirka=Math.max(260,Math.round(rect.width||320)),vyska=Math.max(110,Math.round(rect.height||215));
  const p=rozlozeniKontextovehoCteni(sirka,vyska);
  const od=Math.min(Math.floor(index/4)*4,Math.max(0,cviceni.length-4));
  const noty=cviceni.slice(od,od+4);
  if(!noty.length)return;
  animaceKlidu=null;stavSvg=null;
  ui.svg.setAttribute("viewBox",`0 0 ${sirka} ${vyska}`);ui.svg.replaceChildren();
  for(let i=0;i<5;i++)ui.svg.append(svg("line",{x1:12,x2:p.prava,y1:p.top+i*p.roztec,y2:p.top+i*p.roztec,stroke:"#abc2c8","stroke-width":1.35}));
  ui.svg.append(svg("text",{x:15,y:p.top+4.15*p.roztec,"font-size":Math.min(65,p.roztec*4.1),"font-family":"Noto Music, Segoe UI Symbol, serif",fill:"#eaf9fb"},"𝄞"));
  const znaky=noty[0].predznamenani??[];
  for(const [i,[m,znak]] of znaky.entries()){
    ui.svg.append(svg("text",{x:60+i*15,y:vyskaNoty(m,"treble",p.top,p.roztec)+5,"font-size":Math.min(24,p.roztec*1.5),"text-anchor":"middle",fill:"#eaf9fb",class:"score-key-signature"},znak));
  }
  const xTakt=znaky.length?92:69;
  for(const [i,z] of [noty[0].takt,4].entries())ui.svg.append(svg("text",{x:xTakt,y:p.top+(i===0?1.7:3.5)*p.roztec,"font-size":p.roztec*1.45,"font-weight":700,"text-anchor":"middle",fill:"#eaf9fb"},String(z)));
  for(const [i,nota] of noty.entries()){
    const n=kresliJednuNotu(nota.midi,"treble",p.top,p.roztec,true,nota.zapis);
    n.skupina.setAttribute("transform",`translate(${p.x[i]} 0)`);
    const barva=barvaNoty(nota,od+i===index);
    n.hlavicka.setAttribute("fill",barva);n.stonek.setAttribute("stroke",barva);
    ui.svg.append(n.skupina);
  }
  if(noty[0].takt===2)ui.svg.append(svg("line",{x1:p.leva+2*p.krok,x2:p.leva+2*p.krok,y1:p.top,y2:p.top+4*p.roztec,stroke:"#abc2c8","stroke-width":1.5}));
  ui.svg.append(svg("line",{x1:p.prava,x2:p.prava,y1:p.top,y2:p.top+4*p.roztec,stroke:"#abc2c8","stroke-width":1.5}));
  const popis=`Ukázka ${noty[0].skupina+1} / ${Math.ceil(cviceni.length/4)}`+(lekceRezim!=="exam"&&noty[0].tonina?" · "+noty[0].tonina:"");
  ui.svg.append(svg("text",{x:sirka/2,y:14,"font-size":12,"text-anchor":"middle",fill:"#abc2c8"},popis));
}
function vygenerujCviceni() {
  if(typeof jeLekceDvojic==="function"&&jeLekceDvojic()&&typeof nastavPocetSouhry==="function")souhraPocet=nastavPocetSouhry(souhraPocet,ucitelProfil());
  if(typeof jeLekceDvojic==="function"&&jeLekceDvojic()&&typeof doprovodRezim!=="undefined"&&doprovodRezim!=="souhra"){
    const r=doprovodRezim==="akord"&&ucitelProfil()!=="midi"?"rozlozeny":doprovodRezim;
    souhraPocet=r==="akord"?4:2;
    return serieDoprovodu(r==="metronom-ctvrt"?CELKEM:/^(rytmus|metronom)-/.test(r)?24:CELKEM,r,Math.random,typeof cviceni!=="undefined"?cviceni:[]);
  }
  if(typeof jeLekceTrojic==="function"&&jeLekceTrojic())return serieTrojic(CELKEM,Math.random,typeof cviceni!=="undefined"?cviceni:[],souhraPocet);
  if(typeof jeLekceDvojic==="function"&&jeLekceDvojic())return serieDvojic(CELKEM,lekceRezim==="exam",Math.random,typeof cviceni!=="undefined"?cviceni:[]);
  if(typeof jeHarmonickyKviz==="function"&&jeHarmonickyKviz())return serieHarmonickehoKvizu(LEKCE[vybranaLekce].krok,lekceRezim==="exam");
  if(typeof jeKontextoveCteni==="function"&&jeKontextoveCteni())return serieKontextovehoCteni(LEKCE[vybranaLekce].krok,lekceRezim==="exam");
  if(typeof akademieAktivni!=="undefined"&&akademieAktivni&&typeof LEKCE!=="undefined"&&typeof vybranaLekce!=="undefined"&&LEKCE[vybranaLekce]?.krok==="flat-reading")return serieBecek(CELKEM,lekceRezim==="exam");
  if(typeof akademieAktivni!=="undefined"&&akademieAktivni&&typeof LEKCE!=="undefined"&&typeof vybranaLekce!=="undefined"&&LEKCE[vybranaLekce]?.krok==="sharp-reading")return serieKrizku(CELKEM,lekceRezim==="exam");
  if(typeof jeLekceTaktu==="function"&&jeLekceTaktu())return vygenerujTakty(lekceRezim==="exam");
  if (typeof jeLekceOsminova === "function" && jeLekceOsminova()) {
    return Array.from({length: typeof jeLekceTriol==="function"&&jeLekceTriol()?12:CELKEM_OSMIN}, () => ({midi: 64, klic: "treble", stav: null,
      odchylkaRytmu: null, kresba: null}));
  }
  if (typeof jeLekceDrzeni === "function" && jeLekceDrzeni()) {
    const krok = typeof LEKCE !== "undefined" && typeof vybranaLekce !== "undefined" ? LEKCE[vybranaLekce]?.krok : null;
    if(krok==="tie-hold"){
      const dvojice=[[1,1],[1,1],[2,1],[2,1],[1,2],[1,.5],[1,.5],[.5,1],[.5,.5],[2,2]];
      if(lekceRezim==="exam")for(let i=dvojice.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[dvojice[i],dvojice[j]]=[dvojice[j],dvojice[i]];}
      return dvojice.map((vazba,i)=>({midi:64,klic:"treble",stav:null,odchylkaRytmu:null,odchylkaDelky:null,delkaDoby:vazba[0]+vazba[1],vazba,zacatekNoty:i,kresba:null}));
    }
    const vzor = krok === "mix-quarter-half" ? [1, 2, 1, 2, 1, 2, 1, 2, 1, 2]
      : krok === "mix-all" ? [1, 2, 4, 2, 1, 4, 1, 2, 4, 1]
      : krok === "mix-eighth-quarter" ? [0.5, 1, 0.5, 1, 0.5, 1, 0.5, 1, 0.5, 1]
      : krok === "mix-four" ? [0.5, 1, 2, 4, 0.5, 2, 1, 4, 0.5, 1]
      : krok === "mix-eighth-sixteenth" ? [0.5, 0.25, 0.5, 0.25, 0.5, 0.25, 0.5, 0.25, 0.5, 0.25]
      : krok === "mix-five" ? [0.25, 0.5, 1, 2, 4, 0.25, 1, 0.5, 4, 2]
      : krok === "mix-short-three" ? [0.5, 0.25, 0.125, 0.5, 0.25, 0.125, 0.5, 0.25, 0.125, 0.5]
      : krok === "mix-six" ? [0.125, 0.25, 0.5, 1, 2, 4, 0.125, 0.25, 0.5, 1]
      : krok === "dotted-hold" ? [3,3,3,1.5,1.5,1.5,.75,.75,3,1.5] : null;
    if (vzor && lekceRezim === "exam") {
      // Procvičování má čitelný postup; zkouška musí prověřit skutečné rozpoznání délky.
      for (let i = vzor.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        [vzor[i], vzor[j]] = [vzor[j], vzor[i]];
      }
    }
    return Array.from({length: CELKEM_DRZENI}, (_, i) => ({midi: 64, klic: "treble", stav: null,
      odchylkaRytmu: null, odchylkaDelky: null, delkaDoby: vzor ? vzor[i] : pocetDobDrzeni(), zacatekNoty: i, kresba: null}));
  }
  if (typeof jeLekceDelek === "function" && jeLekceDelek()) return vygenerujDelkyNot();
  if (typeof jeRytmickaLekce === "function" && jeRytmickaLekce()) {
    return Array.from({length: CELKEM}, () => ({midi: 64, klic: "treble", stav: null, odchylkaRytmu: null, kresba: null}));
  }
  if(typeof midiPolohy==="function"&&midiPolohy()){
    const rozsahy=Object.fromEntries(Object.keys(LubaPrstoklad.POLOHY[vybranaLekce]).map(k=>[k,notyLekceProKlic(vybranaLekce,k)]));
    return LubaPrstoklad.serie(vybranaLekce,krokMidiPoloh(),CELKEM,rozsahy);
  }
  const dvojita = volba.clef === "both";
  const naSirku = window.innerWidth > window.innerHeight;
  if(typeof volneNoty==="function"&&typeof akademieAktivni!=="undefined"&&!akademieAktivni)return volneNoty(CELKEM,volba.clef,volnyPar(),volneVolby.rozsah,naSirku);
  const treninkAkademie = typeof akademieAktivni !== "undefined" && akademieAktivni && lekceRezim === "practice";
  const rizeneCteni=treninkAkademie&&typeof ucitelRidiCteni==="function"&&ucitelRidiCteni();
  const profilNoty=rizeneCteni?LubaUcitel.cteniNoty(ucitelData,"dotyk",vybranaLekce):null;
  const klice = [];
  if (dvojita) {
    // Každá sousední dvojice obsahuje jednou každý klíč. Pořadí je
    // náhodné, takže v jedné osnově nikdy nevznikne dlouhá série.
    for (let i = 0; i < CELKEM; i += 2) {
      const prvni = Math.random() < .5 ? "treble" : "bass";
      klice.push(prvni);
      if (i + 1 < CELKEM) klice.push(prvni === "treble" ? "bass" : "treble");
    }
  }
  const noty = [];
  let minula = -1;
  let predminula = -1;
  for (let i = 0; i < CELKEM; i += 1) {
    const klic = dvojita ? klice[i] : volba.clef;
    const rozsah = typeof akademieAktivni !== "undefined" && akademieAktivni
      ? notyLekceProKlic(vybranaLekce, klic)
      : rozsahProCviceni(klic, dvojita, naSirku);
    const vyberNotu = () => treninkAkademie
      ? nahodnaTrenerskaNota(rozsah, profilNoty||zaznamyTrenera.lekce[vybranaLekce])
      : rozsah[Math.floor(Math.random() * rozsah.length)];
    let nova = vyberNotu();
    let pokusy = 0;
    while ((nova === minula || (nova === predminula && Math.random() < .7)) && pokusy < 15) {
      nova = vyberNotu();
      pokusy += 1;
    }
    noty.push({midi: nova, klic, stav: null, kresba: null});
    predminula = minula;
    minula = nova;
  }
  return noty;
}

function zpetnaVazba(text, druh = "") {
  if(typeof aktualizujPauzuDvojic==="function")aktualizujPauzuDvojic();
  ui.feedback.textContent = text;
  ui.feedback.className = `feedback ${druh}`;
}

function zmenaStatistik() {
  if(typeof jeKlidZaveru==="function"&&jeKlidZaveru()&&finaleTakty&&finaleTakty.faze!=="done"){
    const f=finaleTakty,hotove=f.hotove.flat(),aktualni=f.hotove[f.poradi]?[]:cviceni;
    const n=[...hotove,...aktualni].filter(p=>p.delkaDoby),spravne=n.filter(p=>p.stav==="ok").length,pokusy=n.filter(p=>p.stav).length;
    ui.correct.textContent=String(spravne);ui.accuracy.textContent=pokusy?Math.round(spravne/pokusy*100)+" %":"—";
    ui.progress.textContent=f.hotove.filter(Boolean).length+" / "+f.takty.length+" taktů";ui.progressFill.style.width=(100*f.hotove.filter(Boolean).length/f.takty.length)+"%";return;
  }
  const hodnocene=typeof kratkePomlkyHodnocene==="function"?kratkePomlkyHodnocene(cviceni):cviceni;
  const spravne = hodnocene.filter((nota) => nota.stav === "ok").length;
  const spatne = hodnocene.filter((nota) => nota.stav === "bad" || nota.stav === "miss").length;
  const pokusy = spravne + spatne;
  ui.correct.textContent = String(spravne);
  ui.accuracy.textContent = pokusy ? `${Math.round(spravne / pokusy * 100)} %` : "—";
  const jednotka=cviceni[0]?.drzeni?"kroků":typeof jeLekceDvojic==="function"&&jeLekceDvojic()?(typeof jeLekceTrojic==="function"&&jeLekceTrojic()?"souzvuků":"dvojic"):typeof jeHarmonickyKviz==="function"&&jeHarmonickyKviz()?"otázek":typeof akademieAktivni!=="undefined"&&!akademieAktivni&&cviceni.some(n=>Number.isInteger(n.druhaMidi))?"kroků":"not";
  ui.progress.textContent = `${hodnocene===cviceni?index:hodnocene.filter(n=>n.stav).length} / ${hodnocene.length} ${typeof jeRytmickaLekce === "function" && jeRytmickaLekce() && !jeLekceDrzeni() && !(typeof jeLekceOsminova === "function" && jeLekceOsminova()) ? ((typeof jednotkaKratkychPomlk==="function"?jednotkaKratkychPomlk():1)===.25?"not a pomlk":"dob") : jednotka}`;
  ui.progressFill.style.width = `${cviceni.length?index / cviceni.length * 100:0}%`;
  if(typeof vykresliCasovyTrenink==="function")vykresliCasovyTrenink();
}

function skryjVysledky() {
  ui.resultOverlay.hidden = true;
}

function zobrazVysledekSkladby(v,znovu){
  if(typeof ui==="undefined"||!ui.resultOverlay)return;
  ui.resultOverlay.songAgain=znovu;
  ui.resultTitle.textContent=v.uspesnost===100?"Skladba bez chyby! 🎉":"Skladba dokončena! 🎹";
  ui.resultSummary.textContent=v.nazev+" · správně zahrané noty včetně oprav. Vynechané: "+v.vynechane+" · Mimo čas: "+v.navic+".";
  ui.resultAccuracy.textContent=v.uspesnost+" %";
  ui.resultCorrect.textContent=String(v.spravne);
  if(ui.resultCorrectLabel)ui.resultCorrectLabel.textContent="Správně z "+v.total;
  ui.resultWrong.textContent=String(v.chyby);
  if(ui.resultWrong.nextElementSibling)ui.resultWrong.nextElementSibling.textContent="Chybné pokusy";
  ui.resultRecord.hidden=false;
  ui.resultRecord.textContent="🎓 Učitel: "+(v.takt?"Zopakuj od taktu "+v.takt+" v klidu bez metronomu; souzvuky si nejprve přečti oběma klíči.":v.navic?"Zkus pomalejší tempo a sleduj čtecí čáru.":v.mode==="read"?"Výborně! Zkus stejnou skladbu "+(v.moving?"s metronomem.":"v pomalém pohybu."):"Výborně! Až budeš jistý, mírně zvyš tempo.");
  ui.resultAgain.textContent="Hrát skladbu znovu 🎹";
  if(ui.resultRepeatMelody)ui.resultRepeatMelody.hidden=true;
  ui.resultOverlay.hidden=false;ui.resultAgain.focus({preventScroll:true});
}
function zobrazVysledky(spravne, presnost, rekord, nejlepsi, otevrit = true) {
  if(ui.resultOverlay)ui.resultOverlay.songAgain=null;
  if(ui.resultWrong.nextElementSibling)ui.resultWrong.nextElementSibling.textContent="Chybně";
  if (ui.resultRepeatMelody) ui.resultRepeatMelody.hidden = !(akademieAktivni && vybranaLekce === 28 && lekceRezim === "practice");
  const pocet=typeof kratkePomlkyHodnocene==="function"?kratkePomlkyHodnocene(cviceni).length:cviceni.length;
  ui.resultAccuracy.textContent = `${presnost} %`;
  ui.resultCorrect.textContent = String(spravne);
  if (ui.resultCorrectLabel) ui.resultCorrectLabel.textContent = `Správně z ${pocet}`;
  ui.resultWrong.textContent = String(pocet - spravne);
  if(typeof akademieAktivni!=="undefined"&&!akademieAktivni)ui.resultAgain.textContent="Hrát znovu 🎹";
  ui.resultTitle.textContent = presnost === 100 ? "Dokonalé čtení! 🎉" : presnost >= 80 ? "Skvělá práce! 🎉" : "Cvičení dokončeno! 🎹";
  ui.resultSummary.textContent = presnost === 100 ? `Všech ${pocet} ${cviceni.some(n=>Number.isInteger(n?.druhaMidi))?"kroků":"not"} na první pokus. Paráda!` : "Každá přečtená nota tě posouvá dál.";
  if(typeof casovyTrenink!=="undefined"&&casovyTrenink)ui.resultSummary.textContent=volneVolby.minuty+" min aktivního tréninku · "+cviceni.length+" vyhodnocených kroků. "+ui.resultSummary.textContent;
  ui.resultRecord.hidden = nejlepsi === null;
  if (nejlepsi !== null) ui.resultRecord.textContent = rekord ? `🏆 Nový osobní rekord: ${nejlepsi} %!` : `🏆 Osobní rekord: ${nejlepsi} %`;
  if (otevrit) {
    ui.resultOverlay.hidden = false;
    ui.resultAgain.focus({preventScroll: true});
  }
}

function pripravCviceni() {
  if(typeof zastavCasSouhry==="function")zastavCasSouhry();
  if(typeof zastavCasovyTrenink==="function"){zastavCasovyTrenink();casovyTrenink=!akademieAktivni&&volneVolby.minuty>0?{celkem:volneVolby.minuty*60000,zbyva:volneVolby.minuty*60000,posledni:null,par:volnyPar()}:null;const clock=document.getElementById("freeClock");if(clock)clock.hidden=!casovyTrenink;}
  if(typeof ucitelPokus!=="undefined"){if(ucitelPokus)LubaUcitel.zrus(ucitelPokus);ucitelPokus=null;}
  if (casovacVysledku !== null) { clearTimeout(casovacVysledku); casovacVysledku = null; }
  skryjVysledky();
  zastavRytmus();
  if(typeof kontextoveNastaveni!=="undefined"&&kontextoveNastaveni&&!(typeof jeKontextoveCteni==="function"&&jeKontextoveCteni())&&!(typeof jeLekceDvojic==="function"&&jeLekceDvojic())){
    if(akademieAktivni)Object.assign(volba,kontextoveNastaveni);
    kontextoveNastaveni=null;prepniOdpoved();aktualizujRezimAkademie();
  }
  if(typeof pouzijPlanPoloh==="function"&&!ucitelRidiPolohy())pouzijPlanPoloh();
  if(typeof pouzijPlanCteniUcitel==="function")pouzijPlanCteniUcitel();
  if(typeof pouzijPlanPoloh==="function"&&ucitelRidiPolohy())pouzijPlanPoloh();
  if(typeof jeKontextoveCteni==="function"&&jeKontextoveCteni()){
    if(!kontextoveNastaveni)kontextoveNastaveni={mode:volba.mode,answer:volba.answer};
    volba.mode="still";volba.answer="keyboard";prepniOdpoved();aktualizujRezimAkademie();
  }
  if(typeof jeLekceDvojic==="function"&&jeLekceDvojic()){
    if(!kontextoveNastaveni)kontextoveNastaveni={mode:volba.mode,answer:volba.answer};
    volba.mode="bars";volba.answer="keyboard";prepniOdpoved();aktualizujRezimAkademie();
  }
  if(akademieAktivni&&["sharp-reading","flat-reading"].includes(LEKCE[vybranaLekce]?.krok)){volba.answer="keyboard";prepniOdpoved();}
  animaceKlidu = null;
  panelPozastavilHru = false;
  orientaceGenerovani = window.innerWidth > window.innerHeight;
  cviceni = vygenerujCviceni();
  if(typeof finaleTakty!=="undefined"){
    finaleTakty=null;
    if(typeof jeKlidZaveru==="function"&&jeKlidZaveru()){
      finaleTakty={takty:rozdelZaverecneTakty(cviceni),hotove:[],poradi:0,faze:"ready"};
      cviceni=cistyZaverecnyTakt(finaleTakty.takty[0]);
    }
  }
  index = 0;
  pozice = 0;
  posledniSnimek = 0;
  spusteno = false;
  bezi = false;
  rucnePozastaveno = false;
  cekamNaOpravu = false;
  hotovo = false;
  ui.start.textContent = akademieAktivni ? lekceRezim === "exam" ? "Začít zkoušku" : "Začít procvičování" : "Začít cvičení";
  ui.start.disabled = false;
  ui.pause.disabled = true;
  ui.pause.textContent = "Pauza";
  ui.practiceTitle.textContent = akademieAktivni ? `Lekce ${typeof cisloAkademie==="function"?cisloAkademie(vybranaLekce):vybranaLekce+1}: ${LEKCE[vybranaLekce].nazev}` : "Poznávání not";
  ui.clefCaption.textContent = volba.clef === "both" ? (typeof volnyPar==="function"&&volnyPar()?"𝄞 + 𝄢 Obě ruce":"𝄞 + 𝄢 Střídání klíčů") : volba.clef === "treble" ? "𝄞 Houslový klíč" : "𝄢 Basový klíč";
  ui.modeCaption.textContent = typeof jeKontextoveCteni==="function"&&jeKontextoveCteni()?"Pevné takty · bez měření času":volba.mode === "moving" ? "Noty přijíždějí zprava" : "Noty čekají na odpověď";
  ui.instructions.textContent = akademieAktivni
    ? lekceRezim === "exam"
      ? `Zkouška: dvacet náhodných not. Na první pokus musí být všechny správně.${volba.mode === "moving" ? " V pohybu rozhoduje i tempo." : " Bez časového tlaku."}`
      : volba.mode === "moving" ? "Trénink: hraj u modré čáry. Sleduj další noty, které přijíždějí zprava." : "Trénink: hraj zvýrazněnou notu. Když se spleteš, nic se neděje — zkus to znovu."
    : volba.clef === "both" ? (typeof volnyPar==="function"&&volnyPar()?"Dvě noty nad sebou zahraj oběma rukama zároveň. Jinak hraj jednu.":"Sleduj obě osnovy. Pokaždé zahraj jen jednu notu z právě aktivního klíče.") : volba.mode === "moving" ? "Hraj u modré čáry. Očima už sleduj i další noty." : "Zahraj zvýrazněnou notu. Další přijde po tvé odpovědi.";
  const rytmus = jeRytmickaLekce();
  const delky = jeLekceDelek();
  const drzeni = jeLekceDrzeni();
  // Jedno tempo všech rytmických lekcí platí pro trénink i zkoušku.
  RYTMUS_TEMPO = tempoRytmuProLekci();
  const osminy = typeof jeLekceOsminova === "function" && jeLekceOsminova();
  ui.shell.classList.toggle("independent-hands-mode",Boolean(cviceni[0]?.drzeni||cviceni[0]?.ctvrtiSouhra));
  ui.shell.classList.toggle("timed-hands-mode",Boolean(cviceni[0]?.metronomRukou));
  ui.shell.classList.toggle("free-bars-mode",!akademieAktivni&&volba.mode==="bars"||typeof jeLekceDvojic==="function"&&jeLekceDvojic());
  if(!akademieAktivni&&volba.mode==="bars"){ui.modeCaption.textContent="Pevné takty · 4/4";ui.instructions.textContent="Čti zleva doprava. Správný tón tě posune na další notu, osnova stojí až do konce skupiny taktů.";}
  ui.shell.classList.toggle("rhythm-mode", rytmus);
  ui.shell.classList.toggle("intro-pulse-mode", rytmus && typeof jeUvodniDoba === "function" && jeUvodniDoba());
  ui.shell.classList.toggle("eighth-mode", osminy);
  ui.shell.classList.toggle("triplet-mode",typeof jeLekceTriol==="function"&&jeLekceTriol());
  ui.shell.classList.toggle("meter-mode",typeof jeLekceTaktu==="function"&&jeLekceTaktu());
  ui.shell.classList.toggle("beat-guide-mode", rytmus && !delky && !osminy);
  ui.shell.classList.toggle("rhythm-exam-mode", rytmus && lekceRezim === "exam");
  if (ui.eighthGuide) {
    ui.eighthGuide.hidden = !osminy;
    if (osminy && typeof aktualizujVoditkoOsmin === "function") aktualizujVoditkoOsmin(0);
  }
  ui.shell.classList.toggle("pulse-mode", rytmus && !osminy && !drzeni);
  ui.shell.classList.toggle("duration-mode", delky);
  ui.shell.classList.toggle("hold-mode", drzeni);
  ui.shell.classList.toggle("hold-exam-mode", typeof jeZkouskaDrzeni === "function" ? jeZkouskaDrzeni() : drzeni && lekceRezim === "exam");
  const melodie = typeof jeMelodieRytmu === "function" && jeMelodieRytmu();
  const pomlky=typeof jeLekcePomlk==="function" && jeLekcePomlk();
  ui.shell.classList.toggle("melody-mode", melodie || pomlky);
  ui.shell.classList.toggle("rest-mode",pomlky);
  if(typeof jeKlidZaveru==="function"){
    ui.shell.classList.toggle("final-still-mode",jeKlidZaveru());
    stavZaverecnehoTaktu("Přečti si noty");
  }
  ui.rhythmBeats.hidden = !rytmus || drzeni || melodie || pomlky;
  const cteniMelodie = typeof jeMelodieCteni === "function" && jeMelodieCteni();
  ui.shell.classList.toggle("melody-read-mode",cteniMelodie);
  if (melodie) ui.practiceTitle.textContent = lekceRezim === "exam" ? "Melodie · zkouška" : cteniMelodie ? "Čtení melodie · 1/3" : `Melodie · ${typeof jeMelodieJenStisky === "function" && jeMelodieJenStisky() ? "2/3" : "3/3"}`;
  ui.rhythmActions.hidden = !rytmus;
  ui.durationGuide.hidden = !drzeni;
  vykresliPomocnouLinkuRytmu();
  vykresliMetronomDelek();
  rozmistniRytmickaTlacitka();
  if (rytmus) {
    ui.clefCaption.textContent = melodie ? "Melodie · C–G" : osminy ? "♪ = ½ doby · dvě na úder" : drzeni ? (jeSmisenaLekceDelek() ? "Různé délky not" : pocetDobDrzeni() === 0.125 ? "⅛ doby · tři praporky" : pocetDobDrzeni() === 0.25 ? "♬ = ¼ doby" : pocetDobDrzeni() === 0.5 ? "♪ = ½ doby" : pocetDobDrzeni() === 4 ? "𝅝 = 4 doby" : pocetDobDrzeni() === 2 ? "𝅗𝅥 = 2 doby" : "♩ = 1 doba") : jeLekceDelek() ? jeLekceRytmuBezLinky() && LEKCE[vybranaLekce].krok === "pulse-extended" ? "♩ 1 doba · 𝅗𝅥 2 doby · 𝅝 4 doby" : "♩ = 1 doba · 𝅗𝅥 = 2 doby" : "♩ = 1 doba";
    ui.modeCaption.textContent = `${RYTMUS_TEMPO} dob/min`;
    ui.instructions.textContent = typeof jeUvodniDoba === "function" && jeUvodniDoba() ? "Poslechni si čtyři kliky. Po odpočtu 4–3–2–1 hraj až na zelené HRAJ." : osminy ? (lekceRezim === "exam" ? "Hraj dvě osminové na dobu pouze podle metronomu." : "Sleduj linku: začátek RAZ, uprostřed A, konec další doba.")
      : drzeni ? (lekceRezim === "exam" ? "Přečti notu a zahraj její délku bez časové linky." : jeSmisenaLekceDelek() ? "Přečti délku aktuální noty. Stiskni, až budeš připravený, a pusť na konci linky." : `Stiskni, až budeš připravený. Drž ${dobyDrzeniSlovy()} a uvolni na konci linky.`)
      : jeLekceRytmuBezLinky()
      ? `Čti dopředu zprava. U tyrkysové čáry zahraj s úderem: čtvrťová 1, půlová 2${LEKCE[vybranaLekce].krok === "pulse-extended" ? ", celá 4" : ""} doby.`
      : "Poslouchej pravidelnou dobu. Pak ji zkus držet na klaviatuře.";
    ui.rhythmTry.textContent = "🎹 Zkusit";
    ui.rhythmListen.disabled = melodie && (cteniMelodie || lekceRezim === "exam");
    ui.rhythmListen.textContent = melodie && (cteniMelodie || lekceRezim === "exam") ? "Bez poslechu" : "▶ Poslechnout";
    ui.rhythmTry.disabled = false;
    ui.inputHint.textContent = osminy ? "Hodnotí se okamžik stisku, nikoli délka držení. Zahraj dvě osminové na jednu dobu."
      : drzeni ? "Hodnotí se jen délka držení. Sám rozhodneš, kdy začneš; platí dotyk i MIDI."
      : jeLekceDelek()
      ? "U délek not se hodnotí stisk i uvolnění. Drž klávesu podle hodnoty noty u tyrkysové čáry."
      : "Při rytmu se počítá přesný čas stisku, ne výška noty. Zkus libovolnou klávesu nebo MIDI piano.";
  }
  zmenaStatistik();
  vykresliOsnovu();
  aktualizujPomocnouLinkuRytmu();
  if(typeof jeHarmonickyKviz==="function"&&jeHarmonickyKviz()){
    ui.modeCaption.textContent="Kvíz · bez měření času";ui.instructions.textContent=LEKCE[vybranaLekce].krok==="interval-number-quiz"?"Jak se jmenuje vzdálenost mezi notami?":LEKCE[vybranaLekce].krok==="interval-quality-quiz"?"Je interval malý, velký, nebo čistý?":"Je tento trojzvuk durový, nebo mollový?";
    prepniOdpoved();zpetnaVazba("Spusť kvíz, potom vybírej odpovědi.");return;
  }
  if(typeof jeLekceDvojic==="function"&&jeLekceDvojic()){
    if(cviceni[0]?.ctvrtiSouhra){ui.clefCaption.textContent="𝄞 + 𝄢 Čtvrťové oběma rukama";ui.modeCaption.textContent="Metronom · "+tempoSouhry()+" BPM";ui.instructions.textContent="Na každý klik zahraj obě noty nad sebou. První souzvuk spustí metronom.";ui.inputHint.textContent="Uvolni klávesy před dalším souzvukem. Sleduj čísla 1–4.";zpetnaVazba("RAZ – stiskni obě klávesy.");return;}
    if(cviceni[0]?.rytmusRukou){ui.clefCaption.textContent="𝄞 + 𝄢 Čtvrťové a osminové";ui.modeCaption.textContent=cviceni[0].metronomRukou?"Metronom · "+tempoSouhry()+" BPM":"Koordinace · bez měření času";ui.instructions.textContent="Na číslo zahraj oba tóny, na A druhou osminovou. Čtvrťovou drž do druhého stisku.";ui.inputHint.textContent=cviceni[0].metronomRukou?"První souzvuk spustí metronom. Další souzvuk na klik, osmina mezi kliky.":"Po A uvolni obě klávesy. Další doba začne novým souzvukem.";zpetnaVazba("RAZ – stiskni obě klávesy.");return;}
    if(cviceni[0]?.drzeni){ui.clefCaption.textContent="𝄞 + 𝄢 Obě ruce";ui.modeCaption.textContent="Nezávislost · bez metronomu";ui.instructions.textContent="Drž celou notu, druhou rukou zahraj čtyři krátké noty.";ui.inputHint.textContent="Dlouhý tón nesmíš pustit před posledním stiskem. Dotyk nebo MIDI.";zpetnaVazba("Nejdřív stiskni a drž celou notu.");return;}
    ui.clefCaption.textContent="𝄞 + 𝄢 Obě ruce";ui.modeCaption.textContent="Pevné takty · bez měření času";ui.instructions.textContent=typeof jeLekceTrojic==="function"&&jeLekceTrojic()?"Zahraj všechny "+souhraPocet+" tóny současně. Pak je uvolni.":"Zahraj oba tóny nad sebou současně. Pak je uvolni.";ui.inputHint.textContent="Mobil (ideálně na šířku) nebo MIDI piano. Hodnotíme přesné tóny, ne délku.";
    zpetnaVazba(typeof jeLekceTrojic==="function"&&jeLekceTrojic()?"Zahraj všechny "+souhraPocet+" tóny současně.":"Drž první tón a přidej druhý.");return;
  }
  if (delky) aktualizujVoditkoDelky();
  if(typeof bonusAktivni!=="undefined"&&bonusAktivni){
    const b=bonusAktivni;
    ui.practiceTitle.textContent="Bonus "+(b.puvodni+1)+"-B1 · "+(b.plan.krok+1)+"/4";
    if(b.plan.krok===3){ui.rhythmListen.disabled=true;ui.rhythmListen.textContent="Bez poslechu";}
    ui.instructions.textContent=b.plan.krok===0?"Přečti délku a začni kdykoli.":"Hraj jediný tón v rytmu metronomu.";
    ui.inputHint.textContent=b.plan.krok===3?"Ověření bez časové linky. Dvě série na 100 %.":"Soustřeď se na okamžik uvolnění klávesy.";
    zpetnaVazba(b.plan.krok===3?"Počítej doby bez linky.":"Sleduj délku a zvedni prst včas.");
    return;
  }
  if(typeof jeZaverecnyRytmus==="function"&&jeZaverecnyRytmus()){
    ui.practiceTitle.textContent=lekceRezim==="exam"?"Závěrečná melodie · zkouška":"Závěrečná melodie · trénink";
    ui.clefCaption.textContent="C4–G4 · 4/4";ui.modeCaption.textContent=RYTMUS_TEMPO+" BPM";
    ui.rhythmListen.disabled=lekceRezim==="exam";ui.rhythmListen.textContent=lekceRezim==="exam"?"Bez poslechu":"▶ Poslechnout";
    ui.instructions.textContent=lekceRezim==="exam"?"Hraj novou melodii s metronomem.":"Poslechni si melodii a pak ji zahraj.";
    ui.inputHint.textContent="Hodnotíme tón, nástup, délku a pomlky. Ligaturu hraj jedním stiskem.";
    if(typeof jeKlidZaveru==="function"&&jeKlidZaveru()){
      ui.modeCaption.textContent=RYTMUS_TEMPO+" BPM · Klid";
      ui.rhythmTry.textContent="🎹 Spustit takt";ui.rhythmListen.textContent=lekceRezim==="exam"?"Bez poslechu":"▶ Poslechnout takt";
      ui.instructions.textContent="Přečti si celý takt.";zpetnaVazba("Až budeš připravený, spusť takt. Po odpočtu zahraj.");return;
    }
    zpetnaVazba("Osm taktů. Počítej pravidelně RAZ–DVA–TŘI–ČTYŘI.");return;
  }
  if(pomlky){
    ui.practiceTitle.textContent=lekceRezim==="exam"?"Pomlky · zkouška":`Pomlky · ${pomlkyKrok+1}/${typeof kratkePomlkyPocetKroku==="function"?kratkePomlkyPocetKroku():4}`;
    ui.clefCaption.textContent="Pomlky · 4/4";
    if((typeof jednotkaKratkychPomlk==="function"?jednotkaKratkychPomlk():1)===.25&&lekceRezim==="exam"){ui.rhythmListen.disabled=true;ui.rhythmListen.textContent="Bez poslechu";}
    ui.instructions.textContent="Hraj libovolnou klávesu. Během pomlky nehrej.";
    ui.inputHint.textContent="Metronom tiká i v tichu. Uvolni tón před pomlkou.";
    if(typeof jednotkaKratkychPomlk==="function"&&jednotkaKratkychPomlk()===.25)ui.instructions.textContent="Jen jedna krátká pomlka v každém taktu. Ostatní noty už znáš.";
    if(typeof jednotkaKratkychPomlk==="function"&&jednotkaKratkychPomlk()===.25)ui.modeCaption.textContent=`Plynulá osnova · ${RYTMUS_TEMPO} dob/min`;
    zpetnaVazba((typeof jednotkaKratkychPomlk==="function"?jednotkaKratkychPomlk():1)===.25?(lekceRezim==="exam"?"Počítej čtyři díly každé doby bez nápovědy.":"Poslechni si ukázku, nebo stiskni Zkusit. Počítej RAZ–e–A–a."):"Poslechni si ukázku, nebo stiskni Zkusit. Počítej RAZ–DVA–TŘI–ČTYŘI.");
    return;
  }
  if (melodie) {
    if (lekceRezim === "exam") {
      ui.clefCaption.textContent = "Melodie · C–G";
      ui.instructions.textContent = "Nová melodie bez poslechu a časové linky.";
      ui.inputHint.textContent = "Hodnotíme správný tón, nástup i uvolnění. Hraj podle metronomu.";
      zpetnaVazba("Zkouška: přečti novou melodii a zahraj ji s metronomem.");
      return;
    }
    if (cteniMelodie) {
      ui.clefCaption.textContent = "Čtení v klidu · C–G";
      ui.modeCaption.textContent = "Bez metronomu";
      ui.instructions.textContent = "Přečti zvýrazněnou notu ve vlastním tempu.";
      ui.inputHint.textContent = "Zahraj správný tón C4–G4. Délku zatím nehodnotíme.";
      ui.rhythmListen.disabled = true;
      zpetnaVazba("Nová melodie. Stiskni Zkusit, potom čti jednu notu za druhou. ❤️");
      return;
    }
    ui.clefCaption.textContent = "Melodie · C–G";
    const jenStisky = typeof jeMelodieJenStisky === "function" && jeMelodieJenStisky();
    ui.instructions.textContent = jenStisky ? "Krok 2: zahraj správný tón na tik. Uvolnění zatím nehodnotíme." : "Krok 3: zahraj na tik a drž podle hodnoty noty.";
    ui.inputHint.textContent = jenStisky ? "Čti noty, poslouchej tik. Půlová zabírá dvě doby; na druhou znovu nemačkej." : "Hraj správné tóny C4–G4 na klaviatuře nebo MIDI; čtvrťová jedna doba, půlová dvě.";
    zpetnaVazba("Poslechni si tuto melodii, nebo rovnou stiskni Zkusit. ❤️");
    return;
  }
  if(typeof jeLekceTaktu==="function"&&jeLekceTaktu()){
    if(ui.eighthGuide)ui.eighthGuide.hidden=true;
    ui.rhythmBeats.hidden=true;
    ui.clefCaption.textContent=`Takt ${cviceni[0].takt}/4`;
    ui.instructions.textContent="Zahraj jednu čtvrťovou na každý klik. První doba taktu je výraznější.";
    ui.inputHint.textContent="Hodnotí se jen okamžik stisku, ne délka držení.";
    zpetnaVazba("Tři krátké takty. Počítej v každém od jedničky.");return;
  }
  if(typeof jeLekceTriol==="function"&&jeLekceTriol()){
    ui.clefCaption.textContent="Triola · 3 tóny na dobu";
    ui.instructions.textContent=lekceRezim==="exam"?"Čtyři trioly bez časové linky.":"Poslechni si ukázku, potom zahraj TRI–O–LA čtyřikrát.";
    ui.inputHint.textContent="Hodnotí se jen okamžik stisku, ne délka držení.";
    zpetnaVazba("Tři rovnoměrné tóny mezi dvěma hlavními tiky.");return;
  }
  if (rytmus && lekceRezim === "exam") { zpetnaVazba("Zkouška bez časové linky. Počítej si doby."); return; }
  zpetnaVazba(rytmus ? (osminy ? "Dvě osminové na každou dobu. Nejdřív poslouchej, potom zahraj RAZ–A spolu s metronomem. ❤️" : drzeni ? (jeSmisenaLekceDelek() ? "Střídáme délky not. Vždy se nejdřív podívej na značku v osnově. ❤️" : pocetDobDrzeni() === 0.5 ? `Osminová = půl doby, při ${RYTMUS_TEMPO} dob/min ${Math.round(30000 / RYTMUS_TEMPO)} ms. ❤️` : pocetDobDrzeni() === 4 ? "Jedna celá = čtyři pravidelné doby. Sleduj kruh RAZ–DVA–TŘI–ČTYŘI. ❤️" : pocetDobDrzeni() === 2 ? "Jedna půlová = dvě pravidelné doby. Sleduj kruh. ❤️" : "Jedna čtvrťová = jedna pravidelná doba. Sleduj kruh. ❤️") : jeLekceDelek() ? "Dvě čtvrťové a půlová = čtyři doby. Půlovou nepřerušuj! ❤️" : "Nejdřív si poslechni čtyři doby. Potom si je společně zahrajeme. ❤️") : akademieAktivni ? (volba.mode === "moving" ? `Připraveno! Noty pojedou tempem ${volba.tempo} not/min. 🎹` : lekceRezim === "exam" ? "Připraven na zkoušku. Žádný spěch. 🎓" : "Učíme se spolu. Klidně si dej na čas. ❤️") : "Připraveno. Stiskni „Začít“ a hraj.");
}

function konciCviceni() {
  if (hotovo) return;
  if(typeof zastavCasSouhry==="function")zastavCasSouhry();
  if(typeof jeKlidZaveru==="function"&&jeKlidZaveru()&&finaleTakty&&finaleTakty.faze==="run"){ukonciZaverecnyTakt();return;}
  if(typeof casovyTrenink!=="undefined"&&casovyTrenink){zastavCasovyTrenink();cviceni=cviceni.filter(n=>!!n.stav);index=cviceni.length;}
  hotovo = true;
  if (typeof jeRytmickaLekce === "function" && jeRytmickaLekce()) zastavRytmus();
  bezi = false;
  rucnePozastaveno = false;
  cekamNaOpravu = false;
  ui.pause.disabled = true;
  ui.start.disabled = false;
  ui.start.textContent = "Hrát znovu";
  zmenaStatistik();
  const hodnocene=typeof kratkePomlkyHodnocene==="function"?kratkePomlkyHodnocene(cviceni):cviceni;
  const spravne = hodnocene.filter((nota) => nota.stav === "ok").length;
  const presnost = hodnocene.length?Math.round(spravne / hodnocene.length * 100):0;
  if(typeof dokoncPokusUcitel==="function")dokoncPokusUcitel();
  if(typeof bonusPozoruj==="function")bonusPozoruj(presnost);
  let rekord = false;
  let nejlepsi = null;
  try {
    if(typeof bonusAktivni!=="undefined"&&bonusAktivni)throw Error("bonus má oddělené výsledky");
    const data = JSON.parse(localStorage.getItem("lubapiano-postup-01") || "{}");
    rekord = presnost > (data.best || 0);
    nejlepsi = Math.max(data.best || 0, presnost);
    localStorage.setItem("lubapiano-postup-01", JSON.stringify({sessions: (data.sessions || 0) + 1, best: nejlepsi, last: presnost}));
  } catch { /* Local storage is optional (privacy modes). */ }
  zpetnaVazba(`Hotovo! ${spravne} z ${hodnocene.length} ${typeof jeRytmickaLekce === "function" && jeRytmickaLekce() && !jeLekceDrzeni() && !(typeof jeLekceOsminova === "function" && jeLekceOsminova()) ? ((typeof jednotkaKratkychPomlk==="function"?jednotkaKratkychPomlk():1)===.25?"not a pomlk":"dob") : "not"} správně (${presnost} %).${rekord ? " Nový osobní rekord! 🥳" : ""}`, "good");
  // Hráč musí vidět i poslední správně/zle zahranou notu před výsledkem.
  // Hodnocení a uložení proběhnou hned; pouze otevření modalu má prodlevu.
  zobrazVysledky(spravne, presnost, rekord, nejlepsi, false);
  if (typeof vyhodnotLekci === "function") vyhodnotLekci(spravne, presnost);
  casovacVysledku = setTimeout(() => {
    casovacVysledku = null;
    if (!hotovo || aktualniObrazovka !== "play") return;
    ui.resultOverlay.hidden = false;
    ui.resultAgain.focus({preventScroll: true});
  }, PRODLEVA_VYSLEDKU_MS);
}

function znovuCviceni(){
  if(aktualniObrazovka!=="play")return;
  bezi=false;spusteno=false;
  uvolniVsechnyZvuky();
  pripravCviceni();
  nastavPanelSoustredeni(false,false);
  spustCviceni();
}
function pripravZvukSouhry(){
  if(typeof jeCasovanaSouhra!=="function"||!jeCasovanaSouhra())return;
  if(!zvukZapnuty){if(typeof zapisDebug==="function")zapisDebug("SOUHRA AUDIO","Zvuk vypnutý");return;}
  if(typeof pouzijMidiZvuk==="function"&&pouzijMidiZvuk()){zahrajKlikRytmu(true);return;}
  try{
    const ctx=ziskejZvukovyKontext();if(!ctx)return;
    if(typeof zapisDebug==="function")zapisDebug("SOUHRA AUDIO","Start tlačítkem · "+ctx.state);
    if(ctx.state!=="running"&&ctx.state!=="closed"){
      // Resume musí být voláno přímo v uživatelském klepnutí, ne v MIDI události.
      void Promise.resolve(ctx.resume()).then(()=>{if(typeof zapisDebug==="function")zapisDebug("SOUHRA AUDIO","Po odemčení · "+ctx.state);}).catch(e=>{if(typeof zapisDebug==="function")zapisDebug("SOUHRA AUDIO","Odemčení selhalo · "+(e.message||e));});
    }
    zahrajKlikRytmu(true); // kontrolní klik; časování začíná až prvním souzvukem
  }catch(e){if(typeof zapisDebug==="function")zapisDebug("SOUHRA AUDIO","Chyba · "+(e.message||e));}
}
function spustCviceni() {
  if (typeof jeRytmickaLekce === "function" && jeRytmickaLekce()) { spustRytmus("run"); return; }
  if (hotovo) pripravCviceni();
  if (spusteno && !hotovo) {
    // The pause button is responsible for resuming an existing run.
    if (!bezi && rucnePozastaveno) { pauza(); return; }
    return;
  }
  if(typeof pripravZvukSouhry==="function")pripravZvukSouhry();
  spusteno = true;
  if(typeof zacniPokusUcitel==="function")zacniPokusUcitel();
  if (jeKompaktniDisplej(window.innerWidth, window.innerHeight) && !soustredeniRucne) nastavSoustredeni(true);
  bezi = true;
  posledniSnimek = 0;
  ui.start.disabled = true;
  ui.pause.disabled = false;
  ui.pause.textContent = "Pauza";
  if(typeof ucitelPripravenaNota==="function")ucitelPripravenaNota();
  if(typeof debugCteni==="function")debugCteni("START",null,null,"tempo="+volba.tempo+" klíč="+volba.clef+" čas="+(typeof casovyTrenink!=="undefined"&&casovyTrenink?casovyTrenink.celkem/60000+" min":"pevný počet"));
  if(typeof spustCasovyTrenink==="function")spustCasovyTrenink();
  zpetnaVazba(cviceni[0]?.metronomRukou?(typeof zvukZapnuty!=="undefined"&&!zvukZapnuty?"Zvuk je vypnutý – zapni Piano v nastavení.":"Kontrolní klik. První souzvuk spustí metronom."):cviceni[0]?.rytmusRukou?"RAZ – stiskni oba první tóny, čtvrťovou drž.":cviceni[0]?.drzeni?"Stiskni oba první tóny, dlouhý drž.":typeof jeHarmonickyKviz==="function"&&jeHarmonickyKviz()?"Přečti noty a vyber odpověď.":volba.mode === "moving" ? "Jedeme! Očima sleduj noty, které přicházejí. 🎹" : "Hraj první zvýrazněnou notu. 🎹");
  if (volba.mode === "moving") spustAnimaci();
  if(typeof otoceniDvojicPredHrou==="function")otoceniDvojicPredHrou();
}

function pauza() {
  if (!spusteno || hotovo || cekamNaOpravu) return;
  if(typeof zastavCasSouhry==="function")zastavCasSouhry();
  if (typeof jeRytmickaLekce === "function" && jeRytmickaLekce()) {
    if (!rytmusStav || rytmusStav.typ !== "run") return;
    rucnePozastaveno = !rucnePozastaveno;
    bezi = !rucnePozastaveno;
    if (rucnePozastaveno) rytmusStav.pauzaOd = performance.now();
    else {
      const trvaniPauzy = performance.now() - rytmusStav.pauzaOd;
      rytmusStav.zacatek += trvaniPauzy;
      if (rytmusStav.drzeno) rytmusStav.drzeno.casStart += trvaniPauzy;
    }
    ui.rhythmTry.textContent = rucnePozastaveno ? "▶ Pokračovat" : "Pozastavit";
    zpetnaVazba(rucnePozastaveno ? "Pauza. Pokračuj, až budeš připravený." : typeof jeMelodieCteni === "function" && jeMelodieCteni() ? "Pokračuj ve vlastním tempu. 🎵" : "A znovu do pravidelného rytmu! 🎵");
    return;
  }
  if(typeof casovyTrenink!=="undefined"&&casovyTrenink){if(!rucnePozastaveno)tikCasovehoTreninku();if(hotovo)return;casovyTrenink.posledni=performance.now();}
  if(rucnePozastaveno&&typeof volneVolby!=="undefined"&&!akademieAktivni&&cviceni.some(n=>Number.isInteger(n.druhaMidi))&&!volnyPar()){zpetnaVazba("Pro obě ruce znovu připoj MIDI piano.");return;}
  rucnePozastaveno = !rucnePozastaveno;
  bezi = !rucnePozastaveno;
  if(typeof jeLekceDvojic==="function"&&jeLekceDvojic()){
    if(typeof obnovDrzeniSouhry==="function")obnovDrzeniSouhry(null,false);
    if(cviceni[index]){cviceni[index].parPrvni=null;cviceni[index].souzvukStisky?.clear();}
    dotykDvojiceAktivni.clear();
    if(typeof debugCteni==="function")debugCteni(rucnePozastaveno?"PAUZA DVOJIC":"POKRAČOVÁNÍ DVOJIC");
  }
  if(typeof ucitelPrerusMereni==="function")ucitelPrerusMereni();
  posledniSnimek = 0;
  ui.pause.textContent = rucnePozastaveno ? "Pokračovat" : "Pauza";
  zpetnaVazba(rucnePozastaveno ? "Pauza. Až budeš připravený, pokračuj." : "Pokračujeme! 🎹");
  if (bezi && volba.mode === "moving") spustAnimaci();
}

function zaznamenejZmeskanou() {
  const nota = cviceni[index];
  if (!nota) return;
  if(typeof debugCteni==="function")debugCteni("UJETÁ");
  if (!nota.stav) nota.stav = "miss";
  nota.parPrvni = null;
  if (volba.error === "stop") {
    bezi = false;
    cekamNaOpravu = true;
    pozice = index + (stavSvg?.nastup ?? 3);
    zpetnaVazba("Nota ujela. Zahraj ji správně a pokračujeme.", "bad");
  } else {
    index += 1;
    zpetnaVazba("Nota ujela. Sleduj další zvýrazněnou notu u modré čáry.", "bad");
  }
  zmenaStatistik();
  if(typeof doplnCasoveNoty==="function")doplnCasoveNoty();
  if (index >= (typeof pocetKrokuCviceni==="function"?pocetKrokuCviceni():CELKEM)) konciCviceni();
}

function animacniSmycka(cas) {
  animaceBezi = false;
  if (!bezi || hotovo || volba.mode !== "moving") return;
  if(posledniSnimek&&cas-posledniSnimek>150&&typeof debugCteni==="function")debugCteni("POMALÝ SNÍMEK",null,null,"mezera="+formatDebugMs(cas-posledniSnimek));
  if (posledniSnimek) pozice += Math.min(150, cas - posledniSnimek) / (60000 / volba.tempo);
  posledniSnimek = cas;
  while (bezi && index < (typeof pocetKrokuCviceni==="function"?pocetKrokuCviceni():CELKEM) && pozice > index + (stavSvg?.nastup ?? 3) + .42) zaznamenejZmeskanou();
  posunNot();
  if (bezi && !hotovo) spustAnimaci();
}

function spustAnimaci() {
  if (animaceBezi || !bezi || hotovo || volba.mode !== "moving") return;
  animaceBezi = true;
  requestAnimationFrame(animacniSmycka);
}

function odpovez(midi, jenNazev = false, identifikator = `klavesa:${midi}`, casStisku = null, typUdalosti = "stisk") {
  if(typeof jeHarmonickyKviz==="function"&&jeHarmonickyKviz())return;
  if(typeof debugCteni==="function")debugCteni("STISK",midi,casStisku,typUdalosti+" "+identifikator);
  if(typeof ucitelZaznamVstupu==="function"&&!ucitelZaznamVstupu(identifikator)){if(typeof debugCteni==="function")debugCteni("ODMÍTNUTÝ PROFIL",midi,casStisku);return;}
  if (typeof jeRytmickaLekce === "function" && jeRytmickaLekce()) {
    if (typeof jeLekceDelek === "function" && jeLekceDelek()) {
      if (typeof jeMelodieRytmu === "function" && jeMelodieRytmu()) odpovezNaDelkuZacatek(identifikator, casStisku ?? performance.now(), typUdalosti, midi);
      else odpovezNaDelkuZacatek(identifikator, casStisku ?? performance.now(), typUdalosti);
    }
    else odpovezNaDobu(casStisku ?? performance.now(), identifikator, typUdalosti);
    return;
  }
  if (!spusteno || hotovo) {
    zpetnaVazba("Nejdřív spusť cvičení, pak hraj. 🙂");
    return;
  }
  if (rucnePozastaveno) {
    if(typeof debugCteni==="function")debugCteni("POZASTAVENO",midi,casStisku,"stisk se nehodnotí");
    zpetnaVazba("Cvičení je pozastavené. Klikni na Pokračovat.");
    return;
  }
  if (!bezi && !cekamNaOpravu) {if(typeof debugCteni==="function")debugCteni("NEBĚŽÍ",midi,casStisku);return;}
  // Během přejezdu v klidném režimu čekáme na další notu;
  // rychlé opakované klepnutí nesmí přeskočit dva kroky.
  if (volba.mode === "still" && typeof animaceKlidu !== "undefined" && animaceKlidu) {if(typeof debugCteni==="function")debugCteni("PŘEJEZD",midi,casStisku);return;}
  if (volba.mode === "moving" && !cekamNaOpravu) {
    // Mezi snímky může přijít vstup: uzavři prošlé noty, pak vyhodnoť tentýž stisk.
    let predstih = index + (stavSvg?.nastup ?? 3) - pozice;
    while (predstih < -.42 && !hotovo && cviceni[index]) {
      zaznamenejZmeskanou();
      posunNot();
      if (hotovo || cekamNaOpravu) return;
      predstih = index + (stavSvg?.nastup ?? 3) - pozice;
    }
    if (hotovo || !cviceni[index]) return;
    // Volný pohyb: mezera mezi okny musí zůstat i při pomalém tempu.
    // Např. 35 not/min: .58 doby = 994 ms, takže opožděný stisk
    // po ujeté notě mohl být omylem vyhodnocen jako chyba další noty.
    const volnyPohyb = typeof akademieAktivni !== "undefined" && !akademieAktivni && volba.error === "continue";
    const tempoCteni = Number(volba.tempo) > 0 ? Number(volba.tempo) : 60;
    const oknoPred = volnyPohyb ? Math.min(.58,450*tempoCteni/60000) : 1.2;
    if (predstih > oknoPred) {
      if(typeof debugCteni==="function")debugCteni("PŘÍLIŠ BRZY",midi,casStisku,"předstih="+predstih.toFixed(3)+" · hranice="+Math.round(oknoPred*60000/tempoCteni)+" ms");
      zpetnaVazba("Počkej na další notu u modré čáry.");
      return;
    }
  }
  const nota = cviceni[index];
  if (!nota) return;
  const jmenoCile=nota.zapis?.nazev?nota.zapis.nazev+(Math.floor(nota.midi/12)-1):nazevNoty(nota.midi);
  let spravne = sediNota(midi, nota.midi, jenNazev);
  if(Number.isInteger(nota.druhaMidi)&&typeof odpovedNaPar==="function"){
    const dvojice=typeof jeLekceDvojic==="function"&&jeLekceDvojic();
    const trojice=dvojice&&Number.isInteger(nota.tretiMidi);
    if(trojice&&!identifikator.startsWith("midi:")){zpetnaVazba("Pro více než dva tóny použij připojené MIDI piano.");return;}
    const drzene=dvojice?new Set([...Array.from(midiAktivni,id=>"midi:"+id),...dotykDvojiceAktivni]):null;
    const predchoziDrzeni=nota.drzeni&&nota.dobaDrzeni===0?cviceni[index-1]?.drzeni:null;
    if(predchoziDrzeni&&!(nota.rytmusRukou&&identifikator.startsWith("midi:"))&&(drzene.has(predchoziDrzeni.id)||(!identifikator.startsWith("midi:")&&drzene.has(predchoziDrzeni.pohyb)))){zpetnaVazba(nota.rytmusRukou?"Nejdřív uvolni oba tóny předchozí doby.":"Nejdřív uvolni oba tóny předchozího taktu.");return;}
    const stavParu=nota.drzeni?odpovedNaNezavislost(nota,midi,identifikator,drzene):trojice?odpovedNaTrojici(nota,midi,identifikator,drzene):dvojice?odpovedNaDvojici(nota,midi,identifikator,drzene):odpovedNaPar(nota,midi,identifikator,midiAktivni);
    if(stavParu==="restart"){obnovDrzeniSouhry();return;}
    if(nota.drzeni&&stavParu==="wait"){if(typeof debugCteni==="function")debugCteni("DRŽENÍ ČEKÁ",midi,casStisku,nota.drzeni.id?"dlouhý tón držen":"čeká dlouhý tón");zpetnaVazba(nota.drzeni.id?"Dlouhý tón drž dál. Zahraj krátkou notu.":nota.drzeni.cekajici?"Přidej dlouhý tón a drž jej.":"Stiskni a drž celou notu.");posunNot();return;}
    if(stavParu==="wait"){if(typeof debugCteni==="function")debugCteni("ČEKÁ DRUHÁ RUKA",midi,casStisku);zpetnaVazba(trojice?"Drž správné tóny a přidej zbývající.":"Drž první tón a přidej druhou ruku.");return;}
    spravne=stavParu==="ok";
  }
  if(spravne&&nota.metronomRukou){
    const cas=casStisku??performance.now(),v=posudCasSouhry(cas,casSouhry,index);
    if(typeof debugCteni==="function")debugCteni("SOUHRA ČAS",midi,cas,"odchylka "+Math.round(v.odchylka)+" ms · tolerance ±"+(casSouhry?.tolerance??parametryCasovaneSouhry(tempoSouhry()).tolerance)+" ms · "+(v.ok?"OK":"MIMO"));
    if(!v.ok){chybaCasSouhry((v.odchylka<0?"Příliš brzy":"Příliš pozdě")+" ("+Math.round(Math.abs(v.odchylka))+" ms)");return;}
    if(!casSouhry){if(!nota.ctvrtiSouhra&&nota.dobaDrzeni!==0){chybaCasSouhry("Začni znovu souzvukem");return;}zacniCasSouhry(index,cas);}
  }
  if(typeof debugCteni==="function")debugCteni("VÝSLEDEK",midi,casStisku,spravne?"OK":"CHYBA");
  if(typeof ucitelZmerNotu==="function")ucitelZmerNotu(nota,spravne,casStisku??performance.now());
  if (spravne) {
    const bylaChyba = Boolean(nota.stav);
    if (!nota.stav) nota.stav = "ok";
    index += 1;
    if (cekamNaOpravu) {
      cekamNaOpravu = false;
      bezi = true;
      posledniSnimek = 0;
      if (volba.mode === "moving") spustAnimaci();
    }
    if(nota.metronomRukou&&index%(nota.ctvrtiSouhra?4:8)===0){zastavCasSouhry();zpetnaVazba("Takt hotový. Uvolni obě ruce. Další takt začne prvním souzvukem.","good");}
    else if(nota.ctvrtiSouhra)zpetnaVazba("Správně. Další souzvuk na klik.","good");
    else if(nota.rytmusRukou)zpetnaVazba(nota.dobaDrzeni===0?["RAZ","DVA","TŘI","ČTYŘI"][Math.floor(((index-1)%8)/2)]+" · Drž čtvrťovou a zahraj A.":(index%8===0?"Takt hotový. Uvolni obě ruce.":"A · Uvolni obě ruce, následuje další doba."),"good");
    else if(nota.drzeni)zpetnaVazba(nota.dobaDrzeni===3?"4/4 · Takt hotový. Uvolni obě ruce.":(nota.dobaDrzeni+1)+"/4 · Správně, dlouhý tón drž dál.","good");
    else zpetnaVazba(bylaChyba ? `Teď správně: ${jmenoCile}. Pokračujeme!` : `Správně! ${jmenoCile}${Number.isInteger(nota.druhaMidi)?" + "+nazevNoty(nota.druhaMidi):""}${[nota.tretiMidi,nota.ctvrtaMidi,nota.pataMidi].filter(Number.isInteger).map(m=>" + "+nazevNoty(m)).join("")} ✓`, "good");
  } else {
    if (!nota.stav) nota.stav = "bad";
    const zahrana = jenNazev ? jmenoBezOktavy(midi) : nazevNoty(midi);
    if (volba.mode === "moving" && volba.error === "continue" && !cekamNaOpravu) {
      nota.parPrvni = null;
      index += 1;
      zpetnaVazba(`Zahráno ${zahrana}, správně bylo ${jmenoCile}${Number.isInteger(nota.druhaMidi)?" + "+nazevNoty(nota.druhaMidi):""}. Čti dál.`, "bad");
    } else {
      if (volba.mode === "moving") {
        bezi = false;
        cekamNaOpravu = true;
        pozice = index + (stavSvg?.nastup ?? 3);
      }
      zpetnaVazba(`Zahráno ${zahrana}. Ještě ne, zkus stejnou notu znovu.`, "bad");
    }
  }
  zmenaStatistik();
  if(typeof doplnCasoveNoty==="function")doplnCasoveNoty();
  const konec=typeof pocetKrokuCviceni==="function"?pocetKrokuCviceni():CELKEM;
  if (spravne && volba.mode === "still" && index < konec && typeof zahajPosunKlidu === "function") zahajPosunKlidu();
  else posunNot();
  if (index >= konec) konciCviceni();
}

// Krátké artikulační ukončení patří jen do právě probíhajícího
// hodnocení délek, nikoliv k rozehrání před startem nebo po výsledku.
function dozvukDotykoveKlavesy() {
  if (!jeLekceDelek() || !spusteno || !bezi || hotovo || rucnePozastaveno ||
      rytmusStav?.typ !== "run" || jeMelodieCteni() || jeMelodieJenStisky()) return false;
  return dozvukRytmu((jeLekceDrzeni() ? pocetDobDrzeni() : 1) * 60000 / RYTMUS_TEMPO);
}

function vytvorKlaviaturu() {
  const dvojice=typeof jeLekceDvojic==="function"&&jeLekceDvojic();
  const nezavislost=dvojice&&typeof cviceni!=="undefined"&&Boolean(cviceni[0]?.drzeni);
  const primyDotyk=nezavislost&&("ontouchstart" in window||typeof window.TouchEvent==="function");
  // Drobný resize (např. systémové lišty) nesmí zničit držené klávesy.
  const rozmery=ui.keyboard.__nezavislost;
  if(nezavislost&&rozmery?.serie===cviceni&&rozmery.sirka===ui.keyboard.clientWidth&&
     typeof dotykDvojiceAktivni!=="undefined"&&dotykDvojiceAktivni.size>0&&typeof bezi!=="undefined"&&bezi)return;
  if(nezavislost&&typeof debugCteni==="function")debugCteni("KLAVIATURA OBNOVA",null,null,"šířka="+ui.keyboard.clientWidth+" · "+(primyDotyk?"Touch Events":"Pointer Events"));
  // Při skutečné změně rozměrů nebo režimu staré klávesy zmizí.
  uvolniVsechnyZvuky();
  ui.keyboard.__nezavislost=nezavislost?{serie:cviceni,sirka:ui.keyboard.clientWidth}:null;
  const zacatek = dvojice?48:volba.clef === "treble" ? 60 : 36;
  ui.keyboard.replaceChildren();
  const sirka = ui.keyboard.clientWidth || 660;
  // Na úzkém mobilu sedm bílých kláves; v širokém landscape 14 pro přiměřenou velikost.
  const kompaktni = !dvojice&&jenJednaOktava(sirka, window.innerWidth, window.innerHeight);
  const presnaOktava = dvojice||presnaDotykovaOdpoved(sirka, window.innerWidth, window.innerHeight, volba.clef);
  const konec = zacatek + (kompaktni ? 11 : 23);
  const bileW = sirka / (kompaktni ? 7 : 14);
  let bilyIndex = 0;
  for (let midi = zacatek; midi <= konec; midi += 1) {
    const bila = BILE.has(midi % 12);
    const klavesa = document.createElement("button");
    klavesa.type = "button";
    klavesa.className = `piano-key ${bila ? "white" : "black"}`;
    klavesa.dataset.midi = String(midi);
    klavesa.setAttribute("aria-label", presnaOktava ? `Nota ${nazevNoty(midi)}` : `Nota ${jmenoBezOktavy(midi)} (libovolná oktáva)`);
    const klavesaSirka = bila ? bileW : bileW * .63;
    const left = bila ? bilyIndex * bileW : bilyIndex * bileW - klavesaSirka / 2;
    klavesa.style.width = `${klavesaSirka}px`;
    klavesa.style.left = `${left}px`;
    if (bila) {
      bilyIndex += 1;
      if (midi % 12 === 0) {
        const popis = document.createElement("span");
        popis.className = "piano-label";
        popis.textContent = presnaOktava ? nazevNoty(midi) : "C";
        klavesa.append(popis);
      }
    }
    // Pointerdown = začátek tónu i odpovědi (bez čekání na uvolnění).
    // Pointerup/cancel = konec tónu. Click slouží jako záloha pro
    // klávesnici a starší prohlížeče, nesmí hodnotit druhýkrát.
    const drzeneKlavesy = new Map();
    let odpovezenoPointerem = false;
    const stiskKlavesy = (event) => {
      if (event.pointerType === "mouse" && event.button !== 0) return;
      if (drzeneKlavesy.has(event.pointerId)) return;
      const hlas = vytvorZvukovyHlas(midi, true);
      if(!hlas&&typeof debugZvuk==="function")debugZvuk("BEZ HLASU",null,midi,"pointerdown "+event.pointerId);
      // Každý současně přiložený prst drží svoji klávesu rozsvícenou.
      // Samotné CSS :active v Androidu při akordu zvýrazní jen jednu.
      drzeneKlavesy.set(event.pointerId, hlas);
      klavesa.classList.add("active");
      odpovezenoPointerem = true;
      if(event.type!=="touchstart"){
        try { klavesa.setPointerCapture?.(event.pointerId); }
        catch { /* Starší WebView může pointer capture odmítnout. */ }
      }
      if(dvojice)dotykDvojiceAktivni.add(`dotyk:${event.pointerId}`);
      odpovez(midi, !presnaOktava, `dotyk:${event.pointerId}`, casVstupu(event), event.type==="touchstart"?"touchstart":"pointerdown");
    };
    klavesa.addEventListener("pointerdown",event=>{
      if(primyDotyk&&event.pointerType==="touch")return;
      stiskKlavesy(event);
    });
    const uvolniKlavesu = (event) => {
      if (!drzeneKlavesy.has(event.pointerId)) return;
      // Zachytíme režim před vyhodnocením: poslední nota může právě
      // dokončit sérii, ale její dozvuk musí zůstat stejně přesný.
      const dozvuk = typeof dozvukDotykoveKlavesy === "function" ? dozvukDotykoveKlavesy() : false;
      if (typeof jeLekceDelek === "function" && jeLekceDelek()) odpovezNaDelkuKonec(`dotyk:${event.pointerId}`, casVstupu(event), event.type);
      if(typeof pustDotykSPedalem==="function")pustDotykSPedalem(drzeneKlavesy.get(event.pointerId),dozvuk,event.type);
      else ukonciDrzenyZvuk(drzeneKlavesy.get(event.pointerId), dozvuk);
      if(dvojice){dotykDvojiceAktivni.delete(`dotyk:${event.pointerId}`);if(nezavislost&&typeof debugCteni==="function")debugCteni("DOTYK PUŠTĚN",midi,casVstupu(event),event.type+" "+event.pointerId);if(typeof obnovDrzeniSouhry==="function"){if(nezavislost&&["touchcancel","pointercancel","lostpointercapture"].includes(event.type))obnovDrzeniSouhry(`dotyk:${event.pointerId}`,false);else obnovDrzeniSouhry(`dotyk:${event.pointerId}`);}if(typeof cviceni!=="undefined")cviceni[index]?.souzvukStisky?.delete(`dotyk:${event.pointerId}`);if(typeof cviceni!=="undefined"&&cviceni[index]?.parPrvni?.id===`dotyk:${event.pointerId}`)cviceni[index].parPrvni=null;}
      drzeneKlavesy.delete(event.pointerId);
      if (!drzeneKlavesy.size) klavesa.classList.remove("active");
    };
    const pustPointer=event=>{if(!(primyDotyk&&event.pointerType==="touch"))uvolniKlavesu(event);};
    klavesa.addEventListener("pointerup", pustPointer);
    klavesa.addEventListener("pointercancel", (event) => {
      pustPointer(event);
      odpovezenoPointerem = false;
    });
    klavesa.addEventListener("lostpointercapture", pustPointer);
    if(primyDotyk){
      // Každý prst má vlastní touch.identifier a původní klávesu.
      // Pointer Events pro touch jsou zde vypnuté, aby se stisk nepočítal dvakrát.
      const zpracujDotyky=(event,obsluha)=>{
        if(event.cancelable)event.preventDefault();
        for(const t of Array.from(event.changedTouches||[])){
          if(t.target&&t.target!==klavesa&&!klavesa.contains?.(t.target))continue;
          obsluha({pointerId:"t"+t.identifier,pointerType:"touch",type:event.type,timeStamp:event.timeStamp});
        }
      };
      klavesa.addEventListener("touchstart",event=>zpracujDotyky(event,stiskKlavesy),{passive:false});
      klavesa.addEventListener("touchend",event=>zpracujDotyky(event,uvolniKlavesu),{passive:false});
      klavesa.addEventListener("touchcancel",event=>zpracujDotyky(event,uvolniKlavesu),{passive:false});
      klavesa.addEventListener("contextmenu",event=>event.preventDefault());
    }
    klavesa.addEventListener("click", (event) => {
      if(primyDotyk&&(event?.sourceCapabilities?.firesTouchEvents||event?.pointerType==="touch"))return;
      if (odpovezenoPointerem) {
        odpovezenoPointerem = false;
        return;
      }
      odpovezenoPointerem = false;
      if (typeof jeLekceDelek === "function" && jeLekceDelek()) {
        zpetnaVazba("Pro délku noty klávesu podrž: nestačí krátké klepnutí.");
        return;
      }
      zahrajZvukNoty(midi);
      odpovez(midi, !presnaOktava);
    });
    ui.keyboard.append(klavesa);
  }
  ui.keyboard.style.minWidth = "0";
  pripravVzorkyKlaviatury(zacatek, konec);
}

function vytvorNazvy() {
  ui.names.replaceChildren();
  for (const jmeno of PRIROZENE) {
    const tlacitko = document.createElement("button");
    tlacitko.className = "name-key";
    tlacitko.type = "button";
    tlacitko.textContent = jmeno;
    const midi = PRAHA_NOT[volba.clef === "both" ? "treble" : volba.clef].find((n) => jmenoBezOktavy(n) === jmeno);
    if (midi !== undefined) tlacitko.addEventListener("click", () => {
      zahrajZvukNoty(midi);
      odpovez(midi, true);
    });
    ui.names.append(tlacitko);
  }
}

function prepniOdpoved() {
  if(typeof aktualizujVolnyPedal==="function"){if(!lzeVolnyPedal()&&volnyPedal)nastavVolnyPedal(false);else aktualizujVolnyPedal();}
  const kviz=typeof jeHarmonickyKviz==="function"&&jeHarmonickyKviz();
  const bylKviz=ui.shell?.classList?.contains?.("harmony-quiz-mode");
  ui.shell?.classList?.toggle?.("harmony-quiz-mode",kviz);
  if(kviz){
    ui.keyboard.hidden=true;ui.names.hidden=false;
    ui.inputTitle.textContent="Vyber odpověď";ui.inputHint.textContent="Hodnotí se první odpověď. Bez časového tlaku.";
    ui.names.replaceChildren();
    for(const n of moznostiHarmonickehoKvizu(LEKCE[vybranaLekce].krok)){
      const b=document.createElement("button");b.type="button";b.className="name-key";b.textContent=n;
      b.addEventListener("click",()=>odpovezHarmonickyKviz(n));ui.names.append(b);
    }
    return;
  }
  if(bylKviz)vytvorNazvy();
  const rytmus = typeof jeRytmickaLekce === "function" && jeRytmickaLekce();
  const klaviatura = rytmus || volba.answer === "keyboard";
  ui.keyboard.hidden = !klaviatura;
  ui.names.hidden = klaviatura;
  ui.inputTitle.textContent = klaviatura ? "Klaviatura" : "Názvy not";
  if(typeof jeLekceDvojic==="function"&&jeLekceDvojic()){ui.inputHint.textContent="Levá C3–H3 · pravá C4–H4 · dotyk nebo MIDI";return;}
  const presnaOktava = presnaDotykovaOdpoved(ui.keyboard.clientWidth || 660, window.innerWidth, window.innerHeight, volba.clef);
  ui.inputHint.textContent = rytmus ? (typeof jeLekceDelek === "function" && jeLekceDelek()
    ? "Drž libovolnou klávesu jednu nebo dvě doby. Hodnotí se stisk i uvolnění, ne výška tónu."
    : "Zahraj libovolnou klávesu do rytmu. Hodnotíme přesný okamžik, ne výšku noty.") : klaviatura
    ? (presnaOktava ? "Dotyk: na široké klaviatuře musí sedět i oktáva. MIDI ji kontroluje vždy." : "Dotyk: platí název noty bez ohledu na oktávu. MIDI kontroluje přesnou výšku.")
    : "Vyber C, D, E, F, G, A nebo H. V tomto režimu nezáleží na oktávě.";
}

function vyberTlacitko(typ, hodnota) {
  document.querySelectorAll(`button[data-${typ}]`).forEach((b) => b.setAttribute("aria-pressed", String(b.dataset[typ] === hodnota)));
}

function zmenNastaveni(typ, hodnota) {
  if(typeof jeLekceDvojic==="function"&&jeLekceDvojic()&&["mode","answer","clef"].includes(typ))return;
  if(typ==="mode"&&hodnota==="bars"&&akademieAktivni)return;
  if(typeof jeKontextoveCteni==="function"&&jeKontextoveCteni()&&((typ==="mode"&&hodnota!=="still")||(typ==="answer"&&hodnota!=="keyboard")))return;
  volba[typ] = hodnota;
  vyberTlacitko(typ, hodnota);
  if (typ === "answer") { prepniOdpoved(); aktualizujShrnutiNastaveni(); return; }
  if (typ === "error") { if(!akademieAktivni)volnaNastaveni.error=hodnota; aktualizujShrnutiNastaveni(); return; }
  if (typ === "clef") { vytvorKlaviaturu(); vytvorNazvy(); prepniOdpoved(); }
  pripravCviceni();
  aktualizujShrnutiNastaveni();
}

function cilOtoceni(sirka, vyska) {
  return sirka > vyska ? "portrait" : "landscape";
}

function aktualizujTlacitkoOtoceni() {
  const cil = cilOtoceni(window.innerWidth, window.innerHeight);
  const popisek = cil === "landscape" ? "Na šířku" : "Na výšku";
  ui.rotateLabel.textContent = popisek;
  ui.rotate.disabled=false;
  ui.rotate.setAttribute("aria-label", `Otočit zobrazení ${cil === "landscape" ? "na šířku" : "na výšku"}`);
  ui.rotate.title = `Zkusit otočit zobrazení ${cil === "landscape" ? "na šířku" : "na výšku"}`;
}

function jeMobilniPwaNeboNahled() {
  const dotyk = window.matchMedia?.("(pointer: coarse)")?.matches ?? false;
  const aplikace = window.matchMedia?.("(display-mode: standalone)")?.matches
    || window.matchMedia?.("(display-mode: fullscreen)")?.matches
    || navigator.standalone === true;
  const mistniNahled = location.hostname === "localhost" || location.hostname === "127.0.0.1";
  return dotyk && (aplikace || mistniNahled) && window.innerHeight >= window.innerWidth;
}

function pripravFullscreenPwa() {
  // Manifest fullscreen řeší nové instalace bez jediného klepnutí.
  // Starší nainstalovaná standalone PWA může ponechat starý režim:
  // Fullscreen API smíme vyvolat až při skutečném dotyku uživatele.
  if (!jeMobilniPwaNeboNahled() || !document.documentElement.requestFullscreen) return false;
  document.addEventListener("pointerdown", (event) => {
    if (document.fullscreenElement || window.matchMedia?.("(display-mode: fullscreen)")?.matches) return;
    // Tlačítko orientace si fullscreen vyžádá samo; nepředbíháme ho.
    if (event.target?.closest?.("#rotateButton")) return;
    try {
      const pokus = document.documentElement.requestFullscreen();
      if (pokus?.catch) void pokus.catch(() => {});
    } catch { /* Prohlížeč může vstup do fullscreen odmítnout. */ }
  }, {capture: true, once: true});
  return true;
}

async function nastavOrientaci(orientace, zTlacitka = false) {
  let novyFullscreen = false,uspech=false;
  const omezCekani=p=>{
    if(typeof setTimeout!=="function")return p;
    let t;return Promise.race([Promise.resolve(p),new Promise((_,reject)=>{t=setTimeout(()=>reject(Error("Časový limit orientace")),1200);})]).finally(()=>clearTimeout(t));
  };
  const cilSplnen=()=>Number(window.innerWidth)>0&&Number(window.innerHeight)>0&&(orientace==="landscape"?window.innerWidth>window.innerHeight:window.innerHeight>=window.innerWidth);
  if (zTlacitka && bezi && !(typeof jeLekceDvojic==="function"&&jeLekceDvojic())) pauza();
  try {
    if (!screen.orientation?.lock || !screen.orientation?.unlock) throw new Error("Prohlížeč otočení neumožňuje.");
    if (orientace === "auto") {
      screen.orientation.unlock();
      if (fullscreenKvuliOtoceni && document.fullscreenElement && document.exitFullscreen) {
        await omezCekani(document.exitFullscreen());
        fullscreenKvuliOtoceni = false;
      }
    } else {
      // V běžném Chromu může zámek orientace fungovat až na celé obrazovce.
      // Instalovaná PWA s manifestovým fullscreen už celou obrazovku má:
      // opakovaný requestFullscreen by vyvolal dlouhou systémovou hlášku.
      if (zTlacitka && !document.fullscreenElement
        && !window.matchMedia?.("(display-mode: fullscreen)")?.matches
        && document.documentElement.requestFullscreen) {
        try {
          await omezCekani(document.documentElement.requestFullscreen());
          novyFullscreen = true;
          fullscreenKvuliOtoceni = true;
        } catch { /* Někdy se zamknutí podaří i bez fullscreen režimu. */ }
      }
      await omezCekani(screen.orientation.lock(orientace));
    }
    uspech=true;
    volba.orientation = orientace;
    vyberTlacitko("orientation", orientace);
    // Otočení je viditelné samo. Nezakrývej jím hodnocení rozhraní cvičení.
    if (orientace === "auto") zpetnaVazba("Automatická orientace je zapnutá.", "good");
    else if(zTlacitka&&orientace==="landscape"&&typeof jeLekceDvojic==="function"&&jeLekceDvojic()&&bezi)zpetnaVazba(typeof jeLekceTrojic==="function"&&jeLekceTrojic()?"Obě ruce mají více místa. Zahraj tři tóny současně.":"Obě ruce mají více místa. Zahraj dva tóny současně.");
  } catch {
    if(orientace!=="auto"&&Number(window.innerWidth)>0&&Number(window.innerHeight)>0&&typeof setTimeout==="function"){
      for(let i=0;i<8&&!cilSplnen();i++)await new Promise(r=>setTimeout(r,100));
    }
    uspech=orientace!=="auto"&&cilSplnen();
    if (!uspech&&novyFullscreen && document.fullscreenElement && document.exitFullscreen) {
      try { await omezCekani(document.exitFullscreen()); } catch { /* Vracíme se do původního stavu, pokud to jde. */ }
      fullscreenKvuliOtoceni = false;
    }
    volba.orientation = "auto";
    vyberTlacitko("orientation", "auto");
    if(!uspech)zpetnaVazba("Telefon otočení tlačítkem nepovolil. Zkus ho otočit ručně.", "bad");
  } finally {
    aktualizujTlacitkoOtoceni();
    requestAnimationFrame(() => {
      vykresliOsnovu();
      vytvorKlaviaturu();
      prepniOdpoved();
      if (ui.shell.classList.contains("focus")) window.scrollTo(0, 0);
    });
  }
  return uspech;
}

function obarviMidiKlavesu(midi, stisknuta) {
  const klavesa = ui.keyboard.querySelector(`[data-midi="${midi}"]`);
  if (klavesa) klavesa.classList.toggle("active", stisknuta);
}

function prijmiMidi(event) {
  if(typeof midiPocetZprav!=="undefined"){midiPocetZprav++;midiPosledniZprava=Date.now();}
  if(typeof midiZapisnikPrijmi==="function"&&midiZapisnikPrijmi(event))return;
  const zprava = event.data;
  if (zprava.length < 3) return;
  const typ = zprava[0] & 0xf0;
  const kanal = zprava[0] & 0x0f;
  const cislo = zprava[1];
  const rychlost = zprava[2];
  const identifikator = `${kanal}:${cislo}`;
  if (typ === 0x90 && rychlost > 0) {
    if (midiAktivni.has(identifikator)) {if(typeof debugCteni==="function")debugCteni("DUPLICITA",cislo,casVstupu(event),identifikator);return;}
    midiAktivni.add(identifikator);
    if(typeof aktualniObrazovka!=="undefined"&&aktualniObrazovka==="intro"){uvodZakladu?.midi?.(cislo);return;}
    if(typeof aktualniObrazovka!=="undefined"&&aktualniObrazovka==="scales"&&ui.scalesPanel?.firstElementChild?.prijmiMidiStudovny){ui.scalesPanel.firstElementChild.prijmiMidiStudovny(cislo);return;}
    obarviMidiKlavesu(cislo, true);
    odpovez(cislo, false, `midi:${identifikator}`, casVstupu(event), "MIDI note-on");
  } else if (typ === 0x80 || (typ === 0x90 && rychlost === 0)) {
    if(typeof aktualniObrazovka!=="undefined"&&aktualniObrazovka==="intro"){midiAktivni.delete(identifikator);return;}
    if(typeof aktualniObrazovka!=="undefined"&&aktualniObrazovka==="scales"&&ui.scalesPanel?.firstElementChild?.classList?.contains("song-study")){midiAktivni.delete(identifikator);return;}
    if(typeof cviceni!=="undefined"&&cviceni[index]?.parPrvni?.id===identifikator)cviceni[index].parPrvni=null;
    if (typeof jeLekceDelek === "function" && jeLekceDelek()) odpovezNaDelkuKonec(`midi:${identifikator}`, casVstupu(event), "MIDI note-off");
    midiAktivni.delete(identifikator);
    if(typeof obnovDrzeniSouhry==="function")obnovDrzeniSouhry(`midi:${identifikator}`);
    if(typeof cviceni!=="undefined"&&typeof index!=="undefined")cviceni[index]?.souzvukStisky?.delete(`midi:${identifikator}`);
    if(typeof debugCteni==="function")debugCteni("MIDI OFF",cislo,casVstupu(event),identifikator);
    const drziJinyKanal = [...midiAktivni].some((id) => id.endsWith(`:${cislo}`));
    if (!drziJinyKanal) obarviMidiKlavesu(cislo, false);
  }
}

async function obnovMidi(vynutit=false) {
  if (!midiPristup) return;
  if (midiObnova) {
    if(vynutit){await midiObnova;return obnovMidi(true);}
    midiObnovaZnovu = true; return midiObnova;
  }
  // open() vyvolává statechange: další pokus nesmí současně měnit vstup.
  midiObnova = Promise.resolve().then(async () => {
    do {
      midiObnovaZnovu = false;
      await obnovMidiJednou(vynutit);
      vynutit=false;
    } while (midiObnovaZnovu);
  }).finally(() => { midiObnova = null; });
  return midiObnova;
}

function obnovNabidkuSkladeb(){
  if(typeof aktualniObrazovka==="undefined"||typeof vetevAkademie==="undefined"||vetevAkademie!=="songs")return;
  if(aktualniObrazovka==="academy")vykresliSeznamLekci();
  else if(aktualniObrazovka==="scales"){const box=ui.scalesPanel?.firstElementChild;if(box?.classList?.contains("song-study")&&!box.classList.contains("song-touch")&&!midiVstup)zobrazObrazovku("academy");}
}
async function obnovMidiJednou(vynutit=false) {
  if (!midiPristup) return;
  const vstupy = [...midiPristup.inputs.values()].filter((v) => v.state !== "disconnected");
  if (!vstupy.length) {
    if (midiVstup) midiVstup.removeEventListener("midimessage", prijmiMidi);
    midiVstup = null;
    if(typeof midiZvukHlasy!=="undefined"){for(const h of [...midiZvukHlasy.values()])ukonciMidiZvuk(h);}
    if(typeof aktualizujVystupZvuku==="function")aktualizujVystupZvuku();
    if(typeof obnovDrzeniSouhry==="function")obnovDrzeniSouhry(null,false);
    midiAktivni.clear();
    ui.shell.classList.remove("midi-ready");
    if(typeof zmenaProfiluUcitel==="function")zmenaProfiluUcitel();
    ui.midiStatus.textContent = "Piano nenalezeno. Zkontroluj USB kabel.";
    if(typeof obnovNabidkuSkladeb==="function")obnovNabidkuSkladeb();
    requestAnimationFrame(vykresliOsnovu);
    return;
  }
  const vstup = vstupy.find(v=>v===midiVstup)||vstupy[0];
  if (!vynutit && midiVstup === vstup && midiVstup.connection === "open") return;
  if (midiVstup) midiVstup.removeEventListener("midimessage", prijmiMidi);
  midiVstup = null;
  if(typeof obnovDrzeniSouhry==="function")obnovDrzeniSouhry(null,false);
  midiAktivni.clear();
  ui.shell.classList.remove("midi-ready");
  try {
    if(vynutit&&vstup.connection==="open"){if(typeof zapisDebug==="function")zapisDebug("MIDI OBNOVA","Ruční zavření a nové otevření vstupu");await vstup.close();}
    await vstup.open();
    if(vstup.state === "disconnected") { midiObnovaZnovu = true; return; }
    midiVstup = vstup;
    midiVstup.addEventListener("midimessage", prijmiMidi);
    if(typeof aktualizujVystupZvuku==="function")aktualizujVystupZvuku();
    ui.midiStatus.textContent = `Připojeno: ${vstup.name || "USB MIDI"}`;
    ui.midi.textContent = "Znovu hledat";
    ui.shell.classList.add("midi-ready");
    if(typeof obnovNabidkuSkladeb==="function")obnovNabidkuSkladeb();
    zpetnaVazba("Kurzweil je připraven! 🎹 Můžeš hrát na skutečném pianu.", "good");
    if(typeof zmenaProfiluUcitel==="function")zmenaProfiluUcitel();
    requestAnimationFrame(vykresliOsnovu);
  } catch (chyba) {
    ui.midiStatus.textContent = `Nelze otevřít MIDI: ${chyba.message || chyba}`;
    if(typeof zmenaProfiluUcitel==="function")zmenaProfiluUcitel();
    midiObnovaZnovu = false;
  }
}

async function pripojMidi() {
  if (!window.isSecureContext || typeof navigator.requestMIDIAccess !== "function") {
    ui.midiStatus.textContent = "Web MIDI není v tomto prohlížeči dostupné. Zkus Chrome na Androidu.";
    return;
  }
  if(ui.midi.disabled) return;
  ui.midi.disabled = true;
  ui.midi.textContent = "Připojuji…";
  try {
    if (!midiPristup) {
      midiPristup = await navigator.requestMIDIAccess({sysex: false});
      midiPristup.addEventListener("statechange", (event) => { if (!event.port || event.port.type === "input"){if(typeof zapisDebug==="function")zapisDebug("MIDI STAV",`${event.port?.name||"USB"} · ${event.port?.state||"—"} / ${event.port?.connection||"—"}`);void obnovMidi();} });
    }
    await obnovMidi(true);
    if(typeof aktualizujVystupZvuku==="function")aktualizujVystupZvuku();
  } catch (chyba) {
    ui.midiStatus.textContent = `Nepřipojeno: ${chyba.name || chyba.message || "chyba"}. Zkontroluj oprávnění MIDI.`;
  } finally {
    ui.midi.disabled = false;
    if (ui.midi.textContent === "Připojuji…") ui.midi.textContent = "Znovu hledat";
  }
}

function jeLandscapeSoustredeni() {
  return ui.shell.classList.contains("focus") && window.innerWidth >= 560 && window.innerWidth > window.innerHeight && window.innerHeight <= 650;
}

function nastavPanelSoustredeni(otevrit, obnovitHru = true) {
  // Stejné tlačítko Zavřít obsluhuje i samostatnou studovnu.
  // Při běžném resize (obnovitHru=false) její překryv spravuje sama studovna.
  if(typeof aktualniObrazovka!=="undefined"&&aktualniObrazovka==="scales"){
    if(!otevrit&&obnovitHru)ui.scalesPanel?.firstElementChild?.zavriMenuStupnic?.();
    return;
  }
  const zobrazit = otevrit && jeLandscapeSoustredeni();
  const byloOtevreno = ui.shell.classList.contains("controls-open");
  if (zobrazit && !byloOtevreno && bezi && volba.mode === "moving") {
    // Otevření ovládání nezpůsobí zmeškané noty, hra se bezpečně zastaví.
    pauza();
    panelPozastavilHru = true;
  }
  if (!zobrazit && panelPozastavilHru) {
    // Zavření panelu vrátí pohyb pouze tehdy, když jej pozastavil sám panel.
    if (obnovitHru && rucnePozastaveno && spusteno && !hotovo && !cekamNaOpravu) pauza();
    panelPozastavilHru = false;
  }
  if (zobrazit) {
    // Dlouhé názvy zůstávají přístupné čtečkám; v úzké liště použijeme
    // stručné viditelné popisky, které se nebudou scvrkávat.
    ui.start.dataset.panelText = hotovo ? "↻ Znovu" : lekceRezim === "exam" ? "▶ Zkouška" : "▶ Začít";
    ui.pause.dataset.panelText = ui.pause.textContent === "Pokračovat" ? "▶ Pokračovat" : "Ⅱ Pauza";
  }
  ui.shell.classList.toggle("controls-open", zobrazit);
  ui.scoreControlsButton.setAttribute("aria-expanded", String(zobrazit));
  ui.scoreControlsButton.setAttribute("aria-label", zobrazit ? "Skrýt ovládání a pokračovat" : "Zobrazit ovládání cvičení");
}

function nastavSoustredeni(aktivni) {
  nastavPanelSoustredeni(false, false);
  ui.shell.classList.toggle("focus", aktivni);
  ui.focus.setAttribute("aria-pressed", String(aktivni));
  ui.focus.title = aktivni ? "Zobrazit celé ovládání" : "Soustředěný režim";
  ui.focus.innerHTML = aktivni ? "⊟ <span class=\"focus-label\">Zpět</span>" : "⛶ <span class=\"focus-label\">Soustředění</span>";
  prelozTempo();
  rozmistniRytmickaTlacitka();
  if (aktivni && jeKompaktniDisplej(window.innerWidth, window.innerHeight)) window.scrollTo(0, 0);
  requestAnimationFrame(() => {
    vykresliOsnovu();
    vytvorKlaviaturu();
    prepniOdpoved();
  });
}

function rozmistniRytmickaTlacitka() {
  // Schválený návrh A: v mobilním landscape patří tlačítka vedle čtyř dob.
  // Stejné DOM prvky se při návratu na výšku vrátí pod noty; klaviatura se nemění.
  const vRadku = jeRytmickaLekce()
    && ui.shell.classList.contains("focus")
    && window.innerWidth >= 560
    && window.innerWidth > window.innerHeight
    && window.innerHeight <= 650;
  // Závěrečná melodie nemá kolečka dob; ovládání sdílí horní lištu.
  if(vRadku && typeof jeKlidZaveru==="function" && jeKlidZaveru()){
    const hlavicka=document.getElementById("finalBarStatus");
    if(hlavicka){if(ui.rhythmActions.parentElement!==hlavicka)hlavicka.append(ui.rhythmActions);return;}
  }
  const cil = vRadku ? ui.rhythmControlsRow : ui.practiceArea;
  if (ui.rhythmActions.parentElement !== cil) cil.append(ui.rhythmActions);
}

function prelozTempo() {
  // Na krátké landscape obrazovce patří rychlost do horní lišty.
  // Díky tomu zůstane maximum místa pro osnovu nad celou klaviaturou.
  const naSirku = jeLandscapeSoustredeni();
  const cil = naSirku ? ui.topActions : ui.practiceHeadingRight;
  if (ui.quickTempo.parentElement !== cil) {
    if (naSirku) cil.prepend(ui.quickTempo);
    else cil.append(ui.quickTempo);
  }
  const cilOvladani = naSirku ? ui.topActions : ui.practiceArea;
  if (ui.playActions.parentElement !== cilOvladani) {
    if (naSirku) cilOvladani.prepend(ui.playActions);
    else cilOvladani.append(ui.playActions);
  }
}

function nastavTempo(tempo, ulozit=true) {
  const minimum=akademieAktivni?20:5;
  volba.tempo = omezTempo(tempo,minimum);
  ui.tempo.min=String(minimum);
  ui.tempo.value = String(volba.tempo);
  ui.tempoValue.textContent = String(volba.tempo);
  ui.quickTempoValue.textContent = String(volba.tempo);
  ui.academyTempoValue.textContent = String(volba.tempo);
  ui.tempoMinus.disabled = volba.tempo <= (typeof akademieAktivni!=="undefined"&&akademieAktivni?20:5);
  ui.tempoPlus.disabled = volba.tempo >= 140;
  ui.settingsTempoMinus.disabled = volba.tempo <= (typeof akademieAktivni!=="undefined"&&akademieAktivni?20:5);
  ui.settingsTempoPlus.disabled = volba.tempo >= 140;
  ui.academyTempoMinus.disabled = volba.tempo <= (typeof akademieAktivni!=="undefined"&&akademieAktivni?20:5);
  ui.academyTempoPlus.disabled = volba.tempo >= 140;
  if (akademieAktivni && ulozit) {
    akademieVolby.tempo = volba.tempo;
    ulozVolbyAkademie();
  }
  if (ui.freeTempoValue) aktualizujShrnutiNastaveni();
}

function nastavNahled(pocet) {
  volba.preview = Math.max(1, Math.min(4, Math.round(pocet)));
  ui.preview.value = String(volba.preview);
  ui.previewValue.textContent = String(volba.preview);
  vykresliOsnovu();
}

// Navigace je pouze prezentační vrstva. Lekce, MIDI, generátor a
// localStorage zůstávají stejné jako před rozdělením dlouhé stránky.
const OBRAZOVKY = ["home", "academy", "lesson", "free", "play", "progress", "intro", "welcome", "stats", "scales", "composer"];
const NAZVY_OBRAZOVEK = {
  home: "", academy: "🎓 Akademie", lesson: "🎓 Tvoje lekce", intro: "🎹 Lekce 0", welcome: "Vítej",
  free: "🎹 Volný trénink", play: "🎼 Cvičení", progress: "📊 Můj pokrok", stats: "📈 Statistiky", scales: "♫ Stupnice", composer:"♫ Tvorba skladeb",
};

function pripravRozlozeni() {
  ui.settingsTrainingHost.append(ui.academySettings, ui.freeSetup);
  if(ui.settingsProgressReset)ui.settingsTrainingHost.append(ui.settingsProgressReset);
  ui.settingsMidiHost.append(ui.midiStrip);
  for (const uzel of [ui.academySettings, ui.freeSetup, ui.midiStrip]) uzel.classList.remove("config-staging");
}

function aktualizujShrnutiNastaveni() {
  const rezim = volba.mode === "moving" ? `Pohyb · ${volba.tempo} not/min` : volba.mode==="bars"?"Pevné takty · bez časového tlaku":"Klid · bez časového tlaku";
  const odpoved = volba.answer === "keyboard" ? "Klaviatura" : "Názvy not";
  ui.lessonSettingsSummary.textContent = typeof jeCasovanaSouhra==="function"&&jeCasovanaSouhra()?`Metronom · ${tempoSouhry()} BPM · obě ruce`:typeof ucitelRidiCteni==="function"&&ucitelRidiCteni()
    ? (typeof vlastniCteni==="function"&&vlastniCteni()?(vlastniCteni().mode==="still"?"Vlastní · Klid":"Vlastní · "+vlastniCteni().tempo+" not/min"):planCteniUcitel().mode==="still"?"Učitel · Klid":"Učitel · "+planCteniUcitel().tempo+" not/min")
    : typeof jeRytmickaLekce === "function" && jeRytmickaLekce()
    ? `Pravidelná doba · ${tempoRytmuProLekci()} dob/min · klaviatura` : typeof jeHarmonickyKviz==="function"&&jeHarmonickyKviz()?"Kvíz · výběr odpovědi · bez časového tlaku":`${rezim} · ${odpoved}`;
  const klic = volba.clef === "treble" ? "𝄞 Houslový klíč" : volba.clef === "bass" ? "𝄢 Basový klíč" : typeof volnyPar==="function"&&volnyPar()?"𝄞 + 𝄢 Obě ruce":"𝄞 + 𝄢 Střídání klíčů";
  ui.freeClefValue.textContent = klic;
  ui.freeModeValue.textContent = rezim;
  ui.freeAnswerValue.textContent = odpoved;
  ui.freeTempoValue.textContent = String(volba.tempo);
  ui.freeTempoMinus.disabled = volba.tempo <= (typeof akademieAktivni!=="undefined"&&akademieAktivni?20:5);
  ui.freeTempoPlus.disabled = volba.tempo >= 140;
  ui.freeTempoControl.hidden = volba.mode !== "moving";
  if(typeof document!=="undefined"){const ch=document.getElementById("freeErrorControl");if(ch)ch.hidden=volba.mode!=="moving";}
  if(typeof volneVolby!=="undefined"){
    const d=document.getElementById("freeLengthValue"),r=document.getElementById("freeRangeValue"),b=document.getElementById("freeBothHands");
    if(d)d.textContent=volneVolby.minuty?volneVolby.minuty+" min":"20 kroků";
    if(r)r.textContent=({auto:"Výchozí",low:"Spodek",middle:"Střed",high:"Vrch",all:"Celý rozsah"})[volneVolby.rozsah];
    if(b){b.disabled=ucitelProfil()!=="midi";b.setAttribute("aria-pressed",String(volnyPar()));}
    document.querySelectorAll("button[data-clef=both]").forEach(b=>b.setAttribute("aria-pressed",String(volba.clef==="both"&&!volnyPar())));
    document.querySelectorAll("button[data-free-range]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.freeRange===volneVolby.rozsah)));
    document.querySelectorAll("button[data-free-length]").forEach(b=>b.setAttribute("aria-pressed",String(Number(b.dataset.freeLength)===volneVolby.minuty)));
  }
}

const VOLNA_POLE = {clef: "freeClef", mode: "freeMode", answer: "freeAnswer",range:"freeRange",length:"freeLength"};
function jeLandscapeVolnyTrenink() {
  return window.innerWidth >= 600 && window.innerWidth > window.innerHeight;
}

function prepnoutVolnePole(jmeno) {
  if (!(jmeno in VOLNA_POLE)) return;
  // V landscape se pravý editor nikdy nezavírá kliknutím na již vybranou položku.
  // Na výšku zůstává původní rozbalování včetně možnosti sbalit řádek.
  const otevrit = jeLandscapeVolnyTrenink() || document.getElementById(`${VOLNA_POLE[jmeno]}Options`).hidden;
  for (const [klic, zaklad] of Object.entries(VOLNA_POLE)) {
    const obsah = document.getElementById(`${zaklad}Options`);
    const tlacitko = document.getElementById(`${zaklad}Toggle`);
    obsah.hidden = !(klic === jmeno && otevrit);
    tlacitko.setAttribute("aria-expanded", String(!obsah.hidden));
  }
}

function zajistiVolnePole() {
  if (!jeLandscapeVolnyTrenink()) return;
  if (Object.values(VOLNA_POLE).every((zaklad) => document.getElementById(`${zaklad}Options`).hidden)) {
    prepnoutVolnePole("clef");
  }
}

function zavriVolnaPole() {
  for (const zaklad of Object.values(VOLNA_POLE)) {
    document.getElementById(`${zaklad}Options`).hidden = true;
    document.getElementById(`${zaklad}Toggle`).setAttribute("aria-expanded", "false");
  }
}

function ukazOrientaciStatus(zprava) {
  if (!ui.orientationToast) return;
  ui.orientationToast.textContent = zprava;
  ui.orientationToast.hidden = false;
  if (orientationToastCasovac !== null) clearTimeout(orientationToastCasovac);
  orientationToastCasovac = setTimeout(() => { ui.orientationToast.hidden = true; orientationToastCasovac = null; }, 3200);
}

function lekceProPokracovani() {
  const posledni = navigaceAkademie.posledni;
  if (posledni !== null && lekceOdemcena(posledni)) return posledni;
  const prvniNedokoncena = postupAkademie.zkousky.findIndex((n,i) => n < 2 && !LEKCE[i]?.nepovinna);
  return prvniNedokoncena >= 0 ? prvniNedokoncena : LEKCE.length - 1;
}

let uvodZakladu=null;
function zakladyPovinne() {
  if(typeof debugVsechnyLekce!=="undefined"&&debugVsechnyLekce)return false;
  return typeof LubaZaklady!=="undefined"
    && !LubaZaklady.nacti(localStorage).hotovo && !postupAkademie.zkousky.some(n=>n>0);
}
function otevriZaklady() {
  if(typeof LubaZaklady==="undefined"||!ui.introPanel)return;
  if(!uvodZakladu)uvodZakladu=LubaZaklady.vytvor(ui.introPanel,localStorage,zahrajZvukNoty,()=>{
    prepniVyuku("academy");vyberLekci(domaciCil());
  });
  zobrazObrazovku("intro");
  uvodZakladu.aktualizuj();
}
function dostupnaVyukaHotova(){
  return LEKCE.every((l,i)=>l.pripravujeme||l.nepovinna||postupAkademie.zkousky[i]===2);
}
function domaciCil(){
  const prvni = LEKCE.findIndex((l,i)=>!l.pripravujeme && !l.nepovinna && postupAkademie.zkousky[i]<2 && lekceOdemcena(i));
  if(prvni>=0)return prvni;
  for(let i=LEKCE.length-1;i>=0;i--)if(!LEKCE[i].pripravujeme&&!LEKCE[i].nepovinna&&postupAkademie.zkousky[i]===2&&lekceOdemcena(i))return i;
  return lekceProPokracovani();
}
function maDosavadniVyuku(){
  return postupAkademie.zkousky.some(n=>n>0)||!!ucitelData&&Object.values(ucitelData.profily).some(p=>Object.values(p.lekce).some(a=>a.length>0));
}
let krokPruvodce=0;
function vykresliPruvodce(){
  const p=LubaZaklady.PRUVODCE[krokPruvodce];
  document.getElementById("welcomeStep").textContent=`${krokPruvodce+1} / ${LubaZaklady.PRUVODCE.length}`;
  document.getElementById("welcomeTitle").textContent=p.nadpis;
  document.getElementById("welcomeText").textContent=p.text;
  document.getElementById("welcomePrevious").disabled=krokPruvodce===0;
  document.getElementById("welcomeNext").textContent=krokPruvodce===LubaZaklady.PRUVODCE.length-1?"Hotovo ✓":"Další →";
}
function otevriPruvodce(){
  if(!ui.welcomePanel||typeof LubaZaklady==="undefined")return;
  krokPruvodce=0;zobrazObrazovku("welcome");vykresliPruvodce();
}
function ukonciPruvodce(){
  LubaZaklady.ulozPruvodce(localStorage);
  zobrazObrazovku("home");
}
function vykresliDomov() {
  const cislo = typeof domaciCil==="function"?domaciCil():lekceProPokracovani();
  const zvolena = LEKCE[cislo] || LEKCE[0];
  ui.homeRecentTitle.textContent = `Lekce ${typeof cisloAkademie==="function"?cisloAkademie(cislo):cislo+1}: ${zvolena.nazev}`;
  ui.homeRecentAdvice.textContent = zvolena.rada;
  ui.homeRecentMeta.textContent = postupAkademie.zkousky[cislo] === 2
    ? "✓ Zvládnuto"
    : zvolena.typ==="theory"?"K prostudování":"K procvičení";
  const hotovych = postupAkademie.zkousky.filter((n,i) => n === 2 && !LEKCE[i]?.nepovinna).length;
  ui.homeAcademyProgress.textContent = `${hotovych} / ${LEKCE.filter(l=>!l.nepovinna).length} ${LEKCE.some(l=>l.nepovinna)?"hlavních":"lekcí"}`;
  if(typeof zakladyPovinne==="function"&&zakladyPovinne()){
    ui.homeRecentTitle.textContent="Lekce 0: Moje první setkání s notami";
    ui.homeRecentAdvice.textContent="Nejdřív se seznámíme s klaviaturou, oktávami a notovou osnovou. Všechno si vyzkoušíš.";
    ui.homeRecentMeta.textContent="Úplné základy";
  }
  if(typeof LubaZaklady!=="undefined"){
    const p=LubaZaklady.nacti(localStorage),tlacitko=document.getElementById("homeContinue");
    const maPokusy=maDosavadniVyuku();
    const nav=navigaceAkademie.posledni;
    const dokoncena=nav!==null&&postupAkademie.zkousky[nav]===2&&cislo!==nav;
    if(tlacitko)tlacitko.textContent=LubaZaklady.textZacatku(p,maPokusy,dokoncena);
    if(typeof dostupnaVyukaHotova==="function"&&dostupnaVyukaHotova()){
      ui.homeRecentTitle.textContent="Hlavní výuka zvládnutá!";ui.homeRecentAdvice.textContent="Další lekce připravujeme. Můžeš využít Volný trénink nebo si zopakovat libovolnou lekci.";ui.homeRecentMeta.textContent="✓ Hlavní výuka dokončena";if(tlacitko)tlacitko.textContent="Otevřít Akademii";
    }
  }
}

function vykresliPokrok() {
  const hotovych = postupAkademie.zkousky.filter((n,i) => n === 2 && !LEKCE[i]?.nepovinna).length;
  const procento = LEKCE.length ? Math.min(100, Math.round(hotovych / LEKCE.filter(l=>!l.nepovinna).length * 100)) : 0;
  const serii = zaznamyTrenera.lekce.reduce((soucet, zaznam) => soucet + zaznam.pocet, 0);
  let rekord = null;
  try {
    const data = JSON.parse(localStorage.getItem("lubapiano-postup-01") || "{}");
    if (Number.isFinite(data.best) && data.best >= 0 && data.best <= 100) rekord = data.best;
  } catch { /* Historické výsledky se nemění ani při poškozené cache. */ }
  ui.progressOverview.replaceChildren();
  for (const [index, [cislo, popis]] of [[`${hotovych} / ${LEKCE.filter(l=>!l.nepovinna).length}`, LEKCE.some(l=>l.nepovinna)?"Zvládnuté hlavní lekce":"Zvládnuté lekce"], [String(serii), "Série s trenérem"], [rekord === null ? "—" : `${rekord} %`, "Osobní rekord"]].entries()) {
    const polozka = document.createElement("div");
    const hodnota = document.createElement("strong");
    const popisek = document.createElement("span");
    hodnota.textContent = cislo;
    popisek.textContent = popis;
    polozka.append(hodnota, popisek);
    if (index === 0) {
      // Kruh ukazuje skutečný podíl zvládnutých existujících lekcí.
      // Jakmile přibudou další kapitoly, název se změní na celou Akademii.
      polozka.className = "progress-completion";
      polozka.style.setProperty("--progress-percent", `${procento}%`);
      const symbol = document.createElement("span");
      symbol.className = "progress-ring-icon";
      symbol.textContent = "𝄞";
      symbol.setAttribute("aria-hidden", "true");
      const kapitola = document.createElement("span");
      kapitola.className = "progress-landscape-course";
      kapitola.textContent = LEKCE.length === KAPITOLY[0].lekce.length ? "Houslový klíč" : "Akademie";
      polozka.append(symbol, kapitola);
    }
    ui.progressOverview.append(polozka);
  }
  ui.progressLessons.replaceChildren();
  const poradi=LEKCE.map((l,i)=>({l,i}));
  const skupiny=[poradi.filter(p=>!p.l.nepovinna),poradi.filter(p=>p.l.nepovinna)];
  for(const [skupina,polozky] of skupiny.entries()){
    if(!polozky.length)continue;
    if(skupiny[1].length){const nadpis=document.createElement("h3");nadpis.className="progress-group-heading";nadpis.textContent=skupina===0?"Hlavní výuka":`Bonusové výzvy · ${polozky.filter(p=>postupAkademie.zkousky[p.i]===2).length}/${polozky.length}`;ui.progressLessons.append(nadpis);}
    for(const {l:lekce,i} of polozky){
    const radek = document.createElement("button");
    radek.type = "button";
    radek.className = "progress-lesson";
    radek.disabled = !lekceOdemcena(i);
    radek.dataset.progressState = postupAkademie.zkousky[i] === 2 ? "done" : radek.disabled ? "locked" : "active";
    const jmeno = document.createElement("strong");
    const stav = document.createElement("span");
    jmeno.textContent = `Lekce ${typeof cisloAkademie==="function"?cisloAkademie(i):i+1}: ${lekce.nazev}`;
    stav.textContent = postupAkademie.zkousky[i] === 2 ? "✓ Zvládnuto" : !lekceOdemcena(i) ? "🔒 Zamčeno" : lekce.typ==="theory"?"K prostudování":`${postupAkademie.zkousky[i]} / 2 zkoušky`;
    radek.append(jmeno, stav);
    radek.addEventListener("click", () => { prepniVyuku("academy"); vyberLekci(i); });
    ui.progressLessons.append(radek);
    }
  }
}

let statistikyProfil="dotyk",statistikyRezim="still",statistikyObdobi="20";
function vykresliStatistiky(){
  if(!ui.statsPanel||typeof LubaStatistiky==="undefined")return;
  for(const [atribut,hodnota] of [["stats-profile",statistikyProfil],["stats-mode",statistikyRezim],["stats-period",statistikyObdobi]]){
    ui.statsPanel.querySelectorAll("button[data-"+atribut+"]").forEach(b=>b.setAttribute("aria-pressed",String(b.getAttribute("data-"+atribut)===hodnota)));
  }
  LubaStatistiky.vykresli(ui.statsPanel,ucitelData,statistikyProfil,statistikyRezim,statistikyObdobi,nazevNoty);
}
function presunFiltryAkademie(obrazovka=aktualniObrazovka){
  const nav=ui.academyFilterNav,host=ui.academyFilterHost,panel=ui.academyPanel;
  if(!nav||!host||!panel)return;
  const nahore=obrazovka==="academy"&&typeof window!=="undefined"&&
    Boolean(window.matchMedia?.("(orientation: landscape) and (min-width: 600px)")?.matches);
  const cil=nahore?host:panel;
  if(nav.parentElement!==cil)cil.append(nav);
  host.hidden=!nahore;
}

function bachTakty(){
  // Mutopia-2011/09/12-5, CC0, wtk1-prelude1.ly. C4=60.
  // Každý vzor obsahuje dolní bas, horní bas a tři tóny pravé ruky.
  const vzory=[
    [60,64,67,72,76],[60,62,69,74,77],[59,62,67,74,77],[60,64,67,72,76],
    [60,64,69,76,81],[60,62,66,69,74],[59,62,67,74,79],[59,60,64,67,72],
    [57,60,64,67,72],[50,57,62,66,72],[55,59,62,67,71],[55,58,64,67,73],
    [53,57,62,69,74],[53,56,62,65,71],[52,55,60,67,72],[52,53,57,60,65],
    [50,53,57,60,65],[43,50,55,59,65],[48,52,55,60,64],[48,55,58,60,64],
    [41,53,57,60,64],[42,48,57,60,63],[44,53,59,60,62],[43,53,55,59,62],
    [43,52,55,60,64],[43,50,55,60,65],[43,50,55,59,65],[43,51,57,60,66],
    [43,52,55,60,67],[43,50,55,60,65],[43,50,55,59,65],[36,48,55,58,64]
  ];
  return [...vzory.map(([a,b,c,d,e])=>[a,b,c,d,e,c,d,e,a,b,c,d,e,c,d,e]),
    [36,48,53,57,60,65,60,57,60,57,53,57,53,50,53,50],
    [36,47,67,71,74,77,74,71,74,71,67,71,62,65,64,62],
    [36,48,64,67,72]];
}
function bachPartitura(takt,bar=0){
  const noty=[],pomlky=[],vazby=[],tramy=[];
  if(bar===34){
    takt.forEach((midi,i)=>noty.push({i,midi,klic:i<2?"bass":"treble",doba:16,cas:0,fermata:i===0||i===4}));
    return {noty,pomlky,vazby,tramy,arpeggio:true};
  }
  if(bar===32||bar===33){
    noty.push({i:0,midi:takt[0],klic:"bass",doba:16,stonek:"down"});
    noty.push({i:1,midi:takt[1],klic:"bass",doba:3,stonek:"up",tecka:true,praporek:true});
    noty.push({i:4,midi:takt[1],klic:"bass",doba:4,stonek:"up",vazano:1});
    noty.push({i:8,midi:takt[1],klic:"bass",doba:8,stonek:"up",vazano:1});
    vazby.push({od:1,do:4,midi:takt[1],zdroj:1},{od:4,do:8,midi:takt[1],zdroj:1});
    pomlky.push({i:0,klic:"treble",doba:2},{i:0,klic:"bass",doba:1});
    for(let i=2;i<16;i++)noty.push({i,midi:takt[i],klic:"treble",doba:1,stonek:"up"});
    tramy.push([2,3],[4,5,6,7],[8,9,10,11],[12,13,14,15]);
  }else for(const z of [0,8]){
    noty.push({i:z,midi:takt[z],klic:"bass",doba:8,stonek:"down"});
    noty.push({i:z+1,midi:takt[z+1],klic:"bass",doba:3,stonek:"up",tecka:true,praporek:true});
    noty.push({i:z+4,midi:takt[z+1],klic:"bass",doba:4,stonek:"up",vazano:z+1});
    vazby.push({od:z+1,do:z+4,midi:takt[z+1]});
    pomlky.push({i:z,klic:"treble",doba:2},{i:z,klic:"bass",doba:1});
    for(let i=z+2;i<z+8;i++)noty.push({i,midi:takt[i],klic:"treble",doba:1,stonek:i<z+4?"up":"down"});
    tramy.push([z+2,z+3],[z+4,z+5,z+6,z+7]);
  }
  return {noty,pomlky,vazby,tramy};
}
function bachDelkaNastupu(i,bar=0){
  if(bar===34)return 16;
  if(bar===32||bar===33)return i===0?16:i===1?15:1;
  return i%8===0?8:i%8===1?7:1;
}
function bachCasNastupu(bar,i){
  return bar*16+(bar===34?0:i);
}
function bachZapisMidi(m){
  const pc=m%12;
  if(pc===1||pc===6)return {zaklad:m-1,znak:"♯"};
  if(pc===3||pc===8||pc===10)return {zaklad:m+1,znak:"♭"};
  return {zaklad:m,znak:""};
}
function kresliBachPartituru(score,takt,marks,index,bar=0,layout=null){
  score.replaceChildren();
  const r=layout?.r??12,vrch=layout?.vrch??{treble:31,bass:161},x=layout?(i=>bar===34?0:i*layout.gap):(i=>bar===34?360:92+i*42),bila="#eaf9fb";
  const barva=i=>marks[i]==="ok"?"#6ee0b4":marks[i]==="bad"?"#ff8b89":i===index?"#65deeb":bila;
  const line=(x1,y1,x2,y2,stroke=bila,w=1.5)=>svg("line",{x1,y1,x2,y2,stroke,"stroke-width":w,"stroke-linecap":"round"});
  const klicPro=k=>k==="treble"&&bar===32?"bass":k;
  const yNoty=(m,k)=>vyskaNoty(bachZapisMidi(m).zaklad,klicPro(k),vrch[k],r);
  if(!layout){
  for(const klic of ["treble","bass"]){
    const y=vrch[klic],k=klicPro(klic);
    for(let j=0;j<5;j++)score.append(line(19,y+j*r,754,y+j*r,"#abc2c8",1.15));
    score.append(svg("text",{x:23,y:y+(k==="treble"?4.1:2.9)*r,"font-size":r*4.3,"font-family":"Noto Music, Segoe UI Symbol, serif",fill:bila},k==="treble"?"𝄞":"𝄢"));
    if(bar===0)score.append(svg("text",{x:64,y:y+3*r,"font-size":28,"font-family":"serif","text-anchor":"middle",fill:bila},"C"));
  }
  score.append(line(19,vrch.treble,19,vrch.bass+4*r),line(754,vrch.treble,754,vrch.bass+4*r));
  if(bar===34)score.append(line(748,vrch.treble,748,vrch.bass+4*r,bila,3));
  score.append(svg("path",{d:"M15 31 C3 34 12 104 3 120 C12 136 3 205 15 209 C7 200 17 137 8 120 C17 103 7 40 15 31 Z",fill:bila}));
  score.append(svg("text",{x:23,y:17,"font-size":17,fill:"#abc2c8"},String(bar+1)));
  }else{
    const end=bar===34?layout.gap*.7:15.5*layout.gap;
    score.append(line(end,vrch.treble,end,vrch.bass+4*r,"#abc2c8",1.3));
    if(bar===34)score.append(line(end+5,vrch.treble,end+5,vrch.bass+4*r,bila,3));
    score.append(svg("text",{x:0,y:Math.max(12,vrch.treble-14),"font-size":11,fill:"#abc2c8"},String(bar+1)));
    if(bar===32||bar===33)score.append(svg("text",{x:layout.gap*.65,y:vrch.treble+(bar===32?2.9:4.15)*r,"font-size":r*3.5,"font-family":"Noto Music, Segoe UI Symbol, serif",fill:bila},bar===32?"𝄢":"𝄞"));
  }
  const p=bachPartitura(takt,bar),beamEnds=new Map(),posuvky=new Map();
  const noty=[...p.noty].sort((a,b)=>a.i-b.i);
  for(const n of noty){
    const y=yNoty(n.midi,n.klic),g=svg("g",{"data-bach-onset":n.vazano??n.i,"data-midi":n.midi,"data-duration":n.doba,"data-clef":n.klic});
    const cx=x(n.i),c=barva(n.vazano??n.i),up=n.stonek==="up",sx=cx+(up?8:-8),sy=y+(up?-2:2);
    const zapis=bachZapisMidi(n.midi),pk=n.klic+":"+zapis.zaklad,drive=posuvky.get(pk)||"";
    if(n.vazano===undefined&&(zapis.znak!==drive||(bar===28&&n.i===1&&n.klic==="bass"))){
      g.append(svg("text",{x:cx-13,y:y+6,"font-size":23,"text-anchor":"end","font-family":"Noto Music, Segoe UI Symbol, serif",fill:c},zapis.znak||"♮"));posuvky.set(pk,zapis.znak);
    }
    for(let q=vrch[n.klic]-r;q>=y-.2;q-=r)g.append(line(cx-12,q,cx+12,q,"#abc2c8",1.2));
    for(let q=vrch[n.klic]+5*r;q<=y+.2;q+=r)g.append(line(cx-12,q,cx+12,q,"#abc2c8",1.2));
    g.append(svg("ellipse",{cx,cy:y,rx:n.doba===16?10:9,ry:5.6,transform:"rotate("+(n.doba===16?0:-21)+" "+cx+" "+y+")",fill:n.doba>=8?"none":c,stroke:c,"stroke-width":n.doba>=8?2.3:0}));
    if(n.doba===16){
      if(n.fermata)g.append(svg("text",{x:cx,y:n.klic==="bass"?y+28:y-21,"font-size":23,"text-anchor":"middle","font-family":"Noto Music, Segoe UI Symbol, serif",fill:c},n.klic==="bass"?"𝄐":"𝄐"));
    }else if(n.klic==="treble")beamEnds.set(n.i,{sx,sy,y,up,c,g});
    else{
      const ey=sy+(up?-34:34);g.append(line(sx,sy,sx,ey,c,1.8));
      if(n.praporek)g.append(svg("path",{d:"M "+sx+" "+ey+" C "+(sx+4)+" "+(ey+9)+" "+(sx+18)+" "+(ey+11)+" "+(sx+9)+" "+(ey+26),stroke:c,fill:"none","stroke-width":2.4,"stroke-linecap":"round"}));
      if(n.tecka){const dotY=Math.abs((y-vrch.bass)/r-Math.round((y-vrch.bass)/r))<.01?y-5:y;g.append(svg("circle",{cx:cx+15,cy:dotY,r:2.2,fill:c}));}
    }
    score.append(g);
  }
  for(const group of p.tramy){
    const a=group.map(i=>beamEnds.get(i)),up=a[0].up;
    const edge=up?Math.min(...a.map(v=>v.y))-33:Math.max(...a.map(v=>v.y))+33;
    const slope=Math.max(-8,Math.min(8,(a.at(-1).y-a[0].y)*.45)),start=edge+(up?Math.min(0,-slope):Math.max(0,-slope));
    for(const v of a){const ey=start+slope*(v.sx-a[0].sx)/(a.at(-1).sx-a[0].sx);v.g.append(line(v.sx,v.sy,v.sx,ey,v.c,1.8));}
    for(let k=0;k<2;k++){const shift=(up?1:-1)*k*7;score.append(line(a[0].sx,start+shift,a.at(-1).sx,start+slope+shift,bila,4.2));}
  }
  for(const rest of p.pomlky){
    const cx=x(rest.i),cy=rest.klic==="treble"?vrch.treble+21:vrch.bass-30;
    score.append(svg("text",{x:cx,y:cy+8,"font-size":30,"text-anchor":"middle","font-family":"Noto Music, Segoe UI Symbol, serif",fill:bila,"data-rest-duration":rest.doba},rest.doba===2?"𝄾":"𝄿"));
  }
  for(const v of p.vazby){
    const y=yNoty(v.midi,"bass")-9,a=x(v.od)+14,b=x(v.do)-12;
    score.append(svg("path",{d:"M "+a+" "+y+" Q "+((a+b)/2)+" "+(y-14)+" "+b+" "+y,fill:"none",stroke:barva(v.zdroj??v.od),"stroke-width":1.5,"data-tie":v.od}));
  }
  if(p.arpeggio){
    const top=Math.min(...p.noty.map(n=>yNoty(n.midi,n.klic))),bottom=Math.max(...p.noty.map(n=>yNoty(n.midi,n.klic)));
    let d="M "+(layout?-25:334)+" "+top;for(let y=top;y<bottom;y+=8)d+=" q -5 2 0 4 q 5 2 0 4";
    score.append(svg("path",{d,stroke:bila,"stroke-width":2,fill:"none"}));
  }
}
function posudBachNotu(ocekavana,midi,rytmus,cil,cas,bpm){
  if(midi!==ocekavana)return "nota";
  if(!rytmus)return "ok";
  const tolerance=Math.min(450,60000/bpm/4*.4);
  return Math.abs(cas-cil)<=tolerance?"ok":cas<cil?"brzy":"pozde";
}
function rozvrhBachOsnovy(sirka,vyska){
  const r=Math.max(9,Math.min(17,(vyska-42)/12)),mezera=Math.max(25,r*3.5);
  const treble=Math.max(8,(vyska-8*r-mezera)/2),bass=treble+4*r+mezera;
  return {sirka,vyska,r,vrch:{treble,bass},caraX:Math.max(82,rozvrhOsnovy(sirka,4).caraX),gap:Math.max(42,r*3.4)};
}
function poziceBachNoty(bar,index,gap){
  return (bar*16+(bar===34?0:Math.min(index,15)))*gap;
}
function rozvrhDotykoveSkladby(sirka,vyska){
  const r=Math.max(3,Math.min(17,(vyska-42)/11)),mezera=Math.max(25,r*2.6),treble=Math.max(8,(vyska-8*r-mezera)/2),bass=treble+4*r+mezera;
  return {sirka,vyska,r,vrch:{treble,bass},caraX:Math.max(76,Math.min(150,sirka*.25)),gap:Math.max(16,r*1.65)};
}
function kresliMoonlight(score,measure,bar,geom,marks,current){
  score.replaceChildren();
  const {r,vrch,gap}=geom,bila="#eaf9fb",x=t=>t*gap;
  const scale=geom.mobile?r/12:1;
  const line=(x1,y1,x2,y2,c=bila,w=1.6)=>svg("line",{x1,y1,x2,y2,stroke:c,"stroke-width":w,"stroke-linecap":"round"});
  const y=n=>vyskaNoty(n.y,n.c==="F"?"bass":"treble",n.s?vrch.bass:vrch.treble,r);
  const color=n=>marks.get(n.from??n.id)==="ok"?"#6ee0b4":marks.get(n.from??n.id)==="bad"?"#ff8b89":current?.notes.some(v=>v.id===n.id)?"#65deeb":bila;
  const staveEnd=(geom.single?vrch.treble:vrch.bass)+4*r;
  const units=geom.unitsPerBar??12;
  score.append(line((units-.1)*gap,vrch.treble,(units-.1)*gap,staveEnd,"#abc2c8",1.3));
  if(bar===(geom.lastBar??68))score.append(line(units*gap,vrch.treble,units*gap,staveEnd,bila,3));
  score.append(svg("text",{x:0,y:Math.max(11,vrch.treble-13),"font-size":11,fill:"#abc2c8"},String(bar+1)));
  const heads=[],beams=new Map(),stemGroups=new Map(),ties=[];
  const glyph={eighth:"𝄾","16th":"𝄿",quarter:"𝄽",half:"𝄼",whole:"𝄻"};
  for(const n of measure.notes){
    const top=n.s?vrch.bass:vrch.treble,cx=x(n.t),c=color(n);
    if(n.rest){
      const cy=n.y!==undefined?y(n):top+2*r;
      score.append(svg("text",{x:cx,y:cy+r*.25,"font-family":"Noto Music, Segoe UI Symbol, serif","font-size":r*2.35,"text-anchor":"middle",fill:bila},glyph[n.k]||glyph.quarter));continue;
    }
    const cy=y(n),up=n.u!==false,sx=cx+(up?8:-8)*scale,sy=cy+(up?-2:2)*scale;
    const g=svg("g",{"data-moon-id":n.id,"data-midi":n.m,"data-staff":n.s,"data-tick":n.t,"data-duration":n.d});
    const hollow=n.k==="whole"||n.k==="half";
    if(geom.mobile){
      // Identická hlavička, pomocné linky, napojení a směr stonku jako v lekcích not.
      const shared=kresliJednuNotu(n.y,n.c==="F"?"bass":"treble",top,r,true);
      shared.skupina.setAttribute("transform","translate("+cx+" 0)");
      shared.hlavicka.setAttribute("fill",hollow?"none":c);
      shared.hlavicka.setAttribute("stroke",hollow?c:"none");
      if(hollow)shared.hlavicka.setAttribute("stroke-width","2");
      shared.stonek.setAttribute("stroke",c);
      if(n.k==="whole"){shared.stonek.setAttribute("visibility","hidden");shared.hlavicka.removeAttribute("transform");}
      const x=Number(shared.stonek.getAttribute("x2")),end=Number(shared.stonek.getAttribute("y2")),dir=end<cy?1:-1;
      const flags=n.k==="16th"?2:n.k==="eighth"?1:0;
      for(let j=0;j<flags;j++){const ey=end+dir*j*6;shared.skupina.append(svg("path",{d:`M ${x} ${ey} C ${x+2} ${ey+dir*5} ${x+18} ${ey+dir*8} ${x+9} ${ey+dir*23}`,fill:"none",stroke:c,"stroke-width":2.4,"stroke-linecap":"round"}));}
      g.append(shared.skupina);
    }else{
      for(let j=top-r;j>=cy-.2;j-=r)g.append(line(cx-12*scale,j,cx+12*scale,j,"#abc2c8",1.1));
      for(let j=top+5*r;j<=cy+.2;j+=r)g.append(line(cx-12*scale,j,cx+12*scale,j,"#abc2c8",1.1));
      g.append(svg("ellipse",{cx,cy,rx:(n.k==="whole"?10:8.5)*scale,ry:5.4*scale,transform:"rotate("+(n.k==="whole"?0:-21)+" "+cx+" "+cy+")",fill:hollow?"none":c,stroke:c,"stroke-width":hollow?2:0}));
    }
    // Courtesy accidentals survive scrolling: the player may no longer see
    // the beginning of the measure or the alteration in the previous one.
    const pc=n.y%12,fifths=geom.fifths??(geom.mobile||geom.single?1:4),key=(fifths<0?[11,4,9,2,7,0,5].slice(0,-fifths):[5,0,7,2,9,4,11].slice(0,fifths)).includes(pc)?Math.sign(fifths):0,alt=n.m-n.y;
    const previous=measure.notes.some(v=>!v.rest&&v.s===n.s&&v.y===n.y&&v.t<n.t&&v.m-v.y!==alt);
    const previousBar=geom.previous?.notes.some(v=>!v.rest&&v.s===n.s&&v.y===n.y&&v.m-v.y!==alt);
    const reminder=!n.a&&!n.tie&&(alt!==key||previous||previousBar);
    const sign=n.a|| (reminder?({0:"natural",1:"sharp",2:"double-sharp","-1":"flat","-2":"double-flat"}[alt]):"");
    const symbol={sharp:"♯","double-sharp":"𝄪",natural:"♮",flat:"♭","double-flat":"𝄫"}[sign];
    if(symbol)g.append(svg("text",{x:cx-12*scale,y:cy+5*scale,"font-size":r*(reminder?1.12:1.55),"text-anchor":"end",fill:c,"data-courtesy":reminder?"true":"false"},reminder?"("+symbol+")":symbol));
    for(let j=0;j<(n.dot||0);j++)g.append(svg("circle",{cx:cx+(13+j*5)*scale,cy:Math.abs((cy-top)/r-Math.round((cy-top)/r))<.01?cy-r*.35:cy,r:2,fill:c}));
    if(n.f)g.append(svg("text",{x:cx,y:cy-r*1.2,"font-size":r*1.6,"text-anchor":"middle",fill:c},"𝄐"));
    score.append(g);const h={n,cx,cy,sx,sy,up,c,g};heads.push(h);
    if(n.ts||n.tie)ties.push(h);
    if(!geom.mobile&&n.k!=="whole"){const key=n.s+":"+n.v+":"+n.t;if(!stemGroups.has(key))stemGroups.set(key,[]);stemGroups.get(key).push(h);}
  }
  for(const group of stemGroups.values()){
    const n=group[0].n,up=group[0].up,outer=group.reduce((a,b)=>up?(a.cy>b.cy?a:b):(a.cy<b.cy?a:b)),edge=group.reduce((a,b)=>up?(a.cy<b.cy?a:b):(a.cy>b.cy?a:b));
    const h={...outer,ey:edge.cy+(up?-r*2.7:r*2.7),n};
    const key=n.s+":"+n.v;
    if(n.b?.some(b=>b[0]===1&&b[1]==="begin"))beams.set(key,[]);
    const beam=beams.get(key);
    if(beam&&n.b?.some(b=>b[0]===1)){
      beam.push(h);
      if(n.b.some(b=>b[0]===1&&b[1]==="end")){
        const a=beam[0],z=beam.at(-1),slope=Math.max(-r*.7,Math.min(r*.7,z.ey-a.ey)),start=up?Math.min(...beam.map(v=>v.ey))-Math.max(0,slope):Math.max(...beam.map(v=>v.ey))-Math.min(0,slope);
        const yy=v=>start+slope*(v.sx-a.sx)/Math.max(1,z.sx-a.sx);
        for(const v of beam)score.append(line(v.sx,v.sy,v.sx,yy(v),v.c,1.8));
        score.append(line(a.sx,start,z.sx,start+slope,bila,3.8));
        for(let j=0;j<beam.length;j++){const v=beam[j],second=v.n.b.find(b=>b[0]===2)?.[1];if(!second)continue;const w=second==="forward hook"?Math.min(gap*.4,15):second==="backward hook"?-Math.min(gap*.4,15):second==="begin"||second==="continue"?beam[j+1]?.sx-v.sx:0;if(w)score.append(line(v.sx,yy(v)+(up?6:-6),v.sx+w,yy({sx:v.sx+w})+(up?6:-6),bila,3.2));}
        if(beam.some(v=>v.n.tb&&v.n.tn!==false))score.append(svg("text",{x:(a.sx+z.sx)/2,y:(start+start+slope)/2+(up?-7:15),"font-size":12,"text-anchor":"middle",fill:bila},"3"));
        beams.delete(key);
      }
    }else{
      score.append(line(h.sx,h.sy,h.sx,h.ey,h.c,1.8));
      const flags=n.k==="16th"?2:n.k==="eighth"?1:0;
      for(let j=0;j<flags;j++){const fy=h.ey+(up?1:-1)*j*6*scale;score.append(svg("path",{d:"M "+h.sx+" "+fy+" q "+14*scale+" "+(up?8:-8)*scale+" "+7*scale+" "+(up?19:-19)*scale,fill:"none",stroke:h.c,"stroke-width":2}));}
    }
  }
  for(const h of ties){
    const {n,cx,cy,c}=h;
    if(n.ts){const next=heads.find(v=>v.n.from===(n.from??n.id)&&v.n.t>n.t),end=next?next.cx-10:11.9*gap,from=cx+10,dy=n.u===false?-8:8;if(end>from)score.append(svg("path",{d:"M "+from+" "+(cy+dy)+" Q "+((from+end)/2)+" "+(cy+dy*2.4)+" "+end+" "+(cy+dy),fill:"none",stroke:c,"stroke-width":1.5}));}
    if(n.tie&&!heads.some(v=>v.n.ts&&(v.n.from??v.n.id)===n.from&&v.n.t<n.t)){const from=-.1*gap,end=cx-10,dy=n.u===false?-8:8;if(end>from)score.append(svg("path",{d:"M "+from+" "+(cy+dy)+" Q "+((from+end)/2)+" "+(cy+dy*2.4)+" "+end+" "+(cy+dy),fill:"none",stroke:c,"stroke-width":1.5}));}
  }
  for(const dir of measure.dirs){if(/^(ppp|pp|p|mp|mf|f|ff|fff|cresc\.|decresc\.|dim\.)$/.test(dir.text))score.append(svg("text",{x:x(dir.t)+8,y:vrch.treble+4*r+r*1.9,"font-family":"serif","font-style":"italic","font-size":r*1.05,fill:bila},dir.text));}
}
function otocDotykovouSkladbu(){
  if(typeof window==="undefined"||!(window.innerWidth>0&&window.innerHeight>window.innerWidth))return false;
  if(typeof nastavOrientaci==="function")void nastavOrientaci("landscape",true);
  return true;
}
function vytvorStudovnuBach(){
  const moon=arguments[0]||null,mobile=arguments[1]===true,meta=arguments[2]||{},unitsPerBar=moon?(meta.beats?meta.beats*4:12):16,beatsPerBar=meta.beats??(mobile?3:4),fifths=meta.fifths??(mobile?1:4);
  const takty=moon?moon.map(m=>m.events.map(e=>[...new Set(e.notes.map(n=>n.m))])):bachTakty();
  const moonMarks=new Map();
  const timeAt=(bar,i)=>moon?bar*unitsPerBar+(moon[bar].events[Math.min(i,moon[bar].events.length-1)]?.t??0):bachCasNastupu(bar,i);
  const posAt=(bar,i,gap)=>moon?timeAt(bar,i)*gap:poziceBachNoty(bar,i,gap);
  const countBar=t=>moon?t.reduce((sum,e)=>sum+e.length,0):t.length;
  const el=(tag,trida,text="")=>{const e=document.createElement(tag);e.className=trida;e.textContent=text;return e;};
  const box=el("section","song-study song-practice practice-area"+(mobile?" song-touch":"")),title=el("h2","",meta.title||(mobile?"C. Petzold · Menuet G dur":moon?"L. van Beethoven · Měsíční svit – I.": "J. S. Bach · Preludium C dur, BWV 846"));
  const heading=el("div","practice-heading"),progress=el("div","progress-label","0 not"),trackProgress=el("div","progress-track"),fill=el("div","progress-fill");heading.append(title,progress);trackProgress.append(fill);
  const tabs=el("div","song-controls"),read=el("button","segment","1. Správné noty"),rhythm=el("button","segment","2. Noty a rytmus");
  const motion=el("button","segment","Posuv: po notě");tabs.append(read,rhythm,motion);
  const controls=el("div","song-controls song-navigation"),prev=el("button","secondary-button","‹"),next=el("button","secondary-button","›"),number=el("strong","","Takt 1 / "+takty.length),tempo=document.createElement("select"),tempoLabel=el("label","song-tempo","Tempo ");
  for(const bpm of [5,10,15,20,25,30,35,40,50,60,70,80,90]){const opt=el("option","",bpm+" BPM");opt.value=bpm;tempo.append(opt);}
  tempo.value=moon?"20":"30";tempoLabel.append(tempo);
  const prejezd=document.createElement("select"),prejezdLabel=el("label","song-tempo","Přejezd ");
  prejezd.setAttribute("aria-label","Rychlost posuvu po notě");
  for(const ms of [160,320,500,800,1200]){const opt=el("option","",ms+" ms");opt.value=String(ms);prejezd.append(opt);}
  prejezd.value="500";
  try{const ulozeno=localStorage.getItem("lubapiano-song-slide-ms");if(["160","320","500","800","1200"].includes(ulozeno))prejezd.value=ulozeno;}catch{}
  prejezdLabel.append(prejezd);controls.append(prev,number,next,tempoLabel,prejezdLabel);
  const jump=document.createElement("select");jump.setAttribute("aria-label","Přejít na takt");
  for(let i=0;i<takty.length;i++){const o=el("option","","Takt "+(i+1));o.value=String(i);jump.append(o);}controls.append(jump);
  const scoreCard=el("div","score-card"),topline=el("div","score-topline"),caption=el("span","","Noty čekají na odpověď");
  topline.append(el("span","",mobile?(meta.backToSheet?"𝄞 Dotyk · melodie":"𝄞 + 𝄢 Dotyk · C3–H4"):"𝄞 + 𝄢 Obě ruce"),caption);
  const wrap=el("div","sheet-holder song-sheet-holder"),score=svg("svg",{class:"music-sheet song-music-sheet",viewBox:"0 0 720 215",role:"img","aria-label":meta.title?meta.title+", houslový a basový klíč":mobile?"Menuet G dur, houslový a basový klíč":moon?"Měsíční svit, Adagio sostenuto":"Souvislá notová osnova BWV 846"});wrap.append(score);
  scoreCard.append(topline,wrap,el("p","play-instruction","Zahraj notu u tyrkysové čáry."));
  const actions=el("div","play-actions"),start=el("button","primary-button","Začít cvičení"),pause=el("button","secondary-button","Pauza"),listen=el("button","secondary-button","▶ Poslechnout"),repeat=el("button","secondary-button","↻ Znovu"),status=el("div","feedback","Připraveno. Stiskni Začít cvičení.");
  const feedback=el("div","feedback-row");feedback.append(status);
  const songTap=mobile?el("button","song-score-tap",""):null;
  if(songTap){songTap.type="button";songTap.hidden=true;songTap.setAttribute("aria-label","Pozastavit a zobrazit ovládání skladby");scoreCard.append(songTap);songTap.onclick=()=>{if(demo){reset("Poslech zastaven.");return;}if(active)pause.onclick();};}
  const pedalButton=mobile?el("button","free-pedal song-pedal","P"):null;
  let pedalSkladby=false;
  const pedalHlasySkladby=new Set();
  function nastavPedalSkladby(zapnout){
    if(!pedalButton)return;
    pedalSkladby=Boolean(zapnout&&(active||demo)&&!paused&&(typeof zvukZapnuty==="undefined"||zvukZapnuty));
    if(!pedalSkladby){for(const h of pedalHlasySkladby)ukonciDrzenyZvuk(h,.16);pedalHlasySkladby.clear();}
    pedalButton.setAttribute("aria-pressed",String(pedalSkladby));
    pedalButton.setAttribute("aria-label",pedalSkladby?"Pedál zapnutý – uvolnit":"Pedál vypnutý – sešlápnout");
    pedalButton.title=pedalSkladby?"Pedál zapnutý":"Pedál vypnutý";
  }
  function pustHlasSkladby(hlas,typ,dozvuk=false){
    if(pedalSkladby&&typ!=="touchcancel"&&typ!=="pointercancel"&&typ!=="lostpointercapture"){
      podrzPedalovyHlas(pedalHlasySkladby,hlas);
    }else ukonciDrzenyZvuk(hlas,dozvuk);
  }
  if(pedalButton){
    pedalButton.type="button";pedalButton.hidden=true;pedalButton.setAttribute("aria-pressed","false");
    pedalButton.setAttribute("aria-label","Pedál vypnutý – sešlápnout");pedalButton.title="Pedál vypnutý";
    pedalButton.onclick=()=>nastavPedalSkladby(!pedalSkladby);scoreCard.append(pedalButton);
  }
  const toolbar=el("div","song-toolbar");toolbar.append(tabs,controls);
  if(mobile){
    toolbar.hidden=false;scoreCard.hidden=true;
    const jumpLabel=el("label","song-tempo","Začátek ");jumpLabel.append(jump);
    controls.replaceChildren(prev,number,next,jumpLabel,tempoLabel,prejezdLabel);
    toolbar.setAttribute("aria-label","Nastavení skladby");
  }
  status.setAttribute("role","status");actions.append(start,pause,listen,repeat);box.append(heading,trackProgress,toolbar,scoreCard,feedback,actions);
  const touchVoices=new Map();
  const songLog=(type,detail)=>{if(mobile&&typeof zapisDebug==="function")zapisDebug("SKLADBA "+type,detail);};
  const keyStart=meta.keyStart??48,keyCount=meta.keyCount??24,whiteCount=keyCount/12*7;
  const warm=()=>{if(mobile&&typeof pripravVzorkyKlaviatury==="function")pripravVzorkyKlaviatury(keyStart,keyStart+keyCount-1);};
  if(meta.backToSheet)box.dataset.vanocniPredloha=meta.id;
  if(mobile){
    const keyboard=el("div","song-touch-keyboard");keyboard.setAttribute("aria-label",meta.backToSheet?"Dotyková klaviatura koledy":"Dotyková klaviatura C3 až H4");let white=0;
    const primyDotyk=typeof window!=="undefined"&&("ontouchstart" in window||typeof window.TouchEvent==="function"),keys=new Map();
    const down=(id,midi,key,type,e)=>{
      if(touchVoices.has(id))return;
      const hlas=vytvorZvukovyHlas(midi,true,1,false,true);
      touchVoices.set(id,{hlas,key,midi,at:performance.now()});key.classList.add("active");
      songLog("DOTYK",type+" id="+id+" midi="+midi+" x="+Math.round(e?.clientX??-1)+" y="+Math.round(e?.clientY??-1)+" prsty="+touchVoices.size);
      receive(midi);
    };
    const up=(id,type)=>{
      const h=touchVoices.get(id);if(!h)return;touchVoices.delete(id);
      // Stejný přirozený dozvuk i sustain jako ve volném tréninku.
      pustHlasSkladby(h.hlas,type);
      if(![...touchVoices.values()].some(v=>v.key===h.key))h.key.classList.remove("active");
      songLog("DOTYK",type+" id="+id+" midi="+h.midi+" držení="+Math.round(performance.now()-h.at)+" ms prsty="+touchVoices.size);
    };
    for(let midi=keyStart;midi<keyStart+keyCount;midi++){
      const isWhite=[0,2,4,5,7,9,11].includes(midi%12),key=el("button","piano-key "+(isWhite?"white":"black"));key.type="button";key.setAttribute("aria-label",nazevNoty(midi));key.setAttribute("data-midi",String(midi));
      const w=(isWhite?1:.63)*100/whiteCount;key.style.width=w+"%";key.style.left=(white*100/whiteCount-(isWhite?0:w/2))+"%";if(isWhite){white++;if(midi%12===0)key.append(el("span","piano-label",nazevNoty(midi)));}
      keys.set(key,midi);
      const pointerId=e=>"p"+e.pointerId;
      key.addEventListener("pointerdown",e=>{if(primyDotyk&&e.pointerType==="touch"||e.pointerType==="mouse"&&e.button!==0)return;e.preventDefault();try{key.setPointerCapture?.(e.pointerId);}catch{}down(pointerId(e),midi,key,"pointerdown",e);});
      for(const ev of ["pointerup","pointercancel","lostpointercapture"])key.addEventListener(ev,e=>{if(!(primyDotyk&&e.pointerType==="touch"))up(pointerId(e),ev);});
      key.addEventListener("contextmenu",e=>e.preventDefault());
      key.addEventListener("click",e=>{if(e?.detail>0||e?.pointerType==="touch"||e?.sourceCapabilities?.firesTouchEvents)return;vytvorZvukovyHlas(midi,false,1,false,true);receive(midi);});keyboard.append(key);
    }
    if(primyDotyk){
      // Jediný společný posluchač zpracuje všechny changedTouches, i když
      // Android doručí více prstů v jedné události na jednu původní klávesu.
      const touches=(e,release)=>{if(e.cancelable)e.preventDefault();for(const t of Array.from(e.changedTouches||[])){
        const id="t"+t.identifier;
        if(release){up(id,e.type);continue;}
        const target=t.target||e.target;
        const key=keys.has(target)?target:target?.closest?.(".piano-key");
        if(keys.has(key))down(id,keys.get(key),key,e.type,t);
      }};
      keyboard.addEventListener("touchstart",e=>touches(e,false),{passive:false});
      keyboard.addEventListener("touchend",e=>touches(e,true),{passive:false});
      keyboard.addEventListener("touchcancel",e=>touches(e,true),{passive:false});
    }
    box.append(keyboard);warm();
  }
  let bar=0,mode="read",index=0,active=false,demo=false,begin=0,timer=null,seq=0,marks=takty.map(()=>[]),count=0,bpm=30,od=0,predBar=-1;
  const hlasy=new Map(),chord=new Set();
  let geom=null,notesLayer=null,groups=new Map(),raf=null,actualPos=0,targetPos=0,animFrom=0,animStart=0,moving=false,paused=false,pauseAt=0;
  const celkem=takty.reduce((n,t)=>n+countBar(t),0);
  let spravne=0,chybne=0,vynechane=0,navic=0,chybnePokusy=0;
  const chybyTaktu=new Map();
  function chybaTaktu(n=1){chybyTaktu.set(bar,(chybyTaktu.get(bar)||0)+n);}
  const casovany=()=>moving||mode==="rhythm";
  const tolerance=()=>Math.min(450,step()*.4);
  // Čtení v pohybu není rytmická zkouška: dva rozestupy před čárou,
  // jeden a půl za ní. Nadále se hlídá pořadí tónů.
  const predstih=()=>mode==="rhythm"?tolerance():step()*2;
  const zpozdeni=()=>mode==="rhythm"?tolerance():step()*1.5;
  const oknoAkordu=()=>mode==="rhythm"?Math.max(250,Math.min(700,step())):step()*1.5;
  const delkaPrejezdu=()=>mode==="rhythm"?Math.min(160,step()*.7):Number(prejezd.value)||500;
  const step=()=>60000/bpm/(unitsPerBar/beatsPerBar);
  function mobilniHrani(){
    if(!mobile)return;
    const running=(active||demo)&&!paused;
    box.classList.toggle("song-running",running);
    if(!running&&!paused)box.classList.toggle("song-countdown",false);
    actions.hidden=running;heading.hidden=running;songTap.hidden=!running;
    pedalButton.hidden=!running;
    songTap.setAttribute("aria-label",demo?"Zastavit poslech":"Pozastavit a zobrazit ovládání skladby");
    toolbar.hidden=running;scoreCard.hidden=!running;
    for(const control of [read,rhythm,motion,prev,next,jump,tempo,prejezd])control.disabled=active&&!running;
    if(box.isConnected&&typeof requestAnimationFrame==="function")requestAnimationFrame(()=>layout());
  }
  function stop(nechatDotyky=false){
    ++seq;clearInterval(timer);timer=null;active=false;demo=false;
    nastavPedalSkladby(false);
    for(const h of hlasy.values())ukonciDrzenyZvuk(h.hlas,true);hlasy.clear();
    if(!nechatDotyky){for(const [id,h] of touchVoices){ukonciDrzenyZvuk(h.hlas,true);h.key.classList.remove("active");songLog("DOTYK","stop id="+id+" midi="+h.midi);}touchVoices.clear();}
    listen.textContent="▶ Poslechnout";start.disabled=false;paused=false;pause.disabled=true;pause.textContent="Pauza";if(raf!==null){cancelAnimationFrame(raf);raf=null;}mobilniHrani();
  }
  function applyPos(pos){
    actualPos=pos;if(notesLayer)notesLayer.setAttribute("transform","translate("+(geom.caraX-pos).toFixed(2)+" 0)");
  }
  function vykresli(i){
    if(!geom||!notesLayer||i<0||i>=takty.length)return;
    let group=groups.get(i);
    if(!group){group=svg("g");groups.set(i,group);notesLayer.append(group);}
    group.setAttribute("transform","translate("+(i*unitsPerBar*geom.gap)+" 0)");
    if(moon)kresliMoonlight(group,moon[i],i,{...geom,mobile,fifths,unitsPerBar,lastBar:moon.length-1,previous:moon[i-1]},moonMarks,i===bar?moon[i].events[index]:null);else kresliBachPartituru(group,takty[i],marks[i],i===bar?index:-1,i,geom);
  }
  function visibleBars(){
    if(!geom)return;
    const min=Math.max(0,Math.floor((actualPos-geom.caraX)/(unitsPerBar*geom.gap))-1),max=Math.min(takty.length-1,Math.floor((actualPos+geom.sirka-geom.caraX)/(unitsPerBar*geom.gap))+1);
    for(const [i,g] of groups)if(i<min||i>max){g.remove();groups.delete(i);}
    for(let i=min;i<=max;i++)if(!groups.has(i))vykresli(i);
  }
  let fixedTreble=null;
  function layout(){
    // Rozměry v CSS pixelech, bez transformací a bez implicitního poměru SVG.
    if(mobile&&scoreCard.hidden)return;
    const width=wrap.clientWidth,height=wrap.clientHeight;if(width<1||height<1)return;
    score.style.setProperty("width",width+"px","important");score.style.setProperty("height",height+"px","important");
    score.setAttribute("width",width);score.setAttribute("height",height);score.setAttribute("preserveAspectRatio","none");
    if(geom&&geom.sirka===width&&geom.vyska===height)return;
    const old=geom,units=old?actualPos/old.gap:timeAt(bar,index);
    geom=mobile?rozvrhDotykoveSkladby(width,height):rozvrhBachOsnovy(width,height);if(moon&&!mobile){geom.caraX=Math.max(160,geom.caraX);geom.gap=Math.max(geom.gap,55);}
    const {sirka,vyska,r,vrch,caraX}=geom,low=vrch.bass+4*r,top=vrch.treble;
    score.setAttribute("viewBox","0 0 "+sirka+" "+vyska);score.replaceChildren();groups.clear();
    const back=svg("g");back.append(svg("rect",{x:caraX-17,y:top-9,width:34,height:low-top+18,rx:14,fill:"#55d6e6",opacity:".12"}));
    for(const k of ["treble","bass"])for(let j=0;j<5;j++)back.append(svg("line",{x1:12,x2:sirka-12,y1:vrch[k]+j*r,y2:vrch[k]+j*r,stroke:"#abc2c8","stroke-width":1.35}));
    score.append(back);
    const clip=svg("clipPath",{id:"bach-notes-clip"}),left=mobile?(fifths===-2?76:64):moon?116:Math.min(72,caraX-26);clip.append(svg("rect",{x:left,y:0,width:Math.max(1,sirka-12-left),height:vyska}));score.append(clip);
    const viewport=svg("g",{"clip-path":"url(#bach-notes-clip)"});notesLayer=svg("g",{class:"score-notes"});viewport.append(notesLayer);score.append(viewport);
    for(const k of ["treble","bass"]){const treble=k==="treble",glyph=treble&&(moon||bar!==32)?"𝄞":"𝄢",node=svg("text",{x:18,y:vrch[k]+(glyph==="𝄞"?4.15:2.9)*r,"font-family":"Noto Music, Segoe UI Symbol, serif","font-size":Math.min(glyph==="𝄞"?59:47,r*(glyph==="𝄞"?4.5:3.9)),fill:"#e9f5f6"},glyph);score.append(node);if(treble)fixedTreble=node;}
    if(moon){const sig=(mobile||meta.beats)?(fifths<0?[["treble",[71,76]],["bass",[47,52]]]:[["treble",[77,72].slice(0,fifths)],["bass",[53,48].slice(0,fifths)]]):[["treble",[77,72,79,74]],["bass",[53,48,55,50]]];for(const [k,pitches] of sig)for(const [i,m] of pitches.entries())score.append(svg("text",{x:(mobile?46:52)+i*12,y:vyskaNoty(m,k,vrch[k],r)+5,"font-size":r*1.45,fill:"#e9f5f6"},fifths<0?"♭":"♯"));}
    if(meta.beats){for(const k of ["treble","bass"]){for(const [v,dy] of [[meta.beats,1.65],[4,3.55]])score.append(svg("text",{x:83,y:vrch[k]+dy*r,"font-size":r*1.6,"text-anchor":"middle",fill:"#e9f5f6"},String(v)));}}
    score.append(svg("line",{class:"score-read-line",x1:caraX,x2:caraX,y1:top-9,y2:low+9,stroke:"#61dce9","stroke-width":2.8,"stroke-linecap":"round"}));
    score.append(svg("path",{d:"M "+(caraX-7)+" "+(top-13)+" L "+(caraX+7)+" "+(top-13)+" L "+caraX+" "+(top-4)+" Z",fill:"#61dce9"}));
    targetPos=posAt(bar,index,geom.gap);actualPos=active||demo?units*geom.gap:targetPos;animFrom=actualPos;animStart=performance.now();applyPos(actualPos);visibleBars();
    if((active||demo)&&!paused&&raf===null)raf=requestAnimationFrame(frame);
  }
  function frame(now){
    raf=null;if(!geom||!box.isConnected||paused)return;
    const continuous=demo||(active&&moving);
    if(continuous){const units=Math.max(0,Math.min(moon?(takty.length-od)*unitsPerBar:(34-od)*16,(now-begin)/step()));applyPos((od*unitsPerBar+units)*geom.gap);}
    else{const t=Math.max(0,Math.min(1,(now-animStart)/delkaPrejezdu()));applyPos(animFrom+(targetPos-animFrom)*(1-Math.pow(1-t,3)));}
    visibleBars();if(continuous||Math.abs(actualPos-targetPos)>.1)raf=requestAnimationFrame(frame);
  }
  function posun(snap=false){
    if(!geom)return;
    targetPos=posAt(bar,index,geom.gap);
    if(snap){if(raf!==null){cancelAnimationFrame(raf);raf=null;}applyPos(targetPos);visibleBars();return;}
    animFrom=actualPos;animStart=performance.now();if(raf===null)raf=requestAnimationFrame(frame);
  }
  function draw(vse=false,vynutit=false){
    if(!geom)layout();
    if(geom){
      if(vse){for(const [i] of groups)vykresli(i);}
      else{if(predBar!==bar&&groups.has(predBar))vykresli(predBar);if(groups.has(bar))vykresli(bar);}
      if(fixedTreble){const bass=!moon&&bar===32;fixedTreble.textContent=bass?"𝄢":"𝄞";fixedTreble.setAttribute("y",geom.vrch.treble+(bass?2.9:4.15)*geom.r);fixedTreble.setAttribute("font-size",Math.min(bass?47:59,geom.r*(bass?3.9:4.5)));}
      posun(vynutit||(!active&&!demo));
    }
    predBar=bar;
    number.textContent="Takt "+(bar+1)+" / "+takty.length;
    read.setAttribute("aria-pressed",String(mode==="read"));rhythm.setAttribute("aria-pressed",String(mode==="rhythm"));
    motion.textContent=moving?"Posuv: pohyb":"Posuv: po notě";motion.disabled=mobile&&paused;motion.setAttribute("aria-pressed",String(moving));
    prev.disabled=bar===0||(mobile&&paused);next.disabled=bar===takty.length-1||(mobile&&paused);tempoLabel.hidden=mobile?false:!casovany()&&!demo;prejezdLabel.hidden=mobile?false:moving||mode==="rhythm"||demo;
    caption.textContent=moving?"Noty přijíždějí zprava":mode==="read"?"Noty čekají na odpověď":"Rytmus · posuv po notě";
    const p=Math.min(celkem,moon?takty.slice(0,od).reduce((n,t)=>n+countBar(t),0)+spravne+chybne+vynechane:bar*16+index);progress.textContent=p+" / "+celkem+" not";fill.style.width=(100*p/celkem)+"%";
  }
  function reset(text){stop();bar=od;index=0;marks=takty.map(()=>[]);count=0;spravne=chybne=vynechane=navic=chybnePokusy=0;chybyTaktu.clear();chord.clear();moonMarks.clear();draw(true,true);status.classList.remove("good","bad");status.textContent=text;}
  function change(n){od=Math.max(0,Math.min(takty.length-1,n));jump.value=String(od);reset("Připraveno od taktu "+(od+1)+".");}
  function finish(){
    stop(mobile);draw();
    const total=spravne+chybne+vynechane,chyby=chybne+chybnePokusy,den=total+navic+chybnePokusy,uspesnost=den?Math.round(100*spravne/den):0;
    status.textContent="Hotovo · "+uspesnost+" % · Správně "+spravne+" / "+total+" · Chybné "+chyby+" · Vynechané "+vynechane+" · Navíc "+navic;
    const nejhorsi=[...chybyTaktu].sort((a,b)=>b[1]-a[1]||a[0]-b[0])[0];
    if(typeof zobrazVysledekSkladby==="function")zobrazVysledekSkladby({nazev:title.textContent,uspesnost,spravne,total,chyby,vynechane,navic,takt:nejhorsi?nejhorsi[0]+1:null,mode,moving},beginPractice);
    status.classList.toggle("good",uspesnost===100);status.classList.toggle("bad",uspesnost<100);
  }
  function cilNoty(){return begin+(timeAt(bar,index)-od*unitsPerBar)*step();}
  function moonMark(midi,v){for(const n of moon[bar].events[index].notes)if(n.m===midi)moonMarks.set(n.id,v);}
  function moonNext(){index++;chord.clear();return advance();}
  function oznac(v){
    marks[bar][index]=v==="ok"?"ok":"bad";
    if(v==="ok")spravne++;else if(v==="miss"){vynechane++;chybaTaktu();}else{chybne++;chybaTaktu();}
    index++;return advance();
  }
  function dozenZmeskane(now){
    if(!casovany())return;
    let changed=false;
    while(active&&now>cilNoty()+((moon?takty[bar][index]?.length>1:bar===34)?(moon&&mode==="rhythm"?tolerance():oknoAkordu()):zpozdeni())){
      changed=true;
      if(moon){for(const m of takty[bar][index])if(!chord.has(m)){moonMark(m,"bad");vynechane++;chybaTaktu();}if(groups.has(bar))vykresli(bar);if(moonNext())return;continue;}
      if(bar===34){
        for(let i=0;i<takty[bar].length;i++)if(!chord.has(i)){marks[bar][i]="bad";vynechane++;chybaTaktu();}
        index=takty[bar].length;finish();return;
      }
      if(oznac("miss"))return;
    }
    if(changed){draw();status.textContent="Vynechaná nota · pokračuj dál.";}
  }
  function advance(){
    if(index<takty[bar].length)return false;
    if(bar===takty.length-1){finish();return true;}
    bar++;index=0;chord.clear();return false;
  }
  function beginPractice(){
    if(mobile&&typeof otocDotykovouSkladbu==="function"&&otocDotykovouSkladbu()){status.textContent="Otoč telefon na šířku, potom stiskni Začít cvičení.";return;}
    reset("");warm();active=true;start.disabled=true;pause.disabled=false;bpm=Number(tempo.value)||30;mobilniHrani();
    status.classList.remove("good","bad");
    if(!casovany()){status.textContent="Hraj první zvýrazněnou notu. Bez metronomu a časového limitu.";return;}
    const beat=60000/bpm;begin=performance.now()+(mode==="rhythm"?4*beat:2000);count=0;
    status.textContent=mode==="rhythm"?"Připrav se · 4":"Připrav se · 2 s";if(mobile)box.classList.toggle("song-countdown",true);if(mode==="rhythm"){zahrajKlikRytmu(true,false,false,mobile);count=1;}posun();
    let last=-1;
    timer=setInterval(()=>{
      if(!active||paused)return;
      const now=performance.now(),delta=now-begin;
      if(delta<0){
        if(mode==="rhythm"){const tick=Math.floor((delta+4*beat)/beat);if(tick>=count){count=tick+1;zahrajKlikRytmu(false,false,false,mobile);status.textContent="Připrav se · "+(4-tick);}}
        else status.textContent="Připrav se · "+Math.ceil(-delta/1000)+" s";
        return;
      }
      if(mobile)box.classList.toggle("song-countdown",false);
      const b=Math.floor(delta/beat);
      if(b!==last&&b<(takty.length-od)*beatsPerBar){last=b;if(mode==="rhythm")zahrajKlikRytmu(b%beatsPerBar===0,false,false,mobile);if(b===0)status.textContent="Hraj u čtecí čáry.";}
      dozenZmeskane(now);
    },15);
  }
  function receive(midi){
    if(!active||paused||demo||index>=takty[bar].length)return;
    const now=performance.now(),timed=casovany();
    if(timed&&now<begin-(mode==="rhythm"?tolerance():0))return;
    if(timed)dozenZmeskane(now);
    if(!active)return;
    const cil=cilNoty();
    if(timed&&now<cil-predstih()){if(mode==="rhythm"){navic++;status.textContent="Tón mimo čtecí čáru · pokračuj.";}else status.textContent="Další nota je ještě příliš daleko. Počkej na ni.";return;}
    if(moon){
      const expected=takty[bar][index];
      songLog("VSTUP","takt="+(bar+1)+" krok="+(index+1)+" očekává="+expected.join("+")+" zahráno="+midi+" přijato="+[...chord].join("+"));
      if(!expected.includes(midi)){chybnePokusy++;chybaTaktu();songLog("HODNOCENÍ","CHYBA "+midi+" místo "+expected.join("+"));for(const m of expected)if(!chord.has(m))moonMark(m,"bad");draw();status.textContent="Jiný tón · "+(timed?"pokračuj.":"doplň správné tóny souzvuku.");return;}
      if(chord.has(midi)){songLog("HODNOCENÍ","duplicitní tón "+midi+" v souzvuku");return;}
      chord.add(midi);spravne++;moonMark(midi,"ok");
      if(chord.size===expected.length){songLog("HODNOCENÍ","OK "+expected.join("+"));if(groups.has(bar))vykresli(bar);if(moonNext())return;draw();status.textContent="✓ Správně · pokračuj.";}
      else{songLog("HODNOCENÍ","čeká "+expected.filter(m=>!chord.has(m)).join("+"));if(mobile){if(groups.has(bar))vykresli(bar);}else draw();status.textContent="Souzvuk · zbývá "+(expected.length-chord.size)+" tónů.";}
      return;
    }
    if(bar===34){
      const i=takty[bar].indexOf(midi);
      if(i<0){chybnePokusy++;chybaTaktu();status.textContent="Nesprávný tón akordu · pokračuj.";return;}
      if(chord.has(i))return;
      chord.add(i);spravne++;marks[bar][i]="ok";index=chord.size;
      if(!advance())draw();return;
    }
    const result=posudBachNotu(takty[bar][index],midi,mode==="rhythm",cil,now,bpm);
    if(result!=="ok"){
      if(timed){
        if(oznac("bad"))return;
        draw();status.textContent="Chybná nota · pokračuj dál.";
      }else{
        chybnePokusy++;chybaTaktu();marks[bar][index]="bad";draw();status.textContent="Jiný tón. Zkus stejnou notu znovu.";
      }
      return;
    }
    if(oznac("ok"))return;
    draw();status.textContent="✓ Správně · pokračuj.";
  }
  function playDemo(){
    if(demo){reset("Poslech zastaven.");return;}
    if(mobile&&typeof otocDotykovouSkladbu==="function"&&otocDotykovouSkladbu()){status.textContent="Otoč telefon na šířku, potom stiskni Poslechnout.";return;}
    reset("");if(!zvukZapnuty){status.textContent="Zapni zvuk v nastavení.";return;}
    bpm=Number(tempo.value)||30;demo=true;listen.textContent="■ Zastavit";start.disabled=true;mobilniHrani();draw();
    const g=seq,t=performance.now(),d=step();begin=t;posun();
    const events=moon?moon.flatMap((measure,b)=>b<od?[]:measure.events.flatMap((event,i)=>event.notes.map(n=>({b,i,m:n.m,at:((b-od)*unitsPerBar+event.t)*d,duration:n.d*d})))):takty.flatMap((notes,b)=>b<od?[]:notes.map((m,i)=>({b,i,m,at:(bachCasNastupu(b,i)-od*16)*d+(b===34?i*45:0),duration:bachDelkaNastupu(i,b)*d})));
    let k=0;
    function tick(){
      if(g!==seq||!demo)return;
      const now=performance.now();
      for(const [i,h] of hlasy)if(now>=h.konec){pustHlasSkladby(h.hlas,"demo",true);hlasy.delete(i);}
      while(k<events.length&&now>=t+events[k].at){
        const e=events[k],hlas=vytvorZvukovyHlas(e.m,true,.65,false,mobile);
        if(hlas)hlasy.set(k,{hlas,konec:t+e.at+e.duration});
        bar=e.b;index=e.i;k++;draw();status.textContent="Poslech · takt "+(bar+1)+" / "+takty.length;
      }
      if(k===events.length&&now>=t+(takty.length-od)*unitsPerBar*d+180){stop();draw();status.textContent="Poslech dokončen.";}
    }
    tick();timer=setInterval(tick,10);
  }
  for(const b of [read,rhythm,motion,prev,next,start,pause,listen,repeat])b.type="button";
  read.onclick=()=>{mode="read";reset(moving?"Čtení v pohybu bez metronomu.":"Čtení: bez metronomu a časového limitu.");};
  rhythm.onclick=()=>{mode="rhythm";reset("Rytmus: zahraj noty u čáry na metronom.");};
  motion.onclick=()=>{moving=!moving;reset(moving?"Plynulý pohyb · nastav tempo a začni.":"Posuv po notě.");};
  prev.onclick=()=>change(bar-1);next.onclick=()=>change(bar+1);jump.onchange=()=>change(Number(jump.value));start.onclick=beginPractice;
  pause.onclick=()=>{if(!active)return;paused=!paused;if(paused){nastavPedalSkladby(false);pauseAt=performance.now();if(raf!==null){cancelAnimationFrame(raf);raf=null;}pause.textContent="Pokračovat";status.textContent="Pauza.";}else{if(casovany())begin+=performance.now()-pauseAt;pause.textContent="Pauza";status.textContent="Pokračuj.";posun();}mobilniHrani();};
  repeat.onclick=beginPractice;listen.onclick=playDemo;tempo.onchange=()=>reset("Tempo změněno. Stiskni Začít cvičení.");
  prejezd.onchange=()=>{try{localStorage.setItem("lubapiano-song-slide-ms",prejezd.value);}catch{}if(!active&&!demo)status.textContent="Přejezd: "+prejezd.value+" ms. Nastavení uloženo.";};
  box.prijmiMidiStudovny=receive;box.ukonciStudovnu=()=>{stop();};box.zpetZeTreninku=()=>{if(!active&&!demo)return false;reset("Trénink zastaven.");return true;};
  box.obnovRozmerySkladby=()=>{layout();};
  box.pripravZvukSkladby=warm;
  if(mobile)box.uvolniPedalSkladby=()=>nastavPedalSkladby(false);
  if(typeof ResizeObserver==="function"){const observer=new ResizeObserver(()=>layout());observer.observe(wrap);}
  pause.disabled=true;draw(true,true);return box;
}
function zobrazObrazovku(obrazovka,studovna="stupnice") {
  if (!OBRAZOVKY.includes(obrazovka)) return;
  if(obrazovka==="scales"&&["bach-prelude","moonlight"].includes(studovna)&&!(typeof midiVstup!=="undefined"&&midiVstup&&midiVstup.state!=="disconnected")){obrazovka="academy";}
  if(obrazovka!=="lesson"&&typeof zastavDoprovodUkazku==="function")zastavDoprovodUkazku();
  if(aktualniObrazovka==="composer"&&obrazovka!=="composer"&&typeof LubaTvorba!=="undefined")LubaTvorba.zastav();
  if(aktualniObrazovka==="scales"&&obrazovka!=="scales")ui.scalesPanel?.firstElementChild?.ukonciStudovnu?.();
  if(obrazovka!=="lesson"&&typeof zavriVizualniTrioly==="function")zavriVizualniTrioly();
  if (aktualniObrazovka === "play" && obrazovka !== "play") {
    if(typeof zastavCasSouhry==="function")zastavCasSouhry();
    if(typeof zastavCasovyTrenink==="function")zastavCasovyTrenink();
    if (casovacVysledku !== null) { clearTimeout(casovacVysledku); casovacVysledku = null; }
    // Opuštěná série není výsledek zkoušky, ale její chyby trenér zachová.
    if (spusteno && !hotovo && akademieAktivni && !(typeof bonusAktivni!=="undefined"&&bonusAktivni)) ulozChybyPrerusenehoCviceni();
    if (typeof zastavRytmus === "function") zastavRytmus();
    bezi = false;
    spusteno = false;
    uvolniVsechnyZvuky();
    if (ui.shell.classList.contains("focus")) nastavSoustredeni(false);
  }
  if(aktualniObrazovka==="play"&&obrazovka!=="play"&&typeof bonusAktivni!=="undefined"&&bonusAktivni)ukonciBonus();
  if(aktualniObrazovka==="intro"&&obrazovka!=="intro"&&typeof uvodZakladu!=="undefined")uvodZakladu?.pozastav();
  aktualniObrazovka = obrazovka;
  if(typeof aktualizujVolnyPedal==="function")aktualizujVolnyPedal();
  ui.shell.dataset.screen = obrazovka;
  if(typeof presunFiltryAkademie==="function")presunFiltryAkademie(obrazovka);
  for (const [jmeno, uzly] of Object.entries({
    home: [ui.homePanel], academy: [ui.academyPanel], lesson: [ui.lessonPanel],
    free: [ui.freePanel], play: [ui.practiceArea, ui.inputCard], progress: [ui.progressPanel],
    intro: ui.introPanel?[ui.introPanel]:[],
    welcome: ui.welcomePanel?[ui.welcomePanel]:[],
    stats: ui.statsPanel?[ui.statsPanel]:[],
    scales: ui.scalesPanel?[ui.scalesPanel]:[],
    composer: ui.composerPanel?[ui.composerPanel]:[],
  })) for (const uzel of uzly) uzel.hidden = jmeno !== obrazovka;
  const doma = obrazovka === "home";
  const hra = obrazovka === "play";
  ui.back.hidden = doma;
  ui.pageHeading.hidden = doma;
  ui.pageHeading.textContent = NAZVY_OBRAZOVEK[obrazovka];
  ui.rotate.hidden = false;
  ui.focus.hidden = !hra || (typeof jeRytmickaLekce === "function" && jeRytmickaLekce());
  if (doma) vykresliDomov();
  if (obrazovka === "progress") vykresliPokrok();
  if (obrazovka === "academy" && typeof vykresliSeznamLekci === "function") vykresliSeznamLekci();
  if (obrazovka === "stats" && typeof vykresliStatistiky==="function") vykresliStatistiky();
  if(obrazovka==="scales"&&ui.scalesPanel){
    const panel=ui.scalesPanel,akordy=studovna==="akordy",vyraz=studovna==="vyraz",bach=studovna==="bach-prelude",moon=studovna==="moonlight",mobile=typeof mobilniRepertoar==="function"?mobilniRepertoar().some(x=>x.id===studovna):studovna==="mobile-minuet"||studovna==="mobile-minor"||studovna==="mobile-greensleeves",vanocni=studovna==="vanoce-zpevnik"||(typeof studovna==="string"&&studovna.startsWith("vanoce-")),cil=vanocni?"vanoce-zpevnik":mobile?studovna:moon?"moonlight":bach?"bach-prelude":vyraz?"vyraz":akordy?"akordy":"stupnice";
    panel.studovny??={};
    if(!panel.studovny[cil])panel.studovny[cil]=vanocni?vytvorVanocniPredlohu():mobile?(studovna==="mobile-minuet"?vytvorStudovnuBach(mobilniMenuetDveOsnovy(),true):(()=>{const skladba=mobilniRepertoar().find(x=>x.id===studovna);return vytvorStudovnuBach(skladba.data(),true,skladba);})()):moon?vytvorStudovnuBach(MOONLIGHT_DATA):bach?vytvorStudovnuBach():vyraz?vytvorVyukuVyrazu():vytvorVyukuStupnic(akordy);
    if(panel.firstElementChild!==panel.studovny[cil]){
      panel.firstElementChild?.ukonciStudovnu?.();
      panel.replaceChildren(panel.studovny[cil]);
    }
    panel.setAttribute("aria-label",bach||moon||mobile||vanocni?"Skutečné skladby":vyraz?"Hudební značky a výraz":akordy?"Výuka akordů":"Výuka stupnic");
    ui.pageHeading.textContent=vanocni?"🎄 Vánoční koledy":bach||moon||mobile?"♫ Skutečné skladby":vyraz?"♫ Hudební výraz":akordy?"♫ Akordy":NAZVY_OBRAZOVEK.scales;
    if(bach||moon||mobile||vanocni){panel.firstElementChild?.pripravZvukSkladby?.();panel.firstElementChild?.obnovRozmerySkladby?.();requestAnimationFrame(()=>panel.firstElementChild?.obnovRozmerySkladby?.());}
    if(mobile&&typeof otocDotykovouSkladbu==="function")otocDotykovouSkladbu();
  }
  if(obrazovka==="composer"&&ui.composerPanel&&typeof LubaTvorba!=="undefined"){const lib=studovna==="library",diktat=studovna==="diktat";ui.pageHeading.textContent=diktat?"♫ Hudební diktát":lib?"♫ Moje skladby":"♫ Tvorba skladeb";LubaTvorba.otevri(ui.composerPanel,diktat?"diktat":lib?"library":"new");}
  if (obrazovka === "free" || obrazovka === "lesson") aktualizujShrnutiNastaveni();
  if (obrazovka === "lesson" && typeof vykresliProfilUcitel === "function") vykresliProfilUcitel();
  if(obrazovka==="lesson"&&typeof aktualizujNastaveniLekce==="function")aktualizujNastaveniLekce();
  if (obrazovka === "lesson" && typeof aktualizujRaduPrstokladu==="function")aktualizujRaduPrstokladu();
  if(obrazovka==="lesson"&&typeof document!=="undefined"){const b=document.getElementById("lessonVisualOpen");if(b)b.hidden=!(typeof lzeOtevritVizualniTrioly==="function"&&lzeOtevritVizualniTrioly(vybranaLekce));}
  if (obrazovka === "free") zajistiVolnePole();
  if (obrazovka !== "free") zavriVolnaPole();
  if (hra) requestAnimationFrame(() => { vykresliOsnovu(); vytvorKlaviaturu(); prepniOdpoved(); });
  window.scrollTo(0, 0);
  if (obrazovka === "academy") requestAnimationFrame(() => {
    if (aktualniObrazovka !== "academy") return;
    // V portrait se aktivní kapitola může nacházet níže než první dvě.
    // Posuneme jen tolik, aby byla viditelná, bez změny schváleného rozložení.
    ui.academyLessons?.querySelector?.(".academy-chapter.is-open > .academy-chapter-toggle")?.scrollIntoView?.({block: "nearest", inline: "nearest"});
  });
}

function jdiZpet() {
  if (!ui.settingsOverlay.hidden) { zavriNastaveni(); return; }
  if (aktualniObrazovka === "play") zobrazObrazovku(navratPoHrani);
  else if(aktualniObrazovka==="lesson"&&typeof jeTeoretickaLekce==="function"&&jeTeoretickaLekce())zobrazObrazovku("academy");
  else if (aktualniObrazovka === "lesson" && typeof vizualniTrioly!=="undefined"&&vizualniTrioly)zavriVizualniTrioly();
  else if (aktualniObrazovka === "lesson") zobrazObrazovku("academy");
  else if (aktualniObrazovka === "scales") {if(!ui.scalesPanel?.firstElementChild?.zpetZeTreninku?.()){const id=ui.scalesPanel?.firstElementChild?.dataset?.vanocniPredloha;if(id)zobrazObrazovku("scales",id);else zobrazObrazovku("academy");}}
  else if(aktualniObrazovka==="composer"&&typeof LubaTvorba!=="undefined"&&LubaTvorba.jeDiktat())zobrazObrazovku("academy");
  else if (aktualniObrazovka === "intro") zobrazObrazovku("home");
  else if (aktualniObrazovka === "welcome") ukonciPruvodce();
  else if (aktualniObrazovka !== "home") zobrazObrazovku("home");
}

function otevriPotvrzeniUkonceni() {
  if (!ui.exitOverlay.hidden) return;
  navratFocusUkonceni = document.activeElement;
  const p=document.getElementById?.("exitSummary");if(p)p.textContent="Chceš opravdu odejít z aplikace?";
  ui.exitOverlay.hidden = false;
  document.body.classList.add("modal-open");
  ui.exitStay.focus({preventScroll: true});
}

function zavriPotvrzeniUkonceni() {
  ui.exitOverlay.hidden = true;
  document.body.classList.remove("modal-open");
  navratFocusUkonceni?.focus?.({preventScroll: true});
  navratFocusUkonceni = null;
}

function zpracujSystemoveZpet() {
  if (ui.debugOverlay?.hidden === false) { zavriDebugHub(); return; }
  if (!ui.exitOverlay.hidden) { zavriPotvrzeniUkonceni(); return; }
  if (!ui.resultOverlay.hidden) { ui.resultClose.click(); return; }
  if (!ui.settingsOverlay.hidden) { zavriNastaveni(); return; }
  if (aktualniObrazovka === "home") { otevriPotvrzeniUkonceni(); return; }
  jdiZpet();
}

function zachytSystemoveZpet() {
  // PWA má jediný dokument; bez ochranného záznamu v historii by
  // systémové Zpět Androidu okamžitě opustilo celou aplikaci.
  const historie = window.history;
  if (!historie?.pushState) return;
  const ochrana = {lubapianoSystemBack: true};
  try {
    if (!historie.state?.lubapianoSystemBack) historie.pushState(ochrana, "");
  } catch { return; }
  window.addEventListener("popstate", () => {
    if (potvrdilUkonceni) {
      // Po výslovném potvrzení ochranu znovu nevytváříme.
      // Prohlížeč / Android rozhodne, zda se vrátí nebo zavře okno PWA.
      historie.back();
      window.close?.();
      return;
    }
    try { historie.pushState(ochrana, ""); }
    catch { /* Pokud prohlížeč nepovolí historii, ponecháme navigaci aplikace. */ }
    zpracujSystemoveZpet();
  });
}

function potvrditUkonceni() {
  zavriPotvrzeniUkonceni();
  potvrdilUkonceni = true;
  if(typeof zastavCasSouhry==="function")zastavCasSouhry();
  if(typeof uvolniVsechnyZvuky==="function")uvolniVsechnyZvuky();
  // Přímý pokus v uživatelském gestu, ne pouze později v popstate.
  try{window.close?.();}catch{}
  if (window.history?.back) window.history.back();
  if(typeof setTimeout==="function"&&typeof document!=="undefined"){
    setTimeout(()=>{
      if(document.hidden||window.closed)return;
      potvrdilUkonceni=false;
      const h=window.history;
      try{if(h?.pushState&&!h.state?.lubapianoSystemBack)h.pushState({lubapianoSystemBack:true},"");}catch{}
      otevriPotvrzeniUkonceni();
      const p=document.getElementById("exitSummary");
      if(p)p.textContent="Android nepovolil zavřít okno. Použij systémové tlačítko Domů nebo přehled aplikací.";
    },1500);
  }
}

function jeLandscapeNastaveni() {
  return window.innerWidth >= 600 && window.innerWidth > window.innerHeight && window.innerHeight <= 650;
}

function vyberSekciNastaveni(vybrana) {
  for (const sekce of ui.settingsOverlay.querySelectorAll(".settings-sections > .settings-group")) {
    sekce.open = sekce === vybrana;
  }
}

function zavriResetPokroku() {
  if(ui.resetProgressConfirm)ui.resetProgressConfirm.hidden=true;
  if(ui.resetProgress)ui.resetProgress.hidden=false;
}
function nastavDostupnostResetu() {
  if(!ui.resetProgress)return;
  ui.resetProgress.disabled=aktualniObrazovka==="play" || !ucitelData;
  ui.resetProgress.title=ui.resetProgress.disabled?"Nejdřív ukonči cvičení.":"";
}
function otevriResetPokroku() {
  nastavDostupnostResetu();
  if(!ui.resetProgress || ui.resetProgress.disabled)return;
  ui.resetProgress.hidden=true;
  ui.resetProgressConfirm.hidden=false;
  ui.resetProgressNo.focus({preventScroll:true});
}
function vymazPokrokDotyku() {
  if(!ui.resetProgressConfirm || ui.resetProgressConfirm.hidden)return;
  nastavDostupnostResetu();
  if(ui.resetProgress.disabled){zavriResetPokroku();return;}
  const vysledek=LubaUcitel.resetDotyk(localStorage,LEKCE.length,navigaceAkademie.oblibene);
  zavriResetPokroku();
  ui.settingsStatus.hidden=false;
  if(!vysledek.ok){
    ui.settingsStatus.textContent=vysledek.obnoveno===false?"Reset se nezdařil a část dat se nepodařilo obnovit. Znovu otevři aplikaci a zkontroluj pokrok.":"Reset se nezdařil. Pokrok nebyl vymazán.";
    return;
  }
  if(ucitelPokus)LubaUcitel.zrus(ucitelPokus);
  ucitelPokus=null;
  for(const k of Object.keys(bonusData))if(k.startsWith("dotyk:"))delete bonusData[k];
  ulozBonusy();
  ucitelData=vysledek.data;
  postupAkademie=nactiPostupAkademie();
  zaznamyTrenera=nactiZaznamyTrenera();
  navigaceAkademie=nactiNavigaciAkademie();
  vybranaLekce=0;
  otevrenaKapitola=navigaceAkademie.otevrenaKapitola;
  filtrLekci="all";
  kapitolaPredFiltrem=undefined;
  lekceRezim="practice";
  dalsiKrokAkademie="practice";
  melodieKrok="read";
  melodieVzor=null;
  pomlkyKrok=0;
  if(akademieAktivni)nastavKlicAktualniLekce();
  ui.academyCoach.textContent=LEKCE[0].rada;
  pripravCviceni();
  vykresliAkademii();
  // Zůstaneme v nastavení s potvrzením; pod ním je bezpečně úvodní obrazovka.
  zobrazObrazovku("home");
  ui.settingsStatus.hidden=false;
  ui.settingsStatus.textContent="✓ Společný postup a dotykové pokusy vymazány. Začínáš od lekce 0. MIDI historie a nastavení zůstaly zachované.";
  ui.settingsDone.focus({preventScroll:true});
}
function otevriNastaveni(jenCviceni=false) {
  if (!ui.settingsOverlay.hidden) return;
  const lokalni=jenCviceni===true;
  ui.settingsOverlay.classList.toggle("lesson-settings-only",lokalni);
  ui.settingsOverlay.classList.toggle("pair-settings",lokalni&&typeof jeLekceDvojic==="function"&&jeLekceDvojic());
  const titulek=document.getElementById("settingsTitle");if(titulek)titulek.textContent=lokalni?"⚙ Nastavení cvičení":"⚙ Nastavení";
  if(lokalni){vyberSekciNastaveni(ui.settingsExercise);vykresliTempoVyukyDelek();aktualizujRezimAkademie();if(typeof vykresliKrokMelodie==="function")vykresliKrokMelodie();}
  if(typeof aktualizujNastaveniLekce==="function")aktualizujNastaveniLekce();
  if(typeof zavriResetPokroku==="function")zavriResetPokroku();
  if(typeof nastavDostupnostResetu==="function")nastavDostupnostResetu();
  if (aktualniObrazovka === "play" && bezi) pauza();
  ui.settingsOverlay.classList.toggle("settings-academy", akademieAktivni);
  ui.settingsOverlay.classList.toggle("teacher-reading-mode",(typeof ucitelRidiCteni==="function"&&ucitelRidiCteni())||(typeof ucitelRidiPolohy==="function"&&ucitelRidiPolohy()));
  if (jeLandscapeNastaveni()) vyberSekciNastaveni(ui.settingsExercise);
  else ui.settingsExercise.open = true;
  ui.settingsStatus.hidden = true;
  ui.settingsOverlay.hidden = false;
  document.body.classList.add("modal-open");
  navratFocusNastaveni = document.activeElement;
  ui.settingsClose.focus({preventScroll: true});
}

function zavriNastaveni() {
  if(typeof zavriResetPokroku==="function")zavriResetPokroku();
  ui.settingsOverlay.hidden = true;
  ui.settingsOverlay.classList.remove("lesson-settings-only","pair-settings");
  delete ui.settingsOverlay.dataset.lessonSettingsType;
  document.body.classList.remove("modal-open");
  aktualizujShrnutiNastaveni();
  navratFocusNastaveni?.focus?.({preventScroll: true});
  navratFocusNastaveni = null;
}

function pripravOvladani() {
  ui.back.addEventListener("click", jdiZpet);
  aktualizujTlacitkoPrstokladu();
  document.getElementById("midiFingering")?.addEventListener("click",()=>{
    if(typeof LubaPrstoklad==="undefined")return;
    if(!LubaPrstoklad.uloz(localStorage,!LubaPrstoklad.zapnuto(localStorage))){
      ui.settingsStatus.hidden=false;ui.settingsStatus.textContent="Nastavení prstokladu se nepodařilo uložit.";return;
    }
    aktualizujTlacitkoPrstokladu();
    if(aktualniObrazovka==="lesson")aktualizujRaduPrstokladu();
    if(aktualniObrazovka==="play"&&!jeRytmickaLekce())vykresliOsnovu();
  });
  // Trojí klepnutí na nadpis/branding otevře skryté měření, bez tlačítka
  // v běžném rozhraní. Funguje na Domů i uvnitř Akademie a cvičení.
  const trojiKlepnuti = vytvorTrojiKlepnuti(otevriDebugHub);
  for (const nadpis of [document.querySelector(".brand"), ui.pageHeading]) {
    nadpis?.addEventListener("click", (event) => trojiKlepnuti(casVstupu(event)));
  }
  ui.debugClose.addEventListener("click", zavriDebugHub);
  ui.debugCopy.addEventListener("click", () => void kopirujDebugHub());
  ui.debugUnlockAll?.addEventListener("click",prepniDebugOdemceni);
  if(typeof midiZapisnikOvladani==="function")midiZapisnikOvladani();
  ui.debugClear.addEventListener("click", () => {
    debugRadky.length = 0;
    posledniMereniDrzeni = null;
    ui.debugStatus.hidden = true;
    obnovDebugHub();
  });
  ui.debugOverlay.addEventListener("click", (event) => {
    if (event.target === ui.debugOverlay) zavriDebugHub();
  });
  document.addEventListener("keydown", (event) => {
    if (ui.debugOverlay.hidden) return;
    if (event.key === "Escape") { event.preventDefault(); zavriDebugHub(); }
    if (event.key !== "Tab") return;
    const prvky = Array.from(ui.debugOverlay.querySelectorAll("button,select,input")).filter(b=>!b.disabled&&!b.closest("[hidden]"));
    const aktualni = prvky.indexOf(document.activeElement);
    if (event.shiftKey && aktualni <= 0) { event.preventDefault(); prvky.at(-1).focus(); }
    else if (!event.shiftKey && aktualni === prvky.length - 1) { event.preventDefault(); prvky[0].focus(); }
  });
  ui.exitStay.addEventListener("click", zavriPotvrzeniUkonceni);
  ui.exitConfirm.addEventListener("click", potvrditUkonceni);
  ui.exitOverlay.addEventListener("click", (event) => {
    if (event.target === ui.exitOverlay) zavriPotvrzeniUkonceni();
  });
  document.addEventListener("keydown", (event) => {
    if (ui.exitOverlay.hidden) return;
    if (event.key === "Escape") { event.preventDefault(); zavriPotvrzeniUkonceni(); }
    if (event.key === "Tab") {
      if (event.shiftKey && document.activeElement === ui.exitStay) {
        event.preventDefault(); ui.exitConfirm.focus();
      } else if (!event.shiftKey && document.activeElement === ui.exitConfirm) {
        event.preventDefault(); ui.exitStay.focus();
      }
    }
  });
  zachytSystemoveZpet();
  document.getElementById("homeAcademy").addEventListener("click", () => {
    prepniVyuku("academy");
    if(zakladyPovinne())otevriZaklady();else zobrazObrazovku("academy");
  });
  document.getElementById("academyIntro")?.addEventListener("click",otevriZaklady);
  document.getElementById("progressIntro")?.addEventListener("click",otevriZaklady);
  document.getElementById("homeFree").addEventListener("click", () => { prepniVyuku("free"); zobrazObrazovku("free"); });
  document.getElementById("homeProgress").addEventListener("click", () => zobrazObrazovku("progress"));
  document.getElementById("homeStats")?.addEventListener("click",()=>{statistikyProfil=ucitelProfil();zobrazObrazovku("stats");});
  document.getElementById("homeComposer")?.addEventListener("click",()=>zobrazObrazovku("composer","new"));
  document.getElementById("homeCompositions")?.addEventListener("click",()=>zobrazObrazovku("composer","library"));
  ui.statsPanel?.querySelectorAll("button[data-stats-profile],button[data-stats-mode],button[data-stats-period]").forEach(b=>b.addEventListener("click",()=>{
    if(b.dataset.statsProfile)statistikyProfil=b.dataset.statsProfile;
    if(b.dataset.statsMode)statistikyRezim=b.dataset.statsMode;
    if(b.dataset.statsPeriod)statistikyObdobi=b.dataset.statsPeriod;
    vykresliStatistiky();
  }));
  document.getElementById("homeContinue").addEventListener("click", () => {
    prepniVyuku("academy");
    if(zakladyPovinne())otevriZaklady();else if(dostupnaVyukaHotova())zobrazObrazovku("academy");else vyberLekci(domaciCil());
  });
  for (const [jmeno, zaklad] of Object.entries(VOLNA_POLE)) {
    document.getElementById(`${zaklad}Toggle`).addEventListener("click", () => prepnoutVolnePole(jmeno));
    document.querySelectorAll(`#${zaklad}Options button[data-${jmeno === "mode" ? "mode" : jmeno}]`).forEach((tlacitko) => {
      tlacitko.addEventListener("click", () => {
        if (!jeLandscapeVolnyTrenink()) zavriVolnaPole();
      });
    });
  }
  ui.freeTempoMinus.addEventListener("click", () => nastavTempo(volba.tempo - 5));
  ui.freeTempoPlus.addEventListener("click", () => nastavTempo(volba.tempo + 5));
  document.getElementById("freeModeDone").addEventListener("click", zavriVolnaPole);
  document.getElementById("lessonSettingsButton").addEventListener("click",()=>otevriNastaveni(true));
  document.getElementById("teacherAuto").addEventListener("click",()=>zmenVlastniCteni(null));
  document.getElementById("teacherManual").addEventListener("click",()=>{const p=planCteniUcitel();zmenVlastniCteni(vlastniCteni()||{mode:p.mode,tempo:p.tempo||35,answer:"keyboard"});});
  document.querySelectorAll("[data-manual-reading]").forEach(b=>b.addEventListener("click",()=>{const v=vlastniCteni();if(v)zmenVlastniCteni({...v,mode:b.dataset.manualReading});}));
  document.querySelectorAll("[data-manual-answer]").forEach(b=>b.addEventListener("click",()=>{const v=vlastniCteni();if(v)zmenVlastniCteni({...v,answer:b.dataset.manualAnswer});}));
  for(const [id,delta] of [["teacherTempoMinus",-5],["teacherTempoPlus",5]])document.getElementById(id).addEventListener("click",()=>{const v=vlastniCteni();if(v)zmenVlastniCteni({...v,tempo:omezTempo(v.tempo+delta,20)});});
  document.getElementById("freeStart").addEventListener("click", () => {
    if(volneVolby.dual==="mixed"&&volba.clef==="both"&&ucitelProfil()!=="midi"){volneVolby.dual="alternate";ulozVolneVolby();}
    pripravCviceni();
    soustredeniRucne = false;
    navratPoHrani = "free";
    zobrazObrazovku("play");
    spustCviceni();
  });
  ui.settingsButton.addEventListener("click", otevriNastaveni);
  ui.settingsClose.addEventListener("click", zavriNastaveni);
  ui.settingsDone.addEventListener("click", zavriNastaveni);
  document.getElementById("welcomePrevious")?.addEventListener("click",()=>{krokPruvodce=Math.max(0,krokPruvodce-1);vykresliPruvodce();});
  document.getElementById("welcomeNext")?.addEventListener("click",()=>{
    if(krokPruvodce+1>=LubaZaklady.PRUVODCE.length)ukonciPruvodce();
    else{krokPruvodce++;vykresliPruvodce();}
  });
  document.getElementById("welcomeSkip")?.addEventListener("click",ukonciPruvodce);
  document.getElementById("settingsWelcome")?.addEventListener("click",()=>{
    if(aktualniObrazovka==="play"){ui.settingsStatus.hidden=false;ui.settingsStatus.textContent="Nejdřív ukonči rozehrané cvičení.";return;}
    zavriNastaveni();otevriPruvodce();
  });
  ui.resetProgress?.addEventListener("click",otevriResetPokroku);
  ui.resetProgressNo?.addEventListener("click",()=>{zavriResetPokroku();ui.resetProgress.focus({preventScroll:true});});
  ui.resetProgressYes?.addEventListener("click",vymazPokrokDotyku);
  ui.settingsOverlay.querySelectorAll(".settings-sections > .settings-group > summary").forEach((souhrn) => {
    souhrn.addEventListener("click", (event) => {
      if (!jeLandscapeNastaveni()) return;
      event.preventDefault();
      vyberSekciNastaveni(souhrn.parentElement);
    });
  });
  ui.settingsOverlay.addEventListener("click", (event) => {
    if (event.target === ui.settingsOverlay) zavriNastaveni();
  });
  document.addEventListener("keydown", (event) => {
    if (ui.settingsOverlay.hidden) return;
    if (event.key === "Escape") { event.preventDefault(); zavriNastaveni(); return; }
    if (event.key !== "Tab") return;
    const prvky = [...ui.settingsOverlay.querySelectorAll("button:not([disabled]), input:not([disabled]), summary")]
      .filter((prvek) => prvek.getClientRects().length > 0);
    if (!prvky.length) return;
    if (event.shiftKey && document.activeElement === prvky[0]) { event.preventDefault(); prvky.at(-1).focus(); }
    else if (!event.shiftKey && document.activeElement === prvky.at(-1)) { event.preventDefault(); prvky[0].focus(); }
  });
  ui.sound.addEventListener("click", () => nastavZvuk(!zvukZapnuty));
  document.getElementById("audioTestWeb")?.addEventListener("click",()=>testZvukuAplikace("web"));
  document.getElementById("audioTestMedia")?.addEventListener("click",()=>testZvukuAplikace("media"));
  document.getElementById("audioTestMidi")?.addEventListener("click",()=>void testMidiVystupu());
  document.getElementById("audioOutputWeb")?.addEventListener("click",()=>nastavVystupZvuku("web"));
  document.getElementById("audioOutputMidi")?.addEventListener("click",()=>nastavVystupZvuku("midi"));
  aktualizujVystupZvuku();
  document.querySelectorAll("button[data-academy-branch]").forEach(b=>b.addEventListener("click",()=>{
    const nova=b.dataset.academyBranch;if(nova===vetevAkademie&&filtrLekci==="all")return;
    if(nova!==vetevAkademie){vetevAkademie=nova;otevrenaKapitola=null;kapitolaPredFiltrem=undefined;navigaceAkademie.otevrenaKapitola=null;ulozNavigaciAkademie();}
    else if(filtrLekci!=="all"){zmenFiltrAkademie("all");return;}
    filtrLekci="all";ui.academyLessons.scrollTop=0;vykresliSeznamLekci({resetDetail:true});
  }));
  document.getElementById("academyFooterSettings")?.addEventListener("click",otevriNastaveni);
  document.querySelectorAll("button[data-lesson-filter]").forEach((tlacitko) => tlacitko.addEventListener("click", () => {
    ui.academyLessons.scrollTop=0;
    zmenFiltrAkademie(tlacitko.dataset.lessonFilter);
  }));
  ui.lessonRecent.addEventListener("click", () => {
    const posledni = domaciCil();
    if (!lekceOdemcena(posledni)) return;
    filtrLekci = "all";
    kapitolaPredFiltrem = undefined;
    otevrenaKapitola = kapitolaProLekci(posledni);
    vyberLekci(posledni);
  });
  document.getElementById("academyPreviewOpen").addEventListener("click", () => vyberLekci(domaciCil()));
  ui.resultAgain.addEventListener("click", () => {
    if(ui.resultOverlay.songAgain){const again=ui.resultOverlay.songAgain;ui.resultOverlay.songAgain=null;skryjVysledky();again();return;}
    skryjVysledky();
    if(dalsiKrokAkademie==="available-done"){dalsiKrokAkademie="practice";zobrazObrazovku("academy");return;}
    if(bonusAktivni||dalsiKrokAkademie==="bonus"){
      dalsiKrokAkademie="practice";
      zobrazObrazovku("lesson");vykresliAkademii();return;
    }
    if (akademieAktivni) {
      if(cviceni.some(n=>Number.isInteger(n.polohaPrstu))&&dalsiKrokAkademie!=="next"&&lekceRezim==="practice"){
        // Před každou novou polohou dostane žák nový výklad a sám spustí hru.
        zobrazObrazovku("lesson");vykresliAkademii();aktualizujRaduPrstokladu();return;
      }
      if (dalsiKrokAkademie === "next") {
        const cil=dalsiHlavniLekce(vybranaLekce,LEKCE);
        if(cil<0||!lekceOdemcena(cil)){zobrazObrazovku("academy");vykresliAkademii();return;}
        if(LEKCE[cil]?.typ==="theory"||LEKCE[cil]?.krok==="rhythm-final"||(typeof maZobrazitVizualniVyklad==="function"&&maZobrazitVizualniVyklad(cil))){vyberLekci(cil);return;}
        vybranaLekce = cil;
        pomlkyKrok=0;
        navigaceAkademie.posledni = vybranaLekce;
        otevrenaKapitola = kapitolaProLekci(vybranaLekce);
        navigaceAkademie.otevrenaKapitola = otevrenaKapitola;
        ulozNavigaciAkademie();
      }
      nastavKlicAktualniLekce();
      if(typeof bonusProLekci==="function"&&bonusProLekci()){zobrazObrazovku("lesson");vykresliAkademii();return;}
      if(dalsiKrokAkademie==="rest-next")pomlkyKrok=Math.min((typeof kratkePomlkyPocetKroku==="function"?kratkePomlkyPocetKroku():4)-1,pomlkyKrok+1);
      if (dalsiKrokAkademie === "melody-onset") melodieKrok = "onset";
      else if (dalsiKrokAkademie === "melody-full") melodieKrok = "full";
      if (vybranaLekce === 28) melodieVzor=null;
      lekceRezim = ["next", "melody-onset", "melody-full","rest-next"].includes(dalsiKrokAkademie) ? "practice" : dalsiKrokAkademie;
      ui.academyCoach.textContent = LEKCE[vybranaLekce].rada;
      vykresliAkademii();
      pripravCviceni();
    }
    if(!(typeof jeKlidZaveru==="function"&&jeKlidZaveru())) {
      if (!(akademieAktivni && vybranaLekce === 28)) spustCviceni();
    }
    nastavPanelSoustredeni(false, false);
  });
  if (ui.resultRepeatMelody) ui.resultRepeatMelody.addEventListener("click", () => {
    if (!akademieAktivni || vybranaLekce !== 28 || lekceRezim !== "practice" || bonusAktivni || bonusProLekci()) return;
    pripravCviceni();
    nastavPanelSoustredeni(false, false);
  });
  ui.resultClose.addEventListener("click", () => {
    if(ui.resultOverlay.songAgain){ui.resultOverlay.songAgain=null;skryjVysledky();return;}
    skryjVysledky();
    if (ui.shell.classList.contains("focus")) nastavSoustredeni(false);
    zobrazObrazovku(navratPoHrani);
    (akademieAktivni ? ui.lessonPractice : document.getElementById("freeStart")).focus({preventScroll: true});
  });
  document.addEventListener("keydown", (event) => {
    if (ui.resultOverlay.hidden) return;
    if (event.key === "Escape") {
      event.preventDefault();
      ui.resultClose.click();
    } else if (event.key === "Tab") {
      if (event.shiftKey && document.activeElement === ui.resultAgain) {
        event.preventDefault();
        ui.resultClose.focus();
      } else if (!event.shiftKey && document.activeElement === ui.resultClose) {
        event.preventDefault();
        ui.resultAgain.focus();
      }
    }
  });
  document.querySelectorAll("button[data-mode]").forEach((button) => button.addEventListener("click", () => zmenNastaveni("mode", button.dataset.mode)));
  document.querySelectorAll("button[data-academy-mode]").forEach((button) => button.addEventListener("click", () => {
    if ((typeof jeLekceDvojic==="function"&&jeLekceDvojic()) || (typeof jeKontextoveCteni==="function"&&jeKontextoveCteni()) || !akademieAktivni || volba.mode === button.dataset.academyMode || (typeof ucitelRidiCteni==="function"&&ucitelRidiCteni()) || (typeof ucitelRidiPolohy==="function"&&ucitelRidiPolohy())) return;
    volba.mode = button.dataset.academyMode;
    akademieVolby.mode = volba.mode;
    ulozVolbyAkademie();
    aktualizujRezimAkademie();
    vyberTlacitko("mode", volba.mode);
    pripravCviceni();
    aktualizujShrnutiNastaveni();
  }));
  document.querySelectorAll("button[data-academy-answer]").forEach((button) => button.addEventListener("click", () => {
    if(typeof jeLekceDvojic==="function"&&jeLekceDvojic())return;
    if(typeof jeKontextoveCteni==="function"&&jeKontextoveCteni())return;
    if(typeof ucitelRidiCteni==="function"&&ucitelRidiCteni())return;
    zmenNastaveni("answer", button.dataset.academyAnswer);
    document.querySelectorAll("button[data-academy-answer]").forEach((b) => b.setAttribute("aria-pressed", String(b === button)));
  }));
  document.querySelectorAll("button[data-melody-step]").forEach(b => b.addEventListener("click", () => {
    if (vybranaLekce !== 28) return;
    melodieKrok = ["read","onset","full"].includes(b.dataset.melodyStep) ? b.dataset.melodyStep : "read";
    // Ruční i automatická volba nového kroku připraví novou melodii.
    melodieVzor = null;
    vykresliAkademii();
    pripravCviceni();
  }));
  document.getElementById("lessonBonusManual")?.addEventListener("click",bonusRucne);
  document.getElementById("lessonVisualOpen")?.addEventListener("click",otevriVizualniTrioly);
  document.getElementById("lessonVisualContinue")?.addEventListener("click",pokracujZVykladu);
  ui.lessonPractice.addEventListener("click", () => spustLekci("practice"));
  ui.lessonExam.addEventListener("click", () => spustLekci("exam"));
  document.querySelectorAll("button[data-rest-step]").forEach(b=>b.addEventListener("click",()=>{
    if(!jeLekcePomlk())return;
    pomlkyKrok=Math.max(0,Math.min((typeof kratkePomlkyPocetKroku==="function"?kratkePomlkyPocetKroku():4)-1,Number(b.dataset.restStep)||0));
    vykresliAkademii();pripravCviceni();
  }));
  document.getElementById("shortRestPulse")?.addEventListener("click",()=>{kratkePomlkyMezikliky=!kratkePomlkyMezikliky;vykresliTempoVyukyDelek();});
  document.querySelectorAll("button[data-metronome-volume]").forEach(b=>b.addEventListener("click",()=>{
    akademieVolby.metronomHlasitost=Math.max(1,Math.min(3,Number(b.dataset.metronomeVolume)||2));
    ulozVolbyAkademie();vykresliTempoVyukyDelek();zahrajKlikRytmu(true);
  }));
  document.querySelectorAll("button[data-rhythm-tempo]").forEach((tlacitko) => tlacitko.addEventListener("click", () => {
    if (!akademieAktivni || (!jeRytmickaLekce()&&!jeCasovanaSouhra())) return;
    const tempo = Number(tlacitko.dataset.rhythmTempo);
    if (!TEMPA_RYTMU_AKADEMIE.includes(tempo) || (!jeCasovanaSouhra()&&jeUvodniDoba())) return; // pevné úvodní tempo nesmí přepsat nastavení dalších lekcí
    if(jeCasovanaSouhra()){akademieVolby.souhraTempo=tempo;}
    else akademieVolby.rytmusTempo = tempo;
    ulozVolbyAkademie();
    if(jeCasovanaSouhra()&&aktualniObrazovka==="lesson")vykresliUvodDvojic();
    vykresliTempoVyukyDelek();
    pripravCviceni();
    aktualizujShrnutiNastaveni();
  }));
  ui.rhythmListen.addEventListener("click", () => spustRytmus("demo"));
  document.querySelectorAll("button[data-final-mode]").forEach(b=>b.addEventListener("click",()=>{
    if(!jeZaverecnyRytmus()||aktualniObrazovka==="play")return;
    finaleRezim=b.dataset.finalMode==="moving"?"moving":"still";try{localStorage.setItem("lubapiano-final-mode",finaleRezim);}catch{}
    vykresliTempoVyukyDelek();pripravCviceni();
  }));
  document.getElementById("finalGuideToggle")?.addEventListener("click",()=>{
    if(!jeZaverecnyRytmus()||aktualniObrazovka==="play")return;
    finaleVoditko=!finaleVoditko;try{localStorage.setItem("lubapiano-final-guide",finaleVoditko?"on":"off");}catch{}
    vykresliTempoVyukyDelek();
  });
  ui.rhythmTry.addEventListener("click", () => {
    if(typeof jeKlidZaveru==="function"&&jeKlidZaveru()&&finaleTakty?.faze==="run"){
      zastavRytmus();uvolniVsechnyZvuky();
      if(lekceRezim==="exam"){pripravCviceni();zpetnaVazba("Zkouška přerušena. Nová zkouška začíná od prvního taktu.");}
      else pripravZaverecnyTakt(finaleTakty.poradi);
      return;
    }
    if (rytmusStav?.typ === "run" && spusteno && !hotovo) pauza();
    else spustRytmus("run");
  });
  ui.durationMetronomeToggle.addEventListener("click", () => {
    akademieVolby.metronomDelek = !akademieVolby.metronomDelek;
    ulozVolbyAkademie();
    vykresliMetronomDelek();
  });
  ui.rhythmHelpToggle.addEventListener("click", () => {
    if (bonusAktivni || lekceRezim === "exam" || (typeof jeMelodieRytmu === "function" && jeMelodieRytmu())) return;
    akademieVolby.pomocnaLinkaRytmu = akademieVolby.pomocnaLinkaRytmu === false;
    ulozVolbyAkademie();
    vykresliPomocnouLinkuRytmu();
    aktualizujPomocnouLinkuRytmu();
  });
  document.querySelectorAll("button[data-clef]").forEach((button) => button.addEventListener("click", () => {if(!akademieAktivni){volneVolby.dual="alternate";ulozVolneVolby();}zmenNastaveni("clef", button.dataset.clef);}));
  document.getElementById("freeBothHands")?.addEventListener("click",()=>{if(ucitelProfil()!=="midi")return;volneVolby.dual="mixed";ulozVolneVolby();zmenNastaveni("clef","both");if(!jeLandscapeVolnyTrenink())zavriVolnaPole();});
  document.querySelectorAll("button[data-free-range]").forEach(b=>b.addEventListener("click",()=>{volneVolby.rozsah=b.dataset.freeRange;ulozVolneVolby();pripravCviceni();aktualizujShrnutiNastaveni();if(!jeLandscapeVolnyTrenink())zavriVolnaPole();}));
  document.querySelectorAll("button[data-free-length]").forEach(b=>b.addEventListener("click",()=>{volneVolby.minuty=Number(b.dataset.freeLength);ulozVolneVolby();pripravCviceni();aktualizujShrnutiNastaveni();if(!jeLandscapeVolnyTrenink())zavriVolnaPole();}));
  document.querySelectorAll("button[data-answer]").forEach((button) => button.addEventListener("click", () => zmenNastaveni("answer", button.dataset.answer)));
  document.querySelectorAll("button[data-error]").forEach((button) => button.addEventListener("click", () => zmenNastaveni("error", button.dataset.error)));
  document.querySelectorAll("button[data-orientation]").forEach((button) => button.addEventListener("click", async () => {
    const ok=await nastavOrientaci(button.dataset.orientation);
    ui.settingsStatus.hidden = false;
    ui.settingsStatus.textContent = ok
      ? "Nastavení orientace je hotové. ✓"
      : "Telefon nepovolil vynucené otočení. Můžeš ho otočit ručně.";
  }));
  ui.rotate.addEventListener("click", async () => {
    const cil = cilOtoceni(window.innerWidth, window.innerHeight);
    // Nenech tlačítko záviset na neukončeném systémovém příslibu.
    if(ui.rotate.dataset.otaceni==="1")return;
    ui.rotate.dataset.otaceni="1";
    try{
      const ok=await nastavOrientaci(cil,true);
      if(ui.orientationToast)ui.orientationToast.hidden=true;
      if(!ok&&aktualniObrazovka!=="play"&&cilOtoceni(window.innerWidth,window.innerHeight)===cil)ukazOrientaciStatus("Telefon nepovolil otočení tlačítkem. Otoč ho prosím ručně.");
    }finally{delete ui.rotate.dataset.otaceni;ui.rotate.disabled=false;}
  });
  ui.tempo.addEventListener("input", () => nastavTempo(Number(ui.tempo.value)));
  ui.tempoMinus.addEventListener("click", () => nastavTempo(volba.tempo - 5));
  ui.tempoPlus.addEventListener("click", () => nastavTempo(volba.tempo + 5));
  ui.settingsTempoMinus.addEventListener("click", () => nastavTempo(volba.tempo - 5));
  ui.settingsTempoPlus.addEventListener("click", () => nastavTempo(volba.tempo + 5));
  ui.academyTempoMinus.addEventListener("click", () => nastavTempo(volba.tempo - 5));
  ui.academyTempoPlus.addEventListener("click", () => nastavTempo(volba.tempo + 5));
  ui.preview.addEventListener("input", () => nastavNahled(Number(ui.preview.value)));
  document.getElementById("freePedal")?.addEventListener("click",()=>nastavVolnyPedal(!volnyPedal));
  document.getElementById("restartButton")?.addEventListener("click",znovuCviceni);
  ui.start.addEventListener("click", () => {
    spustCviceni();
    nastavPanelSoustredeni(false, false);
  });
  document.getElementById("pairResume")?.addEventListener("click",()=>{if(jeLekceDvojic()&&rucnePozastaveno)pauza();});
  ui.pause.addEventListener("click", () => {
    pauza();
    if (bezi) nastavPanelSoustredeni(false, false);
  });
  ui.scoreControlsButton.addEventListener("click", () => {
    nastavPanelSoustredeni(!ui.shell.classList.contains("controls-open"));
  });
  ui.focusPanelClose.addEventListener("click", () => nastavPanelSoustredeni(false));
  ui.midi.addEventListener("click", () => void pripojMidi());
  ui.focus.addEventListener("click", () => {
    soustredeniRucne = true;
    if (ui.shell.classList.contains("focus") && bezi && !(typeof jeLekceDvojic==="function"&&jeLekceDvojic())) pauza();
    nastavSoustredeni(!ui.shell.classList.contains("focus"));
  });
  if(typeof ResizeObserver==="function"){
    const pozorovatelKlidu=new ResizeObserver(()=>obnovRozmeryKlidoveOsnovy());
    pozorovatelKlidu.observe(ui.svg);
  }
  window.addEventListener("resize", () => {
    if(aktualniObrazovka==="academy")presunFiltryAkademie();
    if(aktualniObrazovka==="academy"&&ui.academyCards&&ui.academyCards.hidden===window.matchMedia("(orientation: landscape)").matches){
      vykresliSeznamLekci({resetDetail:true});
      ui.academyLessons.querySelector(".academy-chapter.is-open > .academy-chapter-toggle")?.scrollIntoView?.({block:"nearest",inline:"nearest"});
    }
    if (!ui.settingsOverlay.hidden && jeLandscapeNastaveni()) {
      const otevrena = [...ui.settingsOverlay.querySelectorAll(".settings-sections > .settings-group")]
        .find((sekce) => sekce.open) || ui.settingsExercise;
      vyberSekciNastaveni(otevrena);
    }
    if (!jeLandscapeSoustredeni()) nastavPanelSoustredeni(false, false);
    if (aktualniObrazovka === "free") {
      if (jeLandscapeVolnyTrenink()) zajistiVolnePole();
      else zavriVolnaPole();
    }
    prelozTempo();
    rozmistniRytmickaTlacitka();
    // Před začátkem nové série vždy připrav vhodný rozsah pro aktuální
    // orientaci. Rozjeté cvičení při otočení nikdy nepřerušujeme.
    const naSirku = window.innerWidth > window.innerHeight;
    if (volba.clef === "both" && !spusteno && orientaceGenerovani !== naSirku) pripravCviceni();
    else vykresliOsnovu();
    vytvorKlaviaturu();
    prepniOdpoved();
    aktualizujTlacitkoOtoceni();
    if (ui.shell.classList.contains("focus")) window.scrollTo(0, 0);
  });
  // Diagnostika skutečných touchstart událostí i při zásahu mimo klávesu.
  document.addEventListener("touchstart",event=>{
    if(aktualniObrazovka!=="play"||!bezi||!cviceni[index]?.drzeni)return;
    const popis=Array.from(event.changedTouches||[]).map(t=>{
      const k=t.target?.closest?.(".piano-key");
      return "t"+t.identifier+"="+(k?.dataset?.midi??"mimo klaviaturu")+"@"+Math.round(t.clientX)+","+Math.round(t.clientY);
    }).join(" ");
    debugCteni("DOTYK RAW",null,casVstupu(event),"aktivní="+event.touches.length+" · "+popis);
  },{capture:true,passive:true});
  document.addEventListener("visibilitychange", () => {
    if(document.hidden&&typeof zastavVizualniPoslech==="function")zastavVizualniPoslech();
    if(document.hidden&&aktualniObrazovka==="scales"&&ui.scalesPanel?.firstElementChild?.classList?.contains("song-study"))ui.scalesPanel.firstElementChild.ukonciStudovnu?.();
    if (document.hidden) uvolniVsechnyZvuky();
    if (document.hidden && bezi) pauza();
    if (document.hidden && rytmusStav?.typ === "demo") zastavRytmus();
  });
  window.addEventListener("blur", uvolniVsechnyZvuky);
  window.addEventListener("blur",zastavVizualniPoslech);
  window.addEventListener("blur",zastavDoprovodUkazku);
  document.addEventListener("visibilitychange",()=>{if(document.hidden)zastavDoprovodUkazku();});
  // V hlavičce uvádíme skutečně spuštěný JS, ne potenciálně novější HTML.
  const znackaVerze=document.querySelector(".brand-version");
  if(znackaVerze)znackaVerze.textContent=DEBUG_VERZE;
  if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost")) {
    ui.reload.addEventListener("click", () => location.reload());
    const overVerzi = () => {
      pwaDiagnostika.duvod = navigator.serviceWorker.controller ? "čekám na odpověď SW" : "bez aktivního SW";
      navigator.serviceWorker.controller?.postMessage({type:"GET_APP_VERSION"});
    };
    navigator.serviceWorker.addEventListener("message", (event) => {
      if (event.source !== navigator.serviceWorker.controller || event.data?.type !== "APP_VERSION") return;
      pwaDiagnostika.worker = String(event.data.version || "?");
      const novejsi = jeNovejsiVerze(event.data.version, DEBUG_VERZE);
      pwaDiagnostika.duvod = novejsi ? "SW novější než JS" : "SW není novější než JS";
      ui.updateNotice.hidden = !novejsi;
      if(ui.debugOverlay?.hidden===false)obnovDebugHub();
    });
    navigator.serviceWorker.addEventListener("controllerchange", overVerzi);
    overVerzi();
    window.addEventListener("load", () => {
      void navigator.serviceWorker.register("./sw.js")
        .then(() => navigator.serviceWorker.ready)
        .then((registrace) => { overVerzi(); registrace.active?.postMessage({type: "PREFETCH_PIANO"}); })
        .catch(() => {});
    });
  }
}

pripravRozlozeni();
pripravOvladani();
pripravFullscreenPwa();
aktualizujTlacitkoZvuku();
aktualizujTlacitkoOtoceni();
nastavTempo(volba.tempo);
vytvorKlaviaturu();
vytvorNazvy();
prepniOdpoved();
pripravCviceni();
prepniVyuku("academy");
zobrazObrazovku("home");
if(typeof LubaZaklady!=="undefined"&&!LubaZaklady.videlPruvodce(localStorage)&&!maDosavadniVyuku()){
  const p=LubaZaklady.nacti(localStorage);
  if(!p.hotovo&&p.stupen===0&&p.otazka===0&&!p.chyba)otevriPruvodce();
}
