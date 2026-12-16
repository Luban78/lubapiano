## 0.1.8.226 – rozšířený vánoční zpěvník

- Deset koled, přidány Rolničky, Narodil se Kristus Pán, Štědrej večer nastal, Veselé Vánoce a první strana Purpury (označena jako neúplná, pouze melodická linka). Dynamické svislé rozestupy akordů, not a textů, odstraněny údaje o autorech z obrazovky. Podpora celých not, celých a půlových pomlk, 4/4, změny předznamenání po řádcích a značek první/druhé repetice. Zachováno listování bez MIDI. Přepis podle dodaných fotografií.

## 0.1.8.225 – vánoční zpěvník bez tréninku

- Jedna karta Vánoční koledy, pět čtecích stran na výšku, vodorovné listování a svislý posuv delších textů. Odstraněn vánoční trénink i generovaný doprovod; ostatní skutečné skladby beze změny. Melodie a akordové značky podle fotografií, Tichá noc v B dur, noty na bílém papíru. Další sloky jen z čitelných částí fotografií. Bez MIDI, offline; pokus o zámek orientace a udržení displeje.

## 0.1.8.224 – čitelnější vánoční předloha a oktávový doprovod

- Na šířku standardně 4 takty na řádku pro 2/4, 3 pro 3/4; kompaktní předloha, vlastní svislý posuv, plná plocha tabletu, zvětšení zůstává. Volitelný oktávový doprovod jako výchozí (C3 G3 C4 G3 dvakrát za 2/4); u moll/7 zachování charakteristického tónu, při kolizi s melodií přesun o oktávu níž. Volba platí pro předlohu i MIDI trénink; původní jednodušší doprovod zůstává dostupný.

## 0.1.8.223 – vánoční zpěvník i bez MIDI

- Pět koled dostupných v Akademii. Přidány Jak jsi krásné, neviňátko, Nesem vám noviny a Půjdem spolu do Betléma podle fotografií; melodie, vlastní rozložené basy, 2/4 nebo 3/4, předznamenání, šestnáctiny, pomlky a rozepsané repetice v tréninku. Předloha s akordovými značkami a textem po taktech (Tichá noc zatím bez textu), přepnutí obou rukou, zvětšení, celá obrazovka, pokus o udržení displeje zapnutého. Hra s MIDI oběma rukama, bez MIDI melodie na dotykové klaviatuře. Štědrý večer nastal zatím chybí.

## 0.1.8.222 – vánoční koledy, první část

- V MIDI repertoáru Skutečných skladeb samostatná vánoční skupina: Pásli ovce Valaši (2/4) podle dodané předlohy a Tichá noc (3/4) podle tradiční melodie, s vlastním rozloženým basovým doprovodem. Přehrávač bere počet dob a jednotek z metadat skladby, včetně taktových čar, časování, poslechu a zobrazení taktu. Dosavadní repertoár, dotyková klaviatura a pokrok beze změny. Další koledy vyžadují čitelnou melodickou předlohu.

## 0.1.8.221 – hudební diktát: basový klíč, dva takty a obě ruce

- Úrovně 4–6, po pěti původních melodických úlohách, celkem 30. Basový klíč, dvoutaktové melodie a jednoduchá melodie s basem. Výběr osnovy, navigace taktů, reference pro každý hlas, poslech celého zadání bez kreslení jeho not. Kontrola všech taktů a hlasů, učitel označí první chybnou položku i takt a klíč. Zachován původní klíč pokroku a ID prvních 15 úloh; přehled Akademie počítá úrovně dynamicky. Tempo diktátu nemění hodnocení. Vlastní skladby beze změny.

## 0.1.8.220 – hudební diktát, první tři úrovně

- Rozšiřující výuka: Hudební diktát. Patnáct původních melodických taktů v C dur, 4/4 a 60 BPM (nastavitelné tempo); čtvrťové, půlové, osminové a pomlky. Referenční tón, opakovaný poslech bez zobrazení zadání, vlastní zápis, kontrola tónů a délek, volitelný náhled řešení až po kontrole. Postupné odemykání po pěti správně zapsaných taktech. Samostatný lokální pokrok, bez ukládání výukových pokusů do archivu. Zatím trénink v houslovém klíči, bez samostatných zkoušek.

## 0.1.8.219 – plynulé posouvání klaviatury a pauza zápisu

- Všech 88 kláves v jednom vodorovném pásu: při tahu sledují prst, po puštění se animovaně ustálí v dalším rozsahu. Bez samostatných tlačítek oktáv, bez zápisu při posunu. Větší tlačítka ve druhé posuvné řadě. Pauza zápisu dovolí zkoušet tóny i souzvuky bez změny skladby a zachová vybranou notu; rychlé klepnutí zazní krátce, při podržení po rozlišení gesta drží tón. Obě řady a původní osnova zachovány. Hudební diktát zatím neimplementován.

## 0.1.8.218 – kontrola výběru a dotykového posunu editoru

- Krátké potvrzené klepnutí na klávesu přehraje normální vzorek, nikoli hlas uvolněný bezprostředně po startu. Vodorovné gesto nezapíše ani nezahraje notu. Regresní test skutečných obsluh dotykových událostí ověřuje výběr noty, délku, změnu výšky klávesou, přesun v taktu i posun oktávy. Rezerva pro předznamenání a takt i na úzké osnově.

## 0.1.8.217 – velká osnova, výběr a úprava not, rozsah 88 kláves

- Na šířku pouze dvě vodorovně posuvné řady nástrojů, osnova a klaviatura. Název, uložení, archiv, otočení a návrat pod ozubeným kolečkem. Osnova se přepočítává podle skutečné velikosti SVG a využívá dostupnou šířku; na výšku větší prostor. Klepnutí na existující hlavičku/pomlku vybere položku bez přepsání; délka a tečka se upravují se zachováním akordu a kontrolou dob, klávesa mění vybraný tón, šipky mění výšku po půltónech nebo pořadí v taktu. Další nota ukončí výběr. Klaviatura po vodorovném gestu či tlačítkách mění oktávy až v rozsahu A0–C8, posun nezapisuje notu. Editor používá na krajích transponované vzorky, při nedostupném vzorku původní syntézu. Formát uložených dat zachován.

## 0.1.8.216 – opravy notového editoru před prvním nasazením

- Bílá klávesa používá přirozené jméno tónu a případnou odrážku, správný symbol tečkované osminové pomlky, dynamické rozměry obou osnov pro pomocné linky, otočení také při otevření z archivu. Regrese zápisu, akordů, přehrávání a návratu do archivu přes simulované dotykové události.

## 0.1.8.215 – první verze tvorby vlastních skladeb

- Dvě dlaždice na Domů: Tvorba skladeb a Moje skladby. Samostatný offline editor s oběma osnovami, zápisem klepnutím na osnovu nebo dvouoktávovou klaviaturou, výběrem délky, tečkou, pomlkou, posuvkami, akordy, undo, takty 2/4–4/4, pěti předznamenáními, tempem a kontrolou dob. Přehrávání obou hlasů společnými klavírními vzorky, volitelný pedál při poslechu uvolňovaný po taktech. Automatické lokální uložení s odděleným klíčem, archiv a mazání s potvrzením. Neúplný takt přehraje zbývající čas jako ticho; export, ligatury a pokročilá sazba zatím nejsou součástí V1. Vstup na displeji, bez záznamu MIDI v editoru.

## 0.1.8.214 – sustain pedál v dotykových skladbách

- Malé tlačítko P v pravém horním rohu osnovy při hraní i poslechu, stejný styl a společná funkce sustainu jako ve volném tréninku. Uvolněné klávesy mohou doznívat, bez vlivu na hodnocení. Druhý stisk P uvolní pouze pedálové hlasy, nikoli právě držené klávesy. Zrušený dotyk se nesustenuje. Pedál se vypne při pauze, restartu, dokončení, odchodu a globálním uvolnění zvuku. Původní zvuk bez pedálu, MIDI a rozložení beze změny.

## 0.1.8.213 – pět dotykových skladeb, obtížnost a automatické otočení

- Otevření dotykové skladby využije stávající funkci otočení na šířku. Pokud prohlížeč nepovolí zámek, start a poslech na výšku zobrazí pokyn k ručnímu otočení, bez spuštění. Velké tlačítko připojení MIDI v katalogu odstraněno; přepínání repertoáru podle připojení zachováno. Obtížnost všech skladeb v katalogu. Amazing Grace a Scarborough Fair – tradiční melodie podle ABC kolekce John Chambers, transponované do C dur / a moll, zjednodušené ligatury, rytmické detaily a vlastní basový doprovod pro C3–H4. Stávající skladby, zvuk, hodnocení a rozložení tréninku beze změny.

## 0.1.8.212 – bezpečný výpočet výsledků bez otevření modalu

- Původní výpočet výsledků může proběhnout bez přítomnosti výsledkového modalu. Vyčištění callbacku skladby se provede jen pokud modal existuje. Regresní test ověřuje výpočet 16 položek bez modalu i vyčištění callbacku při návratu k běžné lekci. Hodnocení skladeb, zvuk, noty a rozložení beze změny.

## 0.1.8.211 – výsledky skladeb a rozšíření dotykového repertoáru

- Chybné pokusy v režimu oprav se oddělují od stisků mimo čas. Správně dokončené noty včetně oprav se neztrácejí; procento počítá všechny chybné pokusy a vynechání bez dvojitého započítání terminálních chyb. Společný výsledkový modal, opakování skladby a doporučení učitele podle nejobtížnějšího taktu. Dotykové aranže Menuetu g moll BWV Anh. 115 a tradiční melodie Greensleeves (modální varianta), obě osnovy C3–H4, redukované akordy a zjednodušený bas. G moll má dvě béčka; Greensleeves bez předznamenání. Nastavení, zvuk a MIDI data beze změny.

## 0.1.8.210 – přirozený zvuk mobilních skladeb a diagnostika souhry

- Přirozený dozvuk klavírních vzorků jako ve volném tréninku (0,8 s místo 0,1 s), přednačtení C3–H4 a doznění závěrečného souzvuku až po uvolnění. Jeden posluchač klaviatury zpracuje všechny prsty v changedTouches, včetně společné události; uvolnění je podle ID bez závislosti na cílovém prvku. Částečný souzvuk zbytečně nerestartuje animaci. Odstup od levého okraje a spodku na šířku jako prevence systémových gest. Debug zapisuje typ dotyku, ID, MIDI, délku držení, očekávaný souzvuk a rozhodnutí. MIDI a běžné lekce beze změny.

## 0.1.8.209 – sjednocené noty, nastavení před hraním a multitouch

- Dotykové skladby používají stejný renderer hlaviček, stonků a pomocných linek jako běžné lekce. Zachovány délky, praporky a posuvky. Před startem a při pauze místo miniaturní osnovy přímo volby skladby, při hraní pouze osnova a klaviatura. Přímé Touch Events s identifikátory prstů jako v souhře, oddělené hlasy, potlačení dvojitého hodnocení z pointer/click. MIDI partitury a běžné lekce beze změny.

## 0.1.8.208 – čistá hrací plocha dotykových skladeb

- Při hraní i poslechu jsou skryté všechny ovládací prvky, nadpis a běžný stavový text. Zůstává dvojitá osnova, tenký ukazatel průběhu a stejně velká klaviatura. Odpočet je dočasně překrytý bez změny rozložení. Klepnutí na osnovu pozastaví hru a vrátí ovládací tlačítka nad osnovu; při poslechu zastaví přehrávání. Pokračování zachová pozici a hodnocení. Větší limit rozteče osnovy, bez změny dat skladeb nebo MIDI.

## 0.1.8.207 – dotykové skladby: soustředění a obě osnovy

- Mobilní Menuet používá společný rozsah C3–H4 jako trénink dvojic, 24 kláves, skutečný houslový a basový klíč. Melodie je o oktávu níže a rozdělena mezi osnovy, doplněna jednoduchým basem z prvních tónů původního doprovodu a pomlkami. Nejde o originální dvouruční partituru. Volby skladby v horním panelu, mimo kreslicí plochu; při spuštění se skryjí a na šířku zmizí i hlavní navigační lišta (pauza ji vrátí). Flex rozložení místo chybného gridu se skrytými řádky, výška klaviatury stejná jako ve focus landscape, explicitní rozměry obou osnov a přepočet při změně rozměrů. MIDI repertoár a běžné lekce beze změny.

## 0.1.8.206 – izolace dotykové klaviatury skladeb

- Styly bílé a černé klávesy Menuetu jsou omezené na panel dotykových skladeb. Ochranný test rytmického rozložení výslovně povoluje pouze tyto dva izolované selektory vedle původní studovny a kontroluje i pravidla na stejném řádku. Běžné lekce, MIDI a notová data beze změny.

## 0.1.8.205 – dotykové melodie a připomínací posuvky

- Bez MIDI je dostupný Petzoldův Menuet G dur (BWV Anh. 114), melodie 32 taktů bez ozdob a repetic, v pevném rozsahu C4–H5, vlastní dotyková klaviatura se stejnými třídami jako běžný trénink. MIDI katalog zachovává celé Bachovo preludium a Moonlight; po změně připojení se nabídka obnoví. V Moonlight doplněny závorkové připomínací posuvky a prostor před čtecí čárou. Výšky a rytmus originálních MIDI dat beze změny. Fyzické zobrazení a hraní vyžadují kontrolu na zařízení.

## 0.1.8.204 – Beethoven: Moonlight, I. Adagio sostenuto

- Celých 69 taktů z MusicXML MuseTrainer/library, Sonate_No._14_Moonlight_1st_Movement.mxl (public domain, zdroj MuseScore ClassicMan 55352, blob 0cb13c413c31ec698607cef102a3ed9058ab1814). 1183 zapsaných tónů, ligatury sloučené pro přehrávání, 823 skupin nástupů. Stejná studovna a ovládání jako Bach, vícehlasé souzvuky, původní výšky a rytmické hodnoty, čtyři křížky, trámce, trioly, základní posuvky, pomlky a ligatury. Výukový SVG přepis, zatím ne kompletní grafická reprodukce všech výrazových značek (slury, dynamické klíny, pedál apod.) ani hodnocení držení/dynamiky. Offline data v samostatném souboru.

## 0.1.8.203 – volnější čtení v pohybu a rychlost přejezdu

- Čtení v pohybu bez metronomu: přijímá očekávaný tón až dva rozestupy před čtecí čárou a jeden a půl za ní. Příliš vzdálený předčasný tón nepočítá jako chybu; po projetí toleranční zóny se nota zaznamená jako vynechaná. Přesná rytmická zkouška beze změny. Klidné čtení má uloženou volbu přejezdu 160/320/500/800/1200 ms, výchozí 500 ms. Žádné změny partitury ani rozložení obrazovky.

## 0.1.8.202 – plynulý trénink skladeb a výsledky

- Klid/pohyb nezávisle na kontrole rytmu; tempo 5–90 BPM. Čtení v pohybu bez metronomu, dvě sekundy přípravy. Časované režimy nezastavují při chybě ani vynechané notě, zaznamenávají chyby a pokračují přes takty až do konce. Výsledky: správné, chybné, vynechané, nadbytečné stisky a úspěšnost. Klidné čtení stále čeká na správnou notu. Rozložení a data skladby beze změny.

## 0.1.8.201 – oprava rozložení skladeb na tabletu

- Samostatný grid s vyhrazeným spodním ovládáním, režimy a výběr taktu na jednom řádku na šířku. SVG má explicitní rozměry z klientské plochy bez implicitního měřítka, přeměření po otevření a změně orientace. Tlačítka se neschovají ani při přetrvávající třídě rhythm-mode. Bez zásahu do dat skladby či běžných lekcí.

## 0.1.8.200 – souvislá osnova skladeb ve stylu volného tréninku

- Jedna dvojitá osnova se společnou čtecí čárou a geometrií podle rozměrů obrazovky. Taktové čáry zůstávají součástí zápisu. V klidu posun po správné notě, v rytmu volitelný plynulý pohyb či posun po notě. Zachovány všechny takty, výběr začátku, poslech, pauza a průběh. Hodnocení nástupů se nemění, délky držení se zatím nehodnotí.

## 0.1.8.199 – celé Bachovo preludium a posuv partitury

- Všech 35 taktů BWV 846 z CC0 zdroje Mutopia-2011/09/12-5. Zachovány posuvky, basové hlasy, změna klíče a závěrečný arpeggiovaný akord. Pevná velikost not, vodorovný posuv za aktuální notou, automatické pokračování přes takty, výběr libovolného taktu a poslech až do konce. Režim čtení bez času, rytmus hodnotí nástupy, nikoli délku držení.

## 0.1.8.198 – původní notový zápis Bachova preludia

