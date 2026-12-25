// Islam lernen: kurze Lektionen mit Quiz. Gibt Lern-XP, keine Level-XP.
const ar=(a,t,d)=>({a,t,d});
const ISLAM=[["Grundlagen",[
 {id:"saeulen",t:"Die 5 Säulen",p:["Der Islam steht auf fünf Säulen (Bukhari, Muslim):","1. Schahada: bezeugen, dass es keinen Gott außer Allah gibt und Muhammad ﷺ Sein Gesandter ist.","2. Salah: die fünf täglichen Gebete.","3. Zakat: die Pflichtabgabe, bei Erspartem ab einer Mindestgrenze meist 2,5 % im Jahr.","4. Sawm: das Fasten im Ramadan.","5. Hadsch: die Pilgerfahrt nach Mekka, einmal im Leben für alle, die es können."],
  q:[["Was ist die erste Säule?","Schahada","Fasten","Hadsch"],["Wie viele Pflichtgebete gibt es am Tag?","5","3","7"],["In welchem Monat wird gefastet?","Ramadan","Muharram","Schawwal"]]},
 {id:"iman",t:"Die 6 Glaubensinhalte",p:["Als der Engel Dschibril nach dem Iman (Glauben) fragte, nannte der Prophet ﷺ sechs Dinge (Muslim):","1. Allah","2. Seine Engel","3. Seine Bücher","4. Seine Gesandten","5. den Jüngsten Tag","6. die Vorherbestimmung, im Guten wie im Schweren"],
  q:[["Wie viele Glaubensinhalte sind es?","6","5","10"],["Wer fragte den Propheten ﷺ nach dem Iman?","Dschibril","Abu Bakr","Bilal"],["Was gehört dazu?","Der Glaube an die Engel","Die Zakat","Die Hadsch"]]},
 {id:"propheten",t:"Die 25 Propheten im Quran",p:["Der Quran nennt diese 25 Propheten beim Namen:","Adam, Idris, Nuh, Hud, Salih, Ibrahim, Lut, Ismail, Ishaq, Yaqub, Yusuf, Ayyub, Schuayb, Musa, Harun, Dhul-Kifl, Dawud, Sulaiman, Ilyas, Al-Yasa, Yunus, Zakariya, Yahya, Isa und Muhammad ﷺ.","Muhammad ﷺ ist der letzte Prophet (Sure 33:40)."],
  q:[["Wer war der erste Prophet?","Adam","Nuh","Ibrahim"],["Wer ist der letzte Prophet?","Muhammad ﷺ","Isa","Musa"],["Wer baute die Arche?","Nuh","Yunus","Dawud"]]}]],
["Gebet",[
 {id:"wudu",t:"Wudu (Gebetswaschung)",p:["Fasse die Absicht und sage „Bismillah“.","1. Hände waschen","2. Mund ausspülen","3. Nase reinigen","4. Gesicht waschen","5. Arme bis einschließlich der Ellbogen waschen, rechts zuerst","6. Mit nassen Händen über den Kopf streichen","7. Ohren innen und außen abstreichen","8. Füße bis einschließlich der Knöchel waschen, rechts zuerst","Waschungen macht man üblicherweise dreimal, das Überstreichen einmal."],
  q:[["Womit beginnt man?","Absicht und Bismillah","Füße waschen","Kopf überstreichen"],["Bis wohin werden die Arme gewaschen?","Einschließlich Ellbogen","Nur bis zum Handgelenk","Bis zur Schulter"],["Was kommt zum Schluss?","Füße","Gesicht","Mund"]]},
 {id:"rakat",t:"Die Gebete und ihre Rak'at",p:["So viele Pflicht-Rak'at (Gebetseinheiten) hat jedes Gebet:","Fajr (Morgen): 2","Dhuhr (Mittag): 4","Asr (Nachmittag): 4","Maghrib (Abend): 3","Isha (Nacht): 4"],
  q:[["Wie viele Rak'at hat Fajr?","2","3","4"],["Welches Gebet hat 3 Rak'at?","Maghrib","Asr","Isha"],["Wie viele Rak'at hat Dhuhr?","4","2","3"]]},
 {id:"salah",t:"So läuft das Gebet ab",p:["Stell dich sauber und mit Wudu Richtung Qibla und fasse die Absicht.","1. „Allahu akbar“ – das Gebet beginnt.","2. Al-Fatiha lesen, in den ersten beiden Rak'at danach eine weitere Sure oder Verse.","3. Verbeugung (Ruku): „Subhana rabbiyal-azim“ (3×).","4. Aufrichten: „Sami'a llahu liman hamidah, rabbana wa lakal-hamd“.","5. Niederwerfung (Sudschud): „Subhana rabbiyal-a'la“ (3×).","6. Kurz sitzen: „Rabbi-ghfir li“, dann die zweite Niederwerfung.","Nach zwei Rak'at und am Ende sitzt man zum Taschahhud. Zum Schluss grüßt man nach rechts und links: „As-salamu alaikum wa rahmatullah“.","Einzelheiten unterscheiden sich je nach Rechtsschule. Lass es dir am besten in deiner Moschee zeigen."],
  q:[["Womit beginnt das Gebet?","Allahu akbar","As-salamu alaikum","Amin"],["Was sagt man in der Niederwerfung?","Subhana rabbiyal-a'la","Subhana rabbiyal-azim","Rabbana wa lakal-hamd"],["Womit endet das Gebet?","Mit dem Salam","Mit der Verbeugung","Mit Al-Fatiha"]]}]],
["Quran",[
 {id:"fatiha",t:"Al-Fatiha (Die Eröffnende)",p:["Sure 1. Sie wird in jeder Rak'a gelesen."],v:[
  ar("بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ","Bismi llahi r-rahmani r-rahim","Im Namen Allahs, des Allerbarmers, des Barmherzigen."),
  ar("الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ","Al-hamdu lillahi rabbi l-alamin","Alles Lob gebührt Allah, dem Herrn der Welten,"),
  ar("الرَّحْمَٰنِ الرَّحِيمِ","Ar-rahmani r-rahim","dem Allerbarmer, dem Barmherzigen,"),
  ar("مَالِكِ يَوْمِ الدِّينِ","Maliki yawmi d-din","dem Herrscher am Tag des Gerichts."),
  ar("إِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِينُ","Iyyaka na'budu wa iyyaka nasta'in","Dir allein dienen wir, und Dich allein bitten wir um Hilfe."),
  ar("اهْدِنَا الصِّرَاطَ الْمُسْتَقِيمَ","Ihdina s-sirata l-mustaqim","Führe uns den geraden Weg,"),
  ar("صِرَاطَ الَّذِينَ أَنْعَمْتَ عَلَيْهِمْ غَيْرِ الْمَغْضُوبِ عَلَيْهِمْ وَلَا الضَّالِّينَ","Sirata lladhina an'amta alayhim, ghayri l-maghdubi alayhim wa la d-dallin","den Weg derer, denen Du Gnade erwiesen hast, nicht derer, die Zorn erregt haben, und nicht der Irregehenden.")],
  q:[["Die wievielte Sure ist Al-Fatiha?","Die 1.","Die 2.","Die 112."],["Wie viele Verse hat sie?","7","3","10"],["Was heißt „rabbi l-alamin“?","Herr der Welten","Tag des Gerichts","Der gerade Weg"]]},
 {id:"ikhlas",t:"Al-Ikhlas (Der reine Glaube)",p:["Sure 112. Der Prophet ﷺ sagte, sie wiegt ein Drittel des Quran auf (Bukhari)."],v:[
  ar("قُلْ هُوَ اللَّهُ أَحَدٌ","Qul huwa llahu ahad","Sag: Er ist Allah, ein Einziger,"),
  ar("اللَّهُ الصَّمَدُ","Allahu s-samad","Allah, der von nichts abhängt und von dem alles abhängt."),
  ar("لَمْ يَلِدْ وَلَمْ يُولَدْ","Lam yalid wa lam yulad","Er hat nicht gezeugt und ist nicht gezeugt worden,"),
  ar("وَلَمْ يَكُنْ لَهُ كُفُوًا أَحَدٌ","Wa lam yakun lahu kufuwan ahad","und niemand ist Ihm gleich.")],
  q:[["Die wievielte Sure ist Al-Ikhlas?","Die 112.","Die 1.","Die 114."],["Was heißt „ahad“ hier?","Ein Einziger","Barmherzig","Morgen"],["Wie viel des Quran wiegt sie auf?","Ein Drittel","Die Hälfte","Ein Viertel"]]},
 {id:"falaq",t:"Al-Falaq (Das Morgengrauen)",p:["Sure 113. Eine Bitte um Schutz."],v:[
  ar("قُلْ أَعُوذُ بِرَبِّ الْفَلَقِ","Qul a'udhu bi-rabbi l-falaq","Sag: Ich suche Zuflucht beim Herrn des Morgengrauens"),
  ar("مِنْ شَرِّ مَا خَلَقَ","Min sharri ma khalaq","vor dem Übel dessen, was Er erschaffen hat,"),
  ar("وَمِنْ شَرِّ غَاسِقٍ إِذَا وَقَبَ","Wa min sharri ghasiqin idha waqab","vor dem Übel der Dunkelheit, wenn sie hereinbricht,"),
  ar("وَمِنْ شَرِّ النَّفَّاثَاتِ فِي الْعُقَدِ","Wa min sharri n-naffathati fi l-uqad","vor dem Übel derer, die in Knoten blasen,"),
  ar("وَمِنْ شَرِّ حَاسِدٍ إِذَا حَسَدَ","Wa min sharri hasidin idha hasad","und vor dem Übel eines Neiders, wenn er neidet.")],
  q:[["Was ist diese Sure?","Eine Bitte um Schutz","Eine Geschichte","Ein Gesetz"],["Wie viele Verse hat sie?","5","4","7"],["Was heißt „al-falaq“?","Das Morgengrauen","Die Menschen","Die Nacht"]]},
 {id:"nas",t:"An-Nas (Die Menschen)",p:["Sure 114, die letzte Sure des Quran."],v:[
  ar("قُلْ أَعُوذُ بِرَبِّ النَّاسِ","Qul a'udhu bi-rabbi n-nas","Sag: Ich suche Zuflucht beim Herrn der Menschen,"),
  ar("مَلِكِ النَّاسِ","Maliki n-nas","dem König der Menschen,"),
  ar("إِلَٰهِ النَّاسِ","Ilahi n-nas","dem Gott der Menschen,"),
  ar("مِنْ شَرِّ الْوَسْوَاسِ الْخَنَّاسِ","Min sharri l-waswasi l-khannas","vor dem Übel des Einflüsterers, der sich zurückzieht,"),
  ar("الَّذِي يُوَسْوِسُ فِي صُدُورِ النَّاسِ","Alladhi yuwaswisu fi suduri n-nas","der in die Brust der Menschen einflüstert,"),
  ar("مِنَ الْجِنَّةِ وَالنَّاسِ","Mina l-jinnati wa n-nas","unter den Dschinn und den Menschen.")],
  q:[["Die wievielte Sure ist An-Nas?","Die 114.","Die 100.","Die 112."],["Was heißt „an-nas“?","Die Menschen","Die Engel","Die Welten"],["Wer flüstert ein?","Al-waswas","Al-falaq","As-samad"]]},
 {id:"kawthar",t:"Al-Kawthar (Die Fülle)",p:["Sure 108, die kürzeste Sure."],v:[
  ar("إِنَّا أَعْطَيْنَاكَ الْكَوْثَرَ","Inna a'taynaka l-kawthar","Wir haben dir die Fülle gegeben."),
  ar("فَصَلِّ لِرَبِّكَ وَانْحَرْ","Fa-salli li-rabbika wa-nhar","So bete zu deinem Herrn und opfere."),
  ar("إِنَّ شَانِئَكَ هُوَ الْأَبْتَرُ","Inna shani'aka huwa l-abtar","Wahrlich, wer dich hasst, der ist abgeschnitten.")],
  q:[["Wie viele Verse hat Al-Kawthar?","3","5","7"],["Was heißt „al-kawthar“?","Die Fülle","Der Weg","Die Zuflucht"],["Wozu ruft Vers 2 auf?","Beten und opfern","Fasten","Reisen"]]}]],
["Alltag und Geschichte",[
 {id:"duas",t:"Duas für den Alltag",p:["Vor dem Essen: „Bismillah“","Nach dem Essen: „Al-hamdu lillah“","Vor dem Schlafen: „Bismika llahumma amutu wa ahya“ (Bukhari)","Nach dem Aufwachen: „Al-hamdu lillahi lladhi ahyana ba'da ma amatana wa ilayhi n-nushur“ (Bukhari)","Beim Niesen: „Al-hamdu lillah“, die Antwort ist „Yarhamuka llah“ (Bukhari)"],
  q:[["Was sagt man vor dem Essen?","Bismillah","Amin","Allahu akbar"],["Was antwortet man nach einem Niesen mit Al-hamdu lillah?","Yarhamuka llah","Bismillah","Subhanallah"],["Was sagt man nach dem Essen?","Al-hamdu lillah","Astaghfirullah","Labbaik"]]},
 {id:"sira",t:"Leben des Propheten ﷺ",p:["Die wichtigsten Stationen (Jahreszahlen ungefähr):","um 570: Geburt in Mekka","um 610: erste Offenbarung in der Höhle Hira","622: Auswanderung (Hidschra) nach Medina, Beginn der islamischen Zeitrechnung","624: Schlacht von Badr","625: Schlacht von Uhud","628: Friedensvertrag von Hudaybiya","630: friedliche Einnahme Mekkas","632: Abschiedspilgerfahrt und Tod in Medina"],
  q:[["Wo wurde der Prophet ﷺ geboren?","Mekka","Medina","Jerusalem"],["Womit beginnt die islamische Zeitrechnung?","Mit der Hidschra","Mit der Geburt","Mit Badr"],["Wo erhielt er die erste Offenbarung?","Höhle Hira","Höhle Thawr","Berg Uhud"]]}]]];
