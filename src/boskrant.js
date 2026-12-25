// ---------- Boskrant: spelling ----------
// Het heeft geregend op de krant van het Wiebelwoud. Het kind zet de weggespoelde letters terug met houten drukletters.
// Een zin: 'De tr[ei]n stopt bij het meer.' Tussen de haken staat wat er is weggespoeld. Na | staat wat de uitleg nodig heeft.
// Soorten: eiij, auou, dt (|langer woord), ol (open en gesloten klankgroep), fv en sz (|woord zonder uitgang),
// tt (tegenwoordige tijd |infinitief|vorm: hij, ik, jij, inv = jij erachter, zus = je is hier jouw, vol = lijkt op een voltooid deelwoord, stam = stam op t),
// s (meervoud |woord|eigen uitleg), vt (verleden tijd |infinitief), vd (voltooid deelwoord |verleden tijd)
const BK = [
  { // 8-9 jaar, Makkelijk
    eiij: `De tr[ei]n stopt vandaag bij het meer.
Egel gaat op r[ei]s met een koffer vol bladeren.
Het pl[ei]n bij de vijver is weer schoon.
Kip legt elke dag een [ei].
De kl[ei]ne egel kan al fietsen.
Haas zwaait met zijn [ei]gen vlag.
Varken rolt door de kl[ei].
De g[ei]t eet de krant van gisteren op.
In oude [ei]ken wonen graag uilen.
Het s[ei]n staat op groen: iedereen mag door.
De koe staat in de w[ei].
De k[ei]zer van de kikkers is jarig.
Na april komt m[ei].
Aan het [ei]nd van het pad staat een bank.
De z[ei]len van de boot zijn rood.
Een m[ei]sje vond een egel onder de bank.
Op b[ei]de oevers zitten kikkers.
Op de h[ei] bloeien paarse struikjes.
De b[ij] zoemt de hele dag.
Kikker drinkt thee op de d[ij]k.
Het [ij]s op het meer is dik genoeg.
De p[ij]l wijst naar het bos.
De t[ij]ger slaapt in een hangmat.
Beer eet een groot bord r[ij]st.
Vos telt tot v[ij]f en gaat dan zoeken.
De w[ij]ze uil weet het antwoord.
In de v[ij]ver zwemt een gouden vis.
Met kr[ij]t tekent Das een zon op de stoep.
Mol is de t[ij]d vergeten.
Eend staat voor in de r[ij].
Haas is bl[ij] met de wortel.
Twee schapen staan langs de l[ij]n.
De l[ij]m plakt aan de poot van Specht.
Een gr[ij]ze wolk hangt boven het bos.
Eekhoorn heeft p[ij]n in zijn buik.
“Dat is m[ij]n muts!” roept Vos.
De w[ij]zer van de klok staat stil.
Het wilde zw[ij]n zoekt eikels.`,
    dt: `De hon[d] blaft naar een vallend blad.|honden
Het paar[d] draagt een strohoed.|paarden
De boswachter zwaait met haar han[d].|handen
Egel zoekt een vrien[d] om mee te spelen.|vrienden
Muis eet alleen de ran[d] van de pizza.|randen
De fiets van Das heeft een lekke ban[d].|banden
De man[d] is vol paddenstoelen.|manden
Krab maakt het stran[d] schoon.|stranden
Mol zit tot zijn neus in het zan[d].|zanderig
De hoe[d] van Uil is weggewaaid.|hoeden
Beer komt vandaag niet uit be[d].|bedden
Geit kamt haar baar[d].|baarden
Uil kent het langste woor[d] van het bos.|woorden
Op het bor[d] staat: hier niet graven.|borden
De maan is vannacht helemaal ron[d].|ronde
Elk kin[d] mag een kastanje meenemen.|kinderen
De win[d] blies de krant het bos in.|winderig
Bever heeft een losse tan[d].|tanden
Schildpad is al honderd jaar ou[d].|oude
Het water is nog te kou[d] om te zwemmen.|koude
In het beekje lag een stukje gou[d].|gouden
Elke avon[d] zingen de kikkers.|avonden
De ka[t] slaapt op een stapel kranten.|katten
Aan de andere kan[t] van de beek is feest.|kanten
De plan[t] van Haas is opgegeten.|planten
Deze kran[t] is nat geregend.|kranten
In de ten[t] past precies één beer.|tenten
De boo[t] van Eend lekt.|boten
Pad zoekt een sok voor zijn linker voe[t].|voeten
Eekhoorn borstelt zijn staar[t].|staarten
Das bakt een taar[t] van bramen.|taarten
De poor[t] van het bos piept.|poorten
Achter de heuvel staat een houten hu[t].|hutten
Het gras is nog na[t] van de regen.|natte
De merel is zwar[t] met een gele snavel.|zwarte
De pompoen is zo groo[t] als een auto.|grote
De winter was dit jaar kor[t].|korte
Er woont een das in de buur[t].|buurten
Eekhoorn begraaft een noo[t].|noten
De pun[t] van het potlood is gebroken.|punten
In de winter is de hermelijn wi[t].|witte` },
  { // 8-9 jaar, Gewoon
    ol: `De b[om]en krijgen in de herfst gele bladeren.
Wasbeer lapt de r[am]en van het huis.
Haas plant b[on]en in de moestuin.
Muizen k[op]en de meeste kaas op vrijdag.
Mieren l[op]en altijd in een rij.
Egels sl[ap]en de hele winter.
Bijen m[ak]en dit jaar extra veel honing.
Op de t[af]el van Das ligt een kleed.
Het w[at]er in de beek is heel helder.
Deze z[om]er komt er een zwembad voor eenden.
Alle v[og]els oefenen voor het grote concert.
Door de r[eg]en zijn alle paden nat.
Slak heeft al n[eg]en keer gewonnen.
In het nest liggen z[ev]en eitjes.
Uilen l[ez]en het liefst in het donker.
Uit de holle boom klinkt vrolijke m[uz]iek.
De k[am]er van Mol heeft geen deur.
De grootste t[om]aat weegt meer dan een egel.
De m[ur]en van het kasteel zijn blauw.
Drie sch[ap]en zijn verdwaald in de mist.
Met platte st[en]en bouwt Bever een brug.
De eerste prijs is een gouden b[ek]er.
Jonge vossen sp[el]en met een dennenappel.
Over de br[ed]e rivier komt een brug.
De schildpad woont hier al honderd j[ar]en.
Morgen k[om]en de ooievaars terug.
Een spin heeft acht p[ot]en.
Van dunne t[akk]en bouwt Merel een nest.
Twee k[att]en delen één mandje.
De rode b[ess]en zijn rijp.
Eekhoorn heeft noten in al zijn z[akk]en.
De danseressen dragen r[okk]en van bladeren.
In grote p[ann]en pruttelt de soep.
Duizendpoot hangt honderd s[okk]en aan de lijn.
Het hotel heeft zachte b[edd]en van mos.
De soep van Das is l[ekk]er heet.
Varken rolt graag door de m[odd]er.
Het wordt een z[onn]ige dag.
De jongleur vangt alle b[all]en weer op.
Beer zet twaalf p[ott]en honing in de kast.
De toren heeft wel honderd tr[app]en.
Bij de k[ass]a staat een lange rij.
Na de draaimolen ziet Vlinder alles d[ubb]el.
Natte honden sch[udd]en zich droog.
Twee eenden r[edd]en een muis van de kat.
De peren zijn dit jaar extra s[app]ig.
Ekster vertelt een gr[app]ig verhaal.
De sl[akk]en beginnen vandaag aan hun reis.
Boven de sloot dansen de m[ugg]en.
Alle dieren h[ebb]en zin in de picknick.
Op de b[oom]stam zitten zeven kikkers.
In het m[aan]licht danst een haas.
Uit één z[aad]je groeide een zonnebloem.
Op het m[uur]tje ligt een hagedis.
Rups kruipt in een warme sl[aap]zak.
Een v[uur]vlieg verlicht het pad.
In het v[oor]jaar komen de zwaluwen terug.
Het z[oon]tje van Beer kan al zwemmen.`,
    auou: `Specht klopt op het h[ou]t.
Iemand deed z[ou]t in de thee.
Deze krant bevat geen enkele f[ou]t.
De boot ligt vast aan een t[ou]w.
Een vr[ou]w met een hoed telt de eenden.
Er zit een gat in de m[ou]w van Das.
Na een k[ou]de nacht ligt er ijs.
De kraai zit op de sch[ou]der van de boswachter.
Onder de paddenstoel woont een kab[ou]ter.
Bever b[ou]wt een dam in de beek.
Wij v[ou]wen een boot van deze krant.
De [ou]de eik krijgt een feest.
Een st[ou]te ekster stal een lepel.
De zwanen tr[ou]wen op zaterdag.
In het w[ou]d is het vandaag heel stil.
Geit draagt één rode k[ou]s.
De bl[au]we vlinder is terug.
De p[au]w laat zijn staart zien.
Kom g[au]w kijken: de eitjes komen uit!
Das maakt s[au]s van tomaten.
De arend heeft een tak in zijn kl[au]w.
In de p[au]ze eten de mieren suiker.
De [au]to van de boswachter start niet.
Kikker vertelt alleen fl[au]we moppen.
In de vroege ochtend ligt er d[au]w op het gras.
De pap is niet warm, maar l[au]w.
Konijnen k[au]wen de hele dag op gras.
De tunnel is te n[au]w voor Das.
Een kikker wil astron[au]t worden.
In [au]gustus is het grote zomerfeest.
De krekels kregen een groot appl[au]s.
Eekhoorn kl[au]tert in de hoogste boom.
De kat m[au]wt voor een dichte deur.` },
  { // 8-9 jaar, Moeilijk
    fv: `De postduif bezorgt alle brie[v]en op tijd.|brief
Op het dak zitten twee dui[v]en.|duif
De wol[v]en huilen naar de maan.|wolf
Alle eenden hebben nieuwe kui[v]en.|kuif
Muis eet vandaag maar een hal[v]e kaas.|half
De die[v]en van de taart zijn gevonden.|dief
Das snijdt de komkommer in schij[v]en.|schijf
De bijen wonen in kor[v]en van stro.|korf
Een bra[v]e hond vond de sleutel.|braaf
Olifanten spuiten water met hun slur[v]en.|slurf
Zwarte ra[v]en bewaken het kasteel.|raaf
Een lie[v]e spin redde een vlieg.|lief
Er zitten schroe[v]en los in de brug.|schroef
In de wei lopen drie kal[v]eren.|kalf
Twee ne[v]en van Haas komen logeren.|neef
De gol[v]en in de zee zijn vandaag hoog.|golf
Twee fotogra[f]en zoeken de ijsvogel.|fotograaf
Elk hoofdstuk heeft tien paragra[f]en.|paragraaf`,
    sz: `De slakken verven hun hui[z]en.|huis
Drie mui[z]en wonen in een laars.|muis
De ro[z]en ruiken tot aan de beek.|roos
De verhuizers stapelen de do[z]en.|doos
Alle neu[z]en wijzen naar de koekjes.|neus
De ha[z]en rennen een wedstrijd.|haas
De gan[z]en vliegen naar het zuiden.|gans
Er zijn mooie prij[z]en te winnen.|prijs
Ooievaars maken verre rei[z]en.|reis
Twee va[z]en vielen van de plank.|vaas
Een bo[z]e wesp zit in de jam.|boos
Er staan vie[z]e schoenen voor de deur.|vies
Spin poetst alle gla[z]en.|glas
Zwanen hebben lange hal[z]en.|hals
Bever poetst zijn kie[z]en.|kies
In de kelder liggen twintig ka[z]en.|kaas
Na de regen zijn laar[z]en nodig.|laars
Er zijn twee kan[s]en om te winnen.|kans
De bijen leren nieuwe dan[s]en.|dans
Twee prin[s]en zoeken een kikker.|prins
Alle men[s]en in het bos zijn stil.|mens
Er branden zes kaar[s]en op de taart.|kaars
Elke ster krijgt vannacht veel wen[s]en.|wens
De aap draagt bandjes om zijn pol[s]en.|pols`,
    eiij: `Op het [ei]land staat één palmboom.
Uil is de sch[ei]dsrechter bij het voetbal.
De brug is weer v[ei]lig.
Er is w[ei]nig honing dit jaar.
De l[ei]der van de ganzen vliegt voorop.
Mol heeft h[ei]mwee naar zijn gang.
Het pad de berg op is erg st[ei]l.
De ezel is weer eens [ei]genwijs.
Het recept van de soep blijft geh[ei]m.
Schaap br[ei]t een sjaal van gras.
De r[ei]ger staat op één poot.
Het pal[ei]s heeft honderd kamers.
Op vr[ij]dag is er markt.
De zon sch[ij]nt op de bank.
Alle dieren k[ij]ken naar de sterren.
De zwaluwen bl[ij]ven nog een week.
De winnaar kr[ij]gt een mand peren.
Achter het gord[ij]n zat een muis.
Het kon[ij]n graaft een nieuw hol.
Haas oogst de eerste rad[ij]s.
Een dolf[ij]n springt over de golven.
De schr[ij]ver van dit stuk is een mier.
De maan verdw[ij]nt achter een wolk.
Het schilder[ij] van Eend hangt scheef.
De bakker[ij] ruikt naar kaneel.
Het ontb[ij]t is vandaag eikelpap.
De uil heeft bijna alt[ij]d gelijk.`,
    auou: `De dieren vertr[ou]wen de oude uil.
De puzzel van deze week is eenv[ou]dig.
Het hoogste geb[ou]w is een mierenhoop.
De [ou]ders van de kuikens zijn trots.
Haas eet alleen r[au]we wortels.
In het zand ligt een bot van een dinos[au]rus.
Het rest[au]rant serveert bramensoep.
De [au]tomaat geeft twee noten.` },
  { // 10-11 jaar, Makkelijk
    tt: `Het wor[dt] morgen mooi weer.|worden|hij
Egel vin[dt] een wortel in zijn schoen.|vinden|hij
Das hou[dt] van oude boeken.|houden|hij
De bus rij[dt] vandaag door het bos.|rijden|hij
Geit snij[dt] de taart in achten.|snijden|hij
Bever bin[dt] de takken vast.|binden|hij
Spin re[dt] een vlieg uit de sloot.|redden|hij
In het hutje bran[dt] nog licht.|branden|hij
De gans lan[dt] op het meer.|landen|hij
Otter glij[dt] van de heuvel.|glijden|hij
De hond schu[dt] zich droog.|schudden|hij
Kraai raa[dt] het goede antwoord.|raden|hij
De klok lui[dt] om twaalf uur.|luiden|hij
Mol mel[dt] dat zijn gang klaar is.|melden|hij
Ezel laa[dt] zijn kar vol hooi.|laden|hij
Kikker we[dt] om drie vliegen.|wedden|hij
Wie bie[dt] het meest voor deze lamp?|bieden|hij
“Ik wor[d] later postduif”, zegt Merel.|worden|ik
“Ik vin[d] regen heerlijk”, zegt Slak.|vinden|ik
“Ik hou[d] de deur open”, zegt Beer.|houden|ik
“Ik rij[d] nooit te hard”, zegt Schildpad.|rijden|ik
“Ik re[d] me wel”, zegt Muis.|redden|ik
“Ik bin[d] mijn veters vast”, zegt Vos.|binden|ik
“Ik snij[d] de kaas”, zegt Muis.|snijden|ik
Jij wor[dt] de nieuwe postbode.|worden|jij
Jij vin[dt] vast nog wel een eikel.|vinden|jij
Jij hou[dt] vast ook van noten.|houden|jij
“Jij rij[dt] te hard!” zegt de agent.|rijden|jij
Wor[d] jij de nieuwe kampioen?|worden|inv
Vin[d] jij de weg naar het meer?|vinden|inv
Hou[d] jij van bramenjam?|houden|inv
Waarom rij[d] jij zo langzaam?|rijden|inv
Snij[d] jij de appel in stukjes?|snijden|inv
Re[d] jij de kever uit het water?|redden|inv
Raa[d] jij wie er jarig is?|raden|inv`,
    eiij: `Uil vertelt altijd de waarh[ei]d.
Het vogeltje geniet van zijn vrijh[ei]d.
“Gezondh[ei]d!” roept iedereen na de nies.
De haas rent op volle snelh[ei]d.
Eend regelt de veiligh[ei]d bij de oversteek.
Door zijn verkoudh[ei]d kwaakt Kikker niet.
De pauw kijkt naar zijn eigen schoonh[ei]d.
Er is een mogelijkh[ei]d dat het gaat sneeuwen.
Het feest brengt vrolijkh[ei]d in het bos.
De honing is van goede kwalit[ei]t.
De leukste activit[ei]t is in de blaadjes springen.
Zonder elektricit[ei]t is het gezellig donker.
Aan de universit[ei]t leren uilen over muizen.
Een vrol[ij]k lied klinkt over het meer.
Vos verdeelt de taart eerl[ij]k.
De puzzel is deze week moeil[ij]k.
Het dunne ijs is gevaarl[ij]k.
De nieuwe postbode is heel vriendel[ij]k.
Klimmen is gemakkel[ij]k, zegt Eekhoorn.
Natuurl[ij]k mag iedereen mee.
Eindel[ij]k is de brug klaar.
Het spoor in het zand is duidel[ij]k.
De bramentaart smaakt heerl[ij]k.
Op de boerder[ij] is een kalf geboren.
De hoofdprijs van de loter[ij] is een kaas.
De batter[ij] van de zaklamp is leeg.` },
  { // 10-11 jaar, Gewoon
    tt: `Vin[dt] je zus de taart lekker?|vinden|zus
Wor[dt] je vader vandaag veertig?|worden|zus
Hou[dt] je broer van kaas?|houden|zus
Rij[dt] je opa op een tractor?|rijden|zus
Snij[dt] je moeder de meloen?|snijden|zus
Uil antwoor[dt] pas na een uur.|antwoorden|hij
De krant beantwoor[dt] alle brieven.|beantwoorden|hij
Het drakje verbran[dt] weer eens zijn tong.|verbranden|hij
De doorn verwon[dt] de poot van Leeuw.|verwonden|hij
Olifant onthou[dt] alle namen.|onthouden|hij
Hamster bestee[dt] al zijn geld aan zaadjes.|besteden|hij
Vos verklee[dt] zich als schaap.|verkleden|hij
Das berei[dt] een soep van bieten.|bereiden|hij
Er gebeur[t] vandaag van alles in het bos.|gebeuren|vol
Muis betaal[t] met kaaskorstjes.|betalen|vol
Slak verhuis[t] elke dag.|verhuizen|vol
De papegaai herhaal[t] elk woord.|herhalen|vol
De zon beloof[t] morgen terug te komen.|beloven|vol
Opa Das vertel[t] een spannend verhaal.|vertellen|vol
Mol ontdek[t] een oude schat.|ontdekken|vol
De krant bedank[t] alle lezers.|bedanken|vol
De mier verdien[t] een dag vrij.|verdienen|vol
Niemand geloof[t] het verhaal van Vos.|geloven|vol
Eekhoorn bewaar[t] noten in zijn laars.|bewaren|vol
De zon verwarm[t] de stenen.|verwarmen|vol
Specht herstel[t] de klok.|herstellen|vol
De rups verander[t] in een vlinder.|veranderen|vol
Haas wach[t] al uren op de bus.|wachten|stam
Eend ze[t] de klok een uur terug.|zetten|stam
Geit ee[t] het verkeersbord op.|eten|stam
Beer zi[t] op een te kleine stoel.|zitten|stam
De regen spa[t] op de ruit.|spatten|stam
Vos plan[t] een boom in zijn tuin.|planten|stam
De race star[t] om negen uur.|starten|stam
Hond groe[t] alle eenden.|groeten|stam
Merel slui[t] het raam.|sluiten|stam
Spin haa[t] bezems.|haten|stam`,
    s: `De parkeerplaats staat vol auto[’s].|auto
Op de muur hangen foto[’s] van kuikens.|foto
Twee baby[’s] lachen naar de eend.|baby
Bij regen verkoopt Egel paraplu[’s].|paraplu
Er zijn heel wat kilo[’s] appels geplukt.|kilo
Drie opa[’s] spelen domino.|opa
De oma[’s] breien een heel lange sjaal.|oma
Alle radio[’s] spelen hetzelfde lied.|radio
Er staan twee taxi[’s] voor de grot.|taxi
De ober deelt de menu[’s] uit.|menu
In de kelder staan drie piano[’s].|piano
De pinguïns binden hun ski[’s] onder.|ski
De lama[’s] dragen de tassen naar boven.|lama
Onder de boom liggen veel cadeau[s].|cadeau|Een woord op -eau lees je altijd goed. Dan plak je de s eraan vast: cadeaus.
De café[s] langs het pad zijn open.|café|Door het streepje op de é lees je het woord goed. Dan plak je de s eraan vast: cafés.
De computer[s] van de school zijn nieuw.|computer
Boven het gras dansen vlinder[s].|vlinder
Vier tante[s] komen op bezoek.|tante
De garage[s] zijn leeg: iedereen wandelt.|garage
De sleutel[s] liggen onder de mat.|sleutel
Alle varken[s] houden van modder.|varken
De kikkers springen op trampoline[s].|trampoline
Twee jongen[s] vonden een uilenveer.|jongen
In de boom hangen drie robot[s] van karton.|robot` },
  { // 10-11 jaar, Moeilijk
    vt: `Mol werk[te] de hele nacht door.|werken
Kikker maak[te] een sprong van drie meter.|maken
Haas stop[te] pas bij de finish.|stoppen
Eekhoorn klop[te] aan bij de buren.|kloppen
Beer stap[te] per ongeluk in de taart.|stappen
Iedereen lach[te] om de mop van Kraai.|lachen
De ezel fiets[te] naar zee.|fietsen
Kat mis[te] de laatste bus.|missen
Das kook[te] soep voor het hele bos.|koken
Egel pak[te] zijn koffer in.|pakken
Vos plof[te] neer in het gras.|ploffen
Gans pas[te] in geen enkele jas.|passen
Muis snoep[te] van de kaas.|snoepen
Specht tik[te] een liedje op de boom.|tikken
Uil hoor[de] een muis in het gras.|horen
Slak speel[de] de hoofdrol.|spelen
Geit leer[de] in één dag fietsen.|leren
Eend volg[de] het verkeerde pad.|volgen
De draak leef[de] in een warme grot.|leven
Konijn verhuis[de] naar een groter hol.|verhuizen
Pauw droom[de] van een gouden staart.|dromen
Kraai beloof[de] niets meer te stelen.|beloven
Das bel[de] de dokter.|bellen
Varken rol[de] de heuvel af.|rollen
Zwaan zwaai[de] naar de boot.|zwaaien
Mier tel[de] alle blaadjes.|tellen
Vos verf[de] zijn hek oranje.|verven
Ree reis[de] met de trein.|reizen
Bever bouw[de] een dam in één week.|bouwen
Egel probeer[de] een ballon te vangen.|proberen
Haas wach[tte] op de schildpad.|wachten
Merel ze[tte] gisteren de klok gelijk.|zetten
Geit plan[tte] vorige week een rij radijsjes.|planten
De race star[tte] gisteren bij de brug.|starten
Mol praa[tte] in zijn slaap.|praten
Hond groe[tte] de postbode.|groeten
Krab rus[tte] uit op een steen.|rusten
Das lus[tte] vroeger geen spruitjes.|lusten
Uil antwoor[dde] met een raadsel.|antwoorden
De lamp bran[dde] de hele nacht.|branden
De gans lan[dde] in een boomtop.|landen
Otter re[dde] een lieveheersbeestje.|redden
De natte hond schu[dde] zich uit.|schudden
Spin mel[dde] een gat in haar web.|melden
De gids lei[dde] ons door de grot.|leiden
Merel voe[dde] zes hongerige jongen.|voeden`,
    vd: `De wedstrijd is gisteren gespeel[d].|speelde
Mol heeft hard gewerk[t].|werkte
Er is een oude munt ontdek[t].|ontdekte
De brief is te laat bezorg[d].|bezorgde
Das heeft een taart gemaak[t].|maakte
De familie Slak is verhuis[d].|verhuisde
Wat is er met de brug gebeur[d]?|gebeurde
Muis heeft met een knoop betaal[d].|betaalde
Het hek is gisteren geverf[d].|verfde
Uil heeft het geheim vertel[d].|vertelde
De pauw is door iedereen bewonder[d].|bewonderde
Eekhoorn heeft zijn noten geruil[d].|ruilde
Kat heeft de bus gemis[t].|miste
Vos heeft zijn koffer gepak[t].|pakte
Het plan van de bevers is geluk[t].|lukte
De ramen zijn gisteren gepoets[t].|poetste
Egel heeft een sjaal gebrei[d].|breide
De kuikens zijn twee keer getel[d].|telde` }
];

