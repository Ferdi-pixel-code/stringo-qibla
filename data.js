// Vokabeln: Reihenfolge entspricht DE. "Wort~Lautschrift"
const UNITS=[["Begrüßung","wave"],["Essen & Trinken","food"],["Familie","family"],["Zahlen","numbers"],["Tiere","paw"],["Unterwegs","train"]];
const DE=[
"Hallo,Danke,Bitte,Ja,Nein,Tschüss,Guten Morgen,Entschuldigung",
"Wasser,Brot,Apfel,Milch,Kaffee,Tee,Reis,Fisch",
"Mutter,Vater,Bruder,Schwester,Kind,Freund,Frau,Mann",
"eins,zwei,drei,vier,fünf,sechs,sieben,acht",
"Hund,Katze,Vogel,Pferd,Bär,Maus,Kuh,Elefant",
"Haus,Schule,Auto,Zug,Stadt,Buch,Straße,Hotel"].map(s=>s.split(","));
const DES=["Ich trinke Wasser","Ich esse einen Apfel","Das ist meine Mutter","Ich habe eine Katze","Wo ist die Schule","Ich liebe Kaffee"];
// Sätze: Wörter mit _ getrennt, Sätze mit |
const LANG={
tr:{n:"Türkisch",v:"tr-TR",w:[
"Merhaba,Teşekkürler,Lütfen,Evet,Hayır,Hoşça kal,Günaydın,Özür dilerim",
"su,ekmek,elma,süt,kahve,çay,pirinç,balık",
"anne,baba,erkek kardeş,kız kardeş,çocuk,arkadaş,kadın,adam",
"bir,iki,üç,dört,beş,altı,yedi,sekiz",
"köpek,kedi,kuş,at,ayı,fare,inek,fil",
"ev,okul,araba,tren,şehir,kitap,sokak,otel"],
s:"Ben_su_içiyorum|Ben_bir_elma_yiyorum|Bu_benim_annem|Benim_bir_kedim_var|Okul_nerede|Kahveyi_çok_seviyorum"},
en:{n:"Englisch",v:"en-GB",w:[
"Hello,Thank you,Please,Yes,No,Bye,Good morning,Sorry",
"water,bread,apple,milk,coffee,tea,rice,fish",
"mother,father,brother,sister,child,friend,woman,man",
"one,two,three,four,five,six,seven,eight",
"dog,cat,bird,horse,bear,mouse,cow,elephant",
"house,school,car,train,city,book,street,hotel"],
s:"I_drink_water|I_eat_an_apple|This_is_my_mother|I_have_a_cat|Where_is_the_school|I_love_coffee"},
es:{n:"Spanisch",v:"es-ES",w:[
"Hola,Gracias,Por favor,Sí,No,Adiós,Buenos días,Perdón",
"el agua,el pan,la manzana,la leche,el café,el té,el arroz,el pescado",
"la madre,el padre,el hermano,la hermana,el niño,el amigo,la mujer,el hombre",
"uno,dos,tres,cuatro,cinco,seis,siete,ocho",
"el perro,el gato,el pájaro,el caballo,el oso,el ratón,la vaca,el elefante",
"la casa,la escuela,el coche,el tren,la ciudad,el libro,la calle,el hotel"],
s:"Yo_bebo_agua|Yo_como_una_manzana|Esta_es_mi_madre|Yo_tengo_un_gato|Dónde_está_la_escuela|Me_encanta_el_café"},
ja:{n:"Japanisch",v:"ja-JP",w:[
"こんにちは~konnichiwa,ありがとう~arigatō,おねがいします~onegaishimasu,はい~hai,いいえ~iie,さようなら~sayōnara,おはよう~ohayō,すみません~sumimasen",
"水~mizu,パン~pan,りんご~ringo,牛乳~gyūnyū,コーヒー~kōhī,お茶~ocha,ご飯~gohan,魚~sakana",
"お母さん~okāsan,お父さん~otōsan,兄弟~kyōdai,姉妹~shimai,子供~kodomo,友達~tomodachi,女の人~onna no hito,男の人~otoko no hito",
"一~ichi,二~ni,三~san,四~yon,五~go,六~roku,七~nana,八~hachi",
"犬~inu,猫~neko,鳥~tori,馬~uma,熊~kuma,ねずみ~nezumi,牛~ushi,象~zō",
"家~ie,学校~gakkō,車~kuruma,電車~densha,町~machi,本~hon,道~michi,ホテル~hoteru"],
s:"私は_水を_飲みます|私は_りんごを_食べます|これは_私の_母です|私は_猫を_飼っています|学校は_どこ_ですか|私は_コーヒーが_大好きです"},
fr:{n:"Französisch",v:"fr-FR",w:[
"Salut,Merci,S'il vous plaît,Oui,Non,Au revoir,Bonjour,Pardon",
"l'eau,le pain,la pomme,le lait,le café,le thé,le riz,le poisson",
"la mère,le père,le frère,la sœur,l'enfant,l'ami,la femme,l'homme",
"un,deux,trois,quatre,cinq,six,sept,huit",
"le chien,le chat,l'oiseau,le cheval,l'ours,la souris,la vache,l'éléphant",
"la maison,l'école,la voiture,le train,la ville,le livre,la rue,l'hôtel"],
s:"Je_bois_de_l'eau|Je_mange_une_pomme|C'est_ma_mère|J'ai_un_chat|Où_est_l'école|J'adore_le_café"},
zh:{n:"Chinesisch",v:"zh-CN",w:[
"你好~nǐ hǎo,谢谢~xièxie,请~qǐng,是~shì,不~bù,再见~zàijiàn,早上好~zǎoshang hǎo,对不起~duìbuqǐ",
"水~shuǐ,面包~miànbāo,苹果~píngguǒ,牛奶~niúnǎi,咖啡~kāfēi,茶~chá,米饭~mǐfàn,鱼~yú",
"妈妈~māma,爸爸~bàba,兄弟~xiōngdì,姐妹~jiěmèi,孩子~háizi,朋友~péngyou,女人~nǚrén,男人~nánrén",
"一~yī,二~èr,三~sān,四~sì,五~wǔ,六~liù,七~qī,八~bā",
"狗~gǒu,猫~māo,鸟~niǎo,马~mǎ,熊~xióng,老鼠~lǎoshǔ,牛~niú,大象~dàxiàng",
"房子~fángzi,学校~xuéxiào,汽车~qìchē,火车~huǒchē,城市~chéngshì,书~shū,街道~jiēdào,酒店~jiǔdiàn"],
s:"我_喝_水|我_吃_一个_苹果|这是_我的_妈妈|我_有_一只_猫|学校_在_哪里|我_爱_咖啡"},
ko:{n:"Koreanisch",v:"ko-KR",w:[
"안녕하세요~annyeonghaseyo,감사합니다~gamsahamnida,부탁합니다~butakhamnida,네~ne,아니요~aniyo,안녕히 가세요~annyeonghi gaseyo,좋은 아침~joeun achim,죄송합니다~joesonghamnida",
"물~mul,빵~ppang,사과~sagwa,우유~uyu,커피~keopi,차~cha,밥~bap,생선~saengseon",
"어머니~eomeoni,아버지~abeoji,형제~hyeongje,자매~jamae,아이~ai,친구~chingu,여자~yeoja,남자~namja",
"하나~hana,둘~dul,셋~set,넷~net,다섯~daseot,여섯~yeoseot,일곱~ilgop,여덟~yeodeol",
"개~gae,고양이~goyangi,새~sae,말~mal,곰~gom,쥐~jwi,소~so,코끼리~kokkiri",
"집~jip,학교~hakgyo,자동차~jadongcha,기차~gicha,도시~dosi,책~chaek,길~gil,호텔~hotel"],
s:"저는_물을_마셔요|저는_사과를_먹어요|이분은_제_어머니예요|저는_고양이가_있어요|학교가_어디에_있어요|저는_커피를_정말_좋아해요"},
ar:{n:"Arabisch",v:"ar-SA",rtl:1,w:[
"مرحبا~marhaban,شكرا~shukran,من فضلك~min fadlik,نعم~na'am,لا~lā,مع السلامة~ma'a s-salāma,صباح الخير~sabāh al-khair,آسف~āsif",
"ماء~mā',خبز~khubz,تفاحة~tuffāha,حليب~halīb,قهوة~qahwa,شاي~shāy,أرز~aruzz,سمك~samak",
"أم~umm,أب~ab,أخ~akh,أخت~ukht,طفل~tifl,صديق~sadīq,امرأة~imra'a,رجل~rajul",
"واحد~wāhid,اثنان~ithnān,ثلاثة~thalātha,أربعة~arba'a,خمسة~khamsa,ستة~sitta,سبعة~sab'a,ثمانية~thamāniya",
"كلب~kalb,قطة~qitta,طائر~tā'ir,حصان~hisān,دب~dubb,فأر~fa'r,بقرة~baqara,فيل~fīl",
"بيت~bayt,مدرسة~madrasa,سيارة~sayyāra,قطار~qitār,مدينة~madīna,كتاب~kitāb,شارع~shāri',فندق~funduq"],
s:"أنا_أشرب_الماء|أنا_آكل_تفاحة|هذه_هي_أمي|عندي_قطة|أين_المدرسة|أنا_أحب_القهوة"},
ru:{n:"Russisch",v:"ru-RU",w:[
"Привет~privet,Спасибо~spasibo,Пожалуйста~pozhaluysta,Да~da,Нет~net,Пока~poka,Доброе утро~dobroye utro,Извините~izvinite",
"вода~voda,хлеб~khleb,яблоко~yabloko,молоко~moloko,кофе~kofe,чай~chay,рис~ris,рыба~ryba",
"мама~mama,папа~papa,брат~brat,сестра~sestra,ребёнок~rebyonok,друг~drug,женщина~zhenshchina,мужчина~muzhchina",
"один~odin,два~dva,три~tri,четыре~chetyre,пять~pyat',шесть~shest',семь~sem',восемь~vosem'",
"собака~sobaka,кошка~koshka,птица~ptitsa,лошадь~loshad',медведь~medved',мышь~mysh',корова~korova,слон~slon",
"дом~dom,школа~shkola,машина~mashina,поезд~poyezd,город~gorod,книга~kniga,улица~ulitsa,отель~otel'"],
s:"Я_пью_воду|Я_ем_яблоко|Это_моя_мама|У_меня_есть_кошка|Где_находится_школа|Я_люблю_кофе"},
pl:{n:"Polnisch",v:"pl-PL",w:[
"Cześć,Dziękuję,Proszę,Tak,Nie,Do widzenia,Dzień dobry,Przepraszam",
"woda,chleb,jabłko,mleko,kawa,herbata,ryż,ryba",
"matka,ojciec,brat,siostra,dziecko,przyjaciel,kobieta,mężczyzna",
"jeden,dwa,trzy,cztery,pięć,sześć,siedem,osiem",
"pies,kot,ptak,koń,niedźwiedź,mysz,krowa,słoń",
"dom,szkoła,samochód,pociąg,miasto,książka,ulica,hotel"],
s:"Ja_piję_wodę|Ja_jem_jabłko|To_jest_moja_mama|Mam_kota|Gdzie_jest_szkoła|Kocham_kawę"}
};