const ISLAM_ALL=ISLAM.flatMap(g=>g[1]);
function openIslam(x){const close=()=>sheet.remove(),form=h("form",{class:"story",onsubmit:e=>e.preventDefault()});
 const read=()=>{form.replaceChildren();add(form,h("small",{},"Islam lernen"),h("h2",{},x.t),...x.p.map(t=>h("p",{},t)),
  ...(x.v||[]).map((v,i)=>h("div",{class:"verse"},h("p",{class:"arabic",dir:"rtl",lang:"ar"},v.a),h("i",{},(i+1)+". "+v.t),h("span",{},v.d))),
  x.v?h("cite",{},"Umschrift und Übersetzung vereinfacht und sinngemäß. Die Aussprache lernst du am besten durch Zuhören."):null,
  h("button",{class:"btn",type:"button",onclick:()=>quiz(0,0)},"Zum Quiz"),h("button",{class:"opt",type:"button",onclick:close},"Schließen"));form.scrollTop=0};
 const quiz=(n,right)=>{form.replaceChildren();
  if(n===x.q.length){const all=right===n,first=all&&!S.islam?.[x.id];if(first){S.islam={...S.islam,[x.id]:day()};addXp(10);save();home();yes()}
   add(form,h("h2",{},all?"Alles richtig":right+" von "+n+" richtig"),h("p",{},first?"+10 Lern-XP":all?"Diese Lektion hattest du schon geschafft.":"Lies noch einmal nach und versuch es erneut."),
    all?null:h("button",{class:"btn",type:"button",onclick:read},"Nochmal lesen"),h("button",{class:all?"btn":"opt",type:"button",onclick:close},"Fertig"));return}
  const[question,answer,...wrong]=x.q[n],options=[answer,...wrong].map(o=>[Math.random(),o]).sort((a,b)=>a[0]-b[0]).map(o=>o[1]);let done=false;
  const buttons=options.map(o=>h("button",{class:"opt",type:"button",onclick:e=>{if(done)return;done=true;const ok=o===answer;
    e.currentTarget.classList.add(ok?"good":"bad");if(!ok)buttons[options.indexOf(answer)].classList.add("good");
    if(ok)yes();setTimeout(()=>{if(sheet.isConnected)quiz(n+1,right+(ok?1:0))},ok?700:1500)}},o));
  add(form,h("small",{},"Frage "+(n+1)+" von "+x.q.length),h("h2",{},question),h("div",{class:"list"},...buttons))};
 const sheet=h("div",{class:"sheet",onclick:e=>{if(e.target===sheet)close()}},form);read();document.body.append(sheet)}
const islamDone=()=>ISLAM_ALL.filter(x=>S.islam?.[x.id]).length;
function islamView(body){add(body,h("div",{class:"head"},h("h1",{},"Islam lernen"),h("button",{class:"chip",onclick:()=>go("courses")},"Zurück")),
 h("p",{class:"rom",style:"text-align:left"},islamDone()+" von "+ISLAM_ALL.length+" Lektionen geschafft"),
 ...ISLAM.flatMap(([title,list])=>[h("h3",{},title),...list.map(x=>row(x.t,S.islam?.[x.id]?"Geschafft":"Lesen und Quiz · +10 Lern-XP",()=>openIslam(x),icon(S.islam?.[x.id]?"moon":"book",24)))]))}
const mergeIslam=merge;
merge=o=>{mergeIslam(o);if(o?.islam)S.islam={...o.islam,...S.islam}};
