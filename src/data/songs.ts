import type { GalaSong, OrnamentKind, PodiumEntry, SongAccent } from '../types/gala';

/**
 * ============================================================================
 *  OPERACIÓN TEMAZO: EDICIÓN NAVIDAD — CATÁLOGO DE 13 TEMAZOS (SUNO AI)
 * ============================================================================
 *  Guía rápida para editar antes del directo de ImArixu:
 *   1. Cambia `titulo`, `autor`, `genero`, `estiloNavideno` y `pista`.
 *   2. Coloca tus audios en `public/assets/musica/cancion-01.mp3` .. `cancion-13.mp3`.
 *   3. Coloca tus portadas en `public/assets/imagen/cover-01.svg` (o `.png`/`.jpg`/`.webp`).
 *   4. Pega la letra completa en `letra` (se mantiene oculta hasta abrir el modal).
 * ============================================================================
 */

const ACCENT_CYCLE: readonly SongAccent[] = [
  'sapphire',
  'crimson',
  'teal',
  'amethyst',
  'copper',
  'frost',
  'emerald',
  'magenta',
  'cobalt',
  'indigo',
  'gold',
  'rose',
  'plum',
  'coral',
  'mint',
  'bronze',
];
const ORNAMENT_CYCLE: readonly OrnamentKind[] = [
  'star',
  'bauble',
  'snowflake',
  'bell',
  'wreath',
  'gift',
];

interface RawSongSeed {
  numero: number;
  titulo: string;
  autor: string;
  caratula?: string;
  genero: string;
  estiloNavideno: string;
  pista: string;
  letra: string;
  sunoUrl?: string;
}

