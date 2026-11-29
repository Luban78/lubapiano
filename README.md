# LubaPiano 0.1.8.22

Offline-first PWA pro trénink poznávání not s volitelným USB MIDI vstupem z Kurzweil M90.

## Navigace od 0.1.8.0

Úvodní **Domů** obsahuje pokračování v poslední lekci, **Akademii**, **Volný trénink** a **Můj pokrok**. Výběr kapitoly a samotný detail lekce jsou oddělené obrazovky. Cvičení pak otevře vlastní hrací plochu; po zavření výsledků se vrací na stránku, ze které bylo spuštěno. Nastavení výuky, zvuku, MIDI a orientace jsou soustředěné do jednoho rozbalovacího modalu pod ozubeným kolečkem. Dosavadní postup i klíče localStorage zůstávají stejné.

Od **0.1.8.1** jsou přepínače klíče, režimu, tempa a odpovědi také přímo na stránce Volného tréninku: klepni na řádek, vyber možnost a nabídka se sama zavře. Tempo má opakované kroky po pěti a tlačítko Hotovo. Na všech běžných obrazovkách je otočení před ozubeným kolečkem; spodní popisek verze zmizel a seznam Akademie vyplní dostupnou výšku obrazovky. Od **0.1.8.2** zůstávají bez velkých obalů jednotlivé obrazovky a modal Nastavení, ale karty kapitol, volby tréninku a tlačítka domovské obrazovky mají znovu jasné ohraničení.

Od **0.1.8.3** používají běžné obrazovky na telefonu otočeném na šířku kompaktní více-sloupcové rozložení. Domů skládá pokračování vedle dvou hlavních voleb, Akademie umístí filtry a návrat do lekce do jedné řady a kapitoly do tří sloupců. Volný trénink má tři volby vedle sebe a jejich rozbalené nabídky se zobrazují jako lokální nabídky. Detail lekce a přehled pokroku využívají dvě vedlejší oblasti. **Běžné obrazovky nepotřebují celostránkové rolování**, pokud na ně obsah vejde; při otevření velkého seznamu nebo na mimořádně nízkém displeji zůstává obsah přístupný vlastním rolováním. Hrací soustředění a zobrazení na výšku se nemění.

Od **0.1.8.4** se otevřená kapitola Akademie na šířku roztáhne přes celou řadu. Všechny čtyři hotové houslové lekce mají plnohodnotná klikací tlačítka, bez ořezání uvnitř malé karty. Seznam ostatních kapitol má vlastní scroll tam, kde je potřeba. Karty na Domů a bloky detailu lekce už se neuměle nenatahují na výšku jen kvůli volnému místu.

Od **0.1.8.5** má úvodní obrazovka na šířku schválené rozložení: vlevo tři stejně velké vstupy Akademie, Volný trénink a Můj pokrok, vpravo větší náhled poslední lekce s její skutečnou radou a tlačítkem Pokračovat. Uvítací slogany jsou pryč, místo zabírají potřebné funkce. Změna se týká pouze Domů; rozložení ostatních obrazovek i výuková a herní logika zůstávají stejné.

Od **0.1.8.6** má Akademie v landscape schválené rozložení číslo 1: vlevo stálý seznam šesti kapitol, vpravo záhlaví/filtry a buď náhled poslední lekce (sbaleno), nebo plnohodnotné karty vybrané kapitoly (rozbaleno). Každá část má vlastní případné rolování a rozbalování nemění rozměry ostatních prvků. Na výšku zůstává původní svislý seznam. Uložené lekce, slabiny, testy, MIDI, cvičení a statistiky zůstávají zachované.

Od **0.1.8.7** má detail vybrané lekce v landscape schválený návrh A: velký název nad dvěma čitelnými oblastmi pro učitele (60 %) a trenéra (40 %), dole samostatnou řadu tří funkčních tlačítek. Karta trenéra zobrazí skutečný počet sérií a poslední výsledek; bez výsledku ukáže pomlčku. Na úzké šířce se popisek nastavení zkrátí. Delší doporučení se může posouvat uvnitř oblasti, obrazovka na výšku zůstává beze změny.