// Van elke zin een vraag. De naam (id) blijft altijd hetzelfde, want daarmee onthoudt de app wat een kind al kan: 'ei-ij:trein', 'tt:vind jij'
const BKNAAM = { eiij: 'ei-ij', auou: 'au-ou', dt: 'd-t', ol: 'lang-kort', fv: 'f-v', sz: 's-z', tt: 'tt', s: 'meervoud', vt: 'vt', vd: 'vd' };
function krantVraag(soort, regel) {
  const [zin, a, b] = regel.split('|'), m = zin.match(/^(.*?)([^\s“]*)\[(.+?)\]([^\s.,:?!”]*)(.*)$/), [, , voor, goed, na] = m, woord = (voor + goed + na).toLowerCase();
  const V = goed[0], M = goed[goed.length - 1], o = { eiij: ['ei', 'ij'], auou: ['au', 'ou'], dt: ['d', 't'], ol: [V + M, V + V + M, V + M + M], fv: ['f', 'v'], sz: ['s', 'z'], tt: b === 'stam' ? ['t', 'tt', 'dt'] : ['d', 't', 'dt'], s: ['s', '’s'], vt: goed.length < 3 ? ['te', 'de'] : goed[0] === 't' ? ['te', 'tte'] : ['de', 'dde', 'dte'], vd: ['d', 't', 'dt'] }[soort];
  const vorm = soort !== 'tt' ? woord : b === 'ik' ? 'ik ' + woord : b === 'jij' ? 'jij ' + woord : b === 'inv' ? woord + ' jij' : b === 'zus' ? woord + ' je zus' : (a === 'gebeuren' ? 'het ' : 'hij ') + woord;
  return { id: BKNAAM[soort] + ':' + vorm, soort, begin: m[1], goed, eind: m[5], woord, kop: voor, voor: voor.toLowerCase(), na, o, a, b, vorm, zin: zin.replace(/[[\]]/g, '') };
}
const BKV = {}; // pas uitrekenen als iemand het spel opent, per taal
function krantVragen(L) {
  const k = TAAL + L; if (BKV[k]) return BKV[k]; const N = isNl() ? BK[L] : inh('krant').niveau[L], S2 = isNl() ? null : inh('krant').soort; return BKV[k] = [].concat(...Object.keys(N).map(s => N[s].split('\n').map(r => isNl() ? krantVraag(s, r) : inhoudKrant(s, S2[s], r))));
}

