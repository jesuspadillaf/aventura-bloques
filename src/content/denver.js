// Retos de Denver, Colorado: ciudad, Montañas Rocosas y deportes. Nivel A (7 años) y B (11 años), en español e inglés.
// Cada pregunta: q = pregunta, o = 3 opciones, ok = índice de la correcta, f = dato que se aprende al acertar.
const Q = (qe, qn, a, b, c, ok, fe, fn) => ({ q: { es: qe, en: qn }, o: [{ es: a[0], en: a[1] }, { es: b[0], en: b[1] }, { es: c[0], en: c[1] }], ok, f: { es: fe, en: fn } });

export const QUIZ = {
  // ---- La ciudad: Denver, "Mile High City"
  denver: {
    A: [
      Q('¿Cómo le dicen a Denver, porque está muy alto?', 'What is Denver called because it is so high up?',
        ['La ciudad de una milla de altura', 'The Mile High City'], ['La ciudad del mar', 'The Sea City'], ['La ciudad del desierto', 'The Desert City'], 0,
        'Denver está a una milla sobre el nivel del mar: 5.280 pies, unos 1.609 metros. ¡Por eso es la «Mile High City»!', 'Denver sits one mile above sea level: 5,280 feet, about 1,609 meters. That is why it is the "Mile High City"!'),
      Q('Denver es la capital de un estado. ¿Cuál?', 'Denver is the capital of a state. Which one?',
        ['Texas', 'Texas'], ['Colorado', 'Colorado'], ['Florida', 'Florida'], 1,
        '¡Colorado! Denver es la capital y la ciudad más grande del estado de Colorado, en Estados Unidos.', 'Colorado! Denver is the capital and biggest city of the state of Colorado, in the United States.'),
    ],
    B: [
      Q('Denver está a 5.280 pies sobre el nivel del mar. ¿A cuánto equivale eso?', 'Denver is 5,280 feet above sea level. What is that equal to?',
        ['Una milla', 'One mile'], ['Un kilómetro', 'One kilometer'], ['Diez millas', 'Ten miles'], 0,
        '5.280 pies son exactamente una milla (unos 1.609 metros). Por eso Denver se llama «Mile High City».', '5,280 feet is exactly one mile (about 1,609 meters). That is why Denver is the "Mile High City".'),
      Q('¿Qué pasó en 1858 cerca de donde hoy está Denver y atrajo a mucha gente?', 'What happened in 1858 near where Denver is today that attracted lots of people?',
        ['Se encontró oro: la fiebre del oro', 'Gold was found: the gold rush'], ['Se inauguró un puerto', 'A seaport opened'], ['Llegó un circo famoso', 'A famous circus arrived'], 0,
        'Se encontró oro en la zona y miles de personas llegaron a buscarlo. Así nació Denver. ¡Por eso el domo del Capitolio es dorado!', 'Gold was found in the area and thousands of people came looking for it. That is how Denver was born. That is why the Capitol dome is gold!'),
      Q('Colorado tiene el apodo «Estado del Centenario». ¿Por qué?', 'Colorado is nicknamed the "Centennial State". Why?',
        ['Entró a la Unión en 1876, cien años después de la independencia', 'It joined the Union in 1876, 100 years after independence'], ['Porque tiene 100 ciudades', 'Because it has 100 cities'], ['Porque nieva 100 días al año', 'Because it snows 100 days a year'], 0,
        'Colorado se hizo estado en 1876, justo cien años después de la independencia de Estados Unidos (1776).', 'Colorado became a state in 1876, exactly 100 years after the US declared independence (1776).'),
    ],
  },
  // ---- Montañas Rocosas
  rocosas: {
    A: [
      Q('Detrás de Denver hay unas montañas enormes con nieve. ¿Cómo se llaman?', 'Behind Denver there are huge snowy mountains. What are they called?',
        ['Montañas Rocosas', 'Rocky Mountains'], ['Los Andes', 'The Andes'], ['Los Alpes', 'The Alps'], 0,
        '¡Las Montañas Rocosas! En inglés: «Rocky Mountains». Se ven desde Denver, con la punta blanca por la nieve.', 'The Rocky Mountains! You can see them from Denver, with white snowy peaks.'),
      Q('¿Cuál de estos animales vive en las Rocosas?', 'Which of these animals lives in the Rockies?',
        ['Un alce (elk)', 'An elk'], ['Un camello', 'A camel'], ['Un pingüino', 'A penguin'], 0,
        'En las Rocosas viven alces, borregos cimarrones, osos y marmotas. ¡Los alces tienen cuernos enormes!', 'Elk, bighorn sheep, bears and marmots live in the Rockies. Elk have giant antlers!'),
    ],
    B: [
      Q('Las Montañas Rocosas se extienden desde Canadá hasta…', 'The Rocky Mountains stretch from Canada down to…',
        ['Nuevo México, en Estados Unidos', 'New Mexico, in the United States'], ['Argentina', 'Argentina'], ['Alaska', 'Alaska'], 0,
        'Las Rocosas recorren unos 4.800 km (3.000 millas), desde Canadá hasta Nuevo México.', 'The Rockies run about 3,000 miles (4,800 km), from Canada to New Mexico.'),
      Q('En Colorado hay muchas montañas de más de 14.000 pies. ¿Cuál es la más alta de todo el estado?', 'Colorado has many peaks over 14,000 feet. Which is the highest in the whole state?',
        ['Monte Elbert', 'Mount Elbert'], ['Monte Everest', 'Mount Everest'], ['Monte Fuji', 'Mount Fuji'], 0,
        'El Monte Elbert mide 14.440 pies (4.401 m): es el pico más alto de Colorado y de todas las Rocosas.', 'Mount Elbert is 14,440 feet (4,401 m): the highest peak in Colorado and in the whole Rocky Mountains.'),
      Q('En la Divisoria Continental de las Rocosas, la lluvia que cae al oeste va hacia…', 'At the Continental Divide in the Rockies, rain that falls to the west flows toward…',
        ['El océano Pacífico', 'The Pacific Ocean'], ['El océano Atlántico', 'The Atlantic Ocean'], ['El Polo Norte', 'The North Pole'], 0,
        'Al oeste de la Divisoria, los ríos van hacia el Pacífico; al este, hacia el Atlántico y el golfo de México.', 'West of the Divide, rivers flow to the Pacific; east of it, to the Atlantic and the Gulf of Mexico.'),
    ],
  },
  // ---- Béisbol: Rockies en Coors Field
  beisbol: {
    A: [
      Q('Los Rockies de Colorado juegan béisbol. ¿Cuántos strikes necesitas para que el bateador quede «out»?', 'The Colorado Rockies play baseball. How many strikes make a batter "out"?',
        ['Uno', 'One'], ['Tres', 'Three'], ['Diez', 'Ten'], 1,
        '¡Tres strikes y estás out! Si le pegas a la pelota y corres las bases, puedes llegar a home.', 'Three strikes and you are out! If you hit the ball and run the bases, you can score at home plate.'),
      Q('¿De qué color son los uniformes de los Rockies?', 'What color are the Rockies uniforms?',
        ['Morado y negro', 'Purple and black'], ['Verde y amarillo', 'Green and yellow'], ['Rosa y blanco', 'Pink and white'], 0,
        'Los Rockies usan morado, negro y plateado. ¡Y su estadio es Coors Field, en el centro de Denver!', 'The Rockies wear purple, black and silver. And their ballpark is Coors Field, in downtown Denver!'),
    ],
    B: [
      Q('En Coors Field las pelotas vuelan más lejos que al nivel del mar. ¿Por qué?', 'At Coors Field baseballs fly farther than at sea level. Why?',
        ['Porque el aire es más delgado a mayor altura', 'Because the air is thinner at higher altitude'], ['Porque el estadio es más pequeño', 'Because the stadium is smaller'], ['Porque las pelotas son más ligeras', 'Because the balls are lighter'], 0,
        'En Denver el aire es más delgado, así que frena menos la pelota. ¡Por eso hay tantos jonrones! Los Rockies guardan las pelotas en un cuarto húmedo para que no se resequen.', 'In Denver the air is thinner, so it slows the ball less. That is why there are so many home runs! The Rockies even store the balls in a humidor so they do not dry out.'),
      Q('¿Cuántas bases hay en un diamante de béisbol, contando home?', 'How many bases are on a baseball diamond, counting home plate?',
        ['Tres', 'Three'], ['Cuatro', 'Four'], ['Seis', 'Six'], 1,
        'Cuatro: primera, segunda, tercera y home. Hay que recorrerlas todas, en ese orden, para anotar una carrera.', 'Four: first, second, third and home. You must touch them all, in order, to score a run.'),
      Q('¿Cuántas entradas (innings) tiene normalmente un juego de béisbol profesional?', 'How many innings does a professional baseball game normally have?',
        ['Cinco', 'Five'], ['Nueve', 'Nine'], ['Veinte', 'Twenty'], 1,
        'Nueve entradas. Si hay empate al final, se juegan entradas extra hasta que alguien gane.', 'Nine innings. If it is tied at the end, they play extra innings until someone wins.'),
    ],
  },
  // ---- Fútbol americano: Broncos en Empower Field at Mile High
  futbol: {
    A: [
      Q('Los Broncos de Denver juegan fútbol americano. ¿Cuántos puntos vale un touchdown?', 'The Denver Broncos play American football. How many points is a touchdown worth?',
        ['Seis', 'Six'], ['Uno', 'One'], ['Cien', 'One hundred'], 0,
        'Un touchdown vale 6 puntos. Después se puede patear para ganar 1 punto más.', 'A touchdown is worth 6 points. Then you can kick for 1 extra point.'),
      Q('¿De qué colores es el uniforme de los Broncos?', 'What colors are the Broncos uniforms?',
        ['Naranja y azul marino', 'Orange and navy blue'], ['Rosa y verde', 'Pink and green'], ['Negro y blanco', 'Black and white'], 0,
        '¡Naranja y azul marino! Su mascota es Miles, un caballo bronco, y juegan en el estadio Empower Field at Mile High.', 'Orange and navy blue! Their mascot is Miles, a bronco horse, and they play at Empower Field at Mile High.'),
    ],
    B: [
      Q('¿Cuántos puntos vale un gol de campo (field goal)?', 'How many points is a field goal worth?',
        ['Uno', 'One'], ['Tres', 'Three'], ['Seis', 'Six'], 1,
        'Un gol de campo vale 3 puntos: el pateador debe meter el balón entre los postes altos.', 'A field goal is worth 3 points: the kicker must put the ball between the tall goalposts.'),
      Q('Los Broncos han ganado el Super Bowl tres veces. ¿Cuál de estos años NO es de un título?', 'The Broncos have won the Super Bowl three times. Which of these years is NOT one of their titles?',
        ['1998', '1998'], ['2016', '2016'], ['2005', '2005'], 2,
        'Ganaron en enero de 1998, enero de 1999 y febrero de 2016 (Super Bowl 50). En 2005 no ganaron el título.', 'They won in January 1998, January 1999 and February 2016 (Super Bowl 50). They did not win the title in 2005.'),
      Q('¿Cuántos jugadores de un equipo están en el campo a la vez en fútbol americano?', 'How many players per team are on the field at once in American football?',
        ['Cinco', 'Five'], ['Once', 'Eleven'], ['Veintidós', 'Twenty-two'], 1,
        'Once por equipo, o sea 22 en total en el campo. El nombre del estadio, «Mile High», recuerda la altura de Denver.', 'Eleven per team, so 22 on the field in total. The stadium name, "Mile High", recalls Denver’s altitude.'),
    ],
  },
  // ---- Hockey: Avalanche en Ball Arena
  hockey: {
    A: [
      Q('Los Avalanche de Colorado juegan hockey. ¿Sobre qué superficie se juega?', 'The Colorado Avalanche play hockey. What surface is it played on?',
        ['Sobre hielo', 'On ice'], ['Sobre arena', 'On sand'], ['Sobre pasto', 'On grass'], 0,
        'El hockey sobre hielo se juega en una pista helada, con patines y un disco llamado «puck».', 'Ice hockey is played on a frozen rink, with skates and a disc called a "puck".'),
      Q('¿Cómo se llama la mascota de los Avalanche? ¡Es un perrito!', 'What is the Avalanche mascot called? It is a dog!',
        ['Bernie, un San Bernardo', 'Bernie, a St. Bernard'], ['Lulu, una caniche', 'Lulu, a poodle'], ['Rex, un lobo', 'Rex, a wolf'], 0,
        'Bernie es un perro San Bernardo, una raza famosa por rescatar gente en las montañas nevadas.', 'Bernie is a St. Bernard dog, a breed famous for rescuing people in snowy mountains.'),
    ],
    B: [
      Q('Los Avalanche han ganado la Copa Stanley tres veces. ¿En cuál de estos años?', 'The Avalanche have won the Stanley Cup three times. In which of these years?',
        ['2022', '2022'], ['2010', '2010'], ['2018', '2018'], 0,
        'Ganaron en 1996, 2001 y 2022. En 1996 fue su primera temporada en Denver: llegaron desde la ciudad de Quebec, en Canadá.', 'They won in 1996, 2001 and 2022. In 1996 it was their first season in Denver: they had moved from Quebec City, in Canada.'),
      Q('¿Cuántos jugadores de un equipo hay en el hielo a la vez (con el portero)?', 'How many players per team are on the ice at once (including the goalie)?',
        ['Seis', 'Six'], ['Once', 'Eleven'], ['Tres', 'Three'], 0,
        'Seis por equipo: cinco jugadores de campo y un portero que defiende la red.', 'Six per team: five skaters and one goalie who protects the net.'),
      Q('El hockey es el deporte nacional de invierno de un país vecino de EE. UU. ¿Cuál?', 'Hockey is the winter national sport of a neighbor of the US. Which country?',
        ['Canadá', 'Canada'], ['México', 'Mexico'], ['Cuba', 'Cuba'], 0,
        'Canadá. Por eso los Avalanche llegaron de una ciudad canadiense (Quebec) y hoy juegan en Denver.', 'Canada. That is why the Avalanche came from a Canadian city (Quebec) and now play in Denver.'),
    ],
  },
  // ---- Baloncesto: Nuggets en Ball Arena
  baloncesto: {
    A: [
      Q('Los Nuggets de Denver juegan baloncesto. ¿Qué es un «nugget»?', 'The Denver Nuggets play basketball. What is a "nugget"?',
        ['Una pepita de oro', 'A gold nugget'], ['Un tipo de helado', 'A kind of ice cream'], ['Un zapato', 'A shoe'], 0,
        'Un nugget es una pepita de oro. El nombre recuerda la fiebre del oro que dio origen a Colorado.', 'A nugget is a lump of gold. The name recalls the gold rush that started Colorado.'),
      Q('¿A dónde hay que meter el balón para anotar en baloncesto?', 'Where do you put the ball to score in basketball?',
        ['En un aro', 'In a hoop'], ['En un hoyo en la tierra', 'In a hole in the ground'], ['En una caja', 'In a box'], 0,
        '¡En el aro! Un tiro normal vale 2 puntos y un triple, desde lejos, vale 3.', 'In the hoop! A regular shot is worth 2 points and a three-pointer, from far away, is worth 3.'),
    ],
    B: [
      Q('Los Nuggets ganaron su primer campeonato de la NBA en…', 'The Nuggets won their first NBA championship in…',
        ['2023', '2023'], ['1999', '1999'], ['2005', '2005'], 0,
        'En 2023 los Nuggets ganaron su primer título de la NBA. Su estrella, Nikola Jokić, nació en Serbia, en Europa.', 'In 2023 the Nuggets won their first NBA title. Their star, Nikola Jokić, was born in Serbia, in Europe.'),
      Q('¿A qué altura está el aro de baloncesto?', 'How high is a basketball hoop?',
        ['3,05 metros (10 pies)', '10 feet (3.05 m)'], ['1 metro', '1 meter'], ['6 metros', '6 meters'], 0,
        'El aro está a 10 pies (3,05 metros) del suelo en todas partes del mundo, ¡también en Denver!', 'The hoop is 10 feet (3.05 m) high everywhere in the world, Denver too!'),
      Q('Los Nuggets y los Avalanche comparten el mismo estadio. ¿Cómo se llama?', 'The Nuggets and the Avalanche share the same arena. What is it called?',
        ['Ball Arena', 'Ball Arena'], ['Coors Field', 'Coors Field'], ['Red Rocks', 'Red Rocks'], 0,
        'Los dos juegan en Ball Arena, en el centro de Denver: la cancha de baloncesto y la pista de hielo se cambian en el mismo piso.', 'Both play at Ball Arena in downtown Denver: the basketball court and the ice rink swap on the same floor.'),
    ],
  },
  // ---- Red Rocks y las Rocosas
  redrocks: {
    A: [
      Q('Red Rocks es un teatro natural entre rocas rojas gigantes. ¿Para qué sirve?', 'Red Rocks is a natural theater between giant red rocks. What is it for?',
        ['Para conciertos al aire libre', 'For outdoor concerts'], ['Para guardar autos', 'To park cars'], ['Para vender frutas', 'To sell fruit'], 0,
        'En Red Rocks hay conciertos bajo las estrellas. La música suena genial porque las rocas rebotan el sonido.', 'Red Rocks hosts concerts under the stars. The music sounds great because the rocks bounce the sound.'),
    ],
    B: [
      Q('¿Por qué las rocas de Red Rocks son rojas?', 'Why are the rocks at Red Rocks red?',
        ['Tienen hierro oxidado (arenisca)', 'They contain rusty iron (sandstone)'], ['Las pintan cada año', 'They are painted every year'], ['Son de lava', 'They are made of lava'], 0,
        'Son de arenisca con hierro oxidado, como el óxido rojo. Se formaron hace cientos de millones de años.', 'They are sandstone with rusty iron, like red rust. They formed hundreds of millions of years ago.'),
    ],
  },
};

export const SAY_DEN = {
  mom: (me) => [`¡Hola, ${me}! Hoy hace un día precioso en Denver, con las Rocosas al fondo.`, '¿Ya jugaste con Lulu?'],
  dad: (me) => [`¡${me}! Denver es una ciudad de deportes: béisbol, fútbol americano, hockey y baloncesto.`],
  sister: (me) => [`¡Mira, ${me}! Lulu es tan blanca como la nieve de las montañas.`],
};