const RAW_SONGS: readonly RawSongSeed[] = [
  {
    numero: 1,
    titulo: 'Rumbita de Navidad',
    autor: '@Adri_Sandok',
    caratula: './assets/imagen/cover-01.webp',
    genero: 'Rumba Navideña · MakebestMusic',
    estiloNavideno: 'Rumba Festiva',
    pista: 'Palmas, ritmo navideño y espíritu festivo de Adri_Sandok para encender la gala.',
    letra: `Llegó el Adri de Benissa a manquear
y Arixu siempre en partida le tiene que salvar.
Con una racha de 69 confirmo mi fidelidad al canal,
y para celebrar mis tres meses por aquí, un TIER 3 no está nada mal.

Quien me iba a decir a mi que un video de Instagram me iba a hacer conocer esta gran comunidad,
Arixu se lo curra cada día para que todos puedan disfrutar.
Noviembre fue marcado por el token,
horas y horas abriendo cofres para conseguir una skin GOLDEN.

Pero por fin llegó la navidad y Arixu en su comunidad no para de regalar,
skins, pavos, VIPS y mucho más.
Mucho trabajo detrás de los directos, que si ves su videos sabréis apreciar;
Trucos, tienda, logros y momentos para recordar.

Pero todo esto solo acaba de empezar,
el 2027 te va a dar mucho más, ya verás, lo conseguirás.
No hay que olvidarse de los moderadores, que si te pasas de la raya te regalan un BAN;
Christian por bits hace que Arixu se ponga un disfraz y Piyu la hace hablar en catalán.

Y para cerrar no olvidéis poner en vuestra tienda de Fornai,
código Arixu para poder apoyar.`,
  },
  {
    numero: 2,
    titulo: 'FELIZ NAVIDAD!!!',
    autor: '@Raquelvete',
    caratula: './assets/imagen/cover-02.webp',
    genero: 'Temazo Navideño · SUNO AI',
    estiloNavideno: 'Arixu Christmas Party',
    pista: 'Fiesta navideña en directo para jugar, cantar y celebrar con toda la comunidad.',
    letra: `Se encienden las luces, comienza la función,
Arixu ha llegado, prepara el corazón.
Fuera cae la nieve, dentro hay diversión,
¡Feliz Navidad para toda la población!

Xeno, el más icónico, Laura y Lucía,
Marta, Palau y Ferdinan, ¡qué alegría!
Jaratos, Sito, Daniela y Chookity,
Piyuyin, el sexy, ¡que se venga por aquí!

Erick con sus doscientas subs nos hizo flipar,
Noopo, Neus y Rubén, ¡los mods a controlar!
Y Rubén se lo curra, eso hay que reconocer,
¡Este chat es una locura, qué bonito es!

¡Feliz Navidad, Feliz Navidad!
Arixu y su chat, vamos a celebrar.
Luces de colores, fiesta sin final,
¡Que viva la magia de esta Navidad!

¡Feliz Navidad, Feliz Navidad!
Que todo el mundo empiece a bailar.
Arixu está en directo, qué felicidad,
¡Feliz Navidad una vez más!

Llegó diciembre, se viene la diversión,
Sube ese volumen, que comienza la canción.
Entre risas y locuras, nadie quiere desconectar,
¡Que esta Navidad no se pueda olvidar!

El veintiocho de diciembre algo especial llegará,
¡Cumplo trece añitos, qué felicidad!
Gracias por acogerme y hacerme sentir bien,
Aunque sea una pesada, ¡os quiero un montón también!

¡FELIZ NAVIDAD! ¡FELIZ NAVIDAD!
Que se escuche fuerte por toda la ciudad.
Arixu está en directo, comienza la fiesta,
¡Y esta Navidad nadie se queda fuera!

¡FELIZ NAVIDAD! ¡FELIZ NAVIDAD!
El chat entero lo vuelve a gritar.
¡Que nieve, que brille, que suene el tambor!
¡Feliz Navidad con todo el corazón!

¡Feliz Navidad!
¡Y el 28 de diciembre, cumpleaños!
¡Nos vemos en directo! 🎄`,
  },
  {
    numero: 3,
    titulo: 'Una Navidad con Arixu',
    autor: '@Bailen82',
    caratula: './assets/imagen/cover-03.webp',
    genero: 'Flamenco-Pop Navideño · SUNO AI',
    estiloNavideno: 'Navidad en Directo',
    pista: 'Guitarra, setup navideño y una noche especial celebrando la Navidad junto a ImArixu.',
    letra: `Diecinueve meses ya,
entre tardes de directo... y aquel noviembre sin dormir.
¡Navidad con Arixu!

Cuando cae la tarde se enciende el directo,
entre risas, chat y buen efecto.
Desde un pueblo de Alicante llega el compás,
diecinueve meses y queremos más.

Tardes de turrón, de calma y de juego,
donde en las redes se apaga el fuego.
Pero aquel noviembre cambió el reloj,
con One Piece en el mapa no hubo adiós.

Suenan campanas entre arbustos y nieve,
este flamenco-pop nadie lo mueve.
En noviembre entero hasta la madrugada,
peleando el token sin perder la mirada.
¡Feliz Navidad, Arixu, no hay mal que dure!
Sea cual sea el rumbo, el próximo nos lo asegure.

Con el café ya frío a las tantas,
la tormenta aprieta pero tú aguantas.
Andalucía y Alicante en el mismo plan,
diecinueve meses de amistad, risa y afán.
Se escapó el tesoro cuando acabó el mes,
pero el cariño sigue firme otra vez.

Que vuelva la calma al barco,
que suene el brindis final,
ese token pendiente... ¡ya volverá!

Suenan campanas entre arbustos y nieve,
este flamenco-pop nadie lo mueve.
En noviembre entero hasta la madrugada,
peleando el token sin perder la mirada.
¡Feliz Navidad, Arixu, no hay mal que dure!
Sea cual sea el rumbo, el próximo nos lo asegure.

Diecinueve meses y lo que nos queda...
¡Felices fiestas, Arixu, esta se queda!`,
  },
  {
    numero: 4,
    titulo: 'Qué bonita es la Navidad',
    autor: '@Piyuyin',
    caratula: './assets/imagen/cover-04.jpeg',
    genero: 'Temazo Navideño · SUNO AI',
    estiloNavideno: 'Navidad Boricua',
    pista: 'Cuatro, güiro, maracas y alegría navideña celebrando unidos con Arixu y su corillo.',
    letra: `Ya llegó la Navidad,
tiempo de amor y alegría,
de compartir la amistad
y agradecer cada día.

Hay luces en las ventanas,
hay esperanza en el hogar,
y aunque nos separen millas,
la amistad nos vuelve a juntar.

No hacen falta grandes cosas,
ni regalos de valor,
basta una sonrisa sincera
y compartir el corazón.

Arixu desde su stream,
nos reúne con emoción,
Piyuyin trae su alegría,
y Rubencillo su canción.

Nupo, Laura y Xeno también,
son parte de esta amistad,
Y juntos en el chat esta Navidad,
es tiempo de celebrar.

¡Qué bonita es la Navidad!
Cuando compartimos la vida,
cuando reina la amistad
y ninguna puerta está cerrada.

Que nunca falte la ilusión,
que siempre sobre alegría,
¡porque el mejor regalo es
tener amigos cada día!

Que viva la paz, que viva el amor,
que nunca se apague esta unión.
¡Feliz Navidad, familia querida,
que Dios bendiga sus vidas!`,
  },
  {
    numero: 5,
    titulo: 'Arixu trae lo mejor',
    autor: '@Jaratos',
    caratula: './assets/imagen/cover-05.webp',
    genero: 'EDM Rock Navideño · SUNO AI',
    estiloNavideno: 'Himno de Adviento',
    pista: 'Sintetizadores épicos, guitarras potentes y un drop festivo celebrando las sorpresas del calendario.',
    letra: `Esta Navidad viene con calidad,
porque Arixu cada día
nos sorprende en cantidad.

Los xulitos esperando,
pacientes y emocionados,
por saber qué toca hoy
en el calendario.

Todo el mundo quiere saberlo,
sin misterio y con denuedo,
porque Arixu siempre trae lo mejor.

Arixu siempre trae lo mejor.
¡Arixu!
Arixu siempre trae lo mejor.

Viene el 27 con sorpresas
y se siente que trae cosas
nuevas y grandiosas
para la comunidad xulita.

Todo el mundo quiere saberlo,
sin misterio y con denuedo,
porque Arixu siempre trae lo mejor.

Arixu siempre trae lo mejor.
Arixu siempre trae lo mejor.`,
  },
  {
    numero: 6,
    titulo: 'Ticket Pirata',
    autor: '@LivingBenidorm',
    caratula: './assets/imagen/cover-06.webp',
    genero: 'Temazo Navideño · SUNO AI',
    estiloNavideno: 'Victoria Navideña',
    pista: 'Cofres dorados, autobús de batalla bajo la nieve y el codiciado Ticket Pirata.',
    letra: `Jo, jo, jo, que empieza la Navidad,
prepara los mandos, que vamos a aterrizar.
Las luces brillan, se escucha una explosión,
Imarixu está en Twitch, comienza la diversión.

En la isla ya ha nevado,
el autobús va cargado.
Las chicas están al salto,
hoy nadie se queda abajo.
Con los squads preparados,
los enemigos asustados;
entre risas y disparos,
los pavos van volando.

Suena una campana,
la tormenta se aproxima,
pero nadie se preocupa,
que aquí manda Imarixu arriba.`,
  },
  {
    numero: 7,
    titulo: 'Navidad con Arixu',
    autor: '@SitoGamingz',
    caratula: './assets/imagen/cover-07.webp',
    genero: 'Temazo Navideño · SUNO AI',
    estiloNavideno: 'Directo bajo la Aurora',
    pista: 'Aurora boreal, código Arixu, regalos y hasta Papá Noel echando partida con el chat.',
    letra: `¡Que suenen las campanas!
¡Que se encienda el ordenador!
Que esta Navidad ha llegado...
¡Y Ari está en directo!

Ya se encienden las luces,
la nieve empieza a caer,
los Arixulitos se reúnen,
que hoy tenemos que volver.

Ari prepara la partida,
Papá Noel quiere jugar,
ha cambiado los renos por un loot
y no para de aterrizar.

Y en el chat ya se respira
esa magia tan especial,
entre risas y partidas,
¡hoy toca celebrar!

¡Es Navidad con Arixu!
Que se escuche nuestra voz,
los Arixulitos unidos,
compartiendo la ilusión.

¡Es Navidad con Arixu!
Que no pare la diversión,
entre Fortnite, risas y regalos,
¡Ari nos alegra el corazón!

Papá Noel viene de camino,
con regalos en el camión,
pero Ari le ha dicho:
«¡Primero échate una squad conmigo, campeón!».

Los elfos están en el chat,
los renos quieren jugar,
y si nos quedamos sin victorias,
¡otra partida y a empezar!

Que hoy no importan las derrotas,
ni quién consiga ganar,
lo importante es estar juntos
y esta noche disfrutar.

¡Es Navidad con Arixu!
Que se escuche nuestra voz,
los Arixulitos unidos,
compartiendo la ilusión.
¡Es Navidad con Arixu!
Que no pare la diversión,
entre Fortnite, risas y regalos,
¡Ari nos alegra el corazón!

Y aunque pase cada año,
hay algo que sigue igual,
una comunidad preciosa
que se vuelve a encontrar.
Por cada risa compartida,
por cada momento especial,
gracias, Ari, por reunirnos,
¡esta Navidad es especial!

¡Es Navidad con Arixu!
Que retumbe el corazón,
que lo escuchen desde Twitch
hasta el mismísimo Polo Norte hoy.
¡Es Navidad con Arixu!
¡Arixulitos, a cantar!
Con el código ARIXU,
¡esta fiesta va a empezar!

¡Feliz Navidad, Arixulitos!
Un abrazo enorme para Ari...
Y recordad:
¡En esta Navidad nadie se queda sin su squad!`,
  },
  {
    numero: 8,
    titulo: 'Arixu comienza la aventura',
    autor: '@Jelpro24',
    caratula: './assets/imagen/cover-08.webp',
    genero: 'Temazo Navideño · SUNO AI',
    estiloNavideno: 'Aventura Navideña',
    pista: 'Bastón de caramelo, aldea nevada, trineo bajo la luna llena y una nueva aventura navideña junto a Arixu.',
    letra: `¡Ey, ey!
Sube el volumen, empieza la acción,
Arixu está en directo, ¡prepárate, campeón!
Las luces se encienden, comienza el show,
¡Bienvenidos todos al canal de Arixu!

Enciende la pantalla, conecta el ordenador,
hoy toca un directo cargado de emoción.
Fortnite, GTA, carreras sin final,
cada nuevo directo es algo espectacular.

Entre risas y partidas, nadie quiere parar,
la comunidad de Arixu siempre vuelve a conectar.
No importa si ganamos o nos toca perder,
lo importante es disfrutar y pasarlo de diez.

Que se escuchen los mensajes,
que retumbe el chat entero,
cuando Arixu está jugando,
¡se conecta el mundo entero!

¡Arixu, Arixu, comienza la diversión!
Cada directo es una nueva misión.
Con toda la comunidad vamos a despegar,
¡en el canal de Arixu nadie quiere parar!

¡Arixu, Arixu, enciende la emoción!
Somos un equipo, una misma conexión.
Desde el primer minuto hasta el final,
¡Arixu en Twitch es algo espectacular!

Nuevos retos nos esperan, nuevas metas que alcanzar,
cada día una aventura que queremos recordar.
El chat está encendido, los seguidores también,
siempre hay algo que nos sorprende.

¡Dale al follow, ven a disfrutar!
Que esta aventura acaba de empezar.
Prepara los mandos, comienza el festival,
¡la comunidad de Arixu es fenomenal!

¡Arixu, Arixu, comienza la diversión!
Cada directo es una nueva misión.
Que se escuche por todas partes,
¡Arixu ha llegado para quedarse!

¡Nos vemos en el próximo directo!
¡Esto es Arixu!`,
  },
  {
    numero: 9,
    titulo: 'Bendita mi Navidad',
    autor: '@Kirkified',
    caratula: './assets/imagen/cover-09.webp',
    genero: 'Villancico Flamenco · SUNO AI',
    estiloNavideno: 'Patio y Compás',
    pista: 'Guitarra, cajón, panderetas y palmas en un patio iluminado celebrando una Nochebuena en familia.',
    letra: `¡Ay, qué bonita está la noche,
ay, qué bonito es celebrar!
(Qué bonito es celebrar)
Cuando se juntan los corazones
para cantarle a la Navidad.

En mi casa hay una estrella
que no se apaga jamás,
es la luz de los que quiero,
mi familia y mi hogar.
Que repiquen las campanas,
que se escuche por el cielo,
que hoy no existen las distancias
si nos une el mismo sueño.

¡Ay, Navidad, Navidad,
qué bonito es compartir!
El amor sobre la mesa
y mil motivos pa' vivir.
Que suenen los panderos,
que no pare la alegría,
el mejor regalo del mundo
es tenernos todavía.

Una guitarra está sonando,
mi gente empieza a cantar,
y hasta las penas se marchan
cuando llega Navidad.
Que ningún niño esté solo,
que haya pan en cada hogar,
que donde falte una sonrisa
la podamos regalar.

¡Ay, Navidad, Navidad,
qué bonito es compartir!
El amor sobre la mesa
y mil motivos pa' vivir.
Que suenen los panderos,
que repiquen de alegría,
que viva toda mi gente
y bendita Navidad.

¡Qué bonita es mi Navidad!
¡Ay, ay, ay, ay!
Que nunca falte la felicidad.`,
  },
  {
    numero: 10,
    titulo: 'En el portal de Arixu',
    autor: '@Ferdinang',
    caratula: './assets/imagen/cover-10.webp',
    genero: 'Villancico Tradicional · SUNO AI',
    estiloNavideno: 'Belén Gamer',
    pista: 'Un portal de Belén con mandos de Twitch, mods angelicales, Fortnite, GTA VI y Arixu bajo la estrella.',
    letra: `En el canal ha nacido
una niña de ilusión,
Arixu, la niña del directo,
¡qué bonita es su emoción!
GTA VI y Fortnite,
José y María en su portal.

¡Arixu, Arixu, qué linda Navidad!
¡Arixu, Arixu, vamos a cantar!
Con cascabeles y zambomba,
¡Arixu, Arixu, Feliz Navidad!

Como ángeles de la guarda,
Neus, Noopo, Rubencillo y Nekrun
cuidan el chat con su ban
y su bondad, uno a uno.

Por el camino de estrellas
vienen Dani, Christian y Abito,
tres Reyes de Oriente
con regalos para la pequeñina.

¡Arixu, Arixu, qué linda Navidad!
¡Arixu, Arixu, vamos a cantar!
Con cascabeles y zambomba,
¡Arixu, Arixu, Feliz Navidad!

La plebe, como los peces,
beben y beben en el río.
Piyu y Xeno, buey y mula,
calentitos junto a ella,
y Ferdinang, el pastorcico,
con sus VIPs corderitos.

¡Arixu, Arixu, qué linda Navidad!
¡Arixu, Arixu, vamos a cantar!
Con cascabeles y zambomba,
¡Arixu, Arixu, Feliz Navidad!

¡Feliz Navidad!
¡Feliz Navidad!
¡Feliz Navidad!
¡Feliz Navidad!`,
  },
  {
    numero: 11,
    titulo: 'El villancico de Arixu',
    autor: '@Neus',
    caratula: './assets/imagen/cover-11.png',
    genero: 'Temazo Navideño · SUNO AI',
    estiloNavideno: 'Directo Navideño',
    pista: 'Setup navideño con gorro de Papá Noel, jersey de reno, árbol iluminado y código Arixu listo para el directo.',
    letra: `Din, don, dan, ya llegó Navidad,
las luces se encienden, comienza a sonar.
Prepara el chat, que empieza la función,
¡Arixu está en directo, que suba la emoción!

Ya llegó diciembre, qué felicidad,
Arixu nos reúne una tarde más.
Con risas y partidas, empieza el festival,
en este rinconcito no hay nadie igual.
La pantalla se ilumina, se escucha una canción,
el chat está preparado, comienza la diversión.
Que suenen las campanas, que retumbe el salón,
¡hoy baila toda Twitch al ritmo de esta canción!

Laura en TikTok tiene ideas sin final,
con sus grandes ocurrencias hace al canal especial.
Noopo está pendiente, siempre atento al chat,
las veinticuatro horas, ¡no se le escapa na'!
Rubén con sus webs demuestra su talento,
y Neus siempre está dispuesta en cualquier momento.
Cuatro grandes compañeros, cada uno con su don,
que ayudan a que brille esta gran transmisión.

Ay, Arixu, Arixu, reina del canal,
esta Navidad contigo es mucho más especial.
Ay, Arixu, Arixu, vamos a bailar,
que toda tu familia te viene a acompañar.
Din, don, dan, que suene el tambor,
que en este canal sobra el buen humor.
Din, don, dan, que empiece el fiestón,
¡Arixu es el regalo de esta celebración!

Los VIP con sus coronas vienen a desfilar,
y los que piden su VIP no paran de insistir.
Los spammers con sus emotes no dejan de escribir,
¡hay tanto movimiento que no se puede ni leer allí!

Súbelo, súbelo, que empiece el meneo,
que hasta Papá Noel quiere entrar al sorteo.
Muévelo, muévelo, que suene el bajo,
¡que en el canal de Arixu nadie se queda abajo!

Ay, Arixu, Arixu, reina del canal,
que nunca se termine esta amistad tan especial.
Entre risas y locuras, partidas y emoción,
¡nos has regalado una segunda familia y un montón de ilusión!

Din, don, dan, ya se acaba la canción,
pero mañana por la tarde vuelve a abrirse la emisión.
Que venga Papá Noel, que venga Navidad...
¡QUE EN EL CANAL DE ARIXU HAY FIESTA HASTA EL FINAL! 🎅🎄❤`,
  },
  {
    numero: 12,
    titulo: 'La magia vuelve en Navidad con Ari',
    autor: '@Jesulito',
    caratula: './assets/imagen/cover-12.webp',
    genero: 'Pop Navideño · SUNO AI',
    estiloNavideno: 'Magia Invernal',
    pista: 'Pueblo nevado iluminado bajo un cielo estrellado con campanas doradas deseando una feliz Navidad a Ari.',
    letra: `Esta noche brilla algo especial,
las estrellas anuncian Navidad,
y entre tantos deseos por cumplir,
hay uno que lleva tu nombre, Ari.

Se encienden las luces de la ciudad,
las calles se llenan de felicidad,
hay miles de sueños por despertar,
y personas que nunca debemos olvidar.

Que la vida te regale ilusión,
que nunca se apague tu corazón,
que encuentres motivos para sonreír,
y mil momentos bonitos por vivir.

Y aunque el tiempo siga su camino,
hay personas que iluminan el destino,
y hoy quiero que puedas escuchar
lo especial que eres en Navidad.

¡Ari, feliz Navidad!
Que nunca te falte felicidad,
que todos tus sueños puedan florecer,
y que tengas mil razones para creer.

¡Ari, que brille tu luz!
Que la vida te regale salud,
porque hay personas que hacen magia al pasar,
y tú eres una de ellas esta Navidad.

Que lleguen abrazos sinceros,
que se cumplan tus sueños enteros,
que cada mañana te traiga emoción,
y que nunca te falte cariño y amor.

No hacen falta regalos de oro,
ni grandes tesoros para celebrar,
porque lo más bonito de estas fechas
son las personas que nos hacen soñar.`,
  },
  {
    numero: 13,
    titulo: 'Mazapán y Ban',
    autor: '@Rubenillo',
    caratula: './assets/imagen/cover-13.png',
    genero: 'Temazo Navideño · SUNO AI',
    estiloNavideno: 'Gran Cierre de la Gala',
    pista: 'Mazapanes, turrón y caos navideño en el chat para cerrar la gala por todo lo alto.',
    letra: `¡Venga, que se cae el turrón de la mesa!

Es diciembre otra vez, ya llegó la Navidad,
no quiero trabajar, tengo deudas sin pagar.
Por lo menos tengo a Ari pa' pasarla bien,
y a mi chica para darla también.

Comer de todo y no parar de engordar,
España va mal y si no trabajo el jefe me la mete doblá,
¡ojalá, ojalá me paguen ya, eh!

Tengo al Papá Noel que se quiere meter de okupa,
ya lo que me faltaba, ¡menuda lupa!
Solo me quedan los Reyes, qué cantar,
y a Baltasar ya sabemos que no lo van a dejar entrar.

Gracias al código Arixu me ha llegao un extra de mazapán,
ya saben, si no lo ponen, les voy a regalar un ban.
Subimos desde el sótano con la escalera a cuestas pa' poner la estrella,
nos dio un bajón de tensión y casi acabamos debajo de ella.

El Piyuyín con sus amantes, ¡qué suerte de portal!,
el Xeno y su bichota montando el festival.
La lotería ni me roza, solo me toca pagar,
y yo que solo quería el token pa' poder brindar.

A ver si llegamos a diez K en la morá,
que si el chat aprieta, ¡sale el bombazo ya!

Comer de todo y no parar de engordar,
España va mal y si no trabajo el jefe me la mete doblá,
¡ojalá, ojalá me paguen ya, eh!

¡Gracias por el aguinaldo y feli' Navidad!`,
  },
];