const krantHoofd = t => t[0].toUpperCase() + t.slice(1);
// De tip van Uil, vóór het antwoord: hoe pak je dit aan? Wie de tip volgt, moet bij elke zin goed uitkomen (dat kijkt de test na).
const krantTip = v => {
  if (!isNl()) return v.tip;
  const w = v.woord, stam = v.goed.length > 2;
  if (v.soort === 'eiij') return /(heid|teit|lijk|erij)$/.test(w) ? 'Kijk naar het laatste stukje van het woord. Dat schrijf je altijd op dezelfde manier.' : 'Dit is een woord om te onthouden. Hoe heb je het vaker gezien?';
  if (v.soort === 'tt') return v.b === 'stam' ? 'Zet een vorm van lopen op deze plek. Is het loopt? Dan hoort er een t achter. Eindigt de stam al op een t? Dan komt er geen bij.' : 'Zet een vorm van lopen op deze plek. Is het loop of loopt?';
  if (v.soort === 's') return /eau$/.test(v.a) ? 'Haal de s weg. Dan eindigt het woord op -eau. Die drie letters zijn samen één klank, dus je leest het altijd goed.' : 'Haal de s weg. Is de laatste letter een a, i, o, u of y?';
  if (v.soort === 'vt') return stam ? `Haal -en van ${v.a} af. Eindigt de stam al op een t of een d? Dan komt daar nog -te of -de achter.` : `Haal -en van ${v.a} af. Zit de laatste klank in ’t kofschip? Dat zijn t, k, f, s, ch en p.`;
  return { auou: 'Dit is een woord om te onthouden. Hoe heb je het vaker gezien?', dt: 'Maak het woord langer. Welke letter hoor je dan?', ol: 'Zeg het woord langzaam, in stukjes. Klinkt de klinker lang? En eindigt het stukje op die klinker? Klinkt hij kort, dan komen er twee medeklinkers.',
    fv: 'Een Nederlands woord eindigt nooit op een v. Midden in een woord kan hij wel staan. Hoor je een f of een v?', sz: 'Een Nederlands woord eindigt bijna nooit op een z. Midden in een woord kan hij wel staan. Hoor je een s of een z?', vd: 'Denk aan gisteren: hoe klinkt het woord dan? Hoor je -de of -te?' }[v.soort];
};
// De regel, na een fout: één korte zin met dit woord als voorbeeld
function krantRegel(v) {
  if (!isNl()) return v.regel;
  const W = krantHoofd(v.woord), g = v.goed, w = v.woord;
  if (v.soort === 'eiij') { const e = w.match(/(heid|teit|lijk|erij)$/); return e ? `Woorden op -${e[1]} schrijf je altijd met ${g}: ${w}.` : `${W} schrijf je met een ${g === 'ei' ? 'korte ei' : 'lange ij'}. Dat is een woord om te onthouden.`; }
  if (v.soort === 'auou') return `${W} schrijf je met ${g}. Dat is een woord om te onthouden.`;
  if (v.soort === 'dt') return `Maak het woord langer: ${v.a}. Je hoort een ${g}, dus je schrijft ${w} met een ${g}.`;
  if (v.soort === 'ol') {
    const k = g[0], m = g[g.length - 1]; if (g.length === 2) return `Je zegt ${v.voor + k}-${m + v.na}. Het stukje ${v.voor + k} eindigt op een lange ${k}. Dan schrijf je er één.`;
    return g[1] === m ? `Je hoort een korte ${k}. Daarna schrijf je twee keer de ${m}: ${w}.` : `Je hoort een lange ${k}, en in hetzelfde stukje volgt nog een ${m}: ${v.voor + g}. Dan schrijf je twee keer de ${k}.`;
  }
  if (v.soort === 'fv' || v.soort === 'sz') return g === 'v' || g === 'z' ? `Van ${v.a} maak je ${w}. Aan het eind staat een ${g === 'v' ? 'f' : 's'}, maar midden in het woord komt de ${g}.` : `Van ${v.a} maak je ${w}. Hier blijft de ${g} gewoon een ${g}.`;
  if (v.soort === 'tt') {
    const st = v.voor + (g === 't' && v.b !== 'stam' ? '' : v.b === 'stam' ? 't' : 'd'); return { hij: `Je zegt: hij loopt, met een t. Dus achter ${st} komt ook een t: ${w}.`, ik: `Je zegt: ik loop, zonder t. Dus ook: ik ${w}, zonder t.`, jij: `Je zegt: jij loopt, met een t. Dus ook: jij ${w}, met dt.`, inv: `Staat jij erachter, dan valt de t weg. Je zegt: loop jij? Dus ook: ${w} jij?`,
      zus: `Hier betekent je: jouw. Je zegt: loopt je zus? Dus ook: ${w}, met dt.`, vol: `Dit gebeurt nu. Je zegt: hij loopt, met een t. Dus ook: ${w}, met een t.`, stam: `De stam van ${v.a} is ${st}. Daar staat al een t aan het eind. Er komt er geen bij.` }[v.b];
  }
  if (v.soort === 's') return v.b || (g === 's' ? `${krantHoofd(v.a)} eindigt niet op a, i, o, u of y. Dan plak je de s eraan vast: ${w}.` : `${krantHoofd(v.a)} eindigt op een lange klank met één letter. Dan komt er een apostrof voor de s: ${w}.`);
  if (v.soort === 'vt') {
    const s = v.a.replace(/en$/, '').replace(/([a-z])\1$/, '$1'), l = /ch$/.test(s) ? 'ch' : s[s.length - 1]; if (g.length === 3) return `De stam is al ${v.voor + g[0]}. Daar komt ${g.slice(1)} achter, dus schrijf je twee keer de ${g[0]}: ${w}.`;
    return `Haal -en van ${v.a} af. Aan het eind staat dan een ${l}. Die zit ${g === 'te' ? 'wel' : 'niet'} in ’t kofschip, dus: ${w}.`;
  }
  return `Gisteren: ${v.a}. Je hoort ${g === 'd' ? '-de, dus schrijf je een d' : '-te, dus schrijf je een t'}: ${w}.`;
}
// Wat komt er aan de beurt? Dat kiest de leerlijn 'spellnl', of die van de taal van nu.
function krantKies(L, n) { const l = krantVragen(L); return leerKies(vaardig('spellnl'), l.map(v => v.id), n).map(id => l.find(v => v.id === id)); }
const krantMeld = (api, v, ok) => leer(api, vaardig('spellnl'), v.id, ok);
// Een foto bij het nieuws: een plaatje van iets uit de zin
const krantFoto = v => { const l = v.zin.toLowerCase().split(isNl() ? /[^a-zé]+/ : /[^a-zà-ÿ]+/), n = Object.keys(PIC).concat(Object.keys(PIC2)).filter(p => l.indexOf(isNl() ? p : plaatNaam(p).toLowerCase()) >= 0); return n[0]; };