- Takty 1–4 dle veřejně dostupného vydání Mutopia Project (https://www.mutopiaproject.org/ftp/BachJS/BWV846/wtk1-prelude1/wtk1-prelude1-let.pdf). Houslová a basová osnova, půlové basy, tečkované osminy vázané na čtvrťové, pomlky a šestnáctinové trámce. Odstraněny pomocné značky rukou. Poslech respektuje souběžné délky hlasů. Kontrola tónů a nástupů zůstává samostatná; držení není zatím hodnoceno.

## 0.1.8.197 – první skutečná skladba

- Akademie → Skutečné skladby → J. S. Bach, Preludium C dur BWV 846, takty 1–4. Pevná posloupnost originálních nástupů, výukový zápis v jedné osnově s označením rukou. Čtení hodnotí pouze MIDI výšku bez času a metronomu; rytmus přidává odpočet a čas nástupů, 15–60 BPM. Poslech a opakování jednotlivých taktů; původní délky souběžných hlasů se zatím nezobrazují ani nehodnotí. Samostatná studovna bez změny pokroku Akademie.

## 0.1.8.196 – zvuk přímo z MIDI piana

- Volitelný uložený výstup MIDI piano místo Web Audio; přednastavený zůstává tablet/mobil. Ukázky, virtuální klaviatura, metronom a přehrávání zápisníku používají společné MIDI tóny s uvolněním a bezpečnostní pojistkou. Metronom hraje krátké vysoké tóny; barvu a hlasitost výsledného zvuku určuje nástroj. Zastavení uvolní pouze vlastní tóny aplikace. Při nepřipojeném či nejednoznačném portu se MIDI výstup nepoužije. Test Web Audio zůstává nezávislý na výběru výstupu.

## 0.1.8.195 – diagnostika přímého MIDI výstupu

- V nastavení zvuku nový ruční test MIDI výstupu: po připojení piana odešle E4 na kanálu 1 a naplánuje uvolnění po 450 ms. Nepoužívá Web Audio ani USB audio. Uvádí dostupnost a identitu výstupu; při nejednoznačném výběru nic neodesílá. Běžné přehrávání a hodnocení beze změny.

## 0.1.8.194 – diagnostika zvukového výstupu

- V nastavení zvuku lze ručně obnovit Web Audio a přehrát kontrolní klik a syntetický tón, nebo přehrát vzorek E4 samostatně přes HTMLAudio. Debug Hub uvádí stav zvuku, posun hodin kontextu a výsledky testů. Diagnostika nemaže data ani nemění běžnou MIDI logiku. Fyzický výstup ověřuje uživatel.

## 0.1.8.193 – snadnější souhra s metronomem a BPM

- Lekce 5 začíná dobrovolnou přípravou: obě ruce hrají čtvrťové, jeden souzvuk na každý klik. Původní osminové režimy zůstávají. Vizuální metronom počítá 1–4, tempo platí pro trénink i poslech. Opravená obsluha tlačítek BPM, která dříve odmítala souhru. Již získaný postup se nemění.

## 0.1.8.192 – plynulé MIDI přechody a vizuální metronom

- V rytmické souhře MIDI nový správný souzvuk může začít i při krátkém překrytí předchozí čtvrťové, jejíž povinné držení už bylo splněno. Dřívější uvolnění před druhou osminou zůstává chybou. Čerstvé Note On obou nových tónů je stále nutné. Lekce 5 má vizuální puls doby a druhé osminy, přesné časové odchylky v Debug Hubu. Tempo a tolerance zachovány.

## 0.1.8.191 – zvuk metronomu souhry

- Lekce 5 odemyká Web Audio přímo při klepnutí na Začít procvičování, stejně jako MIDI zápisník. Kontrolní klik ještě před hrou, první souzvuk nadále spouští vlastní měření. Debug Hub uvádí stav zvuku při spuštění a prvním souzvuku. Fyzické směrování zvuku do sluchátek zůstává na Androidu a připojeném zařízení.

## 0.1.8.190 – MIDI souhra a noty

- Lekce nezávislosti, osmin a metronomu: nový správný MIDI tón se uzná i při legatovém překrytí předchozí krátké noty, pokud dlouhý tón stále drží. Povinné držení a opakování po předčasném puštění zůstává. Osminové a čtvrťové sdílejí běžnou kresbu hlaviček a stonků, upravený praporek a proporce celé noty. Ruční opětovné hledání MIDI skutečně zavře a otevře vstup, diagnostika eviduje stav a počet posledních zpráv. Hardwarový výpadek vyžaduje ověření na pianu.

## 0.1.8.189 – nastavení podle skutečných možností lekce

- Vlastní trénink čtení vedle doporučení učitele: Klid/Pohyb, 20–140 not/min, klaviatura/názvy. Vlastní volby pro každou lekci zvlášť, možnost návratu k učiteli bez změny jeho postupu. Tlačítko nastavení skryto u pevných souher, teorie, kontextového čtení a vedených MIDI poloh; rytmické lekce mají skutečné ovladače. Kompaktní místní dialog, na šířku tempo a hlasitost vedle sebe; obecné nastavení zachováno.

## 0.1.8.188 – ovládání, nastavení lekce a tempo souhry

- Otočení: systémové požadavky mají časový limit, tlačítko nezůstává neaktivní při nedokončeném požadavku. Nový pokus Znovu v ovládání hry. Ukončení: stejně velká kompaktní tlačítka, přímý pokus o zavření PWA a uvolnění historie; pokud systém zavření odmítne, viditelná informace a obnovení ochrany. Nastavení cvičení ukáže pouze příslušnou sekci, bez resetu pokroku. Souhra s metronomem má vlastní uložené tempo 20/30/40/50/60 BPM; kliky, nástupy, tolerance i poslech vycházejí ze stejného tempa. Původní rytmické lekce zachovány.

## 0.1.8.187 – Souhra jako samostatné lekce 1–5

- Studovny nejsou číslované lekce. Rozšiřující výuka: Souhra, Melodie a doprovod, Nezávislost rukou, Čtvrťové a osminové, Souhra s metronomem. Původní ID zachováno; nové režimy mají vlastní tréninkový pokrok. Metronom 60 BPM, ±200 ms pro nástupy, restart doby při chybě, nový takt začíná souzvukem. Nehodnotí se přesné délky. Otočení vyhodnocuje i skutečný viewport při odmítnutí API, nová ikona telefonu. Ostatní rozložení beze změny.

## 0.1.8.186 – čtvrťové a osminové oběma rukama: příprava

- Dva dobrovolné režimy Souhry: Levá ♩ / pravá ♪ a Pravá ♩ / levá ♪. Tři celé takty 4/4, poslech 60 BPM, pevná osnova. Nácvik pořadí tónů a nepřerušeného držení čtvrťové do druhé osminové bez měření času. Předčasné puštění opakuje pouze dobu. Metronom a hodnocení rytmu v další fázi. Původní režimy a rozložení zachovány.

## 0.1.8.185 – Akademie na šířku podle LubaDesignu

- Vše, Uloženo, Slabiny a Nastavení se přesouvají jako jediná existující navigace do horní lišty na šířku od 600 CSS px. Při otočení na výšku nebo odchodu z Akademie se vrací zpět do původního panelu. Zachovány obsluhy, aktivní filtr, nezávislé posouvání kapitol a lekcí, barvy a pokrok. Na úzkých landscape displejích pod 600 CSS px zůstává bezpečná spodní navigace; do 740 CSS px má přepínač orientace pouze ikonu. Herní logika beze změny.

## 0.1.8.184 – obrazovka před lekcí podle LubaDesignu

- V landscape od 600 CSS px je název lekce v horní liště u všech lekcí, Učitel a Trenér získají místo po původním titulku. Souhra: osnova vlevo (cca 38 %), zařízení a posuvný výklad vpravo, stav tréninku a poslech pod osnovou vedle sebe. Zachován vzhled Ocean, stávající funkce tlačítek i pravidla dostupnosti zkoušky; na výšku beze změny. Herní logika a pokrok beze změny.

## 0.1.8.183 – spolehlivější příjem více dotyků při nezávislosti rukou

- V režimech Drží levá / Drží pravá na zařízeních s Touch Events zpracováváme přímo každý changedTouch podle jeho identifikátoru, bez dvojího zpracování Pointer Events. Ostatní režimy a MIDI zůstávají na původní cestě. Při drobném resize se stejnou šířkou se aktivní klávesy nepřestavují. Diagnostika zapisuje původní touchstart, uvolnění a přestavbu klaviatury; systémové zrušení dotyku není penalizováno jako chyba hráče. Skutečná zařízení vyžadují praktické ověření.

## 0.1.8.182 – nezávislost rukou: pořadí stisku a viditelná zpětná vazba

- První souzvuk taktu se uzná v obou pořadích, pokud jsou oba tóny skutečně současně držené. Uvolnění čekajícího tónu jej zruší. Dlouhá nota se při držení zvýrazní zeleně, zpětná vazba s počtem kroků je viditelná i v soustředění. Debug rozlišuje čekání a předčasné puštění. Předčasné puštění stále vrací na začátek taktu, rytmus se neměří.

## 0.1.8.181 – nezávislost rukou bez metronomu

- V Souhře dva dobrovolné režimy Drží levá / Drží pravá. Celá nota v jedné osnově a čtyři čtvrťové v druhé, skutečný poslech s nepřerušeným dlouhým tónem. Pět taktů v C dur, dotyk i MIDI, předčasné uvolnění vrací na začátek taktu. Bez měření času, bez zkoušek a bez zásahu do uloženého pokroku. Rytmická nezávislost zůstává další etapou.

## 0.1.8.180 – Akademie ve dvou panelech

- Na šířku kompaktní seznam kapitol vlevo, skutečné karty vybrané kapitoly v samostatně posuvném pravém panelu. Na výšku původní karty pod kapitolou, stabilizace scrollu podle stisknutého nadpisu. Změna orientace zachovává větev, filtr a otevřenou kapitolu. Pokrok a výuka beze změny.

## 0.1.8.179 – kompatibilita kontrol s verzovanými skripty

- Čtyři starší testy nyní ověřují skutečnou přítomnost verzovaného odkazu a pořadí načítání modulů Prstoklad, Učitel, Základy a Statistiky před hlavním skriptem. Změny Akademie a PWA z 0.1.8.178 zachovány.

## 0.1.8.178 – stabilní Akademie a jednotná verze PWA

- HTML odkazuje na CSS a JS s číslem vydání. Service worker instaluje novou cache rozhraní s vynuceným načtením, při offline režimu používá přesnou URL a zachovává stažené klavírní vzorky. Nové rozložení Akademie je výslovně jediným zobrazením v obou orientacích; na šířku dvě karty vedle sebe, na širokém tabletu tři. Pokrok, oblíbené, lekce i herní logika beze změny.

## 0.1.8.177 – sladění kontrol s novou Akademií

- Osm starších kontrol aktualizováno podle schválené navigace a volně přístupného rozšíření; povinné lekce nadále vyžadují postupné dokončení. Skutečné otevření všech tří studoven ověřuje i test rendereru. Úvod má výslovný popisek pro opakování. Návrat z filtru přes aktivní větev obnoví původní kapitolu.

## 0.1.8.176 – Akademie Ocean, první funkční návrh

- Tři větve, samostatné číslování zobrazených lekcí, osm kapitol základní výuky, šest rozšiřujících oblastí. Všechny původní interní identifikátory a data zachovány. Rozšíření je volně přístupné. Skutečné skladby zatím bez vymyšlených počtů.
- Dole jediná lišta Vše / Uloženo / Slabiny / Nastavení. Filtry zobrazují pouze příslušný obsah napříč výukou. Karty jednotné výšky s hudebním náhledem a skutečnými dostupnými stavy, matné odstíny Ocean.

## 0.1.8.175 – Souhra s prioritou notové ukázky

- Pouze v lekci 47 skryt nadbytečný nadpis a panel trenéra (data i hodnocení zachovány). Čtyři režimy jsou v jednom vodorovně posuvném řádku. Osnova a poslech jsou pevné, posouvá se text výkladu. Na šířku je výklad vedle not, na výšku pod nimi. Ostatní lekce a trénink beze změny.

## 0.1.8.174 – Oprava překrývání výkladu souhry

- V lekci 47 je názorná ukázka posuvný svislý flex sloupec s nesmršťovanými prvky a vlastní výškou SVG. Pevné volby zůstávají nahoře. Na šířku se stav zkoušek zobrazuje v běžném toku pod výkladem namísto plovoucího štítku. Ostatní lekce a trénink beze změny.

## 0.1.8.173 – Viditelné volby doprovodu

- Čtyři režimy lekce 47 jsou pevně nahoře v kartě učitele, mimo posuvný výklad. Dlouhý obecný úvod nahrazen výkladem konkrétní zvolené možnosti. Ostatní lekce a trénink beze změny.

## 0.1.8.172 – Melodie a doprovod

- V nepovinné lekci Souhra obou rukou přibyly tři způsoby doprovodu: bas, rozložený akord a celý akord. Stejná názorná melodie, dvojitá osnova a poslech; nové pěti-taktové série v C dur. Na mobilu nejvýše dva současné tóny, celý akord s melodií je prakticky dostupný jen s MIDI. Bez měření času a bez zkoušek v nových režimech. Původní souhra a její pokrok zachovány.

## 0.1.8.171 – Další klavírní značky

- K pedálu přibyly 8va, 8vb, předtakt ve 3/4, trylek, mordent a krátký příraz. Notový zápis, výklad a skutečný poslech s odpovídajícími tóny a délkami. Ozdoby mají názorné, nikoli univerzální provedení.
- Osm voleb v kompaktní mřížce, bez zkoušek. Volný pedál beze změny.

## 0.1.8.170 – Pedál a šipky témat

- Další značky: srovnání stejného rozloženého akordu s pravým pedálem a bez něj, Ped. a značka uvolnění, výklad výměny pedálu.
- Vodorovná nabídka má šipky podle dostupného směru. Volný trénink má přepínač P pro doznívání dotykových tónů i bez spuštěné série. Vypnutí uvolní pouze puštěné klávesy, odchod, změna rozložení a ztráta fokusu zvuky vyčistí. MIDI se nezdvojuje. Omezení na 16 doznívajících hlasů.

## 0.1.8.169 – Orientace ve skladbě a kompaktní výklad

- Čtvrté téma: repetice, prima/seconda volta, D.C., D.S., Fine a Coda. Čtyři očíslované takty, názorný zápis, poslech ve správném pořadí se zvýrazněním taktu a vysvětlení. Bez zkoušek.
- Horní nabídka témat je vodorovně posuvná, běžné statusy poslechu odstraněny, chybová hlášení zůstávají. Kompaktnější osnova a tlačítko poslechu, více prostoru pro výklad.

## 0.1.8.168 – Tempo a hudební výraz

- Třetí téma studovny: Adagio, Andante, Moderato, Allegro, Presto, ritardando, accelerando a fermata. Ukázky stejné melodie se skutečně měnícím tempem, koruna na poslední notě, vysvětlení a tempo. BPM jsou příklady, ne závazné definice.
- Stejný výukový rám, bez zkoušek a změny pokroku. Při změně tématu nebo odchodu se poslech zastaví.

## 0.1.8.167 – Artikulace

- Studovna Hudební značky a výraz má přepínač Dynamika / Artikulace. Legato, staccato, tenuto, akcent a portato s notovými značkami, výkladem a poslechem stejných čtvrťových not při 100 BPM. Délka znění a důraz jsou názorné, ne hodnoticí pravidlo.
- Přepnutí tématu zastaví poslech a pamatuje vybranou značku. Opravené zalamování popisků dynamiky. Bez změny lekcí, zkoušek a postupu.

## 0.1.8.166 – Hudební značky a výraz: dynamika

- Nová volně přístupná studovna Akademie, mimo postup lekcí a bez zkoušek. pp–ff, crescendo a diminuendo: názorný notový zápis, měnící se výklad a poslech stejné melodie. Mobil i landscape, scrolluje výklad.
- Pouze ukázky mají relativní hlasitost; normální zvukový engine používá původní hodnoty. Poslech lze zastavit, ukončí se i po opuštění studovny. Při chybějících vzorcích stejná syntetická barva pro všechny ukázky. Zvuk respektuje nastavení aplikace.

## 0.1.8.165 – Učitel vysvětluje enharmonii a obraty

- V akordové studovně jsou názvy všech tří poloh vybraného akordu, nejnižší tón, vysvětlení přesunu o oktávu a praktický přechod C dur → F dur ve druhém obratu.
- Akordy i stupnice vysvětlují enharmonickou záměnu včetně dvojic názvů ze zvoleného učiva. Příklad Ces dur a H dur. Žádné změny tréninku, ovládání ani pokroku.

## 0.1.8.164 – Akordy pro obě ruce a oprava navigace

- Pravá ruka (houslový klíč) nebo levá (basový), odpovídající výška tónů a doporučený prstoklad. Výchozí pravá. Rozklad po jednom tónu na mobilu zůstává.
- Opraven skutečný klíč vykreslených not v tréninku akordů i neexistující proměnná v náhledu stupnic. Rozšířen navigační test o přepínání obou studoven a zachování jejich stavu. Žádné nové lekce ani změny pokroku.

## 0.1.8.163 – Praktické akordy v Akademii

- Nová nepovinná studovna Akordy vedle Stupnic, bez zkoušek. Dur/moll, základní poloha a dva obraty, souzvuk a rozklad v basovém klíči. Poslech obou variant, trénink čtyř postupných tónů levou rukou, doporučený prstoklad a přesné MIDI tóny.
- Stejný pevný rám učitele a tréninku jako stupnice. Dynamický rozsah klaviatury, na mobilu vždy jednotlivé stisky. Dosavadní teoretický kvíz i postup beze změny. Současné akordy se zatím přehrávají jako ukázka, nehodnotí se v této studovně.

## 0.1.8.162 – Jednotná souhra obou rukou

- Lekce 47 přejmenována na Souhra obou rukou; samostatná 48 odstraněna. Bez MIDI pouze dva tóny, s připojením volitelné 2–5 tónů. Výklad a zvuk podle obtížnosti. Rozšíření vyžaduje skutečné MIDI, odpojení ukončí rozšířený pokus.
- Základní zkoušky zachovány, rozšířené zkoušky oddělené podle počtu tónů, případný výsledek staré 48 se převede na tři tóny. Oblíbená/poslední 48 se mapuje na 47. Akordová studovna beze změny.

## 0.1.8.161 – Lekce 48: tři tóny současně

- Dobrovolná souhra basu a dvojzvuku pravé ruky v Pokročilém čtení not. Názorný výklad se zvukem tří tónů, pevné takty, dvacet nových souzvuků a dobrovolná zkouška.
- Dvě hlavičky v houslovém klíči mají společný stonek. Samostatné sledování tří současných stisků dotyku či MIDI, uvolnění a pauza ruší čekající stisky. Původní dvojice a ostatní režimy zůstávají zachovány.

## 0.1.8.160 – Čitelný výklad souhry na malé obrazovce

- V lekci 47 se posouvá celý obsah učitelovy karty, nikoli pouze text. Osnova, zvuková ukázka i vysvětlení jsou dostupné v obou orientacích. Na šířku kompaktnější náhled.
- Trenér, spodní tlačítka a samotný trénink zůstávají beze změny. Selektor platí jen při viditelné ukázce dvojic.

## 0.1.8.159 – Souhra: nové fráze a automatické otočení

- Lekce 47 generuje novou dvacetidvojicovou frázi při každém tréninku i zkoušce. Pravá ruka má jednoduchý pohyb melodie, levá opakovaný bas. Bezprostředně předchozí zadání se neopakuje.
- Učitel vysvětluje orientaci před startem. Dotykový mobil na výšku se při spuštění pokusí využít nativní landscape zámek; pokud jej prohlížeč odmítne, zůstává možnost ručního otočení i hraní na výšku. MIDI orientaci nemění.

## 0.1.8.158 – Lekce 47: orientace a viditelné pokračování

- Dotykové dvojice fungují v obou orientacích. Na šířku zůstává pohodlnější klaviatura.
- Otočení tlačítkem a změna soustředění již u této bezčasové lekce nepozastavují hru. Skutečná pauza má viditelné tlačítko Pokračovat přímo na osnově, bezpečné pozastavení při skrytí aplikace nebo otevření modalu zůstává.
- Diagnostika uvádí držené dotyky a změny pauzy, uvolnění ruší čekající první dotyk. Funkční testy vstupu v obou orientacích, pauzy a pokračování.

## 0.1.8.157 – Oprava klaviatury a testů lekce 47

- Opraveno umístění příznaku dvojic přímo v konstrukci klaviatury, zachovány původní rozsahy pro všechny ostatní lekce a volný trénink.
- Zvukový přednačítaný rozsah odpovídá dvěma oktávám nové lekce. Test Akademie výslovně povoluje dobrovolnou souhru v Pokročilém čtení.
- Přidán funkční regresní test konstrukce klaviatury v obou orientacích a souběžných dotyků. Žádné přečíslování ani změna pokroku.

## 0.1.8.156 – Lekce 47: dva tóny současně

- Dobrovolná volně přístupná lekce Pokročilého čtení not. Názorný výklad se zvukovou ukázkou, pevné takty a dvacet dvojic bez měření času. Na mobilu na šířku přesné dvě oktávy C3–H4, MIDI v obou orientacích.
- Nový izolovaný kontrolní mechanismus vyžaduje současné držení dvou správných tónů ze stejného zdroje, bez změny původního volného MIDI tréninku. Dobrovolné dvě bezchybné zkoušky.

## 0.1.8.155 – Učitel stupnic na šířku

- Výhradně landscape učitel: tři volby v horním řádku, zvětšená klaviatura a osnova vlevo, výklad vpravo s vlastním scrollováním, pevné tlačítko Začít trénink vpravo dole. Náhledy zachovávají poměr stran.
- Zobrazení na výšku, herní logika, prstoklad a ostatní lekce beze změny.

## 0.1.8.154 – Stupnice: prstoklad a odstup popisků

- Doporučený prstoklad pravé ruky pro všechny 4 druhy a 15 tónin, včetně odlišného vzestupu melodické cis/fis moll. Výklad učitele odpovídá zvolenému směru.
- Na výšku čísla pod názvy not, na šířku vedle názvů, osnova posunuta vzhůru. Popisky mají odstup i od nejnižších hlaviček a stonků. Při Zkusit jsou názvy skryté, prsty zůstávají viditelné jako v notách.
- Klaviatura, tlačítka a ostatní lekce beze změny. Prstoklad je doporučení, aplikace hodnotí MIDI tóny, nikoli použitý prst.

## 0.1.8.153 – Stupnice: čitelnější landscape trénink

- V tréninku linky osnovy až k okrajům a předznamenání podle skutečné šířky houslového klíče. Velikost klíče zachována.
- Na šířku všech pět ovládacích prvků v prvním řádku, název tóniny nad levou částí osnovy, stav Připraveno skrytý. Zpětná vazba se zobrazuje v pevném prostoru bez posunu osnovy.
- Zkusit v obou orientacích bez názvů not a zvýraznění správné klávesy. Učitel, klaviatura, ostatní lekce a MIDI beze změny.

## 0.1.8.152 – čitelnější stupnice na výšku

- Vyšší barevný náhled klaviatury učitele, zachované samostatné scrollování výkladu.
- V tréninku linky osnovy až k okraji, klíč posunut doleva bez zmenšení výšky, kompaktnější předznamenání, širší noty. Samostatná geometrie na výšku; landscape, tóny, klaviatura tréninku a ostatní lekce beze změny.

## 0.1.8.151 – Stupnice: předznamenání a osobní učitel

- Správné předznamenání dur a moll za klíčem; dodatečné posuvky harmonické a melodické moll zůstávají u not. Opraven základní tón As/as.
- Učitel: tři volby vedle sebe, barevná klaviatura, notový náhled a výklad pro každou tóninu, druh a směr; scrolluje jen výklad. Tréninková klaviatura a ostatní lekce beze změny.
- Linky osnovy prodlouženy o 4 px na obou stranách, klíč posunut doleva, prostor pro předznamenání.

## 0.1.8.150 – Stupnice: skutečná oktáva na výšku

- Klaviatura stupnic na výšku pokrývá tóniku až její další oktávu; při sestupu zůstává ve stejném pořadí kláves. U černé tóniky přidává krajní sousední bílé klávesy pro správnou geometrii.
- Každá klávesa přehrává a hodnotí vlastní MIDI výšku bez přemapování oktávy. Změna tóniny aktualizuje rozsah, nikoliv výšku nebo pozici klaviatury. Na šířku zůstávají dvě oktávy C4–H5.
- Učitel, CSS, osnova a ostatní lekce beze změny.

## 0.1.8.149 – doladění stupnic na výšku

- Nadpis tóniny je uprostřed nad osnovou; prázdný stav místo Připraveno. Poslech a Zkusit jsou pod osnovou nad klaviaturou, pevné řádky, výška klaviatury nezměněna.
- Na výšku Zkusit ověřuje noty bez názvů a zvýraznění správné klávesy; chybný tón lze opravit, bez časového limitu. Na šířku zatím původní vedené hraní.
- Vlastní nabídky na výšku mají obrysy jednotlivých voleb. Houslový klíč posunut o 3 px doleva, svislá geometrie vychází z běžného cvičení. Ostatní lekce a landscape rozložení beze změny.

## 0.1.8.148 – sjednocení zavírání horního panelu

- Obnovena původní obsluha tlačítka Zavřít; společná funkce rozlišuje studovnu stupnic a běžné cvičení. Starší orientační test opět prochází beze změny původního očekávání. Přidán test izolace studovny a resize.
- Rozložení a obsah stupnic z 0.1.8.147 beze změny.

## 0.1.8.147 – Stupnice: jedna oktáva na výšku, soustředění na šířku

- Portrait: 7 bílých a 5 černých kláves. Vedené hraní mapuje správnou klávesu na skutečnou oktávu očekávaného tónu. Landscape: původních 14 bílých a 10 černých kláves, přesná oktáva.
- Na krátkém landscape je horní navigace skrytá, klepnutí do osnovy ji zobrazí jako překryv, tlačítko Zavřít ji skryje. Pět ovládacích prvků stupnic zůstává přístupných. Otočení zachová postup.
- Větší prostor pro osnovu a rezervu pod pomocnými linkami. Ostatní lekce a MIDI zápisník beze změny.

## 0.1.8.146 – Stupnice: stálé ovládání a normální klaviatura

- Druh, tónina a směr jsou dostupné v tréninku bez návratu k učiteli. Ohraničené vlastní nabídky se překrývají přes obsah, neposouvají osnovu. Na šířku sdílejí řádek s poslechem a hraním.
- Pevné dvě oktávy C4–H5 (14 bílých kláves), změna stupnice nepřestavuje klávesy. Ces se přehrává o oktávu výš. Popisky C jsou vycentrované.
- Osnova používá skutečný rozměr SVG s přepočtem při otočení, nikoli pevný poměr 640×160. Stejná geometrie při změně stupnice či zpětné vazby. Ostatní lekce a MIDI beze změny.

## 0.1.8.145 – oprava kontroly izolace klaviatury

- Starší test rytmického rozložení nově kontroluje selektory: styly klaviatury v nových stupnicích jsou povolené jen pod `.scale-training`. Zásahy do běžné klaviatury zůstávají zakázané.
- Výuka stupnic, jejich rozložení, zvuk, MIDI i ostatní lekce beze změny. Pouze test a verze nasazení.

## 0.1.8.144 – Stupnice: oddělený učitel a stabilní trénink

- Výklad, výběr stupnice a prstoklad jsou před tréninkem; vlastní trénink bez dlouhých textů a bez popisku pod klaviaturou. Zpět z tréninku k učiteli, následně do Akademie.
- Vlastní tlačítkové nabídky v barvách aplikace místo systémových selectů. Zachován obsah stupnic a vedené hraní.
- Trénink používá dosavadní třídy notové osnovy a klaviatury, pevné řádky ovládání a výšku klaviatury podle orientace. Mění se pouze barvy not a krátký stav. Praktické ověření velikosti na telefonu/tabletu nutné.

## 0.1.8.143 – samostatná obrazovka Stupnice

- V Akademii zůstává devátá kapitola Stupnice, ale otevře vlastní plnošířkovou obrazovku místo rozbalovacího panelu. Zpět vrací do Akademie.
- Učebna vzniká pouze při prvním otevření, nikoli dvakrát při kreslení Akademie. Při odchodu ukončí plánovaný poslech a vedené hraní, výběr stupnice zůstává během relace.
- Domů, ostatní kapitoly, výuka a pokrok beze změny.

## 0.1.8.142 – stupnice, pokročilá nauka a diagnostika zvuku

- Lekce 44–46 beze změny čísel, dobrovolné a samostatně dostupné v Pokročilé nauce. Lekce 46 má výklad a poslech čtyř ukázkových akordů před kvízem.
- Studovna Stupnice: 15 zápisů dur a 15 zápisů moll (přirozená, harmonická, klasická melodická), nahoru/dolů, jednotlivé tóny, poslech a vedené dotykové hraní bez zkoušky. Prstoklad C dur; další prstoklady a MIDI trénink zatím ne.
- Debug Hub sleduje start, puštění a konec zvukových hlasů, počet souběžných hlasů a typ zdroje, bez úpravy audio obálek.

## 0.1.8.141 – doladění lekce 38 na šířku

- Odpočet přesně uprostřed, kruh 40 px, tlačítka 40 px.
- Chyby ve třech sloupcích, při přetečení vnitřní scroll; stejný prostor jako pomocná linka.
- Pomocná linka bez TEĎ/DALŠÍ na šířku, vyšší a vertikálně centrovaná. Klaviatura a hodnocení beze změny.

## 0.1.8.140 – lekce 38: více prostoru na noty

- V krátkém landscape soustředění jsou Poslechnout a Spustit/Zopakovat/Zrušit v horním stavovém řádku, ne pod osnovou. Na výšku a v dalších lekcích původní umístění.
- Pomocná linka má dvouřádkové kompaktní rozložení se stavem vedle, nikoli oříznutým pod pruhem. Výpis chyb používá stejnou pevnou výšku a vnitřní scroll.
- Klaviatura a hodnocení beze změny. Fyzické ověření rozměrů na mobilu zůstává nutné.

## 0.1.8.139 – volný trénink: pevné takty a stabilní lekce 38

- Třetí režim čtení Pevné takty: čtvrťové noty 4/4 bez pohybu, bez kontroly rytmu a délek, jedna stránka 1 takt na výšku / 2 na šířku, změna stránky až po dohrání. Podporuje oba klíče, názvy, MIDI a časový trénink.
- Na krátké landscape obrazovce má lekce 38 pevné kompaktní pásy stavu a výpisu chyb; dlouhé chyby se rolují uvnitř pásu. Více prostoru pro osnovu, klaviatura beze změny. Praktické měření na mobilu ještě nutné.
- MIDI zápisník beze změny.

## 0.1.8.138 – volný trénink: ochrana před řetězením chyb

- V režimu Pohyb / Pokračovat dál je předčasné okno omezeno na 450 ms, při vyšším tempu nejvýše dosavadních 0,58 rozestupu. Pozdní okno, Akademie a režim opravy beze změny.
- Předčasné stisky po ujeté nebo chybné notě nevyhodnotí následující notu, dokud nepřijede k čáře. Diagnostika uvádí hranici okna a stisky při pauze.
- MIDI zápisník beze změny.

## 0.1.8.137 – MIDI zápisník: oprava deploye

- Volný a starší záznam nevstupuje do časovačů taktů. Zachováno průběžné ukládání a původní test izolace MIDI.
- V základním režimu více taktů se tří- a jedenapůldobé tóny rozloží na vázané hodnoty místo zkrácení.

## 0.1.8.136 – MIDI zápisník: více taktů

- Nový režim více taktů, první tón spouští průběžný metronom, počítání taktů a dob, ukončení ručně. Přepis všech taktů po zastavení, nikoli živě.
- Dlouhé tóny rozdělené na notové hodnoty s ligaturami, mezilehlé prázdné takty a pomlky, jednotné osnovy. Původní MIDI zůstává nezměněné.
- Základní mřížka po osminách, podrobná po šestnáctinách. Vyrovnání speciální fráze stále jen v režimu jednoho taktu.

## 0.1.8.135 – MIDI zápisník: celá obrazovka, trámce, akordy

- Zápisník využívá celou dostupnou plochu, má pevnou hlavičku a neukazuje zbytek diagnostiky.
- Volitelné vyrovnání podrobného taktu bez zásahu do MIDI: odlišuje blízké akordy od postupných stisků a rozpoznává konkrétní rytmickou skupinu čtyř krátkých not s dlouhým závěrem. Není univerzálním odhadem rytmu.
- Trámce pro stejně dlouhé souvislé osminy/šestnáctiny uvnitř jedné doby; společné nožičky blízkých stejně dlouhých tónů akordu.

## 0.1.8.134 – MIDI zápisník: podrobný přepis a mazání

- Volitelná šestnáctinová mřížka, tečkované délky a orientační pomlky pro nový jeden takt. Základní režim a dřívější záznamy beze změny. První tón stále určuje začátek taktu.
- Mazání vybraného záznamu s potvrzením; při chybě zápisu se původní záznam zachová.

## 0.1.8.133 – MIDI zápisník: jeden takt a poslech

- Samostatný jednoduchý test 4/4: první tón spustí čtyři doby, průběžný záznam a automatické uložení. Volná nahrávka a stará data zůstávají dostupné.
- Přehrávání původního časování, note on/off a sustain CC64 přes interní piano; lze zastavit. Dynamika zvuku není zatím přesnou reprodukcí velocity.
- Celý takt se vejde do šířky panelu, jednoduchý zápis jedné ruky používá jednu osnovu. Testovací mřížka osminových, čtvrťových, půlových a celých not. Bez automatických pomlk, vazeb a rozpoznávání rukou.

# LubaPiano – historie verzí

## 0.1.8.132 – Experimentální MIDI zápisník
- Debug Hub: samostatné nahrávání MIDI stisků, uvolnění a CC včetně pedálu. Průběžné lokální ukládání oddělené od Akademie, samostatné záznamy, export standardního MIDI a záloha všech událostí JSON. Pracovní přepis v 4/4 se zvoleným tempem, orientačními délkami a rozdělením osnov podle C4. Bez automatických pomlk, vazeb a úplné sazečské interpretace; originální MIDI zůstává zachováno. Záznam nehodnotí lekce.

## 0.1.8.131 – Vývojové odemčení všech lekcí
- Debug Hub na Domů, v Akademii, Pokroku a úvodu: trvalý místní přepínač odemčení všech dostupných hlavních i bonusových lekcí, včetně budoucích dokončených lekcí. Rozpracované lekce se neodemknou. Zkoušky, oblíbené položky a výsledky se při přepnutí nemění; opětovné stisknutí obnoví běžná pravidla. Výklad lze v tomto režimu skutečně dokončit i mimo pořadí.

## 0.1.8.130 – Intervaly a trojzvuky
- Lekce 44–46: rozpoznávání velikosti intervalu, malých/velkých/čistých intervalů a durových/mollových trojzvuků v základní poloze. 20 otázek, dvě bezchybné zkoušky, pevná osnova, bez měření času. Trénink s vysvětlením, zkouška bez nápovědy. Tlačítka fungují i při připojeném MIDI. Zatím bez hodnocení souběžné hry akordů. Číslování a původní lekce beze změny.

## 0.1.8.129 – Odrážky, taktové posuvky a první předznamenání
- Lekce 41–43: pět pevných čtyřnotových ukázek na sérii. Odrážky včetně Eis a Fes, platnost posuvky do taktové čáry, předznamenání G/F/D/B dur. Kontext zůstává viditelný, bez pohybu a hodnocení rytmu; dotyk a MIDI, dvě bezchybné zkoušky. Číslování a stávající pokrok zachovány. Další tóniny a intervaly později.

## 0.1.8.128 – Lekce 40: Béčka
- Pět běžných snížených tónů Des, Es, Ges, As, B, správná poloha hlavičky a samostatná posuvka. Trénink nejprve porovnává přirozený a snížený tón, zkouška míchá noty. Dotyk i MIDI, 20 not, dvě bezchybné zkoušky. Odemčení po lekci 39. Číslování a dosavadní výsledky beze změny.

## 0.1.8.127 – Samostatné bonusové výzvy
- Lekce 24–30, 34 a 38 jsou dobrovolné bonusy v oddělené kapitole. Hlavní postup je nevyžaduje; bonusy se odemykají po předchozí hlavní lekci a lze je opakovat. Čísla, obsah cvičení a uložené výsledky se nemigrují. Základní výklad dvaatřicetinové zůstává v hlavní výuce. Odstraněno jednorázové testovací splnění lekce 38.

## 0.1.8.126 – Vývojové odemčení a srozumitelné počty
- Akademie: u kapitoly s nepovinnými lekcemi uvádí celkový počet a nepovinné lekce, pokrok označuje jako povinný. Trioly nadále neblokují postup.
- Debug Hub v Akademii: jednorázová potvrzená lokální akce označí lekci 38 za splněnou pro test lekce 39, bez změny ostatních výsledků. Při chybě úložiště se stav vrátí.

## 0.1.8.125 – Praktické posuvky a lekce 39
- Lekce 0: dvanáct praktických úkolů s černými klávesami, barevné zvýraznění a příklady Eis/Ces na bílých. Stávající postup bez přečíslování.
- Pokročilé čtení: lekce 39, pět běžných křížků v houslovém klíči, dvacet samostatných not v tréninku a zkoušce, skutečná poloha hlavičky oddělená od MIDI. Odemčení po lekci 38. Béčka a taktové posuvky budou další samostatné lekce.

## 0.1.8.124 – Příprava pokročilého čtení
- Lekce 0: v existující části o názvech tónů vysvětlení půltónu, křížku, béčka, odrážky a českého B; šest kontrolních otázek. Indexy a uložený pokrok zůstávají beze změny. Kapitola 5 přejmenována na Pokročilé čtení not, vlastní lekce zatím v přípravě.

## 0.1.8.123 – Neměnná pozice statické osnovy
- Lekce 38: časová linka a přehled chyb sdílejí pevně vysoký prostor, včetně úspěšného taktu a opakování. Chyby jsou po jednotlivých řádcích s vnitřním posuvem. Zkouška má vlastní menší vyhrazenou plochu. Průběh hraní se nemění.

## 0.1.8.122 – Stabilní velikost statické osnovy
- Lekce 38: výuková linka se obnoví před měřením osnovy. ResizeObserver sladí viewBox se skutečnou plochou po změně rozměrů, bez resetu taktu a časování. Skrytá osnova se neměří náhradní šířkou. Ostatní režimy beze změny.

## 0.1.8.121 – Výuková linka a chyby jednotlivých not
- Klid: volitelná časová linka s oranžovou zónou v tréninku, bez linky ve zkoušce. Přehled chybných symbolů po taktu, bez nadbytečné čáry nad osnovou. Tolerance se nemění.

## 0.1.8.120 – Čitelný klid po taktech
- Lekce 38: pevné skupiny 1–4 taktů podle šířky osnovy, kruhový odpočet nad osnovou, tyrkysová při správném stisku, zelená až po správné délce, červená po chybě. Odlišený závěrečný klik a konkrétní důvod chyby taktu. Hodnocení a průběh zkoušky po jednom taktu beze změny.

## 0.1.8.119 – Závěrečná melodie po taktech
- Klid jako výchozí režim lekce 38, Pohyb jako volitelný. Celý takt je zobrazen bez posunu. Vlastní odpočet a poslech taktu, trénink opakuje chybný takt, zkouška hodnotí první dokončený pokus každého taktu. Uložení až po celé melodii, dvě bezchybné zkoušky. Režim se pamatuje odděleně.

## 0.1.8.118 – Spravedlivější časování závěrečné melodie
- Lekce 38: individuální okna nástupu a uvolnění podle hodnoty a vzdálenosti sousedních symbolů, kontrola skutečného držení, přesné hledání noty a obnovení hry po chybě. Oranžová zóna, pomlky, poslech a diagnostika sdílejí pravidla. Ostatní lekce beze změny.

## 0.1.8.117 – Závěr kapitoly Délky a rytmus
- Trioly nepovinné, původní výsledky beze změny. Lekce 37 vizuální výklad krátkých pomlk. Lekce 38 závěrečná náhodná melodie v C4–G4, osm taktů, známé hodnoty, tečky, ligatura a běžné pomlky. Dvě zkoušky. Žádné povinné trioly ani krátké pomlky. Pokrok počítá pouze povinné lekce.

## 0.1.8.116 – Teoretické lekce
- Lekce 35 a 36 jsou vizuální výklady bez povinného hraní a zkoušek. Dokončení potvrzuje žák, stávající pokrok a statistiky zůstávají. Lekce 36 porovnává šest osmin v 3/4 a 6/8, ukazuje přirozené skupiny a přehrává rozdílné důrazy. Lekce 37 nadále plánovaná.

## 0.1.8.115 – návrat osnovy po poslechu taktů
- Lekce 35: okamžitý návrat not na začátek po poslechu, pevná poloha během odpočtu, žádné překreslení při prvním kliku.

## 0.1.8.114 – Takt 2/4, 3/4 a 4/4
- Lekce 35: samostatný vizuální výklad taktového označení, poslech dvou taktů s důrazem na první dobu, nepovinný obrázkový kvíz. Trénink devíti čtvrťových not ve třech krátkých taktech, spojitý posuv bez výměny taktu, pouze hodnocení nástupů, dvě zkoušky bez barevné nápovědy a s promíchaným pořadím taktů. Výklad se otevře jednou a je dostupný i po splnění.

## 0.1.8.113 – Samostatný vizuální výklad a trioly
- Výklad triol automaticky při prvním vstupu, později tlačítkem Vizuální výklad. Bez nadbytečných popisků, pevné tlačítko Pokračovat k lekci. Základní trénink čtyř trojic, hodnocení nástupů, časová linka na třetiny, dvě zkoušky bez linky. Dosavadní výsledky beze změny.

## 0.1.8.112 – Scroll vizuálního učitele
- Obsah výkladu triol se posouvá uvnitř panelu na výšku i na šířku, nadpis a spodní stav zůstávají pevné. Rozšířený SVG prostor pod osnovou pro celý houslový klíč; noty E4 odpovídají přehrávanému tónu. Poslech a výsledky předchozích lekcí beze změny. Trénink triol zatím připravujeme.

## 0.1.8.111 – Vizuální učitel: trioly
- Po dokončení lekce 33 je v Akademii otevřený náhled lekce 34: SVG porovnání osmin a triol, stejně dlouhé bloky, čtyřdobý poslech s metronomem a zvýrazněním. Bez změny uloženého pokroku; trénink a zkouška zatím připravované. Poslech se zastaví při odchodu či skrytí aplikace.

## 0.1.8.110 – Vázání not
- Lekce 33: deset samostatných dvojic not stejné výšky s ligaturou. Jeden souvislý stisk, součet délek, poslech, linka v tréninku a dvě náhodné zkoušky bez linky. Lekce 1–32 i uložený postup beze změny.

## 0.1.8.109 – Noty s tečkou v klidu
- Lekce 32: samostatné držení půlové, čtvrťové a osminové s tečkou, poslech a časová linka, náhodné zkoušky bez linky. Krátké pomlky odloženy do připravované pokročilé kapitoly; původní lekce 1–31 a jejich výsledky zachovány. Jednorázově vyčištěny neplatné výsledky původní lekce 32.

## 0.1.8.108 – Přiměřená tolerance krátkých pomlk
- Lekce 32: tolerance roste s pomalejším tempem, nepřekrývá sousední nejkratší hodnoty. První šestnáctinové pomlky na konci doby. Pokyny podle skutečného stisku a uvolnění, žádná výzva DRŽ po již uvolněné notě. Plynulý proud a proporce not zachovány.

## 0.1.8.107 – Plynulá osnova krátkých pomlk
- Lekce 32: jediný souvislý proud všech not, žádné výměny taktů. Rozestupy vycházejí z délky symbolu s čitelným minimem, plynulá interpolace polohy podle metronomu a navazující odpočet. Jednoduché vzory s jednou krátkou pomlkou na takt, původní velikost not, tolerance a hodnocení beze změny.

## 0.1.8.106 – Krátké pomlky pro začátečníka
- Lekce 32: první osminová a první šestnáctinová pomlka samostatně v krátkém taktu. Převaha známých čtvrťových a půlových not, nejvýše jedna krátká pomlka na takt, nejvýše dva takty v sérii. Zkouška pouze se dvěma krátkými pomlkami. Pevná osnova zobrazuje celý takt a přepíná až na hranici taktu. Původní proporce not, tempo a hodnocení beze změny.

## 0.1.8.105 – Pevná osnova krátkých pomlk
- Lekce 32: ve všech stupních i zkoušce pevné čitelné skupiny symbolů bez posuvu při odpočtu nebo hraní. Poslední symbol skupiny je náhledem začátku následující skupiny. Rozložení podle šířky displeje, původní proporce not. Časování a hodnocení beze změny.

## 0.1.8.104 – Přirozené tvary not
- Lekce 32: odstraněno vodorovné zúžení not a pomlk, zvětšeny rozestupy mezi symboly. Časování, hodnocení, stupně výuky a uložený postup beze změny.

## 0.1.8.103 – Krátké pomlky krok za krokem
- Lekce 32: šest stupňů, první a třetí krátký nehybný takt, pomalejší posuv, jemné volitelné mezikliky v prvních čtyřech stupních. Počítání skutečných not a pomlk, okna nástupu a ticha sjednocena. Dvě bezchybné zkoušky bez pomoci. Lekce 1–31 a uložený postup beze změny.

## 0.1.8.102 – Krátké pomlky
- Lekce 32: osminové a šestnáctinové pomlky, čtyři stupně pomoci, dvě náhodné zkoušky. Časová mřížka po čtvrtinách doby, metronom zachovává čtvrťový puls, samostatné značky krátkých not a pomlk. Hodnocení v čtvrtinách doby, tolerance přiměřená krátkým hodnotám.
- Po dokončení všech dostupných lekcí Akademie oznámí konec dostupné výuky a nevyžaduje další opakování. Uložený pokrok beze změny.

## 0.1.8.101 – Diagnostika řetězení chyb při čtení
- Debug Hub zaznamenává skutečné MIDI/dotykové stisky, očekávaný a následující tón, polohu vůči čtecí čáře, čas vstupu, stáří snímku, vyhodnocení, přeskočení, příliš brzké vstupy, čekání na druhou ruku a MIDI duplicity/uvolnění. Zaznamenává pouze události při čtení, nikoli každý snímek.
- Hodnocení, tempo, okna a pokrok beze změny. Cílem je zachytit dosud neobjasněné řetězení chyb.

## 0.1.8.100 – Plynulé čtení po chybě a přehledné volby
- Při opožděném vstupu se uzavřou prošlé noty a tentýž stisk se posoudí vůči skutečně aktuální notě. Ve volném pohybu s pokračováním se časová okna sousedních not nepřekrývají.
- V režimu Volného tréninku je viditelná volba Pokračovat dál / Zastavit a opravit. Klid a rytmické lekce zachovávají metodiku.
- Na mobilu se možnosti rozkládají do dvou sloupců, dlouhé názvy se zalamují a nezobrazuje se pomocný text pro pravý panel na šířku.

## 0.1.8.99 – Volný trénink obou rukou a tablet
- Volný trénink: MIDI náhodně střídá jednotlivé tóny a dvojice obou rukou na stejné čtecí čáře; dvojice vyžaduje oba tóny současně. Volba rozsahu, tempo 5–140 not/min, 20 kroků nebo 1–30 minut aktivního hraní; čas se při pauze zastavuje. Doplňování not bez nové série, prstoklad podle pětiprstových poloh.
- Lekce 0 je dostupná přímo v Akademii i po dokončení, MIDI tónové úkoly jsou napojené; znalostní otázky zůstávají dotykové. Reset společného postupu/dotyku je po potvrzení dostupný i s připojeným MIDI (historie MIDI zůstává).
- Tablet: vyšší kapitoly, dvousloupcový volný trénink, hrací plocha využívá dostupnou výšku při MIDI.

## 0.1.8.98 – Akademie na tabletu a MIDI
- Dvousloupcová Akademie na šířku od 600 CSS px bez omezení výšky; mimo ni se rozbalené kapitoly nesmí smrštit. Telefonní rozložení zůstává.
- MIDI otevření je serializované, událost statechange při open nezpůsobí souběžné připojování. Odpojené vstupy nejsou považované za připojené.
- Debug Hub ukazuje HTML, JS, SW a důvod upozornění; hlavička ukazuje skutečnou verzi JS. Přidán stav MIDI.

## 0.1.8.97 – Přirozený zvuk klaviatury mimo hodnocení
- Akademie před startem, při pauze a po výsledku používá stejný přirozený dozvuk jako volný trénink. Čtení melodie a nácvik samotných nástupů rovněž nezkracují dozvuk.
- Při hodnocení držení zůstává původní přesný dozvuk, včetně poslední noty; zvukové vzorky, tempo a tolerance beze změny.
- Drobné zajištění generátoru bonusu: při doplnění celé noty zůstane zachovaná i čtvrťová a půlová.

## 0.1.8.96 – První adaptivní bonus rytmu
- Lekce 29–30: při pěti neúspěšných srovnatelných sériích bez výrazného zlepšení a opakovaném předčasném/pozdním uvolnění (nejméně 4 z 5) Učitel připraví povinný bonus. Starší historie může doporučení nastartovat; přesný druh chyby v ní není po sériích, používá se převládající historický údaj.
- Čtyři stupně: držení v klidu, pravidelný rytmus, náhodný rytmus, dvě bezchybné ověřovací série za sebou bez linky a poslechu. První tři stupně vyžadují 90 %. Bonus využívá stávající rytmické jádro a jedinou výšku tónu.
- K dispozici je i ruční spuštění bonusu v lekcích 29–30, např. při nedostatku přesných starších dat. Ověření vyžaduje dvě série za sebou ve stejném tempu.
- Bonus má vlastní uložený stav podle profilu a lekce, nemění běžný postup ani statistiky. Po dokončení či odchodu se obnoví původní lekce. Další typy adaptivních bonusů budou navazovat.

## 0.1.8.95 – Akademie, Slabiny a PWA
- PWA ověřuje verzi aktivního service workeru proti běžící aplikaci, shodná/starší verze už nezobrazuje výzvu.
- Akademie a Domů pokračují první nezvládnutou dostupnou lekcí, po úvodu se lekce 0 přesouvá do Mého pokroku. Filtry neporuší původně otevřenou kapitolu.
- Slabiny zahrnují čtení i rytmus/délky: poslední tři zaznamenané série v aktuálním profilu, přerušené rytmické chyby a starší poslední výsledek jako záloha. Po třech bezchybných sériích už samotné staré chyby nejsou důvodem k doporučení. Zkoušky a uložený postup se nemění.

## 0.1.8.94 – Lekce 29: čtení nových melodií
- Každý nový pokus i krok generuje nové tóny C4–G4 a čtvrťové/půlové hodnoty v 4/4; čtyři takty v tréninku, pět ve zkoušce. Volitelné opakování stejného vzoru jen v tréninku.
- Zkouška hodnotí i správný tón a nesprávný tón nemůže být opraven na bezchybný výsledek; poslech zkoušky zakázán.
- Přechod mezi kroky připraví obrazovku bez automatického odpočtu. Poslech je volitelný v krocích 2–3, krok 1 má zřetelný režim bez poslechu. Výklad odpovídá skutečným krokům.

## 0.1.8.93 – Rytmus: nápověda v tréninku, samostatná zkouška
- Lekce 22: plynulá časová linka jedné doby, RAZ–A–DVA, synchronní s metronomem a osminami. Ve zkoušce se skryje bez změny rozměrů; časové zvýraznění not i koleček se vypne, výsledkové barvy zůstávají.
- Lekce 12–13: kruhový progress v tréninku, ve zkoušce bez časového zvýraznění. Lekce 29–30: ve zkoušce se časová linka automaticky skryje, včetně ovládání a pokynů; pohyb not a neutrální čtecí čára zůstávají jako částečná pomoc.
- Samostatné délky a odstupňovaná výuka pomlk zachovány. Učitel rozlišuje podmínky zkoušky; tempo, tolerance, uložené výsledky a odemykání beze změny.

## 0.1.8.92 – Délky not: trénink s linkou, zkouška bez ní
- Samostatné držení všech jednotlivých i smíšených délek: ve zkoušce není vidět časová linka, oranžová zóna, zvýrazňování dob ani časovaný pokyn k uvolnění. Rozměry plochy, nota, metronom a hodnocení zůstávají.
- Učitel eviduje zkoušku s metronomem či bez něj odděleně od plné vizuální pomoci.
- Zakázáno běžné označování textů a tlačítek; editovatelné vstupy a tlačítko Kopírovat v Debug Hubu zachovány. Lekce v pohybu, melodie a pomlky mají původní režimy.

## 0.1.8.91 – Čitelné pokyny při držení not
- Samostatné držení: krátké pokyny a stručná zpětná vazba bez opakování textu u časové linky. Vysvětlení zůstává u Učitele; přesná měření a odchylky zůstávají v Debug Hubu.
- Odstraněn duplicitní text o vypnutí metronomu; tlačítko zůstává funkční. Výška osnovy a klaviatura beze změny kvůli dřívějším regresím.
- Kontrolní test ukládání důkazů Učitele a rozlišení krátkého/dlouhého držení Trenérem; pravidla výuky a hodnocení beze změny.

## 0.1.8.90 – Plynulý rytmus bez opakovaného odpočtu
- Lekce 12: vynechaný nebo nepřesný první úder už nikdy automaticky nespustí nový odpočet. Označí se jako chyba a cvičení pokračuje na další dobu.
- Odpočet, tempo 60, kruhová nápověda pouze v tréninku, tolerance, ostatní lekce a uložený pokrok beze změny.
- Regresní test: celý trénink i zkouška doběhnou s jedním odpočtem i bez jediného stisku; po vynechaném prvním úderu lze správně zahrát druhý.

## 0.1.8.89 – Kruhová nápověda první doby
- Lekce 12: pevné tempo 60 dob/min v tréninku i zkoušce, bez změny uloženého tempa dalších lekcí.
- Pouze v tréninku lekce 12 po odpočtu ubývá kruh kolem právě aktivní doby 1–4 synchronně s metronomem. Barvy hodnocení zůstávají, při pauze kruh stojí, při ukončení či novém odpočtu zmizí.
- Ostatní lekce, uložený pokrok a tolerance beze změny.

## 0.1.8.88 – První pravidelná doba
- Nová lekce 12: nejvýše 40 dob/min, trénink ±450 ms, opakování nezdařeného prvního nástupu bez penalizace, zelený HRAJ a první doba.
- Původní lekce 12–36 zůstávají obsahově zachované jako 13–37. Jednorázový převod zkoušek, trenéra a navigace.
- Souvislé rytmické lekce používají odpočet 4–3–2–1 s přesnou návazností prvního úderu. Tempo ostatních lekcí se nemění.

## 0.1.8.87 – Oprava regresí po posunu čtecí čáry
- Posun čáry omezen pouze na nejmenších šířkách tak, aby se stále vešly všechny čtyři noty náhledu s minimálním rozestupem.
- Starší izolovaný test dvojité osnovy dostává skutečnou pomocnou funkci pro úseky čtecí čáry. Původní kontroly deseti linek, obou klíčů a mezery zůstávají.
- Prstoklad, pedagogika a rytmické lekce beze změny.

## 0.1.8.86 – Čtecí čára a čitelný prstoklad
- Čtecí čára v režimech Klid a Pohyb posunuta doprava o 7 % šířky osnovy oproti předchozí poloze. Tempo, náhled a hodnocení beze změny.
- Při prstokladu má každá osnova samostatný úsek čáry i podbarvení. Pevný řádek čísel je mimo tyto úseky, čísla se nepřesouvají nad noty.
- Samostatný rytmický renderer, výukové polohy a uložený pokrok beze změny.

## 0.1.8.85 – Systematické MIDI polohy a prostor pro prstoklad
- Pevné řádky prstokladu s rezervou pro nožičky a pomocné linky, samostatně pro každou osnovu.
- MIDI lekce 3, 4, 7, 8, 11: první a druhá pětiprstová poloha samostatně, poté řízené propojení v klidu po pěti tónech každé ruky; každý krok vyžaduje bezchybnou sérii. Následují běžné zkoušky s bloky poloh. Stav průpravy samostatně uložen; předchozí splněné zkoušky neměníme.
- Čísla lze vypnout nezávisle na metodice. Dotykový generátor beze změny. Lekce 0 doplněna o uvolněný přirozený pohyb.

## 0.1.8.84 – Prstoklad MIDI
- Lekce 0: číslování prstů, ukázka obou rukou a čtyři otázky. Původní pokrok zachován, bez přečíslování Akademie.
- MIDI lekce 1–11: doporučené pětiprstové polohy před cvičením, čísla pod pohyblivými i klidnými notami. U větších rozsahů změna polohy podle předchozí noty stejné ruky (↔). Nastavení MIDI umožňuje vypnout, výchozí zapnuto.
- Dotyk, vyhodnocení, generování not a statistiky beze změny. Prstoklad je doporučení, ne kontrola použitého prstu. Rytmické lekce a současné hraní rukou později.

## 0.1.8.83 – Oprava rozložení Domů
- Na výšku a mimo kompaktní landscape je Domů opět jednosloupcové: aktuální lekce nahoře, pod ní dvě dvojice karet.
- Oblast progress je omezena na stejný landscape breakpoint jako pojmenovaná mřížka Domů; nevytváří implicitní sloupce.
- Statistiky, učitel a uložený pokrok beze změny.

## 0.1.8.82 – Statistiky žáka
- Domů: Můj pokrok a Statistiky vedle sebe jako dvě karty.
- Samostatná offline obrazovka s profily DOTYK/MIDI, souhrnem uložených sérií, úspěšností, posledním bezchybným zkouškovým a nejvyšším vyzkoušeným tempem.
- Graf skutečných temp čtení v pohybu, posledních 10/20/vše; oddělené měření klidu a kladných prodlev v pohybu, počet měření, zvýraznění opakovaného váhání a slovní souhrn.
- Starší záznamy bez měření, prázdné profily a omezená historie jsou výslovně označeny. Žádné smíchání BPM s not/min ani dotyku s MIDI. Statistiky pouze čtou data; pokrok a výuka beze změny.

## 0.1.8.81 – Učitel rozpoznává váhání
- V řízeném čtení DOTYK 1–11 se ukládá čas správné první odpovědi v klidu a mezera mezi sousedními správnými stisky v pohybu. Pauzy, chyby a vynechané noty nejsou měřením váhání.
- Opakovaně pomalejší nota dostane vyšší váhu v tréninku i při 100% přesnosti. Po třech plynulých měřeních se váha obnoví; zkoušky zůstávají náhodné a hodnocení se nemění.
- Při dvou bezchybných pohybových sériích může učitel před zkouškou jednou ověřit vyšší tempo, pokud předchozí ověřené tempo nebo aktuální odhad ukazují rezervu. Využívá až tři poslední zvládnuté lekce stejného profilu, pomalé čtení nadále respektuje.
- Historie i splněné zkoušky zachovány. Dřívější záznamy bez individuálních časů se nehodnotí jako váhání.

## 0.1.8.80 – Adaptivní tempo čtení
- V klidu měříme správnou první odpověď od připravení noty; bez doby přejezdu a přerušeného měření. Odhad je konzervativní 75. percentil, alespoň 60 % not.
- Učitel volí počáteční tempo pohybu 20–100 not/min, po dvou jistých sériích zvyšuje o 10 nebo 20, při 70–84 % snižuje o 5, pod 70 % o 15, po dvou výsledcích pod 60 % vrací klid. Stabilní tempo druhého pohybového stupně slouží ke zkouškám, není nutné dosáhnout 140.
- Nová lekce může využít dříve ověřené tempo stejného profilu. Nové měření má přednost. Dvě bezchybné zkoušky zůstávají, pro další lekci evidujeme nižší z ověřených temp.
- Staré plány, pokrok a historie zůstávají. Původní zkouškové tempo 35 je platný historický údaj. Změna pouze v řízeném čtení DOTYK lekcí 1–11.

## 0.1.8.79 – Čitelné osnovy lekce 0
- Na šířku mají samostatné noty a úlohy s polohou noty vyhrazený sloupec přes celou výšku panelu. Zadání a zpětná vazba jsou vedle, nikoli nad osnovou.
- Jednonotová osnova má kompaktnější SVG souřadnice při zachování rozteče, polohy not a pomocných linek. Vzorové osnovy pro linky, mezery a oba klíče využívají zbývající výšku panelu učitele.
- Rozměry klaviatury, úkoly, hodnocení a pokrok beze změny.

## 0.1.8.78 – Klaviatura lekce 0
- Na šířku má klaviatura rezervovaný vlastní řádek o výšce 37 % viewportu (100–240 px); na výšku původní rozměr. Obsah učitele se přizpůsobí klaviatuře, nikoli opačně.
- Odstraněn malý přehled 88 kláves a výchozí text „Zkus to, máš dost času.“ Skutečná zpětná vazba se zobrazuje v panelu úkolu.
- Obsah výuky, pokrok a ostatní lekce beze změny.

## 0.1.8.77 – Doladění lekce 0 (AP01–08)
- Domů rozlišuje začátek, rozpracování a přechod do další lekce. Nový čtyřkrokový průvodce vysvětluje Akademii, trenéra, volný trénink a MIDI; lze otevřít v Nastavení → Zobrazení.
- Odpovědi u oktáv zjednodušeny na C, A, H. Popisky not mají rezervovaný prostor mimo hlavičky a pomocné linky.
- Zpětná vazba se po přechodu na nový úkol vyčistí; odchod z lekce zruší čekající časovač.
- Pevné rozložení lekce 0 na výšku i na šířku, samostatný scroll vysvětlení učitele a klaviatura přes celou šířku na šířku.
- Dvojitá osnova má oddělené klíče, popisky mimo linky a F3 na čtvrté lince basové osnovy. Uložený pokrok a obsah úkolů zachovány.

## 0.1.8.76 – Lekce 0: Moje první setkání s notami
- Samostatná interaktivní dotyková průprava: 12 částí, klaviatura, C a oktávy, názvy tónů, osnova, houslový klíč, pomocné linky, paměťové pomůcky, basový klíč a samostatné čtení.
- Žák odpovídá na skutečné virtuální klávesy a otázky. Zvuk používá stávající piano. Po chybě se ukáže pomoc, závěrečný blok vyžaduje samostatné zvládnutí.
- Rozpracovaná lekce 0 se ukládá lokálně, reset pokroku ji vynuluje. Pro nové dotykové žáky je výchozí před lekcí 1; staré splněné zkoušky nezamykáme. Z Akademie je dostupná kdykoli.
- Stávající číslování lekcí i MIDI historie beze změny. Lekce 0 je zatím dotyková; fyzické MIDI úlohy budou samostatné.

## 0.1.8.75 – Adaptivní učitel: čtení not na dotyku
- Lekce 1–11: učitel vybírá Klid, Pohyb 25 a 35 not/min, po dvou jistých sériích postupuje, po dvou obtížných ubírá náročnost. Zkoušky nabízí automaticky, dvě bezchybné zkoušky odemykají další lekci.
- Samostatný plán každé lekce je uložen v profilu DOTYK. Historické pokusy bez označení řízené fáze nepoužívá k postupu. Nové záznamy obsahují hodnocení jednotlivých not, trenér z nich vybírá slabiny.
- Ruční volby řízeného čtení skryty, zachovány ostatní režimy a nastavení. Mobilní střídání klíčů beze změny. MIDI a rytmus zatím používají dosavadní výuku.
- Reset dotyku smaže i nové plány, MIDI data se nezmění.

## 0.1.8.74 – Reset dotykového pokroku
- Nastavení → Cvičení → Vymazat pokrok, výslovné potvrzení druhým tlačítkem.
- Resetuje původní společný postup Akademie, trenéra, rekordy a nový profil DOTYK. MIDI historie učitele, oblíbené lekce a nastavení zůstávají.
- Po resetu začíná výuka u lekce 1, vymažou se také dočasné fáze melodie a pomlk. Reset nelze spustit v rozehraném cvičení nebo s připojeným MIDI.
- Při selhání zápisu se provede pokus obnovit původní hodnoty. Žádné plošné mazání úložiště.

## 0.1.8.73 – Základ lokálního adaptivního učitele
- Samostatný modul ucitel.js s verzovanými, oddělenými profily DOTYK/MIDI a bezpečným lokálním ukládáním. Historické výsledky se nemigrují do profilů.
- Nové dokončené pokusy Akademie ukládají způsob hraní, fázi, tempo, nápovědu, metronom a správnost. Změna profilu během pokusu vyžaduje nový pokus; nesrovnatelné a nedokončené pokusy nejsou důkazem zvládnutí.
- První rozhodovací pravidla jsou připravena a otestována odděleně; zatím neřídí obtížnost ani stávající odemykání. Učitel zobrazuje počet nových pokusů aktivního profilu.
- Stávající výuka, střídání osnov, výsledky a klávesnice zachovány. Polyfonní MIDI bude samostatná etapa.

## 0.1.8.72 – Souvislý proud not a pomlk
- Odstraněno vykreslování pomlk po jednotlivých taktech. Lekce 30 používá stejný souvislý proud jako lekce 28–29, s pevnou osnovou a předstihem dalších not i pomlk.
- Odpočet, tempo, poslech, trénink i zkoušky používají společné souřadnice. Mizení nápovědy nemění pohyb proudu.
- Přidány regresní testy pohybu přes hranici taktu, ořezu a pevné herní čáry.

## 0.1.8.71 – Oprava nasazení lekce 30
- Aktualizované regresní testy kontrolují nově dostupnou lekci 30, dosud připravované lekce 31–36, podmínku dvou zkoušek a zachování starých výsledků.
- Testy uloženého nastavení zahrnují výchozí hlasitost metronomu, načtení uložené hodnoty a neplatnou hodnotu.
- Nové ovládací prvky používají společné reference ui stejně jako původní tempo; fungují i v izolovaném testovacím DOM.

## 0.1.8.70 – Základní pomlky a výraznější metronom
- Lekce 30: čtvrťové, půlové a celé pomlky, čtyři stupně tréninku a dvě náhodné zkoušky bez nápovědy. Pevný takt; linka v režimu rozjezdu mizí po dvou dobách, bez změny rozložení.
- Ticho kontrolujeme i u odmítnutých stisků a při přesahu držené klávesy. Malé přechodové okno u hranic respektuje rytmickou toleranci.
- Metronom má tři uložené úrovně, výchozí výraznější klik a možnost poslechu v nastavení. Stávající tolerance neměníme.

## 0.1.8.69 – Čtení neznámé melodie v klidu

- Lekce 28 má nový první krok: čtyři takty C–G, statické noty, žádný metronom ani odpočet. Chybný tón lze opravit; počítá se první pokus.
- Při alespoň 80 % správných not nabídne stejnou melodii s metronomem, následně s délkami. Ruční volba druhého/třetího kroku ponechá původní Ódu.
- Dynamický počet správných položek ve výsledcích. Zkoušky a uložený postup beze změny.

## 0.1.8.68 – Pevná osnova při změně textu

- Na mobilu na výšku rezervujeme stejných 62 px pro zpětnou vazbu všech rytmických lekcí, nejen samostatného držení. Delší text lze posouvat uvnitř tohoto prostoru.
- Popisky aktuální a další noty melodie mají pevnou výšku. Změny textu ani přechod na poslední půlovou nemění velikost osnovy.
- Hodnocení rytmu, klaviatura a rozložení na šířku beze změny.

## 0.1.8.67 – Melodie ve dvou krocích

- Lekce 28 začíná tóny a nástupy na metronom bez hodnocení délky; při 80 % správných not nabídne plné hraní.
- Krok lze kdykoli přepnout v nastavení cvičení. Zkoušky, předchozí lekce a tolerance zůstávají beze změny. Jednodušší pokus se neukládá do statistik plného rytmu.
- Po úplně správné melodii s délkami nabídne aplikace původní zkoušku rytmu.

## 0.1.8.66 – Souvislý rytmus podle jedné časové osy

- Lekce 28–29: stisk mimo toleranci se nepřijme, správný nástup má ihned neutrální potvrzení; výsledek vzniká po uvolnění.
- Hodnotí se konec podle metronomu, stejně jako pomocná linka. Oranžová zóna 15 % do max. 450 ms (bez posunu doby), celý její rozsah je platný. Trénink má při pomalém tempu až ±750 ms, zkouška ponechává ±320 ms pro stisk. Samostatné držení beze změny.
- Regresní testy podle skutečného Debug Hubu, diagnostika odlišuje délku držení od odchylky konce.

## 0.1.8.65 – Oranžová zóna uvolnění

- Všechny lekce délky držení mají oranžovou zónu na konci linky: min(150 ms, 15 % hodnoty noty), pro všechna tempa 20–60 BPM a hodnoty od celé do dvaatřicetinové. Poslední nota souvislé řady zůstává bez zóny. Zvedni prst v zóně, další nota až na tik; délky taktů a tolerance beze změny.
- Poslech modeluje stejné uvolnění, kratší dozvuk zvuku rytmických délek. Debug Hub uvádí skutečnou mezeru mezi stisky. Rytmus hodnotící jen nástup zůstává bez požadavku na držení. Uložený postup se nemění.

## 0.1.8.64 – Viditelný progress při poslechu melodie

- V procvičování Ódy je linka trvale viditelná i při dříve uloženém skrytí; ostatní lekce mají volbu zachovanou. Opravena priorita CSS na výšku i šířku, samostatný plnohodnotný řádek.
- Při poslechu se ukazuje aktuální a další tón, průběh délky i horní průběh celé melodie. Právě znějící nota se zvýrazňuje, bez pokynů ke stisku a bez hodnocení. Při hraní zůstávají výukové pokyny.

## 0.1.8.63 – Óda na radost v rytmu

- Procvičování lekce 28: čtyři takty známé melodie v C dur, zjednodušený poslední takt (dvě čtvrťové a půlová). Patnáct tónů, šestnáct dob, skutečné výšky C4–G4, celý poslech, plynulý pohyb a hodnocení tónu i rytmu.
- Pomocná linka má vlastní řádek. Výsledky doporučují opakování melodie, ne automaticky zkoušku. Zkouška a ostatní lekce zůstávají beze změny.

## 0.1.8.62 – Izolovaný nácvik jediné čtvrťové

- Procvičování lekce 28 má jedinou čtvrťovou na pokus. Přijede k čáře a zůstane na ní až do uvolnění, další nota nepřijíždí. První tik je začátek, druhý konec. Ukázka je také jednonotová.
- Čtyři kolečka v tomto mezikroku nejsou potřeba. Výsledek uvádí cílovou a skutečnou délku a umožňuje ruční opakování, nikoli automatický přechod ke zkoušce. Zkoušky, lekce 29, tempo a tolerance beze změny.

## 0.1.8.61 – Čára a linka dávají shodný pokyn

- Lekce 28–29: značky nad středem hlaviček vyznačují přesný čas stisku. Čára přepíná ČEKEJ/HRAJ/DRŽ/PUSŤ/BRZY podle stejného stavu jako pomocná linka, i když je linka skrytá. Žádné trvalé HRAJ.
- Linka jasně označuje TEĎ a DALŠÍ; při předčasně přijatém stisku neslibuje držení předchozí noty. Na výšku je níže mimo houslový klíč. Přechod čtvrťové na půlovou ověřen cíleně i na 20 BPM.
- Tempo, tolerance, délky, výsledky a ostatní lekce zůstávají beze změny. Debug Hub uvádí stav čáry i další notu.

## 0.1.8.60 – Čitelný přechod mezi notami v rytmu

- Lekce 28–29 mají na pomocné lince pevný výrazný pokyn PŘIPRAV SE / STISKNI / DRŽ DO KONCE / PUSŤ → HRAJ / ČEKEJ NA TIK. Při předčasném uvolnění linka dál běží podle metronomu; neurychluje další notu.
- Půlová má značku v polovině, celá tři značky jednotlivých dob. Závěrečný tik vyznačuje uvolnění poslední noty a nepřidává hodnocenou dobu. V ukázce zůstane na konci 100 %.
- Na výšku je pomocná linka níž a kompaktní odpočet nad notami. Ladění rozložení se nedotýká ostatních lekcí.
- Debug Hub zaznamenává změny pokynů a závěrečný tik. Tempo, tolerance a výsledky jsou beze změny.

## 0.1.8.59 – Oprava záporné nuly v rytmu

- Pořadí první noty je normalizováno na kladnou nulu i při mírně předčasném stisku; přísný test zůstává beze změny.
- Zdroj deploy skriptu vypisuje všechny neúspěšné testy s podrobnostmi, nikoli jen konec výpisu. Ochrana proti nasazení s chybou zůstává zachována.

## 0.1.8.58 – Diagnostika rytmu 28–29

- Měření délky používá skutečný timestamp stisku i uvolnění, nikoli opožděnou obsluhu JS.
- U pohyblivého rytmu stejná tolerance platí i před prvním úderem. Vynechaný stisk se hlásí v jeho době a ne až u další noty; ukázka má pohyblivou osnovu.
- Debug Hub zaznamenává plán not, tiky, stisky a uvolnění, odchylky, zpoždění obsluhy, stav linky a čáry a dlouhé snímky. Vypovídá o volání zvuku, nikoli o akustické latenci reproduktoru.
- Společné tempo, tolerance a výsledky Akademie zachovány.

## 0.1.8.57 – Trpělivější nájezd not a pomocná délková linka ❤️

- Lekce 28–29 už nenechávají první notu před začátkem přímo na čáře HRAJ: čeká dva rozestupy napravo a během 3–2–1 k ní plynule dojede. Přesně na TEĎ je u čáry, další noty zůstávají viditelné dopředu. Odpočet dál nezakrývá osnovu a jeho tempo odpovídá metronomu.
- Pod osnovou je volitelná pomocná časová linka. Tyrkysové vyplnění ukazuje, jak dlouho má právě hraná čtvrťová, půlová nebo celá nota znít při skutečně zvoleném tempu. Tlačítko 📏 Skrýt / Ukázat ji vypne či zapne, volba se zapamatuje. Žádné nové hodnocení ani odemykání; zkoušky a uložený postup zůstávají beze změny. Lekce se nyní jmenují Rytmus v pohybu I a II, protože linka je dostupná jako pomůcka na cestě k samostatnému hraní.

## 0.1.8.56 – Lekce 28–29: čti dopředu, noty přijíždějí zprava ❤️

- Odpočet 3–2–1 už nezakrývá první noty: na výšku je v prostoru pod osnovou, v nízkém landscape soustředění vlevo od herní čáry. Vizuální kruh a společné tempo zůstávají.
- Lekce 28 a 29 místo náhlého nahrazení čtyřdobého taktu zobrazují proud všech předem vygenerovaných not. Noty se plynule pohybují zprava k pevné tyrkysové čáře, takže začátek příštího taktu je vidět předem. Přibyly jemné taktové čáry a pevný ořez, aby noty nepřekrývaly houslový klíč. Přesná délka, čas dotyku i záznam hodnocení zůstávají stejné. Ostatní lekce se nemění.

## 0.1.8.55 – Stejné tempo tréninku i zkoušky a celé barevné praporky ❤️

- Jediné společné nastavení 20/30/40/50/60 dob/min platí pro všechny rytmické lekce (12–29, včetně lekcí bez linky), při tréninku i při zkoušce. Výchozí a dříve uložených 60 dob/min zůstává; výběr 40 či 20 zpomalí celou výuku, ne jen dvaatřicetinové. Žádné překvapivé zrychlení zkoušky ani automatické přepínání tempa mezi notami. Odpočet 3–2–1 nyní přesně sleduje skutečnou délku zvolené doby, takže i první úder navazuje na stejný puls. Zkušenosti i postup zůstávají uložené.
- Zvýraznění a výsledkové barvy nyní pokrývají celou notu: hlavičku, nožičku i všechny praporky osminové, šestnáctinové a dvaatřicetinové. Správně se mění také barva prázdných hlaviček půlové a celé noty.

## 0.1.8.54 – Pět lekcí navíc: až k rytmu bez vodicí linky 🎹❤️

- Lekce 25–27: dvaatřicetinová nota (⅛ doby, tři praporky), střídání osminové/šestnáctinové/dvaatřicetinové a všech šesti délek. Deset pokusů, čitelné pořadí při procvičování a promíchané hodnoty ve zkoušce. Pro nové krátké lekce samostatné tempo 20/30/40 dob/min (výchozí 20, zkouška 40); původní volba 40/50/60 zůstává u starších lekcí. Tolerance dosažitelná na dotykové klaviatuře, žádné zkrácení povinné výuky.
- Lekce 28–29: rytmus bez progressbaru, ale s metronomem, kruhovým odpočtem 3–2–1 a čtyřmi kolečky dob. I znovu učí načasovat čtvrťové a půlové, II přidává celé; pomlky a ostrý rytmus krátkých hodnot připravíme až po zvládnutí této fáze. Samostatná celá nota v taktu je správně prázdná bez nožičky. Původní výsledky a pořadí 1–24 se nemění.
- Třípolohový režim nepřetržitého metronomu je zatím návrh k pedagogickému upřesnění, protože musí být jasné, zda má tik před stiskem a hodnoticí fáze společný začátek doby. Stávající tlačítko 🔊/🔇 zůstává funkční beze změny.

## 0.1.8.53 – Šestnáctiny nejprve v klidu a přehlednější učitel ❤️

- Lekce 22–24 jsou hratelné: samostatná šestnáctinová s dvojitým praporkem (¼ doby), střídání osminové a šestnáctinové a míchání všech pěti dosud známých délek. Všechny nejdřív s vodicí linkou a možností pomalého tempa; lekce 25 a další zůstávají připravené. Zkoušky míchají pořadí a další lekce se odemknou po dvou bezchybných zkouškách. Dokončené výsledky se nemění.
- Šestnáctinová má pro začátečníky vlastní toleranci a dvě pevná místa RAZ / ¼ nad linkou; metronom označuje stisk i konec. Osnova dostala dva odlišitelné praporky bez změny výšky či šířky klaviatury.
- Tempo 40/50/60 se nastavuje pouze v Nastavení cvičení, ne uprostřed výkladu učitele. V portrait je obrazovka vysoká přesně jako displej: tlačítka Procvičovat, Zkouška a Nastavení zůstávají dole; delší text se samostatně posouvá uvnitř učitelova panelu. Na šířku zůstává schválené dvousloupcové rozložení.

## 0.1.8.52 – Zvuková doba při držení not a malé vypnutí 🔊❤️

- Lekce 13–20 nyní při držení klávesy tiše odměřují pravidelné doby. První tik zazní se stiskem (RAZ), další na začátcích následujících dob a poslední označuje konec noty. Osminová má navíc krátké „A“ přesně v polovině doby. Zvuk používá stejné volitelné tempo 40/50/60 jako vizuální linka a vyhodnocení; hodnocení samotné se nemění.
- Vedle pevných čísel nad linkou je malé tlačítko 🔊/🔇. Volba je standardně zapnutá, ukládá se do nastavení Akademie a mění zvuk při cvičení i poslechu; vypnutí neovlivní zvuk samotného klavíru. Tlačítko nepřidává nový řádek, neposouvá osnovu ani klaviaturu, funguje na výšku i na šířku.
- Ověřeno chování při prvním stisku, přepnutí uprostřed držení, osminových a celých notách, pauze a opakování dokončených lekcí.

## 0.1.8.51 – Osminové se nejprve učí v klidu ❤️

- Přesunuty hotové lekce do správného výukového pořadí: 18 Osminová v klidu, 19 Střídej osminovou a čtvrťovou, 20 Střídej všechny čtyři délky, 21 Osminová v rytmu. U 18–20 zůstává držení s vodicí linkou a volitelným pomalým tempem; 21 používá metronom a čtyři kolečka dob. Jádro cvičení se nemění.
- Při načtení starší verze se přiřadí výsledky a navigace ke správným cvičením, ne ke starým číslům. Nové dvě bezchybné zkoušky pak odemykají lekce v pedagogickém pořadí. Další připravované lekce zůstávají uzamčené.
- Učitel v rytmické výzvě jasně vysvětluje, že kolečko představuje jednu dobu a na každou připadnou dvě osminové noty. Doplněny regresní testy číslování a přenosu postupu.

## 0.1.8.50 – Přehledné pevné doby a poctivý start lekce 12 ❤️

- Lekce 12 má stejně jako 18 velký kruhový odpočet 3–2–1 se slyšitelným pulsem. Bezprostředně po odpočtu se objeví TEĎ!, zazní první hodnocený úder a pokračuje přesně dvacet dob; předchozí čtyři skryté úvodní doby byly odstraněny.
- U čtvrťové, půlové, celé a procvičovacích osminových not nahrazuje malé pohyblivé kolečko řada velkých, pevných čísel (u osmin RAZ a A). Při držení se jednotlivé doby rozsvěcují, časová linka se dál plní nezávisle. Čísla jsou nad linkou v prostoru osnovy, takže neposouvají klaviaturu ani délkovou linku.
- Učitel vysvětluje nová vizuální vodítka. Aktualizovány testy startu, stálých čísel, krajních dob a mobilního rozložení. Uložené dvě zkoušky, odemčené lekce a pořadí kapitoly se nemění.

## 0.1.8.49 – Rytmus vysvětlený pravidelnou dobou a návrat k hotovým lekcím ❤️

- Lekce 13–17 a 19–21 vysvětlují délky vzhledem k pravidelnému tepu: RAZ je začátek, A leží přesně v polovině doby, další DVA začíná novou dobu. Samotná rychlost vyslovování slov nemůže určovat trvání not. Lekce 18 zůstává dokončenou rytmickou výzvou na stejném místě.
- V délkových lekcích lze před procvičováním zvolit 40, 50 nebo 60 dob/min. Ukázka, držení klávesy, délková linka, metronom i hodnocení používají stejné tempo. Zkoušky a pulsové lekce 12/18 zůstávají na původních 60 dob/min. Volba tempa se ukládá odděleně od rychlosti pohybujících se not.
- Po časové lince při držení postupuje malý kruh, který odměřuje JEDNU dobu a ukazuje její aktuální číslo. Osminová naplní jen polovinu kruhu, půlová a celá po každé dokončené době začnou další kruh. Nemění se výška notové osnovy ani klaviatura.
- Už dokončenou lekci lze otevřít jako „Procvičit znovu“. Opakování mění pouze statistiky tréninku, ne počet bezchybných zkoušek ani odemčené lekce. Po opakování se už aplikace automaticky nepokouší vynucovat novou zkoušku ani nepřeskakuje na nehotovou lekci 22. Doplněny regresní testy těchto pravidel.

## 0.1.8.24 – Viditelné délky a srozumitelnější hodnocení ❤️

- Ve schváleném rozložení Lekce 13 se pod čtyřmi dobami objevuje nenápadná časová linka. Při poslechu ukazuje rytmus ukázky, při skutečném držení klávesy roste k označenému konci. Pro půlovou notu má značku po první době, takže žák ví, že má držet ještě jednu; při uvolnění krátce zobrazí skutečný výsledek.
- Tyrkysové zvýraznění už znamená pouze aktuálně probíhající dobu. Správně zahraná nota a odpovídající kolečko získají zelenou barvu až po vyhodnocení, chybná či vynechaná červenou. Změna se týká obou rytmických lekcí; ostatní obrazovky a notová cvičení zůstávají zachovány.
- Výuka délky not v režimu procvičování toleruje odchylku ±450 ms, zkouška zůstává na ±320 ms; časový limit pro vynechanou notu respektuje stejnou toleranci. Trenérova rada nadále rozlišuje příliš krátké, dlouhé, brzké a pozdní tóny.
- Výsledkový modal se po poslední notě otevře až po 1,2 sekundy, aby šlo zaregistrovat její barvu. Výsledky a zvládnuté lekce se ukládají okamžitě; při odchodu ze hry se čekající modal bezpečně zruší. Zůstávají zachována dosavadní localStorage data, MIDI, zvuk i postup všech předchozích lekcí.

## 0.1.8.23 – Lekce 13: Čtvrťová a půlová nota 🎹❤️

- Druhá skutečná rytmická lekce navazuje na všech 12 stávajících. Její zobrazení vychází beze změny rozložení ze schválené Lekce 12: stejná osnova, čtyři kolečka, poslech, hra, odpočet i klaviatura. Půlové noty mají prázdnou hlavičku, zabírají dvě doby a obě kolečka ukazují jedno souvislé držení.
- Pět čtyřdobých taktů tvoří dvacet hodnocených dob; čtvrťové i půlové noty se v taktech skutečně střídají. V první ukázce zní 1 + 1 + 2 doby, takže i tři noty mohou přesně zaplnit čtyři doby.
- Při stisku a uvolnění libovolné dotykové klávesy či MIDI tónu se hodnotí začátek i délka držení s tolerancí ±320 ms. Dvě samostatné bezchybné zkoušky zůstávají podmínkou pro další lekci; chybný tón nelze okamžitě zopakovat jako nový pokus.
- Trenér si pamatuje krátké, dlouhé, předčasné, opožděné a vynechané tóny. Předchozí uložené výsledky se nerozbíjejí; PC a tabletové rozložení zůstává podle dohody na později. Přidány testy délky, uvolnění, vynechaných tónů a MIDI událostí.

## 0.1.8.22 – Otočení bez opakované systémové hlášky ❤️

- Nainstalovaná PWA se skutečným manifestovým fullscreen už při kliknutí na Na šířku / Na výšku znovu nevolá Fullscreen API. Přepínač pouze požádá o změnu orientace, takže nevyvolává opakovaně dlouhé systémové poučení Androidu o opuštění celé obrazovky.
- Ve SPCK a běžném Chromu zůstává původní pomocný fullscreen pro zamknutí orientace zachovaný. Délku případného upozornění při samotném vstupu do fullscreen ovládá Android/Chrome, nikoliv aplikace.
- Přibyl bezpečný skript `deploy/lubapiano-deploy.sh` pro schválené ruční vydávání na `piano.lubanote.com`: fast-forward aktualizace zdroje, volitelné Node testy, oddělené verze, atomické přepnutí a návrat při chybě lokálního webu.
- Výstup nasazovacího skriptu je nyní stručný: automatické testy se pořád provedou, ale při úspěchu se ukáže jen počet PASS/FAIL; podrobnosti se vypíší pouze při chybě.
- Výuka, MIDI, zvuk, výsledky, rozložení obrazovek a uložený postup zůstávají beze změny.

## 0.1.8.21 – Odpočet před rytmem a fullscreen PWA na výšku ❤️

- Před spuštěním Lekce 12 je nově vidět velký tichý odpočet **3–2–1**. Až pak začnou čtyři úvodní doby metronomu, které připraví hráče na původních dvacet hodnocených úderů. Odpočet se nehodnotí, jeho pozastavení posouvá správně start a metronom se po otevření série nerozeběhne okamžitě.
- Instalovaná PWA má v manifestu režim `fullscreen` namísto `standalone`, aby na Androidu při spuštění na výšku neměla systémovou stavovou lištu. Starší instalace a dotykový lokální náhled navíc požádají o fullscreen jednou při prvním uživatelském gestu; nezkoušejí obcházet zákaz automatických fullscreen požadavků při načítání stránky.
- Opravy se netýkají vyhodnocení rytmu, zvuku, uloženého postupu, virtuální klaviatury ani předchozích lekcí. Přidány testy odpočtu i ochrany před nechtěným fullscreen na PC.

## 0.1.8.20 – Čtyři noty ke čtyřem dobám 🎼

- Schválený vizuální návrh Lekce 12: místo jedné ukázkové noty jsou na osnově čtyři samostatné čtvrťové noty, každá představuje jednu dobu. Jakmile se rozsvítí číslo 1–4, současně tyrkysově zazáří odpovídající nota.
- Noty mají přiměřené rozestupy na šířku i na výšku. Po otočení během poslechu či tréninku zůstane zvýraznění synchronizované; po dokončení nebo přerušení zhasnou čísla i noty.
- Žádná změna hodnocení rytmu, metronomu, trenéra, uloženého postupu, klaviatury ani jiných lekcí. Přidány cílené automatické testy čtyř not, jejich pořadí a společného zvýraznění.

## 0.1.8.19 – Lekce 12: Co je doba? ❤️🎹

- První vydaná lekce kapitoly „Délky not a rytmus“ navazuje na všech 11 původních lekcí. Na šířku používá schválený návrh A: čitelnou čtvrťovou notu, čtyři velké postupně svítící doby a dvě akce „Poslechnout“ / „Zkusit“. Rozložení funguje i na výšku.
- Čtyři zkušební doby zní jako metronom; poté se skutečně hodnotí 20 stisků libovolné klávesy při 60 dobách za minutu. Zohledňuje se čas vůči pravidelnému pulsu (±320 ms), nikoli výška tónu. Předčasné, opožděné a vynechané doby se nezapočítávají jako správné.
- Trenér nově ukládá konkrétní rytmické chyby, umí doporučit počítání nebo úpravu načasování a nenazývá je chybami noty E4. Dvě samostatné 100% zkoušky platí dál; při přechodu na rytmus se zachová dosavadní uložený postup.
- Další kapitoly se nepředstírají jako hotové, tříprsté akordy se dle domluvy zatím nemění. Testy pokrývají přesnost úderů, rozběh, vynechání, ochranu před dvojklikem i zápis skutečných chyb.

## 0.1.8.18 – Ochrana vícedotykové klaviatury před gesty prohlížeče 🎹

- Virtuální klaviatura a její klávesy nyní používají `touch-action: none`, aby se souběžný dotyk tří prstů neinterpretoval jako gesto posunu či přiblížení stránky. Mimo klaviaturu zůstává běžné ovládání telefonu stejné.
- Oprava cílí na předčasné uvolnění tónů při akordu po přiložení třetího prstu. Zvuk, MIDI, vyhodnocování not a stávající vzhled se nemění; skutečný výsledek na Androidu je třeba ověřit.

## 0.1.8.17 – Viditelné akordy a bezpečné systémové Zpět 🎹

- Při současném dotyku více kláves se nyní rozsvítí všechny držené tóny; uvolnění jednoho prstu zhasne pouze příslušnou klávesu. Dosavadní polyfonní zvuk a MIDI zůstávají beze změny. Připraveno pro budoucí výuku akordů, nyní se stále hodnotí pouze jedna nota.
- Androidské systémové Zpět nyní používá historii PWA k bezpečnému návratu: z vnořených obrazovek se vrací uvnitř aplikace, otevřené Nastavení nebo výsledky se zavírají, na Domů se objeví potvrzení „Ukončit LubaPiano?“ s volbami Zůstat / Ukončit. Potvrzené opuštění aplikace předá řízení prohlížeči nebo Androidu.
- Nové okno používá stávající styl výsledkového dialogu. Při návratu z nedokončené zkoušky zůstává zachované ukládání chyb trenéra z verze 0.1.8.16.
- Do výhledového plánu přibyla výuka stupnic, obratů a rozkladů akordů po základech not a rytmu; žádné lekce zatím nepředstíráme jako hotové.

## 0.1.8.16 – Učíme se i z nepovedených pokusů ❤️

- Z hrací obrazovky na výšku i na šířku zmizelo tlačítko „Nové noty“. Začít a Pauza/Pokračovat dostanou zbývající prostor a rozehraná zkouška nepůjde zahodit jedním klepnutím uprostřed hry.
- Při návratu z rozpracovaného cvičení či zkoušky Akademie trenér uchová již zaznamenané chyby a zmeškané noty. Žádná nedokončená série se nezapočítá jako absolvované cvičení ani úspěšná zkouška a ostatní nezahrané noty se neoznačí za chyby.
- Opraveno doporučení trenéra: slabiny z nedokončené série se zobrazí i před první dokončenou sérií. Dosavadní pokrok Akademie, zvuky, klaviatura a vzhled ostatních obrazovek se nemění.

## 0.1.8.15 – Tři lekce střídání obou klíčů a zapamatování kapitoly 🎼

- Lekce 9 „Nejdřív poznej klíč“ střídá tři známé noty v každém klíči. Lekce 10 „Přepínej bez počítání“ rozšiřuje každou osnovu na pět známých not. Lekce 11 „Obě osnovy odspodu nahoru“ procvičuje devět not v každém klíči, stále jen uvnitř pětilinkových osnov kvůli čitelnosti v landscape.
- V každém dvacetinotovém procvičování či zkoušce se střídá deset houslových a deset basových not; každá se kreslí výhradně do vlastní osnovy. Zkouška vybírá noty náhodně bez vážení podle slabin, procvičování nadále zvýhodňuje skutečné slabiny. Další lekce se odemkne po dvou bezchybných zkouškách.
- Akademie si ukládá otevřenou kapitolu v dosavadním úložišti navigace. Výběr lekce i přechod na následující ji aktualizuje, po návratu na Akademii se rozbalí odpovídající kapitola a na telefonu se podle potřeby posune do zorného pole. Starší záznamy převezmou kapitolu podle poslední vybrané lekce.
- Osm dosavadních dokončených lekcí a osobní trenér zůstávají beze ztráty dat; nový přehled je 8/11. Schválený vzhled, zvuk piana i Volný trénink jsou beze změny.

## 0.1.8.14 – Další tři lekce basového klíče 🎹

- Lekce 6 „Střed basové osnovy“ přidává C3 a D3 ke třem již zvládnutým basovým notám. Lekce 7 „Celá basová osnova“ doplňuje E3, F3, G3 a A3 až po horní linku. Lekce 8 „Noty pod basovou osnovou“ učí rozlišovat F2, E2, D2 a C2 na pomocných linkách pod osnovou.
- Každá nová lekce má vlastní konkrétní učitelovu radu i rady trenéra k problémovým notám. Zkoušky stále obsahují 20 náhodných not a vyžadují dvě samostatné bezchybné série, takže nelze žádnou lekci přeskočit. Nový rozsah C2–A3 se vejde do dvouoktávové dotykové klaviatury v landscape a do nahraných pianových vzorků.
- Akademie má nyní osm skutečných lekcí (4 houslové + 4 basové); další kapitoly nejsou falešně odemčené. Přechod z dosavadních 5/5 na 5/8 zachovává výsledky i všechny trenérovy záznamy a zpřístupní šestou lekci. Vzhled včetně opraveného rozbalování na výšku zůstává beze změny.

## 0.1.8.13 – Oprava skutečného rozbalování Akademie na výšku 🎓

- Opraveno: verze 0.1.8.12 zobrazila šipku otevřené kapitoly, ale Android na výšku stále nezobrazil její lekce. Svislý seznam proto nyní místo mřížky používá sloupcový flex layout; otevřená kapitola si bere přirozenou výšku, ostatní kapitoly se posunou níže a seznam lze samostatně posouvat.
- Automatický test nově simuluje skutečné klepnutí na basovou kapitolu, ověřuje odhalení Lekce 5, možnost jejího otevření a opětovné sbalení. Schválené krajinné rozložení a výuková data jsou beze změny.

## 0.1.8.12 – První basová lekce a dostupné lekce na výšku 🎹

- Nová Lekce 5 „První tři basové noty“ v druhé kapitole: G2, A2, H2. Učitel vysvětluje polohu na basové osnově a aktivní výuková lekce automaticky používá basový klíč i správnou virtuální klaviaturu. Stávající trenér sleduje její skutečné výsledky a dvě bezchybné zkoušky stále odemykají další lekci.
- Původní čtyři houslové lekce a jejich uložené výsledky se nepřesouvají. Starý čtyřpoložkový postup se bezpečně rozšíří o pátou lekci bez smazání statistik. Všechny budoucí nehotové kapitoly zůstávají označené „Připravujeme“.
- Na výšku jsou rozbalené karty lekcí Akademie opět viditelné uvnitř své kapitoly a seznam lze samostatně posouvat. Schválené landscape rozložení zůstává beze změny.

## 0.1.8.11 – Kompaktní Cvičení Akademie v Nastavení 🎹

- Schválená varianta A: tři vodorovné řádky Režim, Tempo a Odpověď na šířku místo dlouhých popisků nad tlačítky. Volby Klid/Pohyb, tempo a Klaviatura/Názvy not se vejdou do pravého panelu bez zmenšení dotykových prvků.
- Krátké popisky platí jen pro Nastavení Akademie v landscape. Původní texty v portrait, Volný trénink, zvuk, MIDI, zobrazení a ostatní obrazovky zůstávají zachované.

## 0.1.8.10 – Nastavení podle návrhu A ⚙️

- Na šířku čtyři pevné volby vlevo přepínají jediný obsahový panel vpravo. Opětovné klepnutí na vybranou sekci ji nesbalí, takže rozložení zůstává stabilní. Pravý panel má vlastní posouvání, Hotovo je stále dostupné.
- Cvičení zachovává odlišné funkční volby pro Akademii a Volný trénink. Přibyla pohodlná tlačítka tempa −/+ po pěti; stejná nastavení i ukládání zůstávají zachované. Zvuk piana, připojení MIDI a orientace telefonu nadále používají původní ovládací logiku.
- Zobrazení na výšku zůstává původním accordionem. Ostatní obrazovky, režim soustředění, noty, výukový postup, statistiky a offline zvuky se nemění.

## 0.1.8.9 – Můj pokrok podle návrhu C 🎼

- Na šířku se vlevo zobrazuje hudební kruh dokončených lekcí, pod ním skutečný počet sérií s trenérem a skutečný osobní rekord. Kruh počítá procento ze současně dostupných lekcí, takže nezaměňuje první kapitolu za hotovou celou Akademii.
- Vpravo je cesta existujícími lekcemi v pořadí výuky. Každá karta stále otevírá správnou lekci, stav ✓ / rozpracováno / 🔒 vychází z uloženého postupu a seznam má vlastní scroll pro budoucí rozšíření.
- Čitelnější texty a větší cíle pro klepnutí. Zobrazení na výšku, ostatní obrazovky, MIDI, výuková logika, zvuk a uložené výsledky se nemění.

## 0.1.8.8 – Volný trénink podle návrhu B 🎹

- Na šířku je vlevo stabilní seznam tří nastavení a vpravo velký panel pro konkrétní volby. Kliknutí na jinou položku mění jen pravý obsah; žádná nabídka nepřekrývá zbytek stránky.
- Notové klíče, režim Klid/Pohyb, tempo po pěti a odpověď klaviaturou či názvy not zůstávají funkční. Aktivní panel se po výběru možnosti nevypíná, tempo má pohodlná tlačítka a Start je vždy vpravo dole.
- Kratší displeje mají v pravém panelu vlastní scroll. Obrazovka na výšku, Akademie, notová osnova, MIDI, zvuk i offline data se nemění.

## 0.1.8.7 – Detail lekce podle návrhu A 🎹

- Na šířku má detail lekce velký nadpis, větší text učitele vlevo a kompaktnější přehled trenéra vpravo. Tři funkční tlačítka Procvičovat, Zkouška a Nastavení cvičení jsou v jedné spodní řadě.
- Trenér ukazuje skutečný počet dokončených sérií a reálnou úspěšnost posledního pokusu, bez dat nenabízí falešné skóre. Stav zkoušky má krátké a čitelné označení.
- Na menších displejích lze delší obsah posouvat v příslušném panelu, popisek nastavení se zkrátí. Zobrazení na výšku i ostatní obrazovky, noty, MIDI a piano se nemění.

## 0.1.8.6 – Akademie podle schváleného návrhu 🎓

- Na šířku se Akademie skládá ze stálého seznamu kapitol vlevo a pravého panelu s nadpisem, filtry, pokračováním a obsahem.
- Když je kapitola sbalená, pravý panel ukazuje skutečnou poslední lekci a tlačítko Otevřít lekci. Po rozbalení se vpravo objeví její lekce ve dvou sloupcích, bez změny velikosti či směru seznamu vlevo.
- Kapitoly i pravý seznam mají podle potřeby vlastní posouvání, nové lekce tak mohou přibývat bez scvrkávání tlačítek. Portrétní přehled i výuková logika zůstávají zachovány.

## 0.1.8.5 – schválená hlavní obrazovka na šířku 🏠

- Domů v landscape: vlevo tři stejně velké navigační položky Akademie, Volný trénink a Můj pokrok, vpravo velký přehled aktuální lekce s přímým tlačítkem Pokračovat v učení.
- Odstraněn uvítací blok „Každý den o notu dál“ i obecná věta „Co si dnes spolu zahrajeme?“. Volné místo slouží pro větší a čitelnější funkční prvky.
- Náhled poslední lekce ukazuje skutečný popis odpovídající vybrané lekci a stručný stav jejího zvládnutí. Postup, MIDI, zvuky, cvičení ani ostatní obrazovky se nemění.

## 0.1.8.4 – žádné ořezané lekce na šířku 🎓

- Otevřená kapitola v Akademii teď zabere celou šířku seznamu. Čtyři houslové lekce se zobrazí v přirozeně velkých kartách vedle sebe, bez zmenšování či ořezání. Zbytek kapitol se podle potřeby posouvá v seznamu.
- Opraveno sevření otevřené kapitoly do krátké řádky mřížky; hotové lekce zůstávají aktivní a kliknutím se lze vrátit k jejich procvičení. Přidán regresní test všech čtyř dokončených lekcí.
- Úvodní obrazovka a detail lekce již nevyplňují volné místo zbytečně vysokými kartami. Scroll povolujeme tam, kde na menším displeji nelze čitelný obsah zobrazit najednou.
- Výukový postup, volný trénink, MIDI, zvuk i soustředěné hraní zůstávají beze změny.

## 0.1.8.3 – kompaktní rozložení na šířku 📱↔️

- Úvodní obrazovka v landscape: pokračování vlevo; Akademie, Volný trénink a Můj pokrok kompaktně vpravo. Tlačítko Pokračovat už nezabere celou šířku.
- Akademie: filtry a Pokračovat jsou v jedné řadě, šest kapitol má tři kompaktní sloupce. Zvětšený obsah rozbalené kapitoly dál bezpečně scrolluje uvnitř seznamu.
- Volný trénink: výběr notového klíče, režimu/tempa a odpovědi má tři přehledné karty vedle sebe. Rozbalení nabídky nepřeskupuje ani neposouvá ostatní karty; tlačítko Začít trénink má přiměřenou šířku.
- Detail lekce i Můj pokrok využijí na šířku dvě oblasti místo dlouhého svislého seznamu. Přizpůsobení platí jen pro široké nízké displeje a nezasahuje do soustředěné hrací plochy, dat ani MIDI.

## 0.1.8.2 – funkční volby zase vypadají jako tlačítka 🎹

- Karty kapitol Akademie, navigační karty na Domů i jednotlivé volby klíče, pohybu/rychlosti a odpovědi ve Volném tréninku dostaly zpět výrazné ohraničení a zaoblení. Rozbalené nabídky mají rozpoznatelnou aktivní plochu.
- Velké obalové panely samotných obrazovek zůstávají odstraněné. Také modal Nastavení už nemá vlastní velký obalový rámeček ani výplň; uvnitř dál zůstávají přehledné karty Cvičení, Zvuk piana, MIDI a Zobrazení.
- Ovládání, postup Akademie, lokalní uložení, MIDI a zvuky piana se nemění.

## 0.1.8.1 – méně rámečků, přímá nastavení a více místa 📱

- Odstraněn spodní informační popisek na všech obrazovkách. Akademie nyní zabírá zbývající výšku displeje a seznam kapitol scrolluje uvnitř ní.
- Volný trénink nabízí tři rozbalovací řádky pro výběr klíče, režimu/tempa a způsobu odpovídání. Výběr možnosti nabídku potvrdí a zavře, tempo lze upravovat po pěti a potvrdit tlačítkem Hotovo. Pokročilá nastavení dál zůstávají pod ozubeným kolečkem.
- Tlačítko otočení displeje je dostupné na všech obrazovkách, vždy před nastavením. Pokud prohlížeč vynucené otočení odmítne, zobrazí se krátká zpráva.
- Velké obalové karty a výrazné rámečky byly zjemněny; přehled lekcí je plošší a hrací plocha, uložený postup, MIDI i samplované piano zůstávají beze změny.


## 0.1.8.0 – Nový domov a přehledné obrazovky 🏠

- Dosavadní dlouhá stránka je rozdělena na samostatné obrazovky **Domů**, **Akademie**, **Detail lekce**, **Volný trénink**, **Hraní** a **Můj pokrok**. Hlavní obrazovka nabízí pokračování v poslední lekci, dvě jasné cesty tréninku a přehled postupu.
- Seznam šesti sbalitelných kapitol zůstává v Akademii včetně Uložených a Slabin. Trenérovy rady, vysvětlení lekce a tlačítka Procvičovat/Zkouška jsou až po otevření konkrétní lekce.
- Všechny konfigurace jsou v jednom modalu pod ozubeným kolečkem: trénink podle kontextu, zvuk, MIDI i orientace. Volný trénink ukazuje jen krátký přehled zvolených voleb a tlačítko Začít.
- Cvičení používá nezměněnou osnovu a klaviaturu; zavření výsledků vrátí uživatele na detail lekce nebo Volný trénink. Soustředění na šířku dál skrývá rušivé prvky. **Lokálně uložené lekce, zkoušky, trenér a zvukové nahrávky se nemigrují ani nemažou.**


## 0.1.7.2 – první skutečné klavírní vzorky 🎹

- Přehrávání virtuálních kláves dostalo samplovaný klavír: 48 samostatně nahraných tónů C2–H5 (všechny dostupné klávesy v portrait i landscape) z veřejně licencovaného Meta Piano, vrstva Vel03, CC0. Soubory mají dohledatelný původ ve `dist/sounds/piano/SOURCE.md`. Staré nejasně licencované WAVy se do veřejného repozitáře nekopírují.
- Web Audio přehrává přesné AudioBuffer vzorky polyfonně, klávesy při držení přirozeně doznívají a při uvolnění mají jemný 800ms doběh. Krátké názvy not mají kratší doběh. Přednačítání má omezenou paralelizaci i paměť; pokud soubor chybí, okamžitě zazní dosavadní syntetický tón.
- Service worker po instalaci postupně připravuje offline kopie všech 48 vzorků a při hraní používá cache-first. Přerušení připojení neblokuje aktualizaci aplikace a nedotýká se dat LubaWallet. MIDI připojeného skutečného piana dál nepřehrává žádný další zvuk.

## 0.1.7.1 – čistší rozcestník bez hledacího pole

- Vyhledávací políčko a jeho obslužná logika byly odstraněny z hlavní Akademie. Sbalitelné kapitoly poskytují přehled bez dalších vstupních polí.
- Zůstaly rychlé přístupy **Pokračovat**, **☆ Uložené** a **🎯 Slabiny**. Výsledky zkoušek, oblíbené lekce ani nastavení se nemažou.

## 0.1.7.0 – kapitoly a rychlé hledání lekcí

- Akademie má přehledný rozcestník se šesti sbalitelnými kapitolami. Aktuální čtyři houslové lekce jsou v první kapitole, basový klíč, kombinace klíčů, rytmus, plynulost a skladby jsou průhledně označené „Připravujeme“ – nejde o falešně odemčená cvičení.
- Vyhledávání lekcí podle čísla, názvu i kapitoly funguje i bez diakritiky. Kapitoly a seznam lekcí jsou rolovatelné na mobilu a dlouhý seznam nezabere celou obrazovku.
- Hvězdička u lekce ji připne do filtru **☆ Uložené**; filtr **🎯 Slabiny** nabízí lekce s nevyřešenými chybami podle lokálního trenéra. Tlačítko **Pokračovat** rychle otevře naposledy zvolenou lekci.
- Oblíbené lekce a poslední výběr mají vlastní úložiště. Dosavadní čtyři lekce, jejich indexy, dvě potřebné zkoušky, výsledky trenéra a volný trénink se nemění.

## 0.1.6.4 – mobilní klávesy drží tón až do uvolnění

- Dotyková klaviatura přešla na pointerdown/pointerup: tón začne při dotyku a vydrží po celou dobu držení, pak krátce dozní. Při ztraceném dotyku, otočení, opuštění stránky nebo vypnutí zvuku se bezpečně ukončí.
- Vyhodnocení noty proběhne už při stisku, aby se při delším držení nezpožďovala odpověď vůči pohyblivé osnově. Následný click už odpověď neduplikuje. Klávesnicové ovládání zůstává funkční.
- Polyfonní dotyk dovoluje držet více různých tónů současně. MIDI nadále nechává znít skutečné piano bez druhého syntetického zvuku.
- Máme připravený správný základ pro budoucí lekce délek not; **časovou přesnost zatím nehodnotíme**.

## 0.1.6.3 – zvuk mobilní klaviatury

- Virtuální klaviatura i tlačítka s názvy not nově přehrávají výšku stisknuté noty přes Web Audio API. Jemný syntetický tón obsahuje několik harmonických a krátký dozvuk; nevyžaduje server ani stahování vzorků.
- Přepínač **Zvuk / Ticho** v záhlaví klaviatury si pamatuje stav v localStorage. V soustředěném režimu je skrytý spolu se záhlavím a nezabírá místo osnovám.
- Připojené MIDI zůstává bez dodatečného syntetického zvuku, aby se nezdvojoval zvuk fyzického nástroje. Zvuk virtuálních kláves se spouští pouze po dotyku a nezobrazuje předem správnou odpověď.
- Trénink rozpoznávání výšky zatím hodnotí první pokusy jako dřív; nový zvuk ještě neměří délku not ani rytmus. Dalším pedagogickým cílem je čtení a hraní **rytmu**, ne další memorování houslového klíče.

## 0.1.6.2 – první osobní offline trenér

- Trenér sbírá statistiky prvních pokusů po jednotlivých notách a lekcích: správné, chybné, ujeté a poslední bezchybnou sérii. Statistika je pouze v localStorage a neovlivňuje starý postup Akademie ani Volný trénink.
- V procvičování mají problémové noty větší váhu. Po třech po sobě správných prvních pokusech jejich priorita klesne; zkoušky mají stále neovlivněné náhodné pořadí a původní požadavek dvou 100% výsledků.
- V Akademii se zobrazí trenérův osobní plán, problematické noty a krátká rada k jejich poloze na osnově. Po nedokonalém tréninku nebo zkoušce doporučí pokračovat v procvičování, po 100% procvičování nabídne zkoušku.
- Seznam lekcí získal vlastní svislé rolování, aby se dal postupně rozšířit na další kapitoly bez nekonečně dlouhé obrazovky.
- Jde o jednoduchý, testovatelný **offline programový model**, nikoli cloudovou konverzační AI.

## 0.1.6.1 – plynulé kroky a pohyb i v Akademii

- Akademie má vlastní přepínač **Klid / Pohyb** a rychlost pohybu od 20 do 140 not za minutu. Tempo a režim si lokálně pamatuje, nastavení Volného tréninku se nemění.
- Správně zahraná nota v Klidu neodskočí: celá osnova s notami se během 320 ms plynule posune o jeden krok doleva. Během přechodu se ignoruje náhodné dvojité klepnutí a respektuje se systémová předvolba omezeného pohybu.
- Pohyb v Akademii zůstává kontinuální a funguje v procvičování i zkouškách. Zpětná vazba i pokyny uvádějí správný režim.

## 0.1.6.0 – první LubaPiano Akademie

- Dvě vstupní cesty: Akademie pro úplné začátečníky a dosavadní Volný trénink s původními nastaveními.
- Čtyři postupné lekce houslového klíče s vysvětlením polohy not a uzamčením následující lekce do zvládnutí předchozí.
- Volné procvičování bez časového tlaku a samostatná 20notová zkouška, která pro postup vyžaduje dvě bezchybné náhodné série.
- Po každém výsledku učitel doporučí další krok a při chybách připomene problematické noty. Uložený postup Akademie má vlastní klíč localStorage; rekord Volného tréninku zůstává nedotčen.
- Mobilní hráč se nadále může soustředit jen na noty a klaviaturu; MIDI vstup, přepínání orientace a offline PWA zůstávají funkční.

## 0.1.5.6 – přesné oktávy, MIDI plocha a hladší pohyb

- Tlačítko Zavřít ve výsledkovém modalu opustí Soustředění a zobrazí běžné ovládání. Další cvičení dál spustí nový trénink bez rušení.
- Ve dvouoktávové klaviatuře na šířku se u samostatného houslového a basového klíče vyžaduje přesná oktáva, včetně popisků C4/C5 (nebo C2/C3). Na výšku a při střídání obou klíčů dál stačí název, aby neubyly žádné procvičované noty. USB MIDI vždy vyžaduje správnou oktávu.
- Při připojeném MIDI vstupu se virtuální klaviatura automaticky schová a osnova dostane více prostoru. Po odpojení se klaviatura vrátí.
- Posun not se optimalizoval na jednu transformaci společné SVG skupiny za snímek; jednotlivé noty už nepřepisují barvy, průhlednost a viditelnost v každém snímku.

## 0.1.5.5 – výsledky po poslední notě

- Po dokončení všech 20 not se automaticky ukáže výsledkový modal nad osnovou i klaviaturou, včetně režimu Soustředění na šířku.
- Výsledek ukazuje počet správných a chybných odpovědí, úspěšnost, osobní rekord a oslavu perfektního výsledku.
- Tlačítko Další cvičení vygeneruje a rovnou spustí nové noty, Zavřít vrátí čistou hrací plochu. Při rozehraném cvičení se nic navíc nezobrazuje.

## 0.1.5.4 – noty přijíždějí opravdu zprava

- Nové noty v pohyblivém cvičení začínají za pravým okrajem osnovy, i na širokém telefonu na šířku.
- Rozestupy respektují velikost obrazovky a počet not ve výhledu. Žádná další nota už nevyskočí najednou uprostřed obrazovky po odehrání předchozí.
- Tempo, hodnocení i čisté soustředěné rozložení zůstávají zachované.

## 0.1.5.3 – soustředění jen na noty a klávesy

- Na šířku v režimu Soustředění není při hraní vidět žádné tlačítko, tempo, hlášení ani statistika. Osnova se protáhne nahoru, klaviatura je vyšší a obě zabírají celou šířku displeje.
- Klepnutí kamkoliv do osnovy odkryje ovládání a zpětnou vazbu v překryvné vrstvě; další klepnutí je schová. Začít nebo Pokračovat panel také automaticky schová.
- Otevření ovládání během pohyblivého cvičení pozastaví časování, aby nepřijely zmeškané noty. Zavření ho obnoví jen tehdy, když hru pozastavil právě tento panel.
- Režim na výšku a běžné zobrazení zůstávají beze změn.

## 0.1.5.2 – na mobilu střídáme klíče

- Při zvolených obou osnovách se náhodně střídá **jediná nota** mezi houslovým a basovým klíčem. Každá dvacítka má deset not z každého klíče; stačí jeden dotyk, MIDI také čeká jeden přesný tón.
- Nožičky not v obou osnovách jsou delší a přehlednější.
- V landscape se pro dvojitou osnovu vybírají noty uvnitř linek, na výšku lze dál procvičovat i notu na pomocné lince. Otočení před startem připraví odpovídající rozsah.
- Proužek s výsledkem a chybovými hláškami je na šířku pod notovou osnovou, takže už nepřekrývá spodní linky ani noty.
- Pokročilá současná hra dvěma rukama zůstává plánovaným samostatným režimem.

## 0.1.5.1 – čistší dvojitá osnova a oprava mobilního výběru

- Houslový a basový klíč mají v režimu „Oba“ menší symboly a větší mezeru mezi osnovami, aby se nepřekrývaly.
- Rozteč linek dvojité osnovy se více přizpůsobuje výšce displeje, zejména na šířku.
- Na úzkém telefonu jsou přepínače Trénink, Notový klíč a Odpověď v samostatných řadách. Volba „Oba“ už nepřetéká mimo obrazovku.

## 0.1.5 – čtení oběma rukama a oprava široké osnovy

- Na šířku vyplňuje notová osnova celou dostupnou šířku, nikoli jen levou část obrazovky.
- Tlačítka Začít, Pauza/Pokračovat a Nové noty jsou nahoře vedle tempa a otočení.
- Spodní klaviatura má v širokém landscape dvě oktávy (14 bílých kláves), aby nebyly klávesy přehnaně široké; na úzkém mobilu zůstává sedm.
- Nová volba **Oba klíče** kreslí houslovou osnovu nad basovou. Dvojice not se čte u stejné hrací čáry, dotykově lze noty zadat postupně a MIDI rozpoznává přesné výšky.
- Toto je první hratelný prototyp obou rukou: skutečnou současnost stisků ani rytmické hodnoty zatím nevyhodnocuje.

## 0.1.4.2 – landscape jako skutečné piano

- Landscape v režimu Soustředění má osnovu nahoře a klaviaturu dole přes celou šířku, nikoli dva úzké sloupce.
- Mobilní dotyková klaviatura nyní drží jedinou oktávu i na širokém displeji, takže bílé klávesy mají velké dotykové plochy.
- Rychlé tempo se v landscape přesune do horní lišty a po návratu na výšku zpět k nadpisu cvičení.
- Zpětná vazba zůstává viditelná v kompaktním proužku nad ovládáním a nezabírá další výšku.
- Zachováno tlačítko otočení, MIDI a všechny dosavadní tréninkové režimy.

## 0.1.4.1 – oprava landscape a tlačítko otočení

- Opravené soustředěné rozložení i pro telefony, jejichž CSS šířka v landscape překročí 760 px.
- Na šířku se používá široká notová osnova vlevo a klaviatura s herními tlačítky vpravo.
- Nové tlačítko Na šířku / Na výšku se pokusí o otočení telefonu; podle potřeby vyžádá fullscreen, pokud to zařízení dovolí.
- Pokud orientaci prohlížeč nepovolí, uživatel dostane vysvětlení a může telefon otočit ručně.
- V soustředěném režimu nepřekáží upozornění na aktualizaci PWA.

## 0.1.4 – mobilní čtení dopředu

- Režim Soustředění na telefonu používá výšku displeje na notovou osnovu a odpovědi bez nutnosti posouvání stránky.
- Landscape dává osnovu a klaviaturu vedle sebe; důležité ovládání zůstává přímo při hraní.
- Tempo lze během cvičení snížit/zvýšit tlačítky − / + po 5 notách za minutu.
- V Dalších nastaveních lze zvolit výhled na 1–4 následující noty; dynamické rozestupy udržují noty čitelné na malém displeji.
- Opravené měřítko osnovy při změně výšky; otočení telefonu nenaruší načasování aktuální noty.
- Zachovaný MIDI vstup a dosavadní režimy; nová testovací sada pro mobilní rozvržení.

## 0.1.3 – patch 001

- Zmenšené notové klíče a posunutá hrací čára pro lepší oddělení první noty.
- Na mobilu se po zahájení tréninku zapne kompaktní režim soustředění; nastavení lze vrátit tlačítkem Zpět.
- Na úzkých obrazovkách se zmenší mezery a výška virtuální klaviatury. V landscape režimu jsou noty a dotyková klaviatura vedle sebe.
- Chybná odpověď nyní napíše, jakou notu aplikace opravdu zachytila. Pokračovací režim zobrazí i správnou notu.
- Porovnávání názvů not pro dotyk a přesných MIDI tónů je sjednocené v jedné funkci.
- PWA má vlastní identifikátor v manifestu. Service worker odstraňuje pouze staré cache LubaPiano, nikdy cache jiných aplikací na stejném localhostu.

## 0.1.2 (2026-11-27)

- Číslo verze je vidět přímo vedle názvu LubaPiano i na mobilu.
- Nový service worker dává při připojení přednost aktuálním souborům a při výpadku internetu použije místní kopii.
- Když se během otevřené aplikace nainstaluje nová verze, zobrazí se tlačítko **Aktualizovat**.

## 0.1.1 (2026-11-27)

- Dotyková klaviatura rozpoznává názvy not bez ohledu na oktávu (C2 = C4 pro dotyk).
- Skutečné MIDI piano dál vyhodnocuje přesnou oktávu.
- Úzké displeje zobrazují jednu úplnou oktávu bez posouvání do stran.

## 0.1.0 (2026-11-27)

- První PWA: klidný/pohyblivý režim, houslový/basový klíč, virtuální klaviatura a názvy not.
- MIDI vstup přes USB, 20 not na cvičení, tempo, statistiky, offline cache a responzivní rozložení.

## Postup pro další patche

1. Změnit potřebné soubory, zvýšit verzi a projít testy.
2. Začlenit ověřené změny do GitHub `main`.
3. V SPCK stáhnout **Pull** a otestovat na telefonu.
4. Soukromý web nasadit až při samostatném rozhodnutí o publikování.
