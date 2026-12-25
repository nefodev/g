// "Verdadero o falso" de la trivia. Una por línea: frase | V   o   frase | F
module.exports = `
Los pulpos tienen tres corazones. | V
La Gran Muralla China se ve a simple vista desde la Luna. | F
Los murciélagos son completamente ciegos. | F
Los toros se enojan con el color rojo. | F
Solo usamos el 10 % del cerebro. | F
Los avestruces esconden la cabeza en la arena cuando tienen miedo. | F
Un rayo puede caer dos veces en el mismo lugar. | V
Las jirafas tienen el mismo número de huesos en el cuello que las personas. | V
Los peces dorados olvidan todo a los tres segundos. | F
Venus gira al revés que la mayoría de los planetas. | V
En la Luna pesarías menos que en la Tierra. | V
El Sol es más chico que la Tierra. | F
La Luna tiene luz propia. | F
Los pingüinos viven en el Polo Norte. | F
Los osos polares cazan pingüinos en la naturaleza. | F
El tomate es una fruta para la botánica. | V
La miel puede durar años sin echarse a perder. | V
El maní crece bajo tierra. | V
Las piñas crecen en árboles altos. | F
El plátano tiene semillas diminutas en su interior. | V
El picante del ají se quita mejor con leche que con agua. | V
El vidrio se hace con arena. | V
El hielo flota en el agua. | V
El sonido viaja más rápido que la luz. | F
El sonido viaja más rápido en el agua que en el aire. | V
Los diamantes pueden quemarse. | V
Los huesos de un adulto son más que los de una guagua. | F
Si te tragas un chicle, se queda siete años en el estómago. | F
Las uñas siguen creciendo después de la muerte. | F
Es imposible que un ser humano viva sin un riñón. | F
El corazón de una ballena azul pesa más que una persona. | V
Los caracoles tienen miles de dientes diminutos. | V
Las arañas son insectos. | F
Los delfines son peces. | F
Las hormigas pueden cargar mucho más que su propio peso. | V
Los camellos guardan agua en las jorobas. | F
Los búhos no pueden mover los ojos dentro de la cabeza. | V
Napoleón era mucho más bajo que la gente de su época. | F
Los vikingos usaban cascos con cuernos en la guerra. | F
La Torre Eiffel iba a ser temporal. | V
Albert Einstein reprobó matemáticas en el colegio. | F
Chile fue sede de un Mundial de fútbol. | V
El desierto de Atacama es uno de los lugares más secos del mundo. | V
La Antártica es un desierto. | V
Chile limita con Brasil. | F
Australia es más ancha que la Luna. | V
Hay más estrellas en la Vía Láctea que personas en la Tierra. | V
África es un país. | F
En Japón hay más de cinco mil islas. | V
El ajedrez se inventó en Chile. | F
Shakespeare escribió La Odisea. | F
Un pentagrama tiene cinco líneas. | V
Un partido de fútbol empieza con doce jugadores por lado. | F
Un cuadrado también es un rectángulo. | V
Cero es un número par. | V
Un siglo tiene mil años. | F
La palabra "murciélago" tiene las cinco vocales. | V
`.trim().split('\n').map(l => l.split('|').map(x => x.trim()));
