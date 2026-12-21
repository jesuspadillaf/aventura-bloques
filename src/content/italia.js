// Retos de historia, geografía y cultura del mundo 4 (Italia). Para cada tema hay preguntas de nivel A (7 años) y B (11 años).
// Cada pregunta: q (texto), o (opciones), ok (índice de la correcta), f (dato curioso que se lee al acertar). Todo en español (es) e inglés (en).
const t = (es, en) => ({ es, en });
export const QUIZ = {
  coliseo: {
    A: [
      { q: t('¿Qué era el Coliseo?', 'What was the Colosseum?'), o: [t('Un estadio antiguo', 'An ancient stadium'), t('Una escuela', 'A school'), t('Un castillo de arena', 'A sand castle')], ok: 0,
        f: t('¡Sí! Era un enorme estadio donde la gente iba a ver espectáculos.', 'Yes! It was a huge stadium where people went to watch shows.') },
      { q: t('¿En qué ciudad de Italia está el Coliseo?', 'In which Italian city is the Colosseum?'), o: [t('Venecia', 'Venice'), t('Roma', 'Rome'), t('Milán', 'Milan')], ok: 1,
        f: t('Roma es la capital de Italia, ¡y tiene más de 2.000 años de historia!', 'Rome is the capital of Italy, and it has more than 2,000 years of history!') },
    ],
    B: [
      { q: t('¿Hace cuánto se inauguró el Coliseo?', 'How long ago did the Colosseum open?'), o: [t('Hace casi 2.000 años', 'Almost 2,000 years ago'), t('Hace 300 años', '300 years ago'), t('Hace 50 años', '50 years ago')], ok: 0,
        f: t('Se inauguró en el año 80 d. C., en tiempos del Imperio romano.', 'It opened in 80 AD, in the time of the Roman Empire.') },
      { q: t('¿Para qué usaban los romanos el Coliseo?', 'What did the Romans use the Colosseum for?'), o: [t('Para ver espectáculos y juegos', 'To watch shows and games'), t('Para guardar el trigo', 'To store wheat'), t('Para dar clases', 'To hold classes')], ok: 0,
        f: t('Cabían entre 50.000 y 80.000 personas. ¡Y tenía 80 entradas para entrar rápido!', 'It held 50,000 to 80,000 people. And it had 80 entrances so everyone could get in fast!') },
      { q: t('Los romanos hablaban latín. ¿Qué idioma de hoy viene del latín?', 'The Romans spoke Latin. Which language today comes from Latin?'), o: [t('El italiano', 'Italian'), t('El inglés antiguo', 'Old English'), t('El chino', 'Chinese')], ok: 0,
        f: t('El italiano, el español, el francés y el portugués vienen del latín.', 'Italian, Spanish, French and Portuguese all come from Latin.') },
    ],
  },
  pizza: {
    A: [
      { q: t('¿De qué colores es la bandera de Italia?', 'What colors is the flag of Italy?'), o: [t('Verde, blanco y rojo', 'Green, white and red'), t('Azul, blanco y rojo', 'Blue, white and red'), t('Amarillo y azul', 'Yellow and blue')], ok: 0,
        f: t('¡Verde, blanco y rojo! Igual que la pizza Margherita: albahaca, mozzarella y tomate.', 'Green, white and red! Just like pizza Margherita: basil, mozzarella and tomato.') },
      { q: t('¿Qué ingrediente de la pizza es blanco?', 'Which pizza ingredient is white?'), o: [t('La mozzarella', 'The mozzarella'), t('El tomate', 'The tomato'), t('La albahaca', 'The basil')], ok: 0,
        f: t('La mozzarella es un queso suave y blanco.', 'Mozzarella is a soft, white cheese.') },
    ],
    B: [
      { q: t('¿En qué ciudad nació la pizza?', 'In which city was pizza born?'), o: [t('Nápoles', 'Naples'), t('París', 'Paris'), t('Madrid', 'Madrid')], ok: 0,
        f: t('Nació en Nápoles, en el sur de Italia, y hoy se come en todo el mundo.', 'It was born in Naples, in southern Italy, and today it is eaten all over the world.') },
      { q: t('La pizza Margherita tiene el nombre de una reina. ¿Qué tiene en común con la bandera?', 'Pizza Margherita is named after a queen. What does it have in common with the flag?'), o: [t('Sus colores: verde, blanco y rojo', 'Its colors: green, white and red'), t('Su forma cuadrada', 'Its square shape'), t('Nada', 'Nothing')], ok: 0,
        f: t('Cuenta la tradición que en 1889 se hizo una pizza con los colores de la bandera para la reina Margherita.', 'Tradition says that in 1889 a pizza with the colors of the flag was made for Queen Margherita.') },
    ],
  },
  altare: {
    A: [
      { q: t('¿Cuál es la capital de Italia?', 'What is the capital of Italy?'), o: [t('Roma', 'Rome'), t('Florencia', 'Florence'), t('Nápoles', 'Naples')], ok: 0,
        f: t('Roma es la capital. Aquí está el Altar de la Patria, un monumento blanco gigante.', 'Rome is the capital. This is the Altar of the Fatherland, a giant white monument.') },
      { q: t('¿Qué forma tiene Italia en el mapa?', 'What shape is Italy on the map?'), o: [t('De bota', 'A boot'), t('De círculo', 'A circle'), t('De estrella', 'A star')], ok: 0,
        f: t('¡Italia parece una bota que patea a la isla de Sicilia!', 'Italy looks like a boot kicking the island of Sicily!') },
    ],
    B: [
      { q: t('¿En qué año se unió Italia en un solo reino?', 'In what year did Italy unite as a single kingdom?'), o: [t('1861', '1861'), t('1492', '1492'), t('1950', '1950')], ok: 0,
        f: t('En 1861 nació el Reino de Italia. Antes había varios estados separados.', 'In 1861 the Kingdom of Italy was born. Before that there were several separate states.') },
      { q: t('El Altar de la Patria honra a Víctor Manuel II. ¿Quién fue?', 'The Altar of the Fatherland honors Victor Emmanuel II. Who was he?'), o: [t('El primer rey de la Italia unida', 'The first king of united Italy'), t('Un emperador romano', 'A Roman emperor'), t('Un pintor', 'A painter')], ok: 0,
        f: t('Fue el primer rey de la Italia unida. Bajo el monumento hay una tumba y una llama que siempre arde.', 'He was the first king of united Italy. Under the monument there is a tomb and a flame that always burns.') },
      { q: t('¿Qué mar queda al este de Italia, entre Italia y los Balcanes?', 'Which sea lies east of Italy, between Italy and the Balkans?'), o: [t('El Adriático', 'The Adriatic'), t('El Caribe', 'The Caribbean'), t('El Báltico', 'The Baltic')], ok: 0,
        f: t('Italia está rodeada por los mares Tirreno, Jónico y Adriático, parte del Mediterráneo.', 'Italy is surrounded by the Tyrrhenian, Ionian and Adriatic seas, part of the Mediterranean.') },
    ],
  },
  vespa: {
    A: [
      { q: t('«Vespa» significa «avispa» en italiano. ¿Qué animal es?', '"Vespa" means "wasp" in Italian. What animal is that?'), o: [t('Un insecto que vuela', 'A flying insect'), t('Un pez', 'A fish'), t('Un caballo', 'A horse')], ok: 0,
        f: t('La Vespa se llama así por su zumbido y su cintura fina, ¡como una avispa!', 'The Vespa got its name from its buzzing sound and slim waist, like a wasp!') },
    ],
    B: [
      { q: t('La Vespa nació en Italia después de la Segunda Guerra Mundial. ¿Para qué se hizo?', 'The Vespa was born in Italy after World War II. What was it made for?'), o: [t('Para moverse barato por las ciudades', 'To get around cities cheaply'), t('Para ir a la Luna', 'To go to the Moon'), t('Para arar los campos', 'To plow fields')], ok: 0,
        f: t('Salió en 1946: una moto pequeña, barata y fácil de manejar. Hoy es un símbolo de Italia.', 'It came out in 1946: a small, cheap, easy-to-ride scooter. Today it is a symbol of Italy.') },
    ],
  },
  trevi: {
    A: [
      { q: t('En la Fontana de Trevi la gente lanza una moneda. ¿Para qué?', 'At the Trevi Fountain people throw a coin. Why?'), o: [t('Para pedir un deseo y volver a Roma', 'To make a wish and return to Rome'), t('Para pagar el agua', 'To pay for the water'), t('Para alimentar a los peces', 'To feed the fish')], ok: 0,
        f: t('Dice la tradición que si lanzas una moneda por encima del hombro, volverás a Roma.', 'Tradition says that if you toss a coin over your shoulder, you will return to Rome.') },
    ],
    B: [
      { q: t('La Fontana de Trevi es del estilo barroco y está en Roma. ¿Qué se ve en el centro?', 'The Trevi Fountain is baroque and stands in Rome. What is in the center?'), o: [t('Una gran estatua de Océano, dios del mar', 'A great statue of Oceanus, god of the sea'), t('Un cohete', 'A rocket'), t('Un dinosaurio', 'A dinosaur')], ok: 0,
        f: t('En el centro está Océano en su carro con caballos marinos. La fuente se terminó en 1762.', 'In the center is Oceanus on his chariot with sea horses. The fountain was finished in 1762.') },
    ],
  },
  sicilia: {
    A: [
      { q: t('Sicilia es una isla. ¿Qué rodea a una isla?', 'Sicily is an island. What surrounds an island?'), o: [t('Agua', 'Water'), t('Montañas', 'Mountains'), t('Desierto', 'Desert')], ok: 0,
        f: t('¡Agua por todos lados! Sicilia está en el mar Mediterráneo, junto a la «punta de la bota».', 'Water on all sides! Sicily is in the Mediterranean Sea, right by the "toe of the boot".') },
    ],
    B: [
      { q: t('Sicilia es la isla más grande de un mar famoso. ¿De cuál?', 'Sicily is the largest island in a famous sea. Which one?'), o: [t('El Mediterráneo', 'The Mediterranean'), t('El Caribe', 'The Caribbean'), t('El Báltico', 'The Baltic')], ok: 0,
        f: t('Es la isla más grande del Mediterráneo. En el pasado la habitaron griegos, romanos, árabes y normandos.', 'It is the largest island in the Mediterranean. Greeks, Romans, Arabs and Normans all lived there.') },
    ],
  },
  etna: {
    A: [
      { q: t('El Etna es un volcán. ¿Qué sale de un volcán cuando hace erupción?', 'Etna is a volcano. What comes out of a volcano when it erupts?'), o: [t('Lava y humo', 'Lava and smoke'), t('Helado', 'Ice cream'), t('Agua con jabón', 'Soapy water')], ok: 0,
        f: t('¡Lava caliente, ceniza y humo! El Etna está activo y lo vigilan los científicos.', 'Hot lava, ash and smoke! Etna is active and scientists watch it closely.') },
    ],
    B: [
      { q: t('¿Cuál es el volcán activo más alto de Europa?', 'Which is the tallest active volcano in Europe?'), o: [t('El Etna', 'Etna'), t('El Vesubio', 'Vesuvius'), t('El Teide', 'Teide')], ok: 0,
        f: t('El Etna mide más de 3.300 metros y está en el este de Sicilia. Su suelo volcánico es muy fértil.', 'Etna is over 3,300 meters tall and is in eastern Sicily. Its volcanic soil is very fertile.') },
    ],
  },
  iglesia: {
    A: [
      { q: t('«Chiesa Madre» significa «Iglesia Madre». ¿Qué crees que es?', '"Chiesa Madre" means "Mother Church". What do you think it is?'), o: [t('La iglesia principal del pueblo', 'The main church of the town'), t('Una tienda', 'A shop'), t('Una escuela', 'A school')], ok: 0,
        f: t('Es la iglesia principal de Delia, y está en la Plaza Matrice, el corazón del pueblo.', 'It is the main church of Delia, and it stands in Piazza Matrice, the heart of the town.') },
    ],
    B: [
      { q: t('La Chiesa Madre de Delia está en la Plaza Matrice. ¿Qué es una «plaza» en un pueblo italiano?', 'The Mother Church of Delia is in Piazza Matrice. What is a "piazza" in an Italian town?'), o: [t('El lugar donde la gente se reúne', 'The place where people gather'), t('Un puerto', 'A harbor'), t('Un cementerio', 'A cemetery')], ok: 0,
        f: t('La plaza es el centro de la vida del pueblo: allí están la iglesia, el ayuntamiento y las fiestas.', 'The piazza is the center of town life: the church, the town hall and the festivals are all there.') },
    ],
  },
};

// Nombre de la tecla y mensajes del mundo de Italia
export const SAY_IT = {
  mom: (me) => [`¡Ciao, ${me}! Estamos en Roma, la capital de Italia.`, 'Prende la radio para escuchar una tarantela.'],
  dad: (me) => [`¡Ciao, ${me}! Mira la bandera: verde, blanca y roja.`, 'La pizza Margherita lleva esos mismos colores.'],
  sister: (me) => [`¡Hola, ${me}! Sube a una Vespa y recorre Roma.`, 'Al fondo, al otro lado del mar, está Sicilia.'],
  nonna: (me) => [`¡Ciao, ${me}! Bienvenida a Delia, en Sicilia.`, 'Allá lejos humea el Etna, el volcán más alto de Europa.', 'Mira la Chiesa Madre: es la iglesia principal del pueblo.'],
};
