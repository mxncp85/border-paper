// Border Paper — données du jeu (pays, règles, textes, personnages, fins)
window.BP = {
C: {
  SU:{n:"СССР",fr:"URSS",col:"#8e1f1f",cities:["Moscou","Leningrad","Kiev","Minsk","Novossibirsk"],fm:["Dmitri","Ivan","Sergueï","Alexeï","Nikolaï","Oleg","Boris","Pavel","Iouri"],ff:["Olga","Natalia","Irina","Svetlana","Tatiana","Ludmila","Galina"],ln:["Volkov","Petrov","Smirnov","Kozlov","Morozov","Popov","Lebedev","Orlov","Zaïtsev"],fem:l=>l+"a"},
  FI:{n:"SUOMI",fr:"Finlande",col:"#23457e",cities:["Helsinki","Turku","Oulu","Tampere"],fm:["Mikko","Jari","Pekka","Antti","Timo"],ff:["Aino","Liisa","Satu","Tuula"],ln:["Virtanen","Korhonen","Nieminen","Mäkinen","Laine"],fem:l=>l},
  PL:{n:"POLSKA",fr:"Pologne",col:"#6b1f3a",cities:["Varsovie","Cracovie","Gdańsk","Łódź"],fm:["Piotr","Tomasz","Krzysztof","Marek"],ff:["Anna","Katarzyna","Agnieszka","Ewa"],ln:["Nowak","Kowalski","Wiśniewski","Zieliński","Lewandowski"],fem:l=>l.endsWith("ski")?l.slice(0,-1)+"a":l},
  DD:{n:"DDR",fr:"RDA",col:"#2a4a33",cities:["Berlin-Est","Leipzig","Dresde","Rostock"],fm:["Klaus","Jürgen","Uwe","Dieter"],ff:["Petra","Sabine","Monika","Heike"],ln:["Müller","Schmidt","Schneider","Fischer","Weber"],fem:l=>l},
  MN:{n:"МОНГОЛ",fr:"Mongolie",col:"#1f5a5a",cities:["Oulan-Bator","Darkhan","Erdenet"],fm:["Ganbold","Bat-Erdene","Tömör","Sükhbaatar"],ff:["Oyuun","Saraa","Altantsetseg","Narantuya"],ln:["Batbayar","Dorj","Gantulga","Tserendorj"],fem:l=>l},
  CS:{n:"ČSSR",fr:"Tchécoslovaquie",col:"#2c2f5e",cities:["Prague","Brno","Bratislava","Ostrava"],fm:["Jan","Petr","Pavel","Tomáš"],ff:["Jana","Eva","Hana","Lenka"],ln:["Novák","Svoboda","Dvořák","Černý","Procházka"],fem:l=>l.endsWith("ý")?l.slice(0,-1)+"á":l.endsWith("a")?l.slice(0,-1)+"ová":l+"ová"}
},
VALID:["МИД · МОСКВА","МИД · ЛЕНИНГРАД","КОНСУЛ · КИЕВ"],
FAKE:["МЫД · МОСКВА","МИД · ЛЕНИНГРАТ","КОНСУЛ · КИЕФ","МИД · МИНСК","МИД · МОСКВЯ"],
PURP:["Tourisme","Visite familiale","Travail","Transit"],
DUR:{"Tourisme":"14 jours","Visite familiale":"30 jours","Travail":"1 an","Transit":"3 jours"},
DRS:["Dr Ivanova","Dr Haraldsen","Dr Kowal","Dr Brenner","Dr Sükh"],
EMPLOYERS:["Usine de tracteurs Kirov","Chantier naval de Leningrad","Kolkhoze « Octobre rouge »","Métro de Moscou","Combinat de Magnitogorsk"],
RANKS:["Attaché","Consul","Secrétaire d'ambassade","Conseiller commercial"],
CONTRA:["12 boîtes de caviar","48 jeans américains","un accordéon rempli de cigarettes","3 kg de vinyles occidentaux","des montres suisses cousues dans la doublure","une icône ancienne dans un double fond"],
CRIMES:["Contrebande de caviar","Espionnage","Vol d'un tracteur (entier)","Faux-monnayage","Trafic de jeans américains","Évasion de prison"],
SK:["#f1c9a5","#e3b086","#c98d5e","#a8714b","#f7dcc4"],
HC:["#2a1d14","#5a3a1e","#8a5a2b","#c9a24e","#d8d2c4","#151515","#9a3b1e"],
CO:["#3d4a5c","#5a3d2e","#2f4a3a","#5e5e5e","#4a2f4a","#7a2a2a","#2b2b3a"],
SC:["#a3262a","#2f5a8a","#8a6a1e","#3f6b2a","#6a2f6a"],

// d = jour d'apparition en campagne ; k = clé de règle
RULES:[
  {d:1,k:"pass",t:"Passeport valide (non expiré) obligatoire pour tous."},
  {d:1,k:"soviet",t:"Aujourd'hui : citoyens soviétiques (СССР) uniquement.",until:1},
  {d:2,k:"permit",t:"Étrangers : permis d'entrée obligatoire, non expiré, au même nom et même numéro que le passeport."},
  {d:3,k:"city",t:"La ville de délivrance du passeport doit appartenir au pays émetteur."},
  {d:3,k:"seals",t:"Le permis doit porter un sceau officiel valide (voir modèles)."},
  {d:4,k:"photo",t:"La photo du passeport doit correspondre au visage de l'entrant."},
  {d:5,k:"vax",t:"Tous : certificat de vaccination contre la polio de moins de 3 ans, au nom du porteur."},
  {d:6,k:"wanted",t:"Individus recherchés : ARRÊTER, quels que soient leurs papiers."},
  {d:6,k:"purpose",t:"Le motif annoncé à l'oral doit correspondre au motif du permis."},
  {d:7,k:"weight",t:"Étrangers : le poids mesuré doit correspondre au poids déclaré (±2 kg)."},
  {d:8,k:"search",t:"Poids non conforme : FOUILLER (F). Contrebande trouvée → ARRÊTER. Aucune arrestation pour contrebande sans fouille."},
  {d:9,k:"work",t:"Motif « Travail » : visa de travail obligatoire, au même nom, non expiré."},
  {d:10,k:"diplo",t:"Diplomates : un laissez-passer diplomatique valide dispense de permis et de vaccin. Le pays accréditant doit être celui du passeport."},
  {d:11,k:"idcard",t:"Citoyens soviétiques : carte d'identité intérieure obligatoire, au même nom et à la même ville que le passeport."},
  {d:12,k:"strict",t:"Inspection du ministère : aucune erreur tolérée, chaque erreur coûte 10 ₽."}
],

NEWS:{
  1:["Réouverture du poste n°7","Le ministère vous affecte au poste-frontière n°7. Aujourd'hui, seuls les citoyens soviétiques peuvent entrer. Vérifiez la validité des passeports.","Météo : neige. Demain : neige. Après-demain : on verra."],
  2:["Les visiteurs étrangers sont admis","À partir d'aujourd'hui, les étrangers munis d'un permis d'entrée en règle peuvent passer. Comparez le nom et le numéro avec le passeport.","Record : un kolkhoze de Toula récolte 4 tonnes de betteraves en une journée."],
  3:["Vague de faux documents","Des sceaux contrefaits et des passeports aux villes fantaisistes circulent. Vérifiez chaque sceau et chaque ville de délivrance.","Un homme interpellé à Brest avec un tampon sculpté dans une pomme de terre."],
  4:["Usurpations d'identité en hausse","Des voyageurs présentent les papiers d'autrui. Comparez la photo du passeport avec le visage au guichet.","Leipzig : un chat élu employé du mois au bureau des passeports."],
  5:["Épidémie de poliomyélite","Un certificat de vaccination de moins de trois ans est désormais exigé de tous les voyageurs, citoyens compris.","Le ministère de la Santé rappelle que le froid ne tue pas les microbes. Ni les fonctionnaires."],
  6:["Évasion : trois fugitifs en cavale","Trois individus dangereux tentent de franchir la frontière sous de faux noms. Fiez-vous aux visages et arrêtez-les. Écoutez aussi ce que disent les voyageurs.","Un tracteur porté disparu dans la région de Pskov. Toute information est bienvenue."],
  7:["Le caviar fuit le pays","Une balance est installée au guichet. Comparez le poids mesuré au poids déclaré sur le permis.","Des tracts signés « Рассвет » (L'Aube) ont été retrouvés à Vyborg. Le Comité enquête."],
  8:["La contrebande se cache dans les valises","Une fouille (touche F) est désormais possible. Si le poids ne correspond pas, fouillez : en cas de contrebande, arrêtez le voyageur. Aucune arrestation sans fouille.","Saisie record à Brest : 40 kg de caviar dissimulés dans un accordéon."],
  9:["Main-d'œuvre étrangère : nouveau visa","Les étrangers venant travailler doivent présenter un visa de travail à leur nom, en cours de validité.","L'usine de tracteurs de Leningrad recrute. Les tracteurs, eux, ne recrutent pas."],
  10:["Délégations diplomatiques en approche","Les diplomates munis d'un laissez-passer valide sont dispensés de permis et de vaccin. Vérifiez que le pays accréditant correspond au passeport.","Un attaché culturel bulgare offre des yaourts à tout le poste-frontière de Vyborg."],
  11:["Contrôle des citoyens","Les citoyens soviétiques doivent désormais présenter leur carte d'identité intérieure, au même nom et à la même ville que leur passeport.","Rappel : votre carte d'identité intérieure n'est pas un sous-verre."],
  12:["Inspection du ministère","Un inspecteur observe le poste toute la journée. Aucune erreur ne sera tolérée. Ce soir, le ministère rendra son verdict.","Le Comité rappelle que la vigilance est un devoir, et la discrétion une vertu."]
},

GREET:["Добрый день.","Voici mes papiers.","...","Faites vite, mon train part dans une heure.","Il fait un froid à geler les moustaches.","Bonjour camarade ! Belle casquette.","Six heures de queue. J'ai vu passer des saisons.","Mes papiers sont en règle. Enfin... je crois.","Vous souriez parfois ? Non ? D'accord.","Mon père est enterré de l'autre côté. Je vais sur sa tombe.","J'ai apporté des cornichons. Pour moi. Pas pour vous.","Je n'ai rien à déclarer, à part mon amour pour ce pays.","On m'a volé mon écharpe dans la file. C'est normal ?","Mes enfants m'attendent. Je ne les ai pas vus depuis l'été.","Bonjour. Je suis fatigué, je n'ai pas dormi depuis deux jours.","Vous êtes le même agent que la dernière fois ? Vous avez maigri."],
TALK:{
  "Tourisme":["Je veux voir la place Rouge, et le mausolée.","Des vacances ! On m'a dit que l'hiver ici est doux. Ha.","Je viens visiter les musées de Leningrad."],
  "Visite familiale":["Je rends visite à ma sœur.","Ma tante fait le meilleur bortsch du pays. Elle m'attend.","Mon frère se marie samedi."],
  "Travail":["J'ai un contrat à l'usine de tracteurs.","Les tracteurs ne vont pas se construire tout seuls.","Je suis ingénieur, on m'attend au chantier du barrage."],
  "Transit":["Je ne fais que passer, direction Vladivostok.","Je prends le Transsibérien ce soir, je ne reste pas.","Juste un changement de train, promis."]
},
TALK_SU:["Je rentre chez moi.","Retour à la maison, enfin.","Je reviens d'un congrès à Varsovie.","Je rentre de chez ma cousine, à Helsinki."],
TALK_DIPLO:["Mission diplomatique. Je suis attendu à l'ambassade.","Délégation commerciale. Je n'ai pas beaucoup de temps.","Je représente mon gouvernement. Et j'ai froid."],
REP:{ppExp:["Expiré ? Seulement de quelques jours...","Le temps passe si vite, camarade."],foreign1:["Mais... personne ne m'a prévenu !","Je reviendrai demain, alors."],noPm:["Un permis ? On ne m'a rien demandé au départ...","Je l'ai oublié dans le train. Je vous jure."],pmName:["Une faute de frappe de l'administration !","C'est l'orthographe de ma grand-mère."],pmNum:["Les chiffres, je les mélange toujours.","Ce n'est pas moi qui l'ai rempli !"],pmExp:["J'ai attendu si longtemps dans la file qu'il a expiré.","Ah. Je n'avais pas vu."],city:["C'est... une ville jumelée.","J'ai beaucoup déménagé."],seal:["Le tampon est officiel. Très officiel.","Ils ont changé de tampon la semaine dernière, non ?"],photo:["J'ai beaucoup changé. Le régime.","C'est une vieille photo..."],noVx:["Je ne suis jamais malade, regardez-moi !","Le dispensaire était fermé."],vxName:["Le médecin écrit comme un chat qui court.","C'est mon nom... enfin presque."],vxDate:["Trois ans déjà ? Vraiment ?","Je me sens encore très vacciné."],purpose:["J'ai dit ça ? Je voulais dire l'autre chose.","Les deux ! Je fais les deux."],weight:["C'est le déjeuner.","Ce sont mes os. Ils sont lourds."],noWv:["Mon patron devait l'envoyer...","Un visa ? Pour travailler ? Quelle idée."],wvName:["L'usine a mal recopié mon nom.","C'est un surnom, à l'usine."],wvExp:["Il expire ? Personne ne me l'a dit.","On devait me le renouveler..."],dpCountry:["L'accréditation a été faite... ailleurs. C'est compliqué.","Vous savez, la diplomatie, les frontières bougent."],dpName:["Mon secrétaire est nouveau.","C'est mon nom diplomatique."],noId:["Ma carte ? Elle est à la maison, sur la table.","On me l'a volée dans le train."],idName:["Le bureau de district fait toujours des fautes.","C'est mon nom d'avant le mariage."],idCity:["J'ai déménagé, la carte n'est pas à jour.","Les deux villes se ressemblent, non ?"],wanted:["Vous me confondez avec mon cousin.","... Je n'ai rien fait."]},
LEAVE:{accept:["Спасибо.","Merci, camarade !","Enfin...","Que la neige vous soit légère.","Je vous enverrai une carte postale."],refuse:["Mais... j'ai attendu six heures !","Je reviendrai. Avec de meilleurs papiers.","Vous n'avez pas de cœur.","...","Ma mère va être furieuse."],detain:["Lâchez-moi ! Je veux un avocat !","Vous faites une grave erreur.","Ce n'était pas moi, c'était le tracteur !"]},
QUIPS:["Votre chef a hoché la tête. C'est rare.","Le chauffage marche. Un peu.","Il neige encore. Évidemment.","Votre voisin a encore joué de l'accordéon toute la nuit.","Le thé de la cantine avait un goût de tampon encreur."],

FACES:{
  babushka:{skin:"#f1c9a5",hc:"#d8d2c4",coat:"#5a3d2e",sc:"#a3262a",hair:4,old:true,eye:0},
  grandpa:{skin:"#e3b086",hc:"#d8d2c4",coat:"#3d4a5c",sc:"#000000",hair:1,beard:true,old:true,gl:true,eye:1},
  kirill:{skin:"#e3b086",hc:"#151515",coat:"#2b2b3a",sc:"#000000",hair:0,gl:true,eye:0},
  pavel:{skin:"#f1c9a5",hc:"#8a5a2b",coat:"#5a3d2e",sc:"#000000",hair:3,beard:true,eye:1}
},

FAMILY:[{id:"mere",n:"Mère"},{id:"katia",n:"Katia, votre sœur"}],

ENDINGS:{
  debt:["Expulsé","Incapable de payer le loyer, vous êtes expulsé et relevé de vos fonctions. On vous a vu plus tard vendre des cornichons à la gare de Pskov."],
  arrested:["Arrêté par le Comité","Un matin, deux hommes en manteau gris vous attendent à la guérite. Les irrégularités étaient trop nombreuses. Le poste n°7 a un nouvel agent."],
  freedom:["De l'autre côté","À 23 h, la barrière se lève. Vous traversez la neige avec les vôtres, guidés par Рассвет. Derrière vous, le poste n°7 s'éteint. Devant vous, l'aube."],
  ambush:["L'embuscade","À 23 h, la barrière se lève… sur des projecteurs. Le Comité vous surveillait depuis des semaines. Рассвет est démantelé cette nuit-là, et vous avec."],
  hero:["Une nuit, une barrière","Vous ouvrez la barrière à 23 h et laissez passer quarante personnes dans la nuit. Puis vous la refermez, et reprenez votre poste le lendemain matin comme si de rien n'était. Personne ne saura jamais. Sauf eux."],
  comite:["Le bureau gris","Vous rejoignez le Comité. Un bureau chauffé, un salaire double, et des dossiers sur des gens comme vous. Les vôtres ne manqueront de rien. Vous dormez moins bien."],
  medal:["Ordre de la Vigilance","Le ministère salue un agent exemplaire. Vous êtes promu chef de poste. Votre portrait sera accroché à côté de l'extincteur."],
  kept:["Poste confirmé","Le ministère vous maintient au poste n°7. Quelques erreurs ont été remarquées, mais le thermos de la direction était plein ce jour-là."],
  siberia:["Muté en Sibérie","Trop d'erreurs. Vous êtes muté à un poste-frontière en Iakoutie, où il ne passe personne. Absolument personne."],
  endless:["Fin de service","Le règlement a fini par avoir raison de vous. Le ministère vous remercie pour vos loyaux services."]
}
};