function padTwo(value: number): string {
  return String(value).padStart(2, '0');
}

export const INITIAL_SONGS: GalaSong[] = RAW_SONGS.map((seed) => {
  const numStr = padTwo(seed.numero);
  return {
    id: `song-${numStr}`,
    numero: seed.numero,
    titulo: seed.titulo,
    autor: seed.autor,
    caratula: seed.caratula ?? `./assets/imagen/cover-${numStr}.svg`,
    audio: `./assets/musica/cancion-${numStr}.mp3`,
    letra: seed.letra,
    pista: seed.pista,
    genero: seed.genero,
    estiloNavideno: seed.estiloNavideno,
    ...(seed.sunoUrl ? { sunoUrl: seed.sunoUrl } : {}),
    accent: ACCENT_CYCLE[(seed.numero - 1) % ACCENT_CYCLE.length],
    ornament: ORNAMENT_CYCLE[(seed.numero - 1) % ORNAMENT_CYCLE.length],
    revealStage: 0,
    notaAri: null,
    notaChat: null,
    votosChat: 0,
    paseDeOro: false,
  };
});

/**
 * Devuelve una copia limpia de las 13 canciones navideñas iniciales
 * (todas en revealStage: 0 y sin puntuaciones) para inicializar o reiniciar la gala.
 */