Od **0.1.8.8** má Volný trénink na šířku schválený návrh B: vlevo tři pevné položky (klíč, režim/tempo, odpověď), vpravo vždy právě jeden panel s velkými volbami. Rozbalení nic nepřekrývá ani neposouvá, pravý panel se při nedostatku výšky posouvá samostatně a Začít trénink zůstává vpravo dole. Výchozí otevřenou položkou je Notový klíč; kliknutí na volbu nevypíná pravý panel. Na výšku zůstává původní accordion a volby se po výběru zavírají. Výuková logika, MIDI a herní prostředí jsou beze změny.

Od **0.1.8.9** má Můj pokrok na šířku schválený návrh C – Hudební cesta: vlevo kruh se skutečným procentem dokončených vydaných lekcí a dvě další uložené statistiky, vpravo čitelná cesta jednotlivými lekcemi v pořadí výuky, do kterých lze klepnout. Dokončené, aktuální a zamčené lekce mají odlišný stav. Když později přibudou další kapitoly, kruh přejde z názvu houslového klíče na „Akademie“ a započítá všechny existující lekce; nejde o předstíraný postup celou budoucí výukou. Obě části se na nízkém displeji posouvají samostatně. Portrait, MIDI i ukládaná data zůstávají stejné.

Od **0.1.8.10** má Nastavení na šířku schválený návrh A: vlevo čtyři neměnné sekce Cvičení, Zvuk piana, MIDI zařízení a Zobrazení; vpravo se zobrazuje vždy právě jedna. Detail se při delším obsahu posouvá samostatně, tlačítko Hotovo zůstává dole a ovládání je čitelnější. Nastavení Cvičení ukazuje skutečné volby Akademie nebo Volného tréninku podle kontextu; tempo má také přesná tlačítka −/+ po pěti. Portrait zachovává původní rozbalovací sekce a výuková, MIDI ani zvuková logika se nemění.

Od **0.1.8.11** jsou v Nastavení Akademie na šířku tři přehledné vodorovné řádky Režim, Tempo a Odpověď. Krátké popisky nahradily dlouhé věty a detaily v tlačítkách jen v landscape. Výběry i tempo po pěti zůstaly funkční a ovládací prvky dostatečně velké; na běžném telefonu se mají vejít bez posouvání. Při mimořádně malé výšce zůstává záložní scroll. Ostatní sekce Nastavení, Volný trénink a zobrazení na výšku jsou beze změny.

Od **0.1.8.12** Akademie skutečně začíná druhou kapitolu: po čtyřech houslových lekcích následuje Lekce 5 „První tři basové noty“ (G2, A2, H2) s vlastním vysvětlením poloh na basové osnově, skutečnou basovou klaviaturou a dosavadním offline trenérem. Odemkne se až po zvládnutí Lekce 4 dvěma 100% zkouškami, všechna stará uložená data zůstávají kompatibilní. Zároveň je opraveno zobrazení rozbalených lekcí Akademie na výšku: lekce se uvnitř kapitoly skutečně ukážou, seznam zůstává posuvný. Landscape rozložení a ostatní obrazovky se nemění.

Od **0.1.8.13** je opraven předchozí nedostatečný pokus o zobrazení lekcí na výšku: svislý seznam kapitol nyní používá flex místo mřížky, která na některých telefonech ořezávala rozbalený obsah. Otevřená kapitola má přirozenou výšku, ukazuje tlačítka lekcí a seznam má vlastní posouvání. Přibyl test skutečného kliknutí na basovou kapitolu, odkrytí Lekce 5, jejího spuštění a opětovného sbalení. Landscape a výukové chování se nemění.

