// Colegios, equipaciones, jugadores y patios. Nombres inventados.
const PIEL=['#ffd3b0','#f3b98d','#d99a68','#a9693e','#74452a'];
const PELO=['#2b1a14','#5a3320','#8f5a2c','#d9a441','#c2512a','#17151c'];
// jugador: [nombre, dorsal, piel, pelo(color), peinado, velocidad, tiro, técnica, defensa]  (1-10)
// peinados: 0 rapado 1 de punta 2 tazón 3 rizos 4 coleta 5 dos coletas 6 melena con cinta
const COLEGIOS=[
 {id:'ladrillo',nombre:'San Ladrillo',corto:'LAD',lema:'El patio de siempre',patio:'cemento',fuerza:4,
  c:{camisa:'#d9232e',raya:'#ffc62b',dibujo:'liso',manga:'#ffc62b',ribete:'#ffffff',pantalon:'#1d3c8f',media:'#d9232e',bota:'#23232e',portero:'#28b36a'},
  j:[['Nico',1,1,1,2,5,4,6,7],['Vera',4,0,2,4,6,5,6,8],['Yago',3,2,0,0,6,5,5,8],['Lola',7,1,4,5,8,6,8,5],['Samu',8,3,0,3,7,7,7,6],['Chispa',9,1,3,1,8,9,7,4]]},
 {id:'olivos',nombre:'Los Olivos',corto:'OLI',lema:'Polvo, sombra y toque',patio:'tierra',fuerza:3,
  c:{camisa:'#ffffff',raya:'#1c8a4b',dibujo:'rayas',manga:'#1c8a4b',ribete:'#ffffff',pantalon:'#ffffff',media:'#1c8a4b',bota:'#3a2b22',portero:'#ff8a1f'},
  j:[['Curro',1,1,0,1,5,4,5,7],['Triana',2,2,0,4,6,5,6,7],['Manu',5,1,2,0,5,6,5,8],['Rocío',10,2,1,6,7,7,8,5],['Paquito',6,1,3,2,7,5,7,6],['Lince',11,3,0,3,9,7,6,3]]},
 {id:'mar',nombre:'Mar Azul',corto:'MAR',lema:'Juegan con el viento a favor',patio:'azul',fuerza:4,
  c:{camisa:'#7fd0f5',raya:'#ffffff',dibujo:'banda',manga:'#7fd0f5',ribete:'#0d4f94',pantalon:'#0d4f94',media:'#ffffff',bota:'#ff6a3d',portero:'#ffd52e'},
  j:[['Ola',1,0,3,4,6,4,6,8],['Biel',3,1,2,1,6,6,6,7],['Noa',4,2,0,3,7,5,6,7],['Marina',8,1,1,5,8,6,8,5],['Pol',7,0,4,2,8,7,7,4],['Tiburón',9,3,5,0,7,9,7,5]]},
 {id:'azotea',nombre:'Las Azoteas',corto:'AZO',lema:'En la jaula no hay fuera',patio:'azotea',fuerza:3,
  c:{camisa:'#ff7a1c',raya:'#ff7a1c',dibujo:'liso',manga:'#1b2447',ribete:'#ffffff',pantalon:'#1b2447',media:'#ff7a1c',bota:'#f4f4f4',portero:'#b04be0'},
  j:[['Gato',1,2,5,1,7,4,6,7],['Alma',2,3,0,3,7,5,7,6],['Teo',5,0,3,2,5,6,5,7],['Kai',10,4,5,0,8,7,9,4],['Iria',7,1,4,6,7,6,8,5],['Ziggy',9,1,2,3,8,8,7,3]]},
 {id:'nevado',nombre:'Pico Nevado',corto:'NEV',lema:'Duros como el hielo',patio:'nieve',fuerza:2,
  c:{camisa:'#f4f8ff',raya:'#c9252f',dibujo:'banda',manga:'#f4f8ff',ribete:'#c9252f',pantalon:'#c9252f',media:'#f4f8ff',bota:'#39404f',portero:'#1fb5c9'},
  j:[['Bruno',1,0,3,2,4,4,5,8],['Greta',4,0,3,5,5,6,5,8],['Oso',3,1,1,0,4,7,4,9],['Lucas',6,0,2,1,6,6,6,6],['Alba',7,1,3,4,7,6,6,5],['Copo',9,0,3,6,7,8,6,4]]},
 {id:'huerta',nombre:'La Huerta',corto:'HUE',lema:'Césped de verdad, balones con barro',patio:'cesped',fuerza:2,
  c:{camisa:'#ffd42a',raya:'#ffd42a',dibujo:'liso',manga:'#2d8f3d',ribete:'#2d8f3d',pantalon:'#2d8f3d',media:'#ffd42a',bota:'#4a2c1c',portero:'#e8433a'},
  j:[['Tomate',1,1,4,3,5,4,5,7],['Olga',2,1,1,6,6,5,6,6],['Nabo',5,0,3,0,5,5,5,8],['Pipa',8,2,0,5,7,6,7,5],['Hugo',7,1,2,1,7,6,6,5],['Calabaza',9,3,0,2,6,8,6,5]]},
 {id:'alegre',nombre:'Vista Alegre',corto:'ALE',lema:'Las mejores puestas de sol',patio:'artificial',fuerza:4,
  c:{camisa:'#6b34b8',raya:'#f2ecff',dibujo:'rayas',manga:'#6b34b8',ribete:'#f2ecff',pantalon:'#f2ecff',media:'#6b34b8',bota:'#22d3c0',portero:'#a4e02c'},
  j:[['Sol',1,2,2,4,6,4,7,8],['Max',4,1,0,1,6,6,6,8],['Inés',3,0,4,2,7,5,7,7],['Dani',10,3,5,3,7,8,9,5],['Cleo',7,4,5,5,9,6,8,4],['Rayo',11,1,3,0,9,8,7,3]]},
 {id:'granvia',nombre:'Gran Vía',corto:'VIA',lema:'Nadie les ha ganado de noche',patio:'asfalto',fuerza:5,
  c:{camisa:'#1c1c26',raya:'#ff3d8b',dibujo:'banda',manga:'#1c1c26',ribete:'#ff3d8b',pantalon:'#1c1c26',media:'#ff3d8b',bota:'#ffffff',portero:'#f5f5f5'},
  j:[['Muro',1,4,5,0,7,5,7,9],['Carla',2,1,0,4,7,6,8,9],['Tito',5,2,5,3,7,7,7,9],['Neón',10,0,4,1,9,8,9,6],['Zoe',7,3,0,6,9,8,9,5],['Relámpago',9,4,5,3,10,10,8,4]]},
];
const PATIOS={ // friccion: frenada del balón rodando; bote: rebote
 cemento:{nombre:'Patio de cemento',detalle:'Bote vivo y balón rápido',suelo:0,fr:1.9,bote:.70,corre:1,fachada:'f_ladrillo',luz:[1,1,1],cielo:'#a9d4ee',arboles:['arbol'],cosas:['mochila0','mochila1','mochila2','mochila3','banco','fuente','papelera','caja'],polvo:'#cfc6b6'},
 tierra:{nombre:'Patio de tierra',detalle:'Bote raro y polvareda',suelo:1,fr:2.9,bote:.52,corre:.97,fachada:'f_cal',luz:[1.04,1,.93],cielo:'#bfe0ee',arboles:['olivo'],cosas:['mochila0','mochila2','banco','fuente','maceta','caja'],polvo:'#d9a56a'},
 azul:{nombre:'Pista junto al mar',detalle:'Lisa como un plato: vuela',suelo:2,fr:1.5,bote:.74,corre:1.02,fachada:'f_mar',luz:[1.03,1.03,1.03],cielo:'#8fdcf5',arboles:['palmera'],cosas:['sombrilla','mochila1','banco','papelera','mochila3','caja'],polvo:'#ffffff'},
 azotea:{nombre:'Jaula de la azotea',detalle:'Rebota en la valla, no hay fuera',suelo:3,fr:2.0,bote:.72,corre:1,jaula:true,fachada:null,luz:[1.03,1,.97],cielo:'#ffd9b0',arboles:[],cosas:['mochila0','mochila1','caja','maceta','papelera'],polvo:'#e9c3a8'},
 nieve:{nombre:'Patio nevado',detalle:'Resbala y el balón se frena',suelo:4,fr:3.6,bote:.42,corre:.95,resbala:.45,fachada:'f_nieve',luz:[.97,1.0,1.07],cielo:'#dcecf8',arboles:['pino'],cosas:['muneco','mochila0','mochila1','banco','muneco'],polvo:'#ffffff',nieva:true},
 cesped:{nombre:'Prado de la huerta',detalle:'Césped natural, balón pesado',suelo:5,fr:3.2,bote:.55,corre:1,fachada:'f_cal',luz:[1,1.02,.96],cielo:'#b5e2f2',arboles:['arbol','arbusto'],cosas:['maceta','arbusto','banco','caja','mochila2','maceta'],polvo:'#9cc76a'},
 artificial:{nombre:'Césped del atardecer',detalle:'Bote justo y pase fino',suelo:6,fr:2.4,bote:.62,corre:1.02,fachada:'f_ladrillo',luz:[1.12,.95,.80],cielo:'#ffb98a',arboles:['arbol'],cosas:['banco','mochila3','mochila1','cono','caja','papelera'],polvo:'#8fbf62'},
 asfalto:{nombre:'La pista de noche',detalle:'Focos, grafitis y mucha prisa',suelo:7,fr:1.8,bote:.70,corre:1.02,fachada:'f_ciudad',luz:[.80,.82,1.04],cielo:'#1d2140',arboles:['farola'],cosas:['banco','mochila3','papelera','mochila0','cono','caja'],polvo:'#8f8fa5',noche:true},
};
// vel: velocidad · reac: segundos en reaccionar · error: puntería (más es peor) · robo: acierto al meter el pie
// respiro: segundos que te dejan al recibir · hueco: metros que guardan mientras esperan · calma: espera tras fallar una entrada
// corta: margen con el que van a por tus pases · marca: lo pegados que marcan · pase: lentitud de sus pases · tira: ganas de chutar
// ayuda: empujón a tu equipo (portero, robos y puntería), de 0 a 1
const NIVELES=[
 {id:0,nombre:'Muy fácil',detalle:'Para aprender: te dejan mucho sitio y casi no te quitan el balón',vel:.72,reac:.75,error:2.9,robo:.15,portero:.34,decide:.95,respiro:2.6,hueco:3.0,calma:2.4,corta:-.35,marca:.05,pase:1.45,tira:.35,ayuda:1},
 {id:1,nombre:'Fácil',detalle:'Esperan antes de entrar y el portero se despista',vel:.79,reac:.55,error:2.3,robo:.32,portero:.44,decide:.75,respiro:1.9,hueco:2.5,calma:1.8,corta:-.22,marca:.15,pase:1.3,tira:.5,ayuda:.7},
 {id:2,nombre:'Normal',detalle:'Saben colocarse, pero te dejan pensar',vel:0.83,reac:0.45,error:1.88,robo:0.44,portero:0.51,decide:0.59,respiro:1.6,hueco:2.2,calma:1.4,corta:-0.16,marca:0.24,pase:1.2,tira:0.64,ayuda:0.55},
 {id:3,nombre:'Difícil',detalle:'Aprietan pronto y marcan de cerca',vel:0.845,reac:0.38,error:1.78,robo:0.49,portero:0.54,decide:0.55,respiro:1.3,hueco:2.0,calma:1.2,corta:-0.1,marca:0.3,pase:1.1,tira:0.68,ayuda:0.48},
 {id:4,nombre:'Leyenda',detalle:'Los mayores de sexto: ni un respiro',vel:0.885,reac:0.28,error:1.4,robo:0.66,portero:0.64,decide:0.45,respiro:0.9,hueco:1.7,calma:0.9,corta:0,marca:0.42,pase:1,tira:0.8,ayuda:0.3},
];
const VERSION='1.0'; // súbela con cada cambio publicado y apúntalo en CAMBIOS.md
if(typeof module!=='undefined')module.exports={VERSION,COLEGIOS,PATIOS,NIVELES,PIEL,PELO};
