import type { GalaSong, OrnamentKind, PodiumEntry, SongAccent } from '../types/gala';

/**
 * ============================================================================
 *  OPERACIÓN TEMAZO: EDICIÓN NAVIDAD — CATÁLOGO DE 16 TEMAZOS (SUNO AI)
 * ============================================================================
 *  Guía rápida para editar antes del directo de ImArixu:
 *   1. Cambia `titulo`, `autor`, `genero`, `estiloNavideno` y `pista`.
 *   2. Coloca tus audios en `public/assets/musica/cancion-01.mp3` .. `cancion-16.mp3`.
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
    titulo: 'Reno con Autotune',
    autor: '@TrapDelPolo',
    genero: 'Urban Pop Navideño · SUNO AI',
    estiloNavideno: 'Flow Invernal',
    pista: '808 potentes, cascabeles como hi-hats y un trineo aparcado en doble fila en Laponia.',
    letra: `[Verso 1]
Llego en trineo nuevo, matrícula polar,
las luces LED del techo no paran de brillar.
Saco la lista buena, puro temazo real,
el Polo Norte entero ya suena mundial.

[Estribillo]
Soy el reno con autotune, brillando en la ciudad,
repartiendo flow y magia en esta Navidad.
Cascabeles en el beat, nadie baja el nivel,
¡hasta el árbol del salón se puso a mover!

[Verso 2]
Bufanda de diseño, guantes de campeón,
regalos envueltos con pura precisión.
Cuando suena el bajo tiembla el cristal,
¡el directo de diciembre se vuelve viral!`,
  },
  {
    numero: 9,
    titulo: 'Mazapán y Metal Sinfónico',
    autor: '@DobleBomboNoel',
    genero: 'Power Metal Navideño · SUNO AI',
    estiloNavideno: 'Épico de Batalla',
    pista: 'Doble bombo a toda velocidad y un coro operístico defendiendo la bandeja de dulces hasta el final.',
    letra: `[Verso 1]
¡Alzad las bandejas bajo la tormenta gris,
el invierno llama con rugido de desliz!
Espadas de canela y escudos de cristal,
esta noche se decide el reino invernal.

[Estribillo]
¡Mazapán y metal sinfónico en el huracán!
Cantan las montañas con fuerza de titán.
Fuego en la chimenea, gloria en el altar,
¡ningún Grinch del mundo nos podrá frenar!

[Verso 2]
Cabalgan los renos sobre nubes de trueno,
el coro del chat resuena sereno.
Con un agudo eterno llega el amanecer,
¡la épica navideña vuelve a vencer!`,
  },
  {
    numero: 10,
    titulo: 'Villancico en 8-Bits',
    autor: '@PixelPinguino',
    genero: 'Chiptune Arcade · SUNO AI',
    estiloNavideno: 'Retro Gamer',
    pista: 'Suena como desbloquear un nivel secreto de nieve en una consola clásica de los noventa.',
    letra: `[Verso 1]
Inserta una moneda de chocolate ya,
el nivel de invierno acaba de empezar.
Salta los muñecos, recoge el bastón,
sube cien puntos en cada canción.

[Estribillo]
¡Villancico en ocho bits, pulsa Start sin dudar!
Vidas infinitas para celebrar.
Beeps y campanas en perfecta unión,
¡jefe final vencido con ilusión!

[Verso 2]
Cofres con lazos brillantes al pasar,
trineos pixelados listos para volar.
Guarda la partida en el corazón,
¡que esta Navidad es puntuación récord hoy!`,
  },
  {
    numero: 11,
    titulo: 'Bossa Nova Bajo el Muérdago',
    autor: '@BrisaDePino',
    genero: 'Bossa Nova Invernal · SUNO AI',
    estiloNavideno: 'Elegante y Cálido',
    pista: 'Guitarra española sedosa, escobillas suaves y el ambiente de una cena a la luz de las velas.',
    letra: `[Verso 1]
Suena una guitarra suave en el rincón,
el árbol parpadea al ritmo del corazón.
Una copa brinda por lo que vendrá,
mientras cae despacio la tranquilidad.

[Estribillo]
Bossa nova bajo el muérdago de diciembre,
notas de terciopelo que el alma enciende.
Sin ruido ni prisa, solo tu sonrisa,
como una postal que el invierno improvisa.

[Verso 2]
El perfume a pino abraza el salón,
cada acorde pinta una nueva ilusión.
Qué bonita pausa antes de brindar,
con esta cadencia hecha para amar.`,
  },
  {
    numero: 12,
    titulo: 'El Elfo Que Perdió el Wi-Fi',
    autor: '@DuendeLag',
    genero: 'Pop Punk Navideño · SUNO AI',
    estiloNavideno: 'Comedia Energética',
    pista: 'Pánico total en el taller de Santa porque se cayó el router justo antes de subir las listas.',
    letra: `[Verso 1]
¡Emergencia roja en el taller central,
se quedó sin rayas el router polar!
Mil cartas cargando al noventa y nueve,
y el reno técnico ya no se mueve.

[Estribillo]
¡Soy el elfo que perdió el Wi-Fi en Nochebuena!
Corro por la nieve buscando una antena.
Reinicia el trineo, vuelve a conectar,
¡que sin buen ping no podemos despegar!

[Verso 2]
Al final era un cable suelto tras el abeto,
volvió la fibra óptica y se salvó el decreto.
Todos saltando con confeti en el taller,
¡las entregas llegan antes del amanecer!`,
  },
  {
    numero: 13,
    titulo: 'Campanas de Cristal',
    autor: '@CoroBoreal',
    genero: 'Dream Pop · SUNO AI',
    estiloNavideno: 'Mágico y Etéreo',
    pista: 'Voces con reverb celestial y arpegios helados que parecen flotar en una bola de nieve.',
    letra: `[Verso 1]
Dentro de una esfera gira la ciudad,
copos suspendidos en la eternidad.
Un eco de plata cruza el ventanal,
anunciando el sueño de la Navidad.

[Estribillo]
Suenan las campanas de cristal en el aire,
dibujando auroras que brillan aparte.
Cierra los ojos y déjate llevar,
donde el invierno aprende a cantar.

[Verso 2]
Luces diminutas flotan al pasar,
como mil promesas listas para brillar.
Aunque pase enero seguirá el fulgor,
de estas campanitas llenas de calor.`,
  },
  {
    numero: 14,
    titulo: 'Rumba de los Reyes Magos',
    autor: '@PanderetaVIP',
    genero: 'Rumba Flamenca Navideña · SUNO AI',
    estiloNavideno: 'Palmas y Alegría',
    pista: 'Palmas a compás, caja flamenca y tres camellos cogiendo ritmo camino de la cabalgata.',
    letra: `[Verso 1]
Desde Oriente vienen con mucho compás,
Melchor marca palmas y Gaspar va detrás.
Baltasar sonríe tocando el cajón,
y toda la plaza entra en celebración.

[Estribillo]
¡Dale a la rumba de los Reyes Magos ya!
Caramelos vuelan por toda la ciudad.
Que suene la guitarra hasta el rosconcito,
¡que esta noche buena se baila bonito!

[Verso 2]
Zapatos limpitos junto al balcón,
agüita fresca y mucho corazón.
Si te toca el haba no te pongas mal,
¡que la corona brilla en este festival!`,
  },
  {
    numero: 15,
    titulo: 'Disco Bola en el Árbol',
    autor: '@FunkySanta',
    genero: 'Nu-Disco Navideño · SUNO AI',
    estiloNavideno: 'Pista de Baile',
    pista: 'Bajo funky irresistible y una bola de espejos colgada justo donde debería ir la estrella.',
    letra: `[Verso 1]
Cambié la estrella del pino por cristal,
y el salón se volvió club internacional.
Guirnaldas de colores marcan el compás,
el bajo te llama y no miras atrás.

[Estribillo]
¡Disco bola en el árbol, brilla sin parar!
Todos en la pista celebrando Navidad.
Groove de terciopelo, palmas al cielo,
¡derritiendo a ritmo todo este hielo!

[Verso 2]
Suéteres brillantes bajo el reflector,
pasos imposibles llenos de humor.
Cuando cae el drop explota el salón,
¡esta Nochebuena es pura diversión!`,
  },
  {
    numero: 16,
    titulo: 'Mazapán y Ban',
    autor: '@Rubenillo',
    caratula: './assets/imagen/cover-16.png',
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
 * Devuelve una copia limpia de las 16 canciones navideñas iniciales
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