export function createInitialSongs(): GalaSong[] {
  return INITIAL_SONGS.map((song) => ({ ...song }));
}

/**
 * Salón de la Fama de muestra (edición previa / escaparate inicial)
 * visible hasta que la gala en vivo genere un podio real o un Top 3 puntuado.
 */
export const DEFAULT_HALL_OF_FAME: PodiumEntry[] = [
  {
    rank: 1,
    songId: 'hall-of-fame-1',
    titulo: 'Luces de Neón en Belén',
    autor: '@ElfoSynth',
    caratula: './assets/imagen/cover-01.svg',
    audio: './assets/musica/cancion-01.mp3',
    notaFinal: 9.48,
    badge: 'Oro · Árbol de los Campeones',
  },
  {
    rank: 2,
    songId: 'hall-of-fame-2',
    titulo: 'Turrón de Alto Voltaje',
    autor: '@TurronRockero',
    caratula: './assets/imagen/cover-02.svg',
    audio: './assets/musica/cancion-02.mp3',
    notaFinal: 9.12,
    badge: 'Plata · Árbol de los Campeones',
  },
  {
    rank: 3,
    songId: 'hall-of-fame-3',
    titulo: 'Nieve en Tu Ventana',
    autor: '@NieveMelodica',
    caratula: './assets/imagen/cover-03.svg',
    audio: './assets/musica/cancion-03.mp3',
    notaFinal: 8.86,
    badge: 'Bronce · Árbol de los Campeones',
  },
];