Od **0.1.8.14** přibyly tři další postupné lekce basového klíče: Lekce 6 „Střed basové osnovy“ (přidává C3 a D3), Lekce 7 „Celá basová osnova“ (doplňuje E3, F3, G3, A3) a Lekce 8 „Noty pod basovou osnovou“ (C2, D2, E2, F2 s pomocnými linkami). Spolu s první basovou lekcí tak druhá kapitola obsahuje čtyři skutečně hratelné lekce a Akademie celkem osm. Nové noty mají vlastní rady osobního trenéra; všechny leží v rozsahu C2–H3, který umí dvouoktávová klaviatura na šířku. Lekce se odemykají postupně po dvou 100% zkouškách; pět už zvládnutých lekcí i veškeré uložené výsledky zůstávají zachované. Vzhled a ostatní kapitoly jsou beze změny.

Od **0.1.8.15** pokračuje Akademie třemi lekcemi střídání obou klíčů: Lekce 9 „Nejdřív poznej klíč“ (3 + 3 známé noty), Lekce 10 „Přepínej bez počítání“ (5 + 5 not) a Lekce 11 „Obě osnovy odspodu nahoru“ (9 + 9 not). Na herní ploše jsou obě osnovy, ale každá z dvaceti not patří právě do jedné z nich; obě se střídají vyváženě po deseti. Akademie vybírá pro každý klíč pouze jeho vlastní noty a používá stávající nahraný zvuk, MIDI i adaptivní procvičování. Všechny noty zůstávají uvnitř osnov i na krátkém telefonu na šířku. Zároveň Akademie nově ukládá právě otevřenou kapitolu; při návratu z lekce nebo opětovném otevření aplikace už neskočí automaticky na houslový klíč. Starší záznam poslední lekce se na správnou kapitolu převede automaticky. Osm dokončených lekcí a jejich statistiky zůstávají beze změny.

Od **0.1.8.16** už hrací obrazovka nenabízí tlačítko **Nové noty**, které dříve umožňovalo předčasně zahodit nepovedenou sérii. Zůstává **Začít** a **Pauza/Pokračovat**. Pokud při nedokončeném procvičování nebo zkoušce v Akademii odejdeš tlačítkem **Zpět**, trenér si uloží už zaznamenané chyby a zmeškané noty a příště je častěji procvičí; nedokončený pokus přitom nezvyšuje počet sérií ani nezapočítává úspěšnou zkoušku. Dosavadní výsledky zůstávají uložené.

Od **0.1.8.17** umí dotyková klaviatura zobrazit všechny současně držené tóny akordu: každá stisknutá klávesa zůstane rozsvícená až do uvolnění svého prstu. Zvuk, MIDI a současné hodnocení jediné noty se nemění. Systémové **Zpět** na Androidu se díky ochrannému záznamu v historii vrací uvnitř aplikace, nejprve zavře otevřené dialogy a na úvodní obrazovce zobrazí potvrzení **Zůstat / Ukončit**. Potvrzené ukončení přenechává prohlížeči nebo systému. Vzhled dialogu vychází z existujících výsledků a zachovává jednoduchost.

Od **0.1.8.18** má pouze virtuální piano (podklad i jednotlivé klávesy) nastaveno `touch-action: none`. Prohlížeč tak nemá převzít více současných prstů pro posun nebo přiblížení stránky, což může na Androidu předčasně ukončovat tóny při akordech. Dotyky na ostatních obrazovkách se nemění. Je potřeba ověřit skutečné chování tří prstů na telefonu; systémová gesta mimo prohlížeč nemusí CSS ovlivnit.