function boskrant(api) {
  const L = api.lvl, rij = krantKies(L, 12).map(v => ({ v, fout: 0, mis: false })), P = 4, uil = stSvg('uil'); let i0 = 0, blz = 0, nu = null, miss = 0, goedIn1 = 0, bezig = false, l = [];
  const vel = el('div', 'bkrant', '', api.stage), pap = el('div', 'bkp', '', vel), kop = el('div', 'bkk', '', pap), art = el('div', 'bka', '', pap), la = el('div', 'bkl', '', vel), ub = btn('bku', uil + `<b>${vt('Tip')}</b>`, la, () => { if (!nu || bezig) return; tick(); zegUil(krantTip(nu.v)); }, vt('Uil, geef een tip')), uz = el('p', 'bkz', '', la), bl = el('div', 'bkb', '', la);
  const zegUil = t => { uz.textContent = t; zeg(t); }, tekst = r => { const v = r.v, p = /^[^ ]/.test(v.eind) ? 1 : 0; return `${r.mis ? `<small>${vt('Verbetering')}</small>` : ''}<span>${v.begin}<em>${v.kop}<b class="${r.klaar ? 'vol' : 'gat'}">${r.klaar ? v.goed : ''}</b>${v.na}${v.eind.slice(0, p)}</em>${v.eind.slice(p)}</span>`; };
  const kies = (r, stil) => { if (r.klaar || bezig) return; nu = r; l.forEach(x => x.e.classList.toggle('nu', x === r)); uz.textContent = r.fout ? krantRegel(r.v) : stil ? vt('De regen heeft letters weggespoeld. Zet jij ze terug?') : vt('Welke letters horen hier?'); blokken(); api.say = r.v.zin; if (stil) { api.say = `${vt('De regen heeft letters uit de Boskrant gespoeld. Zet jij ze terug?')} ${r.v.zin}`; api.kort = r.v.zin; } else zeg(r.v.zin); };
  const blokken = () => { bl.innerHTML = ''; nu.v.o.forEach(t => { const b = btn('bkh' + (nu.weg && nu.weg.indexOf(t) >= 0 ? ' no' : ''), t, bl, () => leg(t, b)); if (t === nu.v.goed) b.dataset.goed = 1; }); };
  const leg = (t, b) => {
    if (bezig || !nu || b.classList.contains('no')) return; const r = nu, v = r.v; if (!r.al) krantMeld(api, v, t === v.goed);
    if (t !== v.goed) { if (!r.al && !r.mis) miss++; r.al = true; r.fout++; r.weg = (r.weg || []).concat(t); b.classList.add('no'); bad(); zegUil(krantRegel(v)); if (r.fout === 1 && (r.keer || 0) < 2 && rij.length < 12 + P) later1(r); return; }
    if (!r.al && !r.mis) goedIn1++; r.klaar = true; bezig = true; good(); r.e.innerHTML = tekst(r) + (r.f || ''); r.e.classList.remove('nu'); r.e.classList.add('af'); r.e.setAttribute('aria-label', v.zin); bl.innerHTML = ''; uz.textContent = ''; const open = l.filter(x => !x.klaar);
    api.later(() => { bezig = false; if (open.length) return kies(open[0]); nu = null; const k = knopI('big', 'verder', vt('Druk de pagina'), bl, () => { if (bezig) return; bezig = true; rust(); druk(); }); k.classList.add('bkd'); uz.textContent = vt('Deze pagina is weer heel.'); zeg(vt('Deze pagina is weer heel. Druk maar!')); }, r.al ? 1100 : 800);
  };
  // Een woord dat misging, staat een paar vragen later in een verbetering. Er komt hoogstens één pagina bij; de rest komt terug in een volgend spel (leerKies).
  const later1 = r => { const j = Math.min(rij.length, Math.max(i0 + l.length, i0 + l.indexOf(r) + 4)); rij.splice(j, 0, { v: r.v, fout: 0, mis: true, keer: (r.keer || 0) + 1 }); koptekst(); };
  const koptekst = () => { const n = Math.ceil(rij.length / P); kop.innerHTML = `<b>${vt('De Boskrant')}</b><span><i>${vt('Nieuws uit het Wiebelwoud')}</i><i>${vt`Pagina ${blz + 1} van ${n}`}</i></span>`; };
  const druk = () => { [0, .14, .28].forEach(t => note(120, t, .12, 'square', .12)); pap.classList.add('druk'); api.later(() => { pap.classList.remove('druk'); i0 += l.length; blz++; pagina(); }, 750); };
  const pagina = () => {
    if (i0 >= rij.length) { api.slot = goedIn1 === 1 ? vt('De Boskrant is gedrukt. Je had 1 woord meteen goed.') : vt`De Boskrant is gedrukt. Je had ${goedIn1} woorden meteen goed.`; return api.win(starsFor(miss, 0, 4)); }
    bezig = false; l = rij.slice(i0, i0 + P); koptekst(); art.innerHTML = ''; art.className = 'bka n' + l.length; let foto = false; l.forEach(r => { r.e = btn('bkm', '', art, () => { if (r !== nu) tick(); kies(r); }, r.v.begin + r.v.kop + '…' + r.v.na + r.v.eind); const f = !foto && krantFoto(r.v); if (f) { foto = true; r.f = `<u>${stSvg(f)}</u>`; r.e.classList.add('pf'); } r.e.innerHTML = tekst(r) + (r.f || ''); }); kies(l[0], blz === 0);
  };
  pagina(); api.stage.krant = () => ({ rij, l, nu });
}
