// Preguntas de "Trivia rápida", por tema. Para agregar una, copia una línea:
// pregunta | respuesta correcta | falsa | falsa | falsa
// Después corre: node pruebas/datos.mjs
const TEMAS = {
  'Animales': `
¿Cuál es el animal terrestre más rápido? | Guepardo | León | Caballo | Avestruz
¿Cuántas patas tiene una araña? | 8 | 6 | 10 | 12
¿Qué animal es el más grande del mundo? | Ballena azul | Elefante africano | Tiburón ballena | Jirafa
¿Qué come principalmente un oso panda? | Bambú | Pescado | Miel | Hormigas
¿Cuál de estos mamíferos puede volar? | Murciélago | Zorro | Ardilla | Topo
¿Cómo se llama la cría de la vaca? | Ternero | Potrillo | Cordero | Cabrito
¿Cuántos corazones tiene un pulpo? | 3 | 1 | 2 | 8
¿Qué animal es famoso por cambiar de color? | Camaleón | Iguana | Tortuga | Sapo
¿Dónde viven los pingüinos emperador? | En la Antártica | En el Ártico | En Alaska | En Groenlandia
¿Cuál de estos animales pone huevos? | Ornitorrinco | Delfín | Murciélago | Canguro
¿Cómo se llama la cría del caballo? | Potrillo | Ternero | Cachorro | Pollino
¿Cuántas patas tiene un insecto? | 6 | 4 | 8 | 10
¿Qué animal es el más alto del mundo? | Jirafa | Elefante | Avestruz | Camello
¿Qué ave es la más grande del mundo? | Avestruz | Cóndor | Águila | Pelícano
¿En qué se convierte una oruga? | En mariposa | En libélula | En abeja | En escarabajo
¿En qué se convierte un renacuajo? | En rana | En pez | En lagartija | En culebra
¿Qué fabrican las abejas además de miel? | Cera | Seda | Papel | Lana
¿Qué animal guarda agua en su cuerpo y grasa en sus jorobas? | Camello | Cebra | Búfalo | Llama
¿De qué color es la sangre del pulpo? | Azul | Roja | Verde | Amarilla
¿Qué animal duerme colgado cabeza abajo? | Murciélago | Lechuza | Mono | Ratón
¿Cuál es el felino más grande? | Tigre | León | Puma | Jaguar
¿Qué animal hace diques en los ríos? | Castor | Nutria | Foca | Hipopótamo
¿Dónde lleva la mamá canguro a su cría? | En una bolsa | En el lomo | En la boca | En la cola
¿Cómo se llama el conjunto de lobos? | Manada | Rebaño | Enjambre | Cardumen
¿Cómo se llama un grupo de peces? | Cardumen | Manada | Bandada | Jauría
¿Cómo se llama un grupo de abejas? | Enjambre | Cardumen | Rebaño | Bandada
¿Qué tipo de animal es la ballena? | Mamífero | Pez | Reptil | Anfibio
¿Qué tipo de animal es la rana? | Anfibio | Reptil | Mamífero | Insecto
¿Qué tipo de animal es la tortuga? | Reptil | Anfibio | Mamífero | Crustáceo
¿Cómo respiran los peces? | Por branquias | Por pulmones | Por las aletas | Por las escamas
¿Qué ave puede girar la cabeza unos 270 grados? | El búho | La paloma | El pato | La gallina
¿Qué insecto brilla en la noche? | Luciérnaga | Mosca | Grillo | Termita
¿Cuál de estas aves no vuela? | Ñandú | Gaviota | Cisne | Loro
¿Qué come el oso hormiguero? | Hormigas y termitas | Miel | Pescado | Frutas
¿De qué animal viene la lana más común? | De la oveja | De la vaca | Del cerdo | Del caballo
¿Cuántos brazos tiene un pulpo? | 8 | 6 | 10 | 12
¿Cuál de estos animales tiene rayas? | Cebra | Leopardo | Jirafa | Rinoceronte
¿Qué animal es el más lento de estos? | Perezoso | Gallina | Erizo | Conejo
¿Qué hacen muchos osos durante el invierno? | Hibernan | Migran a la playa | Cambian de color | Pierden los dientes
¿Cuál es el único mamífero cubierto de escamas? | Pangolín | Armadillo | Erizo | Tapir`,
  'Chile': `
¿Cuál es la ciudad más al norte de Chile? | Arica | Iquique | Calama | Antofagasta
¿Cuál es la moneda de Chile? | Peso | Sol | Real | Escudo
¿En qué región está Torres del Paine? | Magallanes | Aysén | Los Lagos | Los Ríos
¿Cuál es el volcán más alto de Chile? | Ojos del Salado | Villarrica | Osorno | Llaima
¿Qué océano baña la costa de Chile? | Pacífico | Atlántico | Índico | Ártico
¿Cuál es el baile nacional de Chile? | Cueca | Tango | Samba | Marinera
¿Qué poeta chilena ganó el Premio Nobel en 1945? | Gabriela Mistral | Violeta Parra | Isabel Allende | Marta Brunet
¿Cuál es la flor nacional de Chile? | Copihue | Rosa | Añañuca | Girasol
¿Cómo se llama Isla de Pascua en su lengua? | Rapa Nui | Chiloé | Mocha | Tahití
¿En qué año Chile ganó su primera Copa América? | 2015 | 1962 | 2010 | 2016
¿En qué año se jugó el Mundial de fútbol en Chile? | 1962 | 1954 | 1970 | 1978
¿En cuántas regiones se divide Chile? | 16 | 12 | 13 | 20
¿Qué desierto está en el norte de Chile? | Atacama | Sahara | Gobi | Kalahari
¿Qué cordillera separa a Chile de Argentina? | Los Andes | Los Alpes | El Himalaya | Los Pirineos
¿Qué poeta chileno ganó el Premio Nobel en 1971? | Pablo Neruda | Nicanor Parra | Vicente Huidobro | Gonzalo Rojas
¿Qué día se celebran las Fiestas Patrias? | 18 de septiembre | 21 de mayo | 12 de octubre | 1 de mayo
¿Qué se recuerda el 21 de mayo? | El Combate Naval de Iquique | La Batalla de Maipú | La Independencia | El Día del Trabajo
¿Qué buque comandaba Arturo Prat en Iquique? | Esmeralda | Huáscar | Covadonga | Independencia
¿En qué ciudad está la Quinta Vergara? | Viña del Mar | Valparaíso | Concepción | La Serena
¿Qué ave aparece en el escudo de Chile? | Cóndor | Águila | Flamenco | Tucán
¿Qué animal acompaña al cóndor en el escudo de Chile? | Huemul | Puma | Guanaco | Pudú
¿Qué isla es famosa por sus iglesias de madera y palafitos? | Chiloé | Mocha | Santa María | Robinson Crusoe
¿Qué se come en el curanto, además de carnes y papas? | Mariscos | Tallarines | Arroz | Choclo dulce
¿Cuál es el principal metal que exporta Chile? | Cobre | Oro | Hierro | Aluminio
¿Cómo se llama el palacio de gobierno de Chile? | La Moneda | La Casa Rosada | Cousiño | Ariztía
¿Qué ciudad es famosa por sus cerros y ascensores antiguos? | Valparaíso | Rancagua | Talca | Osorno
¿Cuántos mineros fueron rescatados en 2010 de la mina San José? | 33 | 13 | 23 | 43
¿Qué volcán está junto a Pucón? | Villarrica | Osorno | Lascar | Chaitén
¿Qué cantautora escribió "Gracias a la vida"? | Violeta Parra | Mercedes Sosa | Mon Laferte | Isabel Parra
¿Cuál es el río más largo de Chile? | Loa | Biobío | Maipo | Mapocho
¿Qué lago es el más grande de Chile? | General Carrera | Llanquihue | Villarrica | Ranco
¿Cuántas estrellas tiene la bandera de Chile? | 1 | 3 | 5 | 2
¿Qué lleva el mote con huesillo? | Trigo y durazno seco | Arroz y pasas | Maíz y ciruela | Avena y manzana
¿Quién fue el primer Director Supremo tras la batalla de Chacabuco? | Bernardo O'Higgins | José Miguel Carrera | Manuel Rodríguez | Diego Portales
¿Qué pueblo originario habita principalmente La Araucanía? | Mapuche | Aymara | Diaguita | Rapa Nui
¿Con qué se hacen las sopaipillas tradicionales? | Zapallo y harina | Papa y arroz | Choclo y leche | Pan y huevo
¿En qué estrecho está Punta Arenas? | De Magallanes | De Gibraltar | De Bering | De Drake
¿Quiénes ganaron el oro en dobles de tenis en Atenas 2004? | Massú y González | Ríos y Massú | González y Garín | Ríos y González
¿Cuál es el deporte nacional de Chile? | Rodeo | Fútbol | Tenis | Rayuela
¿Qué ingrediente cubre el pastel de choclo? | Pasta de maíz | Puré de papas | Pan rallado | Masa de hojas`,
  'Mundo': `
¿Cuál es la capital de Australia? | Canberra | Sídney | Melbourne | Perth
¿Cuál es el océano más grande? | Pacífico | Atlántico | Índico | Ártico
¿En qué país está Machu Picchu? | Perú | Bolivia | Ecuador | México
¿Cuál es el país más grande del mundo? | Rusia | China | Canadá | Estados Unidos
¿Cuál es el país más pequeño del mundo? | Ciudad del Vaticano | Mónaco | San Marino | Malta
¿Qué idioma se habla en Brasil? | Portugués | Español | Francés | Brasileño
¿En qué continente está Egipto? | África | Asia | Europa | Oceanía
¿Cuál es la capital de Canadá? | Ottawa | Toronto | Vancouver | Montreal
¿En qué ciudad está la Torre Eiffel? | París | Londres | Roma | Bruselas
¿Qué país tiene más habitantes: India, Brasil, Rusia o Japón? | India | Brasil | Rusia | Japón
¿Qué país tiene forma de bota? | Italia | Portugal | Japón | Noruega
¿Cuál es la capital de Argentina? | Buenos Aires | Córdoba | Rosario | Mendoza
¿Cuál es la capital de Brasil? | Brasilia | Río de Janeiro | São Paulo | Salvador
¿Cuál es la capital de Japón? | Tokio | Kioto | Osaka | Hiroshima
¿Cuál es la capital de España? | Madrid | Barcelona | Sevilla | Valencia
¿Cuál es la capital de Uruguay? | Montevideo | Asunción | Punta del Este | Paysandú
¿Cuál es la capital de Paraguay? | Asunción | Montevideo | Sucre | Encarnación
¿Cuál es la capital de Ecuador? | Quito | Guayaquil | Cuenca | Lima
¿Cuál es la capital de Colombia? | Bogotá | Medellín | Cali | Cartagena
¿Cuál es la capital de Turquía? | Ankara | Estambul | Esmirna | Antalya
¿Cuál es la capital de Suiza? | Berna | Zúrich | Ginebra | Basilea
¿Cuál es la capital de Nueva Zelanda? | Wellington | Auckland | Christchurch | Queenstown
¿Cuál es la capital de Egipto? | El Cairo | Alejandría | Luxor | Giza
¿Qué montaña es la más alta del mundo sobre el nivel del mar? | Everest | Aconcagua | Kilimanjaro | Mont Blanc
¿En qué país está el Aconcagua? | Argentina | Chile | Bolivia | Perú
¿Qué río pasa por la selva más grande del mundo? | Amazonas | Nilo | Danubio | Misisipi
¿En qué país está el Taj Mahal? | India | Irán | Pakistán | Egipto
¿En qué ciudad está el Coliseo? | Roma | Atenas | Milán | Nápoles
¿En qué ciudad está la Estatua de la Libertad? | Nueva York | Washington | Boston | Chicago
¿En qué ciudad está el Big Ben? | Londres | Dublín | Edimburgo | Manchester
¿Cuál es el desierto cálido más grande? | Sahara | Atacama | Gobi | Kalahari
¿Qué isla es la más grande del mundo? | Groenlandia | Madagascar | Cuba | Islandia
¿A qué país pertenecen las islas Galápagos? | Ecuador | Colombia | Perú | Costa Rica
¿Qué moneda se usa en Japón? | Yen | Yuan | Won | Rupia
¿Qué moneda se usa en Francia y Alemania? | Euro | Franco | Marco | Libra
¿Qué canal une el Atlántico con el Pacífico? | De Panamá | De Suez | De Corinto | De la Mancha
¿En qué país está la ciudad de Petra? | Jordania | Grecia | Turquía | Marruecos
¿Cuántos países de Sudamérica no tienen costa? | 2 | 1 | 3 | 4
¿Con cuál de estos países limita Chile? | Bolivia | Ecuador | Brasil | Uruguay
¿Entre qué dos países están las cataratas del Iguazú? | Argentina y Brasil | Perú y Bolivia | Chile y Argentina | Brasil y Uruguay`,
  'Ciencia y espacio': `
¿Qué planeta es el más grande del sistema solar? | Júpiter | Saturno | Neptuno | La Tierra
¿Qué planeta está más cerca del Sol? | Mercurio | Venus | Marte | La Tierra
¿Cuál es la fórmula del agua? | H2O | CO2 | O2 | NaCl
¿A cuántos grados Celsius hierve el agua al nivel del mar? | 100 | 50 | 80 | 120
¿Qué es un tomate para la botánica? | Una fruta | Una raíz | Una flor | Un hongo
¿Cuánto tarda más o menos la luz del Sol en llegar a la Tierra? | 8 minutos | 8 segundos | 8 horas | 8 días
¿Qué metal es líquido a temperatura ambiente? | Mercurio | Plomo | Aluminio | Plata
¿Qué parte de la planta hace la mayor parte de la fotosíntesis? | Las hojas | Las raíces | Las flores | Las semillas
¿A cuántos grados Celsius se congela el agua? | 0 | 10 | -10 | 32
¿Qué es el Sol? | Una estrella | Un planeta | Un satélite | Un cometa
¿Cuántos planetas tiene el sistema solar? | 8 | 7 | 9 | 10
¿A qué planeta le dicen el planeta rojo? | Marte | Venus | Júpiter | Mercurio
¿Qué planeta es famoso por sus grandes anillos? | Saturno | Marte | Venus | Mercurio
¿Cómo se llama nuestra galaxia? | Vía Láctea | Andrómeda | Orión | Osa Mayor
¿Cuánto tarda la Tierra en dar la vuelta al Sol? | Un año | Un día | Un mes | Diez años
¿Cuánto tarda la Tierra en girar sobre sí misma? | Un día | Una semana | Un mes | Un año
¿Cuál es el planeta más caliente del sistema solar? | Venus | Mercurio | Marte | Júpiter
¿Qué gas es el más abundante en el aire? | Nitrógeno | Oxígeno | Dióxido de carbono | Helio
¿Qué gas hace flotar los globos? | Helio | Oxígeno | Nitrógeno | Dióxido de carbono
¿De qué está hecho el diamante? | De carbono | De hielo | De vidrio | De sal
¿Qué fuerza nos mantiene pegados al suelo? | Gravedad | Magnetismo | Electricidad | Inercia
¿Qué instrumento mide la temperatura? | Termómetro | Barómetro | Brújula | Cronómetro
¿Qué aparato sirve para ver cosas muy pequeñas? | Microscopio | Telescopio | Periscopio | Estetoscopio
¿Con qué escala se compara la fuerza de los terremotos? | Richter | Celsius | Beaufort | Kelvin
¿Qué estudia la paleontología? | Los fósiles | Los volcanes | Las estrellas | Las palabras
¿Qué estudia la meteorología? | El tiempo y el clima | Los meteoritos | Los metales | Los mares
¿Cuál es el símbolo químico del oro? | Au | Ag | Or | Fe
¿Cuál es el símbolo químico del hierro? | Fe | Hi | Ir | H
¿Cuál es el símbolo químico del oxígeno? | O | Ox | Og | X
¿Qué viaja más rápido? | La luz | El sonido | Un cohete | Un avión
¿Qué se ve primero en una tormenta lejana? | El relámpago | El trueno | Los dos a la vez | El arcoíris
¿Cómo se llama el paso de líquido a gas? | Evaporación | Fusión | Condensación | Solidificación
¿Cómo se llama el paso de sólido a líquido? | Fusión | Evaporación | Sublimación | Condensación
¿Qué causa las mareas, principalmente? | La Luna | El viento | Los peces | Los volcanes
¿Qué telescopio espacial fue lanzado en 1990? | Hubble | Galileo | Apolo | Sputnik
¿Cómo se llaman las rocas que llegan del espacio al suelo? | Meteoritos | Cometas | Satélites | Estalactitas
¿Qué sale de un volcán en erupción? | Lava | Petróleo | Arena | Mercurio
¿Cuántos satélites naturales tiene la Tierra? | 1 | 0 | 2 | 4
¿Qué científica descubrió el radio y el polonio? | Marie Curie | Ada Lovelace | Jane Goodall | Rosalind Franklin
¿Quién planteó la teoría de la relatividad? | Albert Einstein | Isaac Newton | Galileo Galilei | Charles Darwin`,
  'Cuerpo humano': `
¿Cuántos huesos tiene un adulto? | 206 | 106 | 306 | 406
¿Qué gas necesitamos respirar para vivir? | Oxígeno | Helio | Hidrógeno | Metano
¿Cuál es el órgano más grande del cuerpo? | La piel | El hígado | El cerebro | El pulmón
¿Qué órgano bombea la sangre? | El corazón | El hígado | El riñón | El estómago
¿Dónde está el hueso más pequeño del cuerpo? | En el oído | En la nariz | En el dedo chico | En la muñeca
¿Cuál es el hueso más largo del cuerpo? | El fémur | El húmero | La tibia | La clavícula
¿En qué parte del cuerpo está el fémur? | En el muslo | En el brazo | En el cuello | En el pie
¿En qué parte del cuerpo está la rótula? | En la rodilla | En el codo | En el hombro | En el tobillo
¿Cuántos dientes tiene un adulto, con las muelas del juicio? | 32 | 24 | 28 | 40
¿Cuántos pulmones tenemos normalmente? | 2 | 1 | 3 | 4
¿Qué órganos filtran la sangre y forman la orina? | Los riñones | Los pulmones | El corazón | El páncreas
¿Qué parte del ojo le da su color? | El iris | La pupila | La córnea | La retina
¿Por dónde entra la luz al ojo? | Por la pupila | Por la pestaña | Por el párpado | Por el lagrimal
¿Con qué sentido usamos la nariz? | Olfato | Tacto | Gusto | Oído
¿Cuántos dedos tenemos entre manos y pies? | 20 | 10 | 15 | 25
¿Qué órgano controla el cuerpo y los pensamientos? | El cerebro | El corazón | El estómago | La médula ósea
¿Qué hueso protege al cerebro? | El cráneo | La mandíbula | La costilla | La pelvis
¿Qué huesos protegen al corazón y los pulmones? | Las costillas | Las vértebras | Las falanges | Los omóplatos
¿Cuántas costillas tiene normalmente una persona? | 24 | 12 | 18 | 30
¿Cuál es la temperatura normal del cuerpo, más o menos? | 37 °C | 30 °C | 33 °C | 41 °C
¿Qué vitamina produce la piel con el sol? | Vitamina D | Vitamina C | Vitamina A | Vitamina K
¿En qué fruta hay mucha vitamina C? | Naranja | Coco | Palta | Plátano
¿Qué mineral ayuda a tener huesos firmes? | Calcio | Cobre | Plomo | Azufre
¿Qué da el color rojo a la sangre? | La hemoglobina | El azúcar | La melanina | La saliva
¿Qué da color a la piel y al pelo? | La melanina | La hemoglobina | El calcio | La insulina
¿Cómo se llaman los dientes que se caen en la infancia? | De leche | De azúcar | De juicio | De agua
¿Con qué se mastica mejor la comida? | Con las muelas | Con los colmillos | Con las encías | Con el paladar
¿Qué tubo lleva la comida de la boca al estómago? | El esófago | La tráquea | La aorta | El intestino
¿Cómo se llama el tubo que lleva aire a los pulmones? | Tráquea | Esófago | Uretra | Vena
¿Qué órgano mide varios metros de largo? | El intestino delgado | El estómago | El hígado | La lengua
¿Qué se rompe en una fractura? | Un hueso | Un músculo | Un nervio | Una uña
¿Qué músculo ayuda a respirar y se mueve con el hipo? | El diafragma | El bíceps | El gemelo | El trapecio
¿Dónde está el bíceps? | En el brazo | En la pierna | En la espalda | En el cuello
¿Dónde está el tendón de Aquiles? | Sobre el talón | En la muñeca | En el cuello | En el hombro
¿Qué especialista atiende el corazón? | Cardiólogo | Dermatólogo | Pediatra | Oftalmólogo
¿Qué especialista atiende los ojos? | Oftalmólogo | Cardiólogo | Traumatólogo | Odontólogo
¿Qué especialista atiende la piel? | Dermatólogo | Neurólogo | Pediatra | Cardiólogo
¿Qué hace el cuerpo para enfriarse cuando hace calor? | Sudar | Tiritar | Bostezar | Estornudar
¿De qué están hechas las uñas y el pelo? | De queratina | De calcio | De grasa | De cartílago
¿Cuántas cavidades tiene el corazón humano? | 4 | 2 | 3 | 6`,
  'Historia': `
¿En qué año llegó el ser humano a la Luna? | 1969 | 1959 | 1979 | 1989
¿Quién fue la primera persona en pisar la Luna? | Neil Armstrong | Buzz Aldrin | Yuri Gagarin | John Glenn
¿Qué civilización construyó las pirámides de Giza? | Los egipcios | Los romanos | Los mayas | Los griegos
¿En qué año llegó Colón a América? | 1492 | 1942 | 1592 | 1392
¿Qué barco se hundió en 1912 tras chocar con un iceberg? | Titanic | Lusitania | Santa María | Endurance
¿Dónde se hicieron los primeros Juegos Olímpicos modernos? | Atenas | París | Londres | Roma
¿Qué cayó en Berlín en 1989? | Un muro | Un meteorito | Un puente | Una torre
¿Quién fue la primera persona en viajar al espacio? | Yuri Gagarin | Neil Armstrong | Valentina Tereshkova | Buzz Aldrin
¿Quién fue la primera mujer en viajar al espacio? | Valentina Tereshkova | Sally Ride | Amelia Earhart | Marie Curie
¿Cuál de estas fue una carabela del primer viaje de Colón? | La Pinta | La Esmeralda | La Victoria | La Covadonga
¿En qué año terminó la Segunda Guerra Mundial? | 1945 | 1918 | 1939 | 1955
¿En qué año empezó la Primera Guerra Mundial? | 1914 | 1939 | 1900 | 1925
¿En qué año empezó la Revolución francesa? | 1789 | 1689 | 1810 | 1889
¿Qué civilización construyó Machu Picchu? | Los incas | Los aztecas | Los mayas | Los mapuches
¿Dónde vivían principalmente los aztecas? | En México | En Perú | En Chile | En Cuba
¿Quién fue el primer presidente de Estados Unidos? | George Washington | Abraham Lincoln | Thomas Jefferson | Benjamin Franklin
¿Qué reina gobernó Egipto y se alió con Marco Antonio? | Cleopatra | Nefertiti | Isabel I | Juana de Arco
¿Qué ciudad romana quedó sepultada por el volcán Vesubio? | Pompeya | Venecia | Florencia | Atenas
¿Qué usaban los antiguos egipcios para escribir? | Jeroglíficos | Letras latinas | Emojis | Quipus
¿Con qué llevaban cuentas los incas? | Quipus | Ábacos | Papiros | Tablillas de cera
¿Quién dirigió el Ejército de los Andes que cruzó a Chile en 1817? | José de San Martín | Simón Bolívar | Antonio José de Sucre | Manuel Belgrano
¿En qué año proclamó Chile su Independencia? | 1818 | 1810 | 1879 | 1910
¿Quién fundó Santiago en 1541? | Pedro de Valdivia | Diego de Almagro | Francisco Pizarro | Hernán Cortés
¿Qué emperador francés perdió en Waterloo? | Napoleón | Carlomagno | Luis XIV | Julio César
¿De qué país venían los samuráis? | Japón | China | Corea | Mongolia
¿Qué pueblo del norte de Europa navegaba en drakkares? | Los vikingos | Los romanos | Los fenicios | Los persas
¿Qué construyó China para protegerse, con miles de kilómetros? | La Gran Muralla | La Gran Esfinge | El Coliseo | La Torre de Pisa
¿Qué líder luchó contra el apartheid y fue presidente de Sudáfrica? | Nelson Mandela | Martin Luther King | Mahatma Gandhi | Barack Obama
¿De qué país era Mahatma Gandhi? | India | Egipto | Turquía | Tailandia
¿Quién dijo en un discurso que tenía un sueño, en 1963? | Martin Luther King | John F. Kennedy | Nelson Mandela | Malcolm X
¿Qué filósofo griego fue maestro de Platón? | Sócrates | Aristóteles | Pitágoras | Homero
¿Cómo se llamaban los luchadores del Coliseo romano? | Gladiadores | Samuráis | Caballeros | Centauros
¿Qué enfermedad fue llamada peste negra? | La peste bubónica | La viruela | La gripe | El sarampión
¿Qué expedición dio la primera vuelta al mundo? | La de Magallanes y Elcano | La de Colón | La de Marco Polo | La de Cook
¿Hacia dónde viajó el veneciano Marco Polo? | China | América | Australia | Sudáfrica
¿Qué guerra enfrentó a Chile con Perú y Bolivia? | La Guerra del Pacífico | La Guerra Fría | La Guerra de Troya | La Guerra del Chaco
¿En qué país nació la Revolución Industrial? | Inglaterra | España | Italia | Rusia
¿Qué heroína francesa luchó con armadura en el siglo XV? | Juana de Arco | María Antonieta | Josefina | Madame Curie
¿Qué país regaló la Estatua de la Libertad a Estados Unidos? | Francia | Inglaterra | España | Italia
¿Qué se inventó primero? | La rueda | El reloj de pulsera | La imprenta | El tren`,
  'Arte y música': `
¿Quién pintó la Mona Lisa? | Leonardo da Vinci | Miguel Ángel | Pablo Picasso | Vincent van Gogh
¿Cuántas cuerdas tiene una guitarra clásica? | 6 | 4 | 5 | 8
¿Qué color sale al mezclar azul y amarillo? | Verde | Morado | Naranjo | Café
¿Cuántas teclas tiene un piano de concierto? | 88 | 66 | 76 | 100
¿Qué instrumento tocaba Beethoven? | Piano | Guitarra | Trompeta | Batería
¿Qué color sale al mezclar rojo y amarillo? | Naranjo | Verde | Morado | Café
¿Qué color sale al mezclar rojo y azul? | Morado | Verde | Naranjo | Gris
¿Qué color sale al mezclar blanco y negro? | Gris | Café | Azul | Beige
¿Quién pintó La noche estrellada? | Vincent van Gogh | Claude Monet | Salvador Dalí | Rembrandt
¿Quién pintó el Guernica? | Pablo Picasso | Joan Miró | Diego Velázquez | Francisco de Goya
¿Quién pintó relojes que se derriten? | Salvador Dalí | Pablo Picasso | Andy Warhol | Henri Matisse
¿Quién pintó Las meninas? | Diego Velázquez | Francisco de Goya | El Greco | Pablo Picasso
¿Quién pintó El grito? | Edvard Munch | Paul Gauguin | Gustav Klimt | Paul Cézanne
¿Quién esculpió el David de mármol que está en Florencia? | Miguel Ángel | Auguste Rodin | Leonardo da Vinci | Rafael
¿Quién pintó el techo de la Capilla Sixtina? | Miguel Ángel | Rafael | Botticelli | Leonardo da Vinci
¿De qué país era la pintora Frida Kahlo? | México | España | Argentina | Colombia
¿En qué museo está la Mona Lisa? | Louvre | Prado | Británico | Metropolitano
¿En qué ciudad está el Museo del Prado? | Madrid | París | Lisboa | Barcelona
¿Cuántas cuerdas tiene un violín? | 4 | 5 | 6 | 8
¿A qué familia pertenece la trompeta? | Viento metal | Cuerda | Percusión | Viento madera
¿A qué familia pertenece el tambor? | Percusión | Cuerda | Viento | Teclado
¿A qué familia pertenece el violín? | Cuerda | Viento | Percusión | Metal
¿Qué instrumento se toca con baquetas? | Batería | Flauta | Arpa | Acordeón
¿Cuántas líneas tiene un pentagrama? | 5 | 4 | 6 | 7
¿Cuántas notas musicales hay de do a si? | 7 | 5 | 6 | 8
¿Qué nota viene después de fa? | Sol | Mi | La | Re
¿Qué compositor siguió creando casi sordo? | Beethoven | Mozart | Vivaldi | Chopin
¿Quién compuso Las cuatro estaciones? | Vivaldi | Bach | Mozart | Verdi
¿De qué país era Mozart? | Austria | Italia | Francia | Rusia
¿Quién compuso El lago de los cisnes? | Chaikovski | Beethoven | Strauss | Mozart
¿En qué país nació la samba? | Brasil | Cuba | España | Argentina
¿Qué baile es típico de Buenos Aires? | Tango | Cueca | Salsa | Flamenco
¿De qué país es típico el flamenco? | España | Portugal | México | Grecia
¿De qué país es típico el mariachi? | México | Colombia | Cuba | Perú
¿Qué instrumento andino se hace con cañas de distinto largo? | Zampoña | Charango | Bombo | Quena
¿Qué instrumento de cuerda es pequeño y típico de los Andes? | Charango | Arpa | Violonchelo | Banjo
¿Cómo se llama quien dirige una orquesta? | Director | Solista | Tenor | Afinador
¿Cuál es la voz femenina más aguda? | Soprano | Contralto | Barítono | Bajo
¿De qué país viene el arte de doblar papel llamado origami? | Japón | Italia | Egipto | Rusia
¿Con qué material se hace la cerámica? | Arcilla | Madera | Vidrio | Yeso`,
  'Cine, libros y cuentos': `
¿Quién escribió Don Quijote de la Mancha? | Miguel de Cervantes | Pablo Neruda | Lope de Vega | Gabriel García Márquez
¿Quién escribió Romeo y Julieta? | William Shakespeare | Charles Dickens | Julio Verne | Homero
¿Cómo se llama el caballo de Don Quijote? | Rocinante | Babieca | Pegaso | Bucéfalo
¿Quién acompaña a Don Quijote en sus aventuras? | Sancho Panza | Lazarillo | Dulcinea | Pinocho
¿Qué le crece a Pinocho cuando miente? | La nariz | Las orejas | Los pies | La lengua
¿Quién talló a Pinocho? | Geppetto | Merlín | Andersen | Barba Azul
¿Qué pierde Cenicienta al salir del baile? | Un zapato | Una corona | Un anillo | Un guante
¿En qué se convierte el carruaje de Cenicienta a medianoche? | En zapallo | En ratón | En sandía | En piedra
¿Cuántos enanitos acompañan a Blancanieves? | 7 | 5 | 6 | 8
¿Qué fruta envenenada muerde Blancanieves? | Manzana | Pera | Uva | Durazno
¿A quién visita Caperucita Roja? | A su abuela | A su tía | A una bruja | A su hermana
¿De qué material era la casa que resistió al lobo? | De ladrillos | De paja | De madera | De vidrio
¿De qué está hecha la casita de Hansel y Gretel? | De dulces | De barro | De hielo | De huesos
¿Qué planta Juan para llegar al castillo del gigante? | Porotos mágicos | Papas | Un manzano | Trigo de oro
¿Quién perdió la carrera contra la tortuga en la fábula? | La liebre | El zorro | El caballo | El perro
¿A quién persigue Alicia al entrar al País de las Maravillas? | A un conejo blanco | A un gato negro | A un ratón | A un pájaro
¿Quién escribió El principito? | Antoine de Saint-Exupéry | Julio Verne | Victor Hugo | Alejandro Dumas
¿Qué flor cuida el principito en su planeta? | Una rosa | Un tulipán | Un girasol | Una margarita
¿Quién escribió Veinte mil leguas de viaje submarino? | Julio Verne | H. G. Wells | Mark Twain | Jack London
¿Cómo se llama el capitán del submarino Nautilus? | Nemo | Garfio | Ahab | Sparrow
¿Quién escribió Cien años de soledad? | Gabriel García Márquez | Mario Vargas Llosa | Isabel Allende | Julio Cortázar
¿Quién escribió La casa de los espíritus? | Isabel Allende | Gabriela Mistral | Marcela Paz | María Luisa Bombal
¿Qué autora chilena creó a Papelucho? | Marcela Paz | Isabel Allende | Gabriela Mistral | Alicia Morel
¿Qué detective vive en el 221B de Baker Street? | Sherlock Holmes | Hércules Poirot | Auguste Dupin | El padre Brown
¿Cómo se llama el amigo y ayudante de Sherlock Holmes? | Watson | Moriarty | Lestrade | Hudson
¿Quién escribió Frankenstein? | Mary Shelley | Bram Stoker | Edgar Allan Poe | Jane Austen
¿Quién escribió Drácula? | Bram Stoker | Mary Shelley | Oscar Wilde | Edgar Allan Poe
¿Qué clase de animal es Moby Dick? | Un cachalote | Un tiburón | Un pulpo | Un delfín
¿Quién es el arquero que roba a los ricos para dar a los pobres? | Robin Hood | Guillermo Tell | El Zorro | Lancelot
¿Qué rey sacó una espada de una piedra? | Arturo | Ricardo | Midas | Salomón
¿Qué convierte en oro el rey Midas? | Todo lo que toca | Todo lo que mira | Todo lo que dice | Todo lo que sueña
¿Qué usaron los griegos para entrar a Troya? | Un caballo de madera | Un túnel | Un barco volador | Un puente de oro
¿Cómo se llama la hazaña de Ulises contada por Homero? | La Odisea | La Eneida | El Cid | La Celestina
¿Qué premio de cine se entrega cada año en Hollywood? | Óscar | Goya | César | Ariel
¿Qué actor mudo usaba bastón, bigote y sombrero hongo? | Charles Chaplin | Buster Keaton | Cantinflas | Harold Lloyd
¿Qué dos hermanos franceses hicieron las primeras funciones de cine? | Los Lumière | Los Wright | Los Grimm | Los Marx
¿Quiénes recopilaron cuentos como Hansel y Gretel? | Los hermanos Grimm | Los hermanos Wright | Los hermanos Lumière | Los tres mosqueteros
¿Quién escribió La sirenita y El patito feo? | Hans Christian Andersen | Charles Perrault | Esopo | Lewis Carroll
¿En qué se transforma el patito feo? | En cisne | En ganso | En águila | En pavo real
¿Cómo se llama el niño que no quiere crecer y vive en Nunca Jamás? | Peter Pan | Oliver Twist | Tom Sawyer | Pulgarcito`,
  'Deportes': `
¿Cuántos jugadores por equipo hay en la cancha en el fútbol? | 11 | 9 | 10 | 12
¿Cada cuántos años se juega el Mundial de fútbol? | 4 | 2 | 3 | 5
¿En qué deporte se usa una raqueta y se dice "ace"? | Tenis | Golf | Hockey | Béisbol
¿Cuántos puntos vale un triple en básquetbol? | 3 | 1 | 2 | 4
¿Cuántos anillos tiene el símbolo olímpico? | 5 | 4 | 6 | 7
¿Cuántos kilómetros mide más o menos un maratón? | 42 | 21 | 10 | 100
¿Qué país ganó el Mundial de fútbol de 2022? | Argentina | Francia | Brasil | Croacia
¿Qué país ganó el Mundial de fútbol de 2018? | Francia | Croacia | Alemania | Bélgica
¿Qué país ganó el Mundial de fútbol de 2014? | Alemania | Brasil | Argentina | España
¿Qué país ganó el Mundial de fútbol de 2010? | España | Países Bajos | Uruguay | Italia
¿Dónde se jugó el Mundial de fútbol de 2014? | Brasil | Sudáfrica | Rusia | Alemania
¿Qué país ganó el primer Mundial de fútbol, en 1930? | Uruguay | Argentina | Brasil | Italia
¿Cuántos jugadores por equipo hay en la cancha en el básquetbol? | 5 | 6 | 7 | 4
¿Cuántos jugadores por equipo hay en la cancha en el vóleibol? | 6 | 5 | 7 | 8
¿Cuántos jugadores por equipo parten un partido de rugby tradicional? | 15 | 11 | 13 | 10
¿Cuántos minutos dura un partido de fútbol sin alargue? | 90 | 80 | 100 | 60
¿Qué tarjeta expulsa a un jugador en el fútbol? | Roja | Amarilla | Verde | Azul
¿Desde cuántos metros, más o menos, se patea un penal? | 11 | 9 | 15 | 20
¿Cuántos puntos vale un tiro libre en básquetbol? | 1 | 2 | 3 | 4
¿Cómo se llama cuando un jugador hace tres goles en un partido? | Triplete | Doblete | Autogol | Chilena
¿En qué deporte se hace un "strike" botando todos los palitroques? | Bowling | Golf | Billar | Tenis
¿En qué deporte se busca un "hoyo en uno"? | Golf | Tenis | Béisbol | Croquet
¿En qué deporte se pelea sobre un tatami y nació en Japón? | Judo | Boxeo | Esgrima | Capoeira
¿Qué deporte se practica con espada, florete o sable? | Esgrima | Judo | Equitación | Tiro con arco
¿De qué color es el cinturón de quien empieza en judo? | Blanco | Negro | Rojo | Azul
¿Qué torneo de tenis se juega sobre pasto en Londres? | Wimbledon | Roland Garros | US Open | Abierto de Australia
¿Sobre qué superficie se juega Roland Garros? | Arcilla | Pasto | Cemento | Arena
¿De qué país es el velocista Usain Bolt? | Jamaica | Estados Unidos | Kenia | Cuba
¿Cuántos metros corre un velocista en la prueba más corta de pista olímpica? | 100 | 50 | 200 | 400
¿De qué país es Lionel Messi? | Argentina | Brasil | Uruguay | España
¿De qué país era Pelé? | Brasil | Argentina | Portugal | Colombia
¿De qué país es el tenista Rafael Nadal? | España | Argentina | Italia | Suiza
¿Qué chileno fue número uno del mundo en tenis en 1998? | Marcelo Ríos | Nicolás Massú | Fernando González | Hans Gildemeister
¿De qué color es la medalla del primer lugar? | Oro | Plata | Bronce | Platino
¿Cuántas pruebas tiene un triatlón? | 3 | 2 | 5 | 10
¿Qué disciplinas tiene el triatlón? | Nado, bicicleta y trote | Salto, tiro y nado | Remo, trote y esquí | Bicicleta, remo y vela
¿Qué color de camiseta usa el líder del Tour de Francia? | Amarillo | Verde | Rosado | Blanco
¿Qué pieza del ajedrez se mueve en forma de L? | Caballo | Torre | Alfil | Dama
¿Cómo termina una partida de ajedrez cuando el rey no puede escapar? | Jaque mate | Enroque | Tablas | Gambito
¿Qué estilo de natación se nada mirando al techo? | Espalda | Mariposa | Crol | Pecho`,
  'Comida': `
¿Con qué grano se hacen las cabritas o palomitas? | Maíz | Arroz | Trigo | Avena
¿Cuál es el ingrediente principal del guacamole? | Palta | Tomate | Limón | Pepino
¿De dónde sale el chocolate? | Del cacao | Del café | Del coco | De la vainilla
¿Qué se necesita para que el pan suba? | Levadura | Sal | Aceite | Azúcar flor
¿De qué país es típico el sushi? | Japón | China | Tailandia | Corea
¿Qué fruta seca es la pasa? | Uva | Ciruela | Higo | Guinda
¿De qué país viene la pizza? | Italia | Grecia | Francia | España
¿De qué país son típicos los tacos? | México | Perú | España | Colombia
¿De qué país es típica la paella? | España | Italia | Portugal | Francia
¿De qué país es típico el ceviche con leche de tigre? | Perú | Argentina | Paraguay | Cuba
¿De qué país es típico el kimchi? | Corea | Japón | India | Vietnam
¿De qué país es típica la feijoada? | Brasil | México | Bolivia | Venezuela
¿Con qué fruta se hacen los huesillos? | Durazno | Ciruela | Damasco | Higo
¿Con qué se hace el queso? | Con leche | Con harina | Con huevo | Con arroz
¿Con qué fruta se hace el vino? | Uva | Manzana | Frutilla | Naranja
¿Con qué se hace el aceite de oliva? | Aceitunas | Maravilla | Maíz | Nueces
¿Con qué se hace el tofu? | Soya | Leche de vaca | Arroz | Papa
¿Con qué se hace el hummus? | Garbanzos | Lentejas | Porotos | Arvejas
¿Con qué se hace el puré más común? | Papas | Arroz | Fideos | Lechuga
¿Qué verdura hace llorar al picarla? | Cebolla | Zanahoria | Pepino | Lechuga
¿Qué verdura es naranja y crece bajo tierra? | Zanahoria | Tomate | Zapallo | Berenjena
¿Cuál de estas es una legumbre? | Lenteja | Arroz | Papa | Betarraga
¿Cuál de estas frutas tiene las semillas por fuera? | Frutilla | Kiwi | Naranja | Melón
¿Qué fruta tiene una corona de hojas y cáscara dura? | Piña | Mango | Papaya | Sandía
¿De qué está hecha la mayonesa? | Aceite y huevo | Leche y harina | Tomate y sal | Queso y agua
¿Qué lleva un sándwich Barros Luco? | Carne y queso derretido | Pescado y limón | Pollo y piña | Jamón y mermelada
¿Qué lleva un completo italiano? | Palta, tomate y mayonesa | Chucrut y queso | Lechuga y pepino | Huevo y tocino
¿Por qué se llama italiano el completo? | Por los colores de la bandera | Nació en Roma | Lleva pizza | Lo inventó un italiano
¿Qué es el merkén? | Un ají ahumado | Un queso de cabra | Un pan amasado | Un pescado seco
¿Qué es el pebre? | Una salsa con cilantro | Un postre de leche | Una sopa de algas | Un tipo de pan
¿Qué alga comestible se vende en Chile en paquetes secos? | Cochayuyo | Espinaca | Acelga | Diente de dragón
¿Qué especia le da color amarillo al curry? | Cúrcuma | Canela | Comino | Pimienta
¿Qué especia es un palito enrollado de corteza? | Canela | Clavo de olor | Vainilla | Anís
¿De dónde se saca el azúcar común? | De caña o remolacha | De la sandía | De la papa | De la miel
¿Qué bebida se prepara con hojas en agua caliente? | Té | Café | Chocolate | Jugo
¿Qué se usa para hacer merengue? | Claras de huevo | Yemas de huevo | Crema y pan | Maicena
¿Cómo le dicen en Chile al maíz? | Choclo | Elote | Jojoto | Mazorquilla
¿Cómo le dicen en otros países a la palta? | Aguacate | Calabaza | Papaya | Mango
¿Cómo le dicen en otros países a la frutilla? | Fresa | Frambuesa | Cereza | Mora
¿Cuál de estos quesos tiene hoyos? | Emmental | Parmesano | Mozzarella | Queso crema`,
  'Números y lógica': `
¿Cuántos minutos hay en un día? | 1.440 | 1.000 | 2.400 | 3.600
¿Cuánto es 7 por 8? | 56 | 54 | 48 | 64
¿Cuántos lados tiene un hexágono? | 6 | 5 | 7 | 8
¿Cuántos días tiene un año bisiesto? | 366 | 365 | 364 | 360
¿Qué número es la X en números romanos? | 10 | 5 | 50 | 100
¿Cuántos segundos hay en una hora? | 3.600 | 600 | 6.000 | 1.440
¿Cuánto es la mitad de la mitad de 100? | 25 | 50 | 20 | 10
¿Cuánto es 9 por 9? | 81 | 72 | 89 | 99
¿Cuánto es 12 por 12? | 144 | 124 | 132 | 156
¿Cuánto es 15 por 4? | 60 | 45 | 55 | 64
¿Cuánto es 100 menos 37? | 63 | 73 | 67 | 57
¿Cuánto es el 10 % de 250? | 25 | 10 | 50 | 2,5
¿Cuánto es el 25 % de 80? | 20 | 25 | 40 | 15
¿Cuánto es 2 más 2 por 3? | 8 | 12 | 10 | 7
¿Cuál es la raíz cuadrada de 81? | 9 | 8 | 7 | 18
¿Cuántos lados tiene un octógono? | 8 | 6 | 7 | 10
¿Cuántos lados tiene un pentágono? | 5 | 4 | 6 | 8
¿Cuántas caras tiene un cubo? | 6 | 4 | 8 | 12
¿Cuántos puntos suman las caras opuestas de un dado? | 7 | 6 | 8 | 9
¿Cuántos puntos suma un dado completo? | 21 | 18 | 24 | 36
¿Cuántas cartas tiene un naipe inglés sin comodines? | 52 | 40 | 48 | 54
¿Cuántas casillas tiene un tablero de ajedrez? | 64 | 32 | 81 | 100
¿Cuántas horas tiene una semana? | 168 | 144 | 124 | 240
¿Cuántas semanas completas tiene un año? | 52 | 48 | 50 | 56
¿Cuántos meses tienen 31 días? | 7 | 5 | 6 | 8
¿Cuántos meses tienen 28 días o más? | 12 | 1 | 6 | 11
¿Cuántos años son un siglo? | 100 | 10 | 50 | 1.000
¿Cuántos años son una década? | 10 | 5 | 20 | 100
¿Cuántas unidades hay en una docena? | 12 | 10 | 20 | 24
¿Cuántos gramos tiene un kilo? | 1.000 | 100 | 500 | 10.000
¿Cuántos centímetros tiene un metro? | 100 | 10 | 60 | 1.000
¿Cuántos mililitros tiene un litro? | 1.000 | 100 | 10 | 500
¿Qué número romano es el 50? | L | C | X | D
¿Qué número romano es el 100? | C | L | M | D
¿Qué número romano es el 9? | IX | XI | VIIII | VI
¿Qué número sigue? 2, 4, 8, 16… | 32 | 18 | 24 | 30
¿Qué número sigue? 1, 1, 2, 3, 5, 8… | 13 | 11 | 12 | 16
¿Qué número sigue? 1, 4, 9, 16… | 25 | 20 | 23 | 32
¿Cuál de estos números es primo? | 17 | 15 | 21 | 27
Si 3 gatos cazan 3 ratones en 3 minutos, ¿cuánto tardan 100 gatos en cazar 100 ratones? | 3 minutos | 100 minutos | 33 minutos | 1 minuto
¿Qué pesa más: un kilo de plumas o un kilo de plomo? | Pesan lo mismo | El plomo | Las plumas | Depende del día
¿Cuántos grados tiene un círculo completo? | 360 | 180 | 90 | 100`,
  'Palabras y refranes': `
¿Cuál es el sinónimo de "contento"? | Alegre | Triste | Cansado | Serio
¿Cuál es el sinónimo de "veloz"? | Rápido | Lento | Pesado | Fuerte
¿Cuál es el antónimo de "antiguo"? | Moderno | Viejo | Grande | Lejano
¿Cuál es el antónimo de "generoso"? | Tacaño | Amable | Rico | Simpático
¿Cuál es el antónimo de "amanecer"? | Anochecer | Mañana | Mediodía | Despertar
A caballo regalado… | no se le miran los dientes | se le da agua | se le compra montura | se le pone nombre
Más vale pájaro en mano… | que cien volando | que dos en la jaula | que gato en el techo | que nada en el plato
Al mal tiempo… | buena cara | mal paraguas | buen abrigo | poca risa
Camarón que se duerme… | se lo lleva la corriente | sueña con el mar | termina en la olla | no paga arriendo
En casa de herrero… | cuchillo de palo | todo es de oro | nadie duerme | se come tarde
Ojos que no ven… | corazón que no siente | pies que tropiezan | boca que calla | manos que buscan
No por mucho madrugar… | amanece más temprano | se duerme mejor | se gana más plata | llega antes la micro
Perro que ladra… | no muerde | no come | no duerme | tiene hambre
El que mucho abarca… | poco aprieta | mucho gana | nada pierde | todo lo rompe
Dime con quién andas… | y te diré quién eres | y te diré dónde vives | y me voy contigo | y yo te sigo
Quien ríe último… | ríe mejor | llegó tarde | entendió el chiste | paga la cuenta
A quien madruga… | Dios lo ayuda | le da sueño | nadie lo saluda | le toca lavar
Más sabe el diablo por viejo… | que por diablo | que por malo | que por sabio | que por rico
¿Qué palabra se lee igual al revés? | Reconocer | Computador | Ventana | Caminar
¿Cuál de estos nombres se lee igual al revés? | Ana | Eva | Sara | Luz
¿Cuántas letras tiene el abecedario español? | 27 | 25 | 26 | 30
¿Qué letra tiene el español y no el inglés? | Ñ | K | W | X
¿Cómo se dice "gracias" en inglés? | Thank you | Please | Sorry | Hello
¿Cómo se dice "gracias" en francés? | Merci | Grazie | Danke | Obrigado
¿Cómo se dice "gracias" en italiano? | Grazie | Merci | Danke | Arigato
¿Cómo se dice "hola" en italiano? | Ciao | Bonjour | Hallo | Olá
¿Cómo se dice "perro" en inglés? | Dog | Cat | Bird | Duck
¿Cómo se dice "mariposa" en inglés? | Butterfly | Dragonfly | Firefly | Buttercup
¿En qué idioma "arigato" es gracias? | Japonés | Chino | Coreano | Árabe
¿Qué significa "al tiro" en Chile? | De inmediato | Muy lejos | Con puntería | Nunca
¿Qué significa "fome" en Chile? | Aburrido | Hambriento | Divertido | Enojado
¿Qué significa "pololo" en Chile? | Novio | Primo | Vecino | Profesor
¿Qué significa "guata" en Chile? | Barriga | Cabeza | Espalda | Nariz
¿Qué significa "cachái" en Chile? | ¿Entiendes? | ¿Tienes frío? | ¿Vienes? | ¿Cuánto vale?
¿Qué es una "guagua" en Chile? | Un bebé | Un bus | Un perro | Un juguete
¿Qué es una "micro" en Chile? | Un bus | Un micrófono | Un horno | Una hormiga
¿Qué palabra tiene más letras? | Murciélago | Ventana | Zapato | Cuaderno
¿Cuál está bien escrita? | Haya | Haiga | Halla sido | Aiga
¿Qué tipo de palabra es "correr"? | Verbo | Sustantivo | Adjetivo | Artículo
¿Qué tipo de palabra es "bonito"? | Adjetivo | Verbo | Pronombre | Preposición
¿Cómo se llama quien habla varios idiomas? | Políglota | Monólogo | Anónimo | Tartamudo`,
  'Inventos y tecnología': `
¿Quién patentó el teléfono en 1876? | Alexander Graham Bell | Thomas Edison | Nikola Tesla | Guillermo Marconi
¿Qué hermanos lograron volar un avión en 1903? | Los Wright | Los Lumière | Los Grimm | Los Montgolfier
¿Qué hermanos hicieron volar un globo de aire caliente en 1783? | Los Montgolfier | Los Wright | Los Lumière | Los Marx
¿Quién creó en Europa la imprenta de tipos móviles? | Gutenberg | Galileo | Copérnico | Leonardo da Vinci
¿Qué inventor es famoso por la ampolleta y el fonógrafo? | Thomas Edison | Isaac Newton | Louis Pasteur | Henry Ford
¿Quién mejoró la máquina de vapor en el siglo XVIII? | James Watt | Albert Einstein | Henry Ford | Alfred Nobel
¿Quién inventó la dinamita? | Alfred Nobel | Thomas Edison | Marie Curie | Samuel Morse
¿Qué código usa puntos y rayas? | Morse | Braille | Binario | QR
¿Qué sistema permite leer con los dedos? | Braille | Morse | Taquigrafía | Jeroglíficos
¿Quién descubrió la penicilina? | Alexander Fleming | Louis Pasteur | Marie Curie | Robert Koch
¿Dónde se inventó el papel? | China | Egipto | Italia | Francia
¿Dónde se inventó la pólvora? | China | España | Rusia | Turquía
¿Qué instrumento indica el norte? | Brújula | Termómetro | Reloj | Balanza
¿Qué dos dígitos usa el código binario? | 0 y 1 | 1 y 2 | 2 y 3 | 0 y 9
¿Qué significa la sigla PC? | Computador personal | Pantalla clara | Punto de conexión | Programa central
¿Qué significa USB, en sus dos primeras letras? | Universal Serial | Ultra Sonic | United States | User System
¿Qué parte del computador es su "cerebro"? | El procesador | El mouse | La pantalla | El parlante
¿Con qué se escribe en un computador? | Con el teclado | Con el parlante | Con la impresora | Con el escáner
¿Qué hace una impresora 3D? | Crea objetos por capas | Muestra películas | Copia sonidos | Saca fotos
¿Qué permite el GPS? | Saber dónde estás | Escuchar música | Cocinar rápido | Traducir voces
¿Qué se lee apuntando la cámara a un cuadrado blanco y negro? | Un código QR | Un código Morse | Un disquete | Un casete
¿Qué significa "www" en internet? | World Wide Web | World Web Wide | Wireless Web World | Web World Work
¿Quién creó la World Wide Web? | Tim Berners-Lee | Bill Gates | Steve Jobs | Alan Turing
¿Qué símbolo lleva siempre un correo electrónico? | @ | # | & | %
¿Qué científica es considerada pionera de la programación? | Ada Lovelace | Marie Curie | Jane Austen | Frida Kahlo
¿Qué energía producen los paneles solares? | Electricidad | Petróleo | Viento | Carbón
¿Qué mueve a un aerogenerador? | El viento | El agua | El Sol | El carbón
¿Qué aparato conserva la comida fría? | Refrigerador | Microondas | Licuadora | Horno
¿Qué aparato sirve para ver planetas lejanos? | Telescopio | Microscopio | Periscopio | Caleidoscopio
¿Qué se usa para ver sobre el agua desde un submarino? | Periscopio | Telescopio | Microscopio | Retrovisor
¿Qué medio de transporte usa rieles? | Tren | Avión | Bus | Barco
¿Cuál de estos vehículos no lleva motor? | Bicicleta común | Moto | Camión | Helicóptero
¿Qué vehículo despega en vertical con hélices? | Helicóptero | Planeador | Avión de pasajeros | Globo
¿Qué guardaba música en cinta magnética? | El casete | El disco de vinilo | El libro | La radio
¿Dónde se guardan archivos cuando se dice "en la nube"? | En servidores de internet | En un satélite | En el aire | En la pantalla
¿Qué mide un velocímetro? | La velocidad | La temperatura | El peso | La distancia
¿Qué mide un cronómetro? | El tiempo | El calor | La altura | El ruido
¿Qué material se usa para fabricar vidrio? | Arena | Madera | Petróleo | Algodón
¿De dónde sale el papel, principalmente? | De la madera | De la arena | Del plástico | Del cuero
¿Qué satélite fue el primero en órbita, en 1957? | Sputnik 1 | Apolo 11 | Hubble | Voyager 1`,
  'Acertijos': `
Tiene agujas y no pincha. ¿Qué es? | El reloj | El cactus | El erizo | La costurera
Mientras más le quitas, más grande se pone. ¿Qué es? | Un hoyo | Un globo | Una torta | Una deuda
Tiene dientes y no come. ¿Qué es? | El peine | El tiburón | El tenedor | El bebé
Tiene ojo y no ve. ¿Qué es? | La aguja | El topo | El botón | La papa frita
Se moja mientras seca. ¿Qué es? | La toalla | El secador | El sol | El paraguas
Tiene cuello y no tiene cabeza. ¿Qué es? | La botella | La jirafa | El sombrero | La bufanda
Tiene patas y no camina. ¿Qué es? | La mesa | El caracol | El zapato | La culebra
Tiene hojas y no es árbol. ¿Qué es? | El libro | El pino | El helecho | La lechuga
Sube y baja, pero no se mueve de su lugar. ¿Qué es? | La escalera | El ascensor | El avión | La pelota
Es tuyo, pero los demás lo usan más que tú. ¿Qué es? | Tu nombre | Tu cepillo | Tu cama | Tu celular
Si lo nombras, se rompe. ¿Qué es? | El silencio | El vidrio | Un secreto | Un huevo
Siempre está por llegar, pero nunca llega. ¿Qué es? | El mañana | La micro | El correo | El verano
Vuela sin alas y llora sin ojos. ¿Qué es? | La nube | El murciélago | El volantín | El fantasma
Blanca por dentro, verde por fuera. Si quieres que te lo diga, espera. ¿Qué es? | La pera | La manzana | La sandía | La palta
Oro parece, plata no es. ¿Qué es? | El plátano | La moneda | El limón | El anillo
Adivina, adivinanza: tiene corona y no es rey, tiene escamas y no es pez. ¿Qué es? | La piña | El dragón | El cocodrilo | La sirena
Va siempre contigo, pero en la oscuridad te abandona. ¿Qué es? | Tu sombra | Tu perro | Tu reflejo | Tu suerte
Viaja por todo el mundo sin salir de su esquina. ¿Qué es? | El sello de una carta | El avión | El boxeador | El semáforo
¿Qué tiene ciudades sin casas y ríos sin agua? | Un mapa | Un desierto | Un sueño | La Luna
¿Qué se puede atrapar, pero no lanzar? | Un resfrío | Una pelota | Un pez | Una mosca
Un gallo pone un huevo en la punta del techo. ¿Para qué lado cae? | Los gallos no ponen huevos | Al lado derecho | Al lado izquierdo | Al lado del viento
¿Qué pasa una vez en un minuto, dos en un momento y ninguna en un siglo? | La letra M | Un suspiro | Un segundo | Un parpadeo
Entras con un fósforo a una pieza con una vela, una estufa y un farol. ¿Qué enciendes primero? | El fósforo | La vela | La estufa | El farol
Corres una carrera y pasas al segundo. ¿En qué lugar quedas? | Segundo | Primero | Tercero | Último
El papá de Juan tiene 5 hijos: Lala, Lele, Lili, Lolo y… ¿quién? | Juan | Lulu | Lala otra vez | Pepe
Tienes 6 manzanas y yo te quito 4. ¿Cuántas tengo yo? | 4 | 2 | 6 | 10
¿Cuántos animales de cada especie subió Moisés al arca? | Ninguno, fue Noé | Dos | Uno | Siete
Un tren eléctrico va al norte. ¿Hacia dónde va el humo? | No echa humo | Al sur | Al norte | Hacia arriba
¿Qué mes tiene 28 días? | Todos | Febrero | Enero | Ninguno
Si un ladrillo pesa un kilo más medio ladrillo, ¿cuánto pesa el ladrillo? | 2 kilos | 1 kilo y medio | 1 kilo | 3 kilos
Un caracol sube 3 metros de día y baja 2 de noche. ¿Cuándo sale de un pozo de 5 metros? | Al tercer día | Al quinto día | Al segundo día | Nunca
¿Qué puedes tener en la mano derecha, pero nunca en la izquierda? | El codo izquierdo | Un guante | Un reloj | Un lápiz
¿Qué se quiebra sin tocarlo? | Una promesa | Un plato | Una rama | Un vaso
Le das de comer y vive, le das de beber y muere. ¿Qué es? | El fuego | El pez | El cactus | El robot
Todos pasan por mí, pero yo nunca paso por nadie. ¿Quién soy? | La calle | El río | El viento | El tren
Redondo como un queso y nadie puede darle un beso. ¿Qué es? | El Sol | Un plato | El reloj | Un botón
Cuando está en el agua no se moja. ¿Qué es? | El reflejo | El pez | El bote | El pato
¿Cuántas veces se puede restar 5 de 25? | Una sola, después es 20 | Cinco | Cuatro | Infinitas
Una madre tiene 6 hijas y cada hija tiene un hermano. ¿Cuántos hijos tiene en total? | 7 | 12 | 6 | 13`,
  'Curiosidades raras': `
¿Qué hace una nutria marina para no separarse mientras duerme? | Se toma de la mano | Se amarra la cola | Ronca fuerte | Se muerde la oreja
¿Qué forma tiene la pupila de una cabra? | Rectangular | Redonda | De estrella | De corazón
¿Dónde tienen las orejas los saltamontes? | En la panza | En las antenas | En las alas | En la cabeza
¿Cómo se llama el miedo a las arañas? | Aracnofobia | Claustrofobia | Acrofobia | Hidrofobia
¿A qué le teme alguien con claustrofobia? | A los espacios cerrados | A los payasos | A los ascensores rápidos | A la Navidad
¿A qué le teme alguien con acrofobia? | A las alturas | A los acróbatas | A las abejas | A los ácidos
¿Qué animal puede sobrevivir un tiempo sin cabeza? | La cucaracha | El ratón | La paloma | La rana
¿Qué ser diminuto sobrevivió un viaje expuesto al espacio? | El tardígrado | La pulga | La hormiga | El piojo
¿Qué hace la estrella de mar si pierde un brazo? | Le crece otro | Se convierte en pez | Cambia de color | Deja de moverse para siempre
¿Qué come la mayoría de los mosquitos machos? | Néctar | Sangre | Hojas | Otros mosquitos
¿Cómo duermen los delfines? | Con medio cerebro a la vez | Boca abajo en la arena | No duermen nunca | Fuera del agua
¿Cuántas cámaras tiene el estómago de una vaca? | 4 | 1 | 2 | 7
¿Qué ave parece hacer un corazón cuando junta el cuello con su pareja? | El cisne | El pavo | La gallina | El búho
¿Qué fruta flota en el agua? | La manzana | La uva | La cereza | La aceituna
¿Qué instrumento mide los terremotos? | El sismógrafo | El termómetro | El velocímetro | El altímetro
¿Por qué estornudan algunas personas al mirar el Sol? | Por un reflejo del cuerpo | Por alergia a la luz | Por el polvo solar | Porque tienen frío
¿Con qué frecuencia parpadeamos despiertos, más o menos? | 15 veces por minuto | 1 vez por minuto | 100 veces por minuto | 1 vez por hora
¿Cuánto pesa más o menos el cerebro de un adulto? | 1,4 kilos | 200 gramos | 5 kilos | 8 kilos
¿Qué huella, además de la digital, es única en cada persona? | La de la lengua | La del codo | La de la rodilla | La de la sombra
¿Qué planeta gira tan acostado que parece rodar? | Urano | Marte | Venus | La Tierra
¿Dónde está el volcán más alto conocido del sistema solar? | En Marte | En la Luna | En Hawái | En Venus
¿Por qué no hay sonido en el espacio? | Porque no hay aire | Porque hace frío | Porque está oscuro | Porque está lejos
¿Qué país tiene más pirámides antiguas que Egipto? | Sudán | México | Perú | Italia
¿En qué país hay una torre famosa por estar inclinada? | Italia | Francia | España | Grecia
¿Qué país tiene un dragón en su bandera? | Bután | Japón | Chile | Suecia
¿Qué ciudad está en dos continentes? | Estambul | Roma | El Cairo | Atenas
¿Qué país tiene canguros, koalas y ornitorrincos? | Australia | Sudáfrica | India | Brasil
¿Qué ingrediente hace picante al ají? | La capsaicina | La cafeína | La vitamina C | La sal
¿Qué hace "pop" en las cabritas? | El vapor de agua | El aceite | El aire frío | La mantequilla
¿Qué contiene naturalmente el plátano que lo hace un poquito radiactivo? | Potasio | Uranio | Hierro | Plomo
¿Qué animal hace caca con la que se fabrica un café muy caro? | La civeta | El conejo | El loro | La cabra
¿Qué color no ven bien muchas personas daltónicas? | El rojo y el verde | El blanco y el negro | El azul y el negro | Ninguno
¿Qué objeto lanzan los novios o las novias en algunos matrimonios? | El ramo | El zapato | El pastel | El anillo
¿Cómo se llama la palabra que imita un sonido, como "guau"? | Onomatopeya | Metáfora | Trabalenguas | Sinónimo
¿Cómo se llama una palabra que se lee igual al revés? | Palíndromo | Anagrama | Acróstico | Refrán
¿Qué es un "déjà vu"? | Sentir que ya viviste algo | Un postre francés | Un baile antiguo | Olvidar tu nombre
¿Qué pasa si mezclas todos los colores de la luz? | Sale blanco | Sale negro | Sale café | Sale morado`
};
module.exports = Object.entries(TEMAS).map(([nombre, t]) => ({ nombre, preguntas: t.trim().split('\n').map(l => l.split('|').map(x => x.trim())) }));