Od **0.1.8.19** začíná čtvrtá kapitola skutečnou Lekcí 12 **Co je doba?**. Ve schváleném rozložení A se rozsvěcují čtyři velké doby, zaznívají čtyři úvodní kliknutí metronomu a potom hráč opakuje 20 pravidelných dob na libovolné klávese. Tempo prvního kroku je pevně 60 dob/min; hodnotí se okamžik stisku (tolerance ±320 ms), nikoli výška noty. Trenér rozlišuje předbíhání, opoždění a vynechání, doporučuje konkrétní nápravu a stále platí dvě samostatné bezchybné zkoušky. Původních 11 lekcí, jejich pokrok, piano zvuky a ostatní obrazovky zůstávají zachované. Dosud hlášené omezení některých současných dotyků tří prstů při akordech odkládáme podle přání uživatele do připravované výuky akordů.

Od **0.1.8.20** zobrazuje Lekce 12 na houslové osnově **čtyři čtvrťové noty**. Právě hraná nota se rozsvítí společně se svým kolečkem 1–4; při otočení telefonu se zvýraznění samo synchronizuje podle probíhající doby. Na krátkých a úzkých displejích mají noty vlastní přizpůsobené rozestupy, aby se nepřekrývaly s klíčem. Jde jen o názornější grafické vysvětlení čtyř stejných dob; metronom, hodnocení, uložený postup i ostatní obrazovky fungují dál beze změn.

Od **0.1.8.21** má spuštění rytmické série viditelný **třísekundový odpočet 3–2–1 bez zvuku a bez hodnocení**, potom původní čtyři úvodní metronomové doby a dvacet hodnocených úderů. Na první kliknutí už metronom nespustí. Manifest nyní požaduje **fullscreen** pro nainstalované PWA místo původního `standalone`. Pro již nainstalované PWA, které si mohou starý režim podržet, a pro místní mobilní náhled je připraven bezpečný pokus o fullscreen až při **prvním dotyku** (Fullscreen API vyžaduje gesto uživatele). Od **0.1.8.22** již tlačítko otočení u nainstalované fullscreen PWA znovu nevyvolává Fullscreen API, takže nemá opakovaně otevírat systémové poučení o opuštění celé obrazovky. U lokálního náhledu a běžného Chromu zůstává pomocný fullscreen zachován. Uložený postup, zvuk a lekce čtení not zůstávají zachované.

## Rozsah v0.1

