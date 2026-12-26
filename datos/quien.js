// "¿Quién sería?": [frase, premio para quien gana la votación]. Sin temas que puedan herir: apariencia, plata, salud, pareja o política.
module.exports = `
se perdería en un supermercado | Brújula rota
se quedaría dormido en el cine | Siesta de oro
llegaría tarde a su propio cumpleaños | Reloj parado
sobreviviría a un apocalipsis de zombis | Último en pie
moriría primero en una película de terror | Primer capítulo
se reiría en el momento menos indicado | Carcajada fatal
se comería la última empanada sin avisar | Colmillo rápido
olvidaría dónde dejó el celular mientras habla por él | Memoria de pez
ganaría un concurso de baile | Pies de fuego
ganaría un concurso de karaoke | Micrófono de oro
le hablaría a las plantas | Jardín parlante
le pondría nombre a su aspiradora | Padrino de electrodomésticos
gritaría con una araña chiquitita | Alarma humana
adoptaría diez perros en un día | Corazón peludo
sería un excelente agente secreto | Agente 00Pillo
no podría guardar un secreto ni una hora | Parlante humano
saldría en las noticias por algo absurdo | Titular del día
se haría famoso de un día para otro | Estrella instantánea
se tropezaría en plena alfombra roja | Tropezón de gala
llevaría cinco maletas para un fin de semana | Clóset con ruedas
viajaría sin saber a dónde va | Pasaje misterioso
se subiría a la micro equivocada | Ruta sorpresa
aguantaría un año en una isla desierta | Náufrago profesional
haría amigos en la fila del banco | Amistad exprés
hablaría con un extraterrestre como si nada | Embajador galáctico
sería el primero en ir a Marte | Pasaje a Marte
construiría un robot en su casa | Tornillo de oro
quemaría hasta el agua hirviendo | Chef peligroso
ganaría un programa de cocina | Cucharón de oro
inventaría un sándwich imposible | Arquitecto del pan
pediría "un poquito" y se lo comería todo | Poquito gigante
se levantaría a comer a las tres de la mañana | Ratón nocturno
contaría el final de la película | Destripador de finales
lloraría con un comercial | Lágrima fácil
haría trampa en un juego de mesa | Manga ancha
no aceptaría jamás que perdió | Perdedor invicto
leería las instrucciones completas antes de jugar | Manual viviente
apretaría un botón que dice «no apretar» | Dedo inquieto
abriría un regalo antes de tiempo | Espía de regalos
regalaría algo que le regalaron | Regalo reciclado
se vestiría igual que su mascota | Moda animal
tendría un museo de cosas inútiles | Museo del cachureo
arreglaría todo con cinta adhesiva | Ingeniero de cinta
se ofrecería para hacer el asado | Parrilla de honor
dejaría el asado como carbón | Carbón de plata
diría «voy llegando» sin haber salido de la casa | Ya voy eterno
respondería un mensaje tres semanas después | Paloma mensajera
mandaría un audio de quince minutos | Podcast personal
escribiría en el grupo equivocado | Chat equivocado
tendría dos mil correos sin leer | Buzón infinito
bailaría aunque no haya música | Ritmo interior
empezaría a cantar en un ascensor | Concierto vertical
se pondría a conversar con una estatua | Amigo de piedra
saludaría a alguien que no conoce por error | Saludo fantasma
convencería a todos de una idea loca | Vendedor de humo
sería presidente de un club muy raro | Presidente del club
escribiría un libro con sus anécdotas | Biografía explosiva
encontraría un tesoro sin buscarlo | Suerte de pirata
ganaría una carrera de sacos | Saco veloz
se escondería tan bien que nadie lo encontraría | Escondite perfecto
domaría un dragón | Domadragones
haría reír hasta a un guardia serio | Payaso mayor
sobreviviría un mes sin celular | Monje digital
no sobreviviría una hora sin celular | Pulgar de acero
se disfrazaría todo el año | Disfraz permanente
haría una fiesta por cualquier motivo | Rey del carrete
ordenaría la casa de otra persona | Orden absoluto
perdería la llave estando ya adentro | Cerrajero frecuente
se quedaría conversando en la puerta una hora más | Despedida eterna
tendría un superpoder y lo usaría para flojear | Héroe del sofá
descubriría al villano en el primer minuto | Lupa de oro
sería el villano de la película | Villano favorito
le ganaría a un robot en ajedrez | Cerebro de oro
se creería cualquier broma | Inocente del año
haría la mejor broma del año | Bromista mayor
se comería algo sin preguntar qué es | Estómago valiente
hablaría dormido y contaría todo | Confesión nocturna
cuidaría a todo el grupo en un paseo | Mochila con todo
olvidaría la carpa en el camping | Techo de estrellas
entrenaría a una paloma | Maestro de palomas
`.trim().split('\n').map(x => x.split('|').map(y => y.trim()));