- **Akademie** je výchozí obrazovka výuky od úplných základů. Čtyři postupné lekce houslového klíče, čtyři basového klíče a tři jejich střídání mají vlastní rozsahy not a vysvětlení. Každou lze neomezeně procvičovat v režimu **Klid** nebo **Pohyb**; k odemčení následující lekce jsou potřeba dvě samostatné zkoušky po 20 notách s výsledkem 100 %. Zkoušky dávají nové náhodné pořadí a hodnotí první pokus, chyby ve cvičení nejsou trestány. Pokrok Akademie se ukládá samostatně pouze do localStorage tohoto zařízení.
- **Navigace v Akademii:** šest sbalitelných kapitol (houslový klíč, basový klíč, střídání klíčů, rytmus, plynulost, skutečné skladby). Dvanáct lekcí lze skutečně hrát, včetně prvního pravidelného pulsu; dvě další kapitoly jsou poctivě označené „Připravujeme“. Výukový seznam má vlastní rolování, takže s dalšími lekcemi neporoste do nekonečna. Na přání uživatele je úvodní obrazovka bez dalšího vyhledávacího pole.
- **Rychlé návraty:** hvězdičkou ☆ si připneš lekce, ve filtru **☆ Uložené** je najdeš bez listování, **🎯 Slabiny** vytáhnou lekce s nevyřešenými chybovými notami podle trenéra a **Pokračovat** otevře poslední vybranou lekci. Záložky, poslední volba a otevřená kapitola mají vlastní místní úložiště; starý postup zkoušek ani trenérova data se při aktualizaci nepřepisují. Zamčené lekce lze vyhledat, ale stále nejdou přeskakovat.
- V Akademii lze přepnout **Klid · plynulý posun** (po správné odpovědi nota během 320 ms odjede vlevo a další plynule přijede) nebo **Pohyb · pod tlakem** (nepřetržité čtení zprava). Pohyb má přímo u lekce nastavení 20–140 not/min. Akademie si na tomto zařízení pamatuje zvolený režim a tempo; výchozí je Pohyb na 55 not/min. Přepnutí režimu připraví novou sérii, rozehraná série se tak nepletě s novým časováním.
- **Offline trenér** zaznamenává u každé noty v každé lekci správné první pokusy, chyby, ujeté noty a sérii správných odpovědí. V dalším *procvičování* dává problematickým notám větší pravděpodobnost, dokud je třikrát po sobě nepřečteš správně napoprvé. Zkoušky zůstávají rovnoměrně náhodné a výsledek se nadále počítá z prvního pokusu. Trenér v Akademii ukazuje osobní doporučení a polohu slabých not v osnově. Statistika se ukládá odděleně od dosavadního postupu Akademie; žádný server ani konverzační AI model nepotřebuje.
- Po neúplném procvičování nabídne výsledkový modal přímo **Procvičit znovu** s cílenými notami, po bezchybném procvičování **Zkusit zkoušku**. Po neúspěšné zkoušce doporučí návrat k procvičování. Všechny dokončené lekce zůstávají dostupné pro opakování podle původních dvou 100% zkoušek.
- Přepínač **Volný trénink** zachovává veškeré dosavadní režimy, včetně pohyblivých not, obou klíčů, osobního rekordu a MIDI. Návrat z Akademie obnoví nastavení volného tréninku.
- Houslový, basový nebo obě osnovy najednou (mobilní trénink náhodného střídání klíčů).
- Klidný režim a pohyblivé noty s nastavitelným tempem 20–140 not/min.
- Odpověď názvem noty nebo virtuální klaviaturou; USB MIDI funguje v obou režimech.
- Dotyk virtuální klaviatury a tlačítka s názvem noty nyní přehrává **skutečně nahrané tóny klavíru** přes Web Audio API z balíčku [Meta Piano](https://github.com/facebookincubator/Meta-open-sound/tree/main/systems/instruments/meta-piano) s licencí **CC0**. První sada zahrnuje 48 přesně nahraných půltónů C2–H5, jednu středně silnou vrstvu Vel03. Vzorky se načítají na pozadí jen pro viditelné klávesy, dekódované zvuky mají limit v paměti a PWA postupně přednačítá všechny pro offline hraní. Před prvním načtením vzorku nebo mimo pokrytý rozsah se použije původní syntetický tón. **Na virtuální klaviatuře zní přirozený klavírní dozvuk i při držení prstu**, uvolnění tón jemně utlumí. Přepínač **🎹 Piano / 🔇 Ticho** je nad klaviaturou a jeho stav se ukládá lokálně. MIDI vstup nic nesyntetizuje, aby nezdvojoval zvuk skutečného piana.
- Dotykové piano používá události `pointerdown`/`pointerup`/`pointercancel`. Odpověď se počítá okamžitě při stisku, nikoli až při uvolnění; následný `click` ji nezapočítá podruhé. Ztráta kontaktu, otočení nebo opuštění stránky uvolní rozdržené zvuky. Aktivace klávesnicí nadále funguje.
- Dotyková klaviatura na úzkých displejích ukazuje jednu oktávu bez posouvání a kontroluje jen název noty. V landscape se dvěma oktávami samostatný houslový/basový klíč kontroluje i přesnou oktávu (C4 není C5). Při střídání obou klíčů zůstává pro dotyk kontrola názvu, protože jejich plný rozsah přesahuje dvě oktávy. Fyzický MIDI vstup vždy kontroluje přesnou oktávu.
- Při chybě v pohyblivém režimu pokračovat nebo zastavit.
- 20 not na cvičení, procento správných prvních odpovědí, lokální záznam nejlepšího výsledku.
- Po dokončení 20 not se v klidném i pohyblivém režimu automaticky otevře výsledkový modal se správnými/chybnými notami, procenty a osobním rekordem. Lze ihned spustit nové cvičení nebo výsledek zavřít. V průběhu hraní zůstává soustředěná plocha bez dalších údajů.
- Zavření výsledku automaticky opustí režim Soustředění, aby hráč nezůstal na prázdné dohrané osnově. Další cvičení z modalu naopak rovnou startuje další sérii.
- Přizpůsobení orientaci displeje a možnost pokusu o její zamknutí.
- Mobilní režim soustředění využívá plochu displeje pro noty a odpovědi bez scrollování; změny tempa po 5 notách/min jsou dostupné přímo během hraní.
- Na širokém telefonu v landscape Soustředění vyplňují obrazovku pouze notové osnovy nahoře a vyšší klaviatura dole se dvěma oktávami (14 bílých kláves). Klepnutí kamkoliv do osnovy zobrazí ovládání a stavové údaje jako překryvnou vrstvu; dalším klepnutím se skryjí. Při otevření panelu se běžící pohyblivé noty bezpečně pozastaví, při zavření opět pokračují, pokud je nepozastavil uživatel. Úzký telefon zachovává jednu oktávu.
- Režim **Střídat** zobrazuje obě osnovy, ale na každém kroku jen jednu notu v jednom náhodně vybraném klíči. Přibližně polovina not připadá na každou osnovu. Dotykem stačí odpovědět jednou; MIDI stále hlídá přesnou oktávu. Současnou hru obou rukou si necháváme na samostatný pokročilý režim.
- Pro dvojitou osnovu v landscape se generují noty uvnitř pětilinkových osnov, aby nepřekážely pomocné linky. Na výšku zůstává i C4 pod houslovou osnovou. Při otočení před spuštěním se připraví nová série pro aktuální orientaci; rozjetá série se nepřeruší.
- Obě osnovy mají od sebe bezpečnou mezeru, zmenšené samostatné symboly klíčů a automatickou rozteč podle výšky. Na úzkém mobilu jsou ovladače tří klíčů přes celou šířku nastavení.
- Nožičky ve dvojité osnově jsou delší. V landscape Soustředění je stavový proužek skrytý a objeví se jen s ovládáním; v běžném rozložení zůstává pod osnovami.
- Tlačítko v horní liště zkouší otočení na šířku/výšku přes Screen Orientation API. Pokud je to nutné, pokusí se přejít na celou obrazovku. Prohlížeč může požadavek odmítnout; ruční otočení vždy zůstává možností.
- Upozornění na dostupnou aktualizaci je v režimu Soustředění skryté, aby nezabíralo prostor hře. Po návratu do nastavení se opět objeví.
- V dalších nastaveních lze zvolit 1–4 následující noty. Rozestupy a nástup not se přizpůsobí šířce telefonu; po otočení se zachová poloha právě čtené noty.
- V pohyblivém režimu se každá další nota plynule objeví až od pravého okraje osnovy. Zvolený počet následujících not určuje jejich rozestupy; už se žádná neodkrývá uprostřed displeje.
- Animace při každém snímku posouvá jedinou společnou SVG skupinu. Jednotlivé noty mění barvu a viditelnost jen při skutečné změně, což snižuje počet změn v DOM při pohybu.
- Jakmile se podaří připojit skutečný MIDI vstup, virtuální klaviatura se schová i mimo režim Soustředění; po odpojení se znovu objeví.
- Manifest + service worker s místní cache pro offline režim. Klavírní zvuky se po první návštěvě postupně ukládají na pozadí; bez dokončeného přednačtení může některý tón hrát syntetickou zálohou. Instalace PWA se na stažení celé zvukové sady neblokuje.
- Viditelné číslo verze u loga a upozornění na připravenou aktualizaci PWA.

## Test na Kurzweilu

1. Připojit USB TO HOST přes kabel USB-B → USB-A a USB-C OTG redukci.
2. Otevřít nasazenou HTTPS PWA v Chrome Android a dát **Připojit MIDI**.
3. Začít cvičení. Zahrát notu až ve chvíli, kdy je blízko svislé modré čáry.
4. Ověřit úspěch, chyby, pauzu, změnu tempa a přepnutí na basový klíč.

## Zatím není součástí

- Pokročilý adaptivní výběr slabých not, opakování v dalších dnech, pokročilé rytmické hodnoty a další náročnější lekce. V první Akademii je učitel řízený jednoduchými, zcela offline pravidly; nejde o konverzační AI.
- Skutečné akordy a rytmická souhra obou rukou, skladby / MusicXML a LubaLevel.
- Po zvládnutí čtení not a základů rytmu připravíme také **stupnice**, stavbu akordů, jejich **obraty a rozklady** a propojení not se skutečnou klaviaturou. Zatím jde o plán navazujících lekcí, nikoli o dostupné funkce.
- Časový rytmus **různých** hodnot not, pomlky a přesné hodnocení délky držení klávesy. V Lekci 12 je již skutečný čtyřdobý metronom a hodnocení **pravidelnosti okamžiku stisku**; delší a kratší notové hodnoty teprve připravíme.
- Automatické rozpoznání oktávy v režimu názvů (tam se zkouší jen název noty).

Všechno běží v prohlížeči bez externího API. Pouze testovací statistiky se ukládají do localStorage.

## Lokální práce a patche

- V SPCK zůstávej na `main`, dej **Pull** a otevři `dist/index.html`.
- Logika rozpoznání, mobilního rozložení a PWA má testy bez instalace závislostí: `node --test tests/*.test.mjs`.
- Číslo verze měň v `dist/index.html`, `dist/sw.js`, `README.md` a `CHANGELOG.md`.
- GitHub `main` slouží pro patche testované v SPCK. Soukromý nasazený web se aktualizuje samostatně, až jej budeme chtít nasadit.

## Ruční nasazení na LubaServer

Instalovaná PWA běží na `https://piano.lubanote.com` přes Cloudflare Tunnel a samostatný Caddy kontejner `lubapiano-https` na místním portu `9086`. Server má zdrojový klon v `/home/luban78/luba-server/lubapiano-src`, vydané verze v `lubapiano-web/releases` a aktivní symlink `lubapiano-web/current`. Caddy zpřístupňuje `/srv/current` jen pro čtení. Ostatní aplikace ani jejich kontejnery se nemění.

Po prvním stažení nového skriptu na server (`git -C /home/luban78/luba-server/lubapiano-src pull --ff-only origin main`) lze jednorázově nainstalovat příkaz:

```bash
sudo install -m 755 /home/luban78/luba-server/lubapiano-src/deploy/lubapiano-deploy.sh /usr/local/bin/lubapiano-deploy
```

Po schválení nové verze v SPCK stačí na serveru `lubapiano-deploy` nebo příslušná zkratka Termux:Widget. Skript odmítne lokální úpravy a nesprávnou větev, stáhne pouze fast-forward GitHub `main`, případně spustí Node testy (běžně vypíše jen souhrn PASS/FAIL, podrobnosti až při chybě), sestaví novou nezměnitelnou složku verze a atomicky přepne `current`. Při neúspěšné HTTP kontrole nové verze vrátí předchozí odkaz. Starší vydání zůstanou pro případný návrat zachovaná.

## Více PWA na localhostu

LubaPiano má vlastní manifest `id` a svůj cache prefix. Zůstává instalovatelnou PWA (`display: standalone`) s offline soubory. Pro skutečně oddělené aplikace **nestačí samotné `id`**: LubaWallet a LubaPiano musí používat odlišný origin (např. jiný localhost port) nebo neprolínající se rozsahy URL a service workerů. Pokud obě aplikace běží v kořeni stejného localhostu a portu, Android může stále otevřít adresu pod nainstalovanou LubaWallet. Nikdy kvůli tomu nemaž data LubaWallet.
