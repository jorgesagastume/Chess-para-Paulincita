import type { Lesson } from '../types/chess';

export const LESSONS: Lesson[] = [
  // =========================================================
  // ETAPA 1: CÓMO MOVER CADA PIEZA
  // =========================================================
  {
    id: 'piece-pawn',
    order: 1,
    category: 'pieces',
    categoryLabel: 'Etapa 1 · Movimiento de Piezas',
    title: 'El Peón',
    subtitle: 'Pasos firmes hacia adelante y captura diagonal',
    pieceIcon: 'p',
    difficultyTag: 'Principiante',
    conceptSummary:
      'El peón es el alma del ajedrez. Avanza hacia adelante de una en una casilla (o dos desde su casilla inicial), pero siempre captura en diagonal. Nunca puede retroceder.',
    keyTakeaways: [
      'Desde su casilla inicial puede avanzar 1 o 2 casillas.',
      'Captura únicamente 1 casilla en diagonal hacia adelante.',
      'Al llegar al otro extremo del tablero se corona en Dama, Torre, Alfil o Caballo.',
    ],
    steps: [
      {
        id: 'pawn-1',
        title: 'Primer paso doble',
        instruction:
          'Mueve tu peón blanco de e2 dos casillas hacia adelante hasta e4 para abrir el juego.',
        hint: 'Haz clic en el peón de e2 y llévalo a la casilla e4.',
        fen: '4k3/8/8/8/8/8/4P3/4K3 w - - 0 1',
        acceptedMoves: ['e2e4'],
        highlightSquares: ['e4'],
        arrows: [{ from: 'e2', to: 'e4', color: '#1B5E3A' }],
        wrongMoveFeedback:
          'Casi, mi princesa. Desde su casilla inicial e2, el peón puede dar un salto doble directo hasta e4.',
        successMessage:
          '¡Perfecto, mi cachetoncita! Mover el peón a e4 controla el centro desde la primera jugada.',
        demoFen: '4k3/8/8/2p5/8/8/2P5/4K3 w - - 0 1',
        demoMoves: [
          {
            from: 'c2',
            to: 'c3',
            caption: 'Ejemplo: un peón en otra columna avanza 1 casilla hacia adelante sin retroceder.',
          },
          {
            fen: '4k3/8/8/2p5/8/8/2P5/4K3 w - - 0 1',
            from: 'c2',
            to: 'c4',
            trailSquares: ['c3'],
            caption: 'Desde su casilla inicial también puede avanzar 2 casillas de golpe.',
          },
          {
            fen: '4k3/8/8/2p5/1P6/8/8/4K3 w - - 0 1',
            from: 'b4',
            to: 'c5',
            caption: 'Y siempre captura en diagonal hacia adelante.',
          },
        ],
      },
      {
        id: 'pawn-2',
        title: 'Captura en diagonal',
        instruction:
          'El peón negro en e5 bloquea el frente, pero puedes capturarlo en diagonal con tu peón de d4.',
        hint: 'El peón avanza recto, pero come en diagonal. Mueve de d4 a e5.',
        fen: '4k3/8/8/4p3/3P4/8/8/4K3 w - - 0 1',
        acceptedMoves: ['d4e5'],
        highlightSquares: ['e5'],
        arrows: [{ from: 'd4', to: 'e5', color: '#B45309' }],
        wrongMoveFeedback:
          'Recuerda que los peones capturan en diagonal hacia adelante. Intenta capturar en e5.',
        successMessage:
          '¡Excelente captura! El peón siempre ataca las dos casillas diagonales frente a él.',
      },
      {
        id: 'pawn-3',
        title: '¡Coronación!',
        instruction:
          'Tu peón está en e7, a un paso de la última fila. Llévalo a e8 y elige convertirlo en Dama.',
        hint: 'Avanza el peón de e7 a e8 y selecciona la Dama en el menú.',
        fen: 'k7/4P3/8/8/8/8/8/4K3 w - - 0 1',
        acceptedMoves: ['e7e8q', 'e7e8r', 'e7e8b', 'e7e8n'],
        highlightSquares: ['e8'],
        arrows: [{ from: 'e7', to: 'e8', color: '#1B5E3A' }],
        wrongMoveFeedback:
          'Lleva el peón de e7 hasta la casilla e8 para transformarlo en una pieza mayor.',
        successMessage:
          '¡Bravísimo! Has coronado tu peón. Convertir peones en Dama decide muchas partidas.',
      },
    ],
  },
  {
    id: 'piece-rook',
    order: 2,
    category: 'pieces',
    categoryLabel: 'Etapa 1 · Movimiento de Piezas',
    title: 'La Torre',
    subtitle: 'Líneas rectas por filas y columnas abiertas',
    pieceIcon: 'r',
    difficultyTag: 'Principiante',
    conceptSummary:
      'La Torre se desliza todas las casillas que quiera en línea recta: hacia adelante, atrás o hacia los lados. No puede saltar sobre otras piezas.',
    keyTakeaways: [
      'Se mueve en horizontal (filas) y vertical (columnas).',
      'Vale 5 puntos: es una pieza pesada muy poderosa en columnas abiertas.',
      'Junto con el Rey, participa en la jugada especial del enroque.',
    ],
    steps: [
      {
        id: 'rook-1',
        title: 'Dominio de la columna',
        instruction:
          'Usa tu Torre blanca en d1 para recorrer toda la columna y capturar el peón negro de d7.',
        hint: 'Mueve la Torre en línea recta hacia arriba desde d1 hasta d7.',
        fen: '7k/3p4/8/8/8/8/8/K2R4 w - - 0 1',
        acceptedMoves: ['d1d7'],
        highlightSquares: ['d7'],
        arrows: [{ from: 'd1', to: 'd7', color: '#1B5E3A' }],
        wrongMoveFeedback:
          'La Torre puede recorrer toda la columna d en un solo movimiento. Apunta directo a d7.',
        successMessage:
          '¡Muy bien! La Torre cruzó el tablero en línea recta sin obstáculos.',
        demoFen: '7k/8/5p2/8/8/8/5R2/K7 w - - 0 1',
        demoMoves: [
          {
            from: 'f2',
            to: 'f6',
            trailSquares: ['f3', 'f4', 'f5'],
            caption: 'Ejemplo en la columna "f": la Torre se desliza en línea recta hasta capturar.',
          },
          {
            fen: '7k/8/5R2/8/8/8/8/K7 w - - 0 1',
            from: 'f6',
            to: 'b6',
            trailSquares: ['e6', 'd6', 'c6'],
            caption: 'También recorre cualquier fila en línea recta horizontal.',
          },
        ],
      },
      {
        id: 'rook-2',
        title: 'Ataque lateral por la fila',
        instruction:
          'Ahora captura el Caballo negro que quedó indefenso en g4 moviendo tu Torre en horizontal.',
        hint: 'Desliza tu Torre desde b4 hasta g4 por la cuarta fila.',
        fen: '7k/8/8/8/1R4n1/8/8/K7 w - - 0 1',
        acceptedMoves: ['b4g4'],
        highlightSquares: ['g4'],
        arrows: [{ from: 'b4', to: 'g4', color: '#B45309' }],
        wrongMoveFeedback:
          'Busca el Caballo negro en la misma fila (g4) y captúralo en línea recta.',
        successMessage:
          '¡Excelente! Las Torres brillan cuando tienen filas y columnas despejadas.',
      },
    ],
  },
  {
    id: 'piece-bishop',
    order: 3,
    category: 'pieces',
    categoryLabel: 'Etapa 1 · Movimiento de Piezas',
    title: 'El Alfil',
    subtitle: 'Precisión a larga distancia en diagonal',
    pieceIcon: 'b',
    difficultyTag: 'Principiante',
    conceptSummary:
      'El Alfil se mueve en diagonal tantas casillas como quiera. Cada Alfil permanece siempre en casillas del mismo color durante toda la partida.',
    keyTakeaways: [
      'Tienes un Alfil de casillas claras y otro de casillas oscuras.',
      'Su fuerza crece cuando los peones centrales se abren y dejan diagonales libres.',
      'Vale aproximadamente 3 puntos.',
    ],
    steps: [
      {
        id: 'bishop-1',
        title: 'Captura en diagonal larga',
        instruction:
          'Tu Alfil de c1 controla una gran diagonal. Captura el Caballo negro en g5.',
        hint: 'Mueve el Alfil de c1 en diagonal hasta g5.',
        fen: 'k7/8/8/6n1/8/8/8/2B1K3 w - - 0 1',
        acceptedMoves: ['c1g5'],
        highlightSquares: ['g5'],
        arrows: [{ from: 'c1', to: 'g5', color: '#1B5E3A' }],
        wrongMoveFeedback:
          'El Alfil solo viaja en diagonal. Sigue la diagonal oscura desde c1 hasta g5.',
        successMessage:
          '¡Exacto! Desde lejos, el Alfil puede sorprender a piezas descuidadas.',
        demoFen: 'k7/8/3n4/8/8/8/7B/4K3 w - - 0 1',
        demoMoves: [
          {
            from: 'h2',
            to: 'd6',
            trailSquares: ['g3', 'f4', 'e5'],
            caption: 'Ejemplo en casillas claras: el Alfil se desliza en diagonal tantas casillas como estén libres.',
          },
          {
            fen: 'k7/8/3B4/8/8/8/8/4K3 w - - 0 1',
            from: 'd6',
            to: 'b4',
            trailSquares: ['c5'],
            caption: 'Siempre permanece en casillas del mismo color.',
          },
        ],
      },
      {
        id: 'bishop-2',
        title: 'Jaque desde la diagonal',
        instruction:
          'Lleva tu Alfil de f1 hasta b5 para dar Jaque directo al Rey negro en e8.',
        hint: 'La diagonal b5–e8 apunta al Rey. Mueve el Alfil de f1 a b5.',
        fen: '4k3/8/8/8/8/8/8/4KB2 w - - 0 1',
        acceptedMoves: ['f1b5'],
        highlightSquares: ['b5'],
        arrows: [{ from: 'f1', to: 'b5', color: '#B45309' }],
        wrongMoveFeedback:
          'Busca una casilla desde donde tu Alfil ataque directamente al Rey en e8. Prueba b5.',
        successMessage:
          '¡Jaque! El Alfil en b5 domina la diagonal hacia el Rey enemigo.',
      },
    ],
  },
  {
    id: 'piece-queen',
    order: 4,
    category: 'pieces',
    categoryLabel: 'Etapa 1 · Movimiento de Piezas',
    title: 'La Dama',
    subtitle: 'La pieza más poderosa del tablero',
    pieceIcon: 'q',
    difficultyTag: 'Principiante',
    conceptSummary:
      'La Dama combina el poder de la Torre y el Alfil: puede moverse en línea recta o en diagonal en las 8 direcciones. Vale 9 puntos y conviene cuidarla mucho.',
    keyTakeaways: [
      'Combina movimientos horizontales, verticales y diagonales.',
      'Es la pieza atacante más fuerte, pero no la saques demasiado pronto.',
      'No puede saltar piezas como el Caballo.',
    ],
    steps: [
      {
        id: 'queen-1',
        title: 'Ataque vertical',
        instruction:
          'Usa la fuerza de Torre de tu Dama para capturar la Torre negra en d7.',
        hint: 'Mueve la Dama en línea recta desde d1 hasta d7.',
        fen: '7k/3r4/8/8/8/8/8/3QK3 w - - 0 1',
        acceptedMoves: ['d1d7'],
        highlightSquares: ['d7'],
        arrows: [{ from: 'd1', to: 'd7', color: '#1B5E3A' }],
        wrongMoveFeedback:
          'Tu Dama está en la misma columna que la Torre negra. Captúrala directo en d7.',
        successMessage:
          '¡Genial! La Dama actuó como una Torre para ganar material.',
        demoFen: '4k3/8/8/8/8/8/1Q6/4K3 w - - 0 1',
        demoMoves: [
          {
            from: 'b2',
            to: 'b6',
            trailSquares: ['b3', 'b4', 'b5'],
            caption: 'Ejemplo en la columna "b": la Dama avanza en línea recta como una Torre...',
          },
          {
            fen: '4k3/8/1Q6/8/8/8/8/4K3 w - - 0 1',
            from: 'b6',
            to: 'f6',
            trailSquares: ['c6', 'd6', 'e6'],
            caption: '...también por filas en horizontal...',
          },
          {
            fen: '4k3/8/5Q2/8/8/8/8/4K3 w - - 0 1',
            from: 'f6',
            to: 'c3',
            trailSquares: ['e5', 'd4'],
            caption: '...y en diagonal como un Alfil en las 8 direcciones.',
          },
        ],
      },
      {
        id: 'queen-2',
        title: 'Ataque diagonal',
        instruction:
          'Ahora usa el movimiento de Alfil de tu Dama en d3 para capturar la Torre negra en f5.',
        hint: 'Desliza la Dama en diagonal desde d3 hasta f5.',
        fen: '4k3/8/8/5r2/8/3Q4/8/4K3 w - - 0 1',
        acceptedMoves: ['d3f5'],
        highlightSquares: ['f5'],
        arrows: [{ from: 'd3', to: 'f5', color: '#B45309' }],
        wrongMoveFeedback:
          'Observa la diagonal d3-e4-f5. Mueve tu Dama directo a f5.',
        successMessage:
          '¡Impecable! Dominar las 8 direcciones de la Dama te dará gran ventaja.',
      },
    ],
  },
  {
    id: 'piece-knight',
    order: 5,
    category: 'pieces',
    categoryLabel: 'Etapa 1 · Movimiento de Piezas',
    title: 'El Caballo',
    subtitle: 'El salto en "L" capaz de superar barreras',
    pieceIcon: 'n',
    difficultyTag: 'Principiante',
    conceptSummary:
      'El Caballo se mueve en forma de "L": dos casillas en una dirección y una casilla perpendicular. Es la única pieza capaz de saltar por encima de otras piezas.',
    keyTakeaways: [
      'Siempre cambia de color de casilla en cada salto (de clara a oscura y viceversa).',
      'Es la única pieza que puede saltar sobre peones y piezas.',
      'Es más fuerte en el centro del tablero porque controla hasta 8 casillas.',
    ],
    steps: [
      {
        id: 'knight-1',
        title: 'Salto natural al centro',
        instruction:
          'Saca tu Caballo desde g1 hasta su mejor casilla natural de apertura: f3.',
        hint: 'Dos pasos arriba y uno a la izquierda: lleva el Caballo de g1 a f3.',
        fen: '4k3/8/8/8/8/8/8/4K1N1 w - - 0 1',
        acceptedMoves: ['g1f3'],
        highlightSquares: ['f3'],
        arrows: [{ from: 'g1', to: 'f3', color: '#1B5E3A' }],
        wrongMoveFeedback:
          'El Caballo avanza en forma de L. Desde g1, su mejor salto hacia el centro es f3.',
        successMessage:
          '¡Perfecto! f3 es una de las casillas favoritas de los maestros para el Caballo.',
        demoFen: '4k3/8/8/8/8/8/8/1N2K3 w - - 0 1',
        demoMoves: [
          {
            from: 'b1',
            to: 'c3',
            trailSquares: ['b2', 'b3'],
            caption: 'Ejemplo en el flanco izquierdo: el Caballo salta en "L" (dos casillas y una al lado).',
          },
          {
            fen: '4k3/8/8/8/8/2N5/8/4K3 w - - 0 1',
            from: 'c3',
            to: 'e4',
            trailSquares: ['d3', 'e3'],
            caption: 'Cada salto en "L" cambia de color de casilla.',
          },
        ],
      },
      {
        id: 'knight-2',
        title: 'Saltar sobre los peones',
        instruction:
          'Aunque los peones bloquean el paso, el Caballo puede saltar sobre ellos. Captura el peón negro en e3.',
        hint: 'Haz clic en tu Caballo de d1 y salta en L hasta e3.',
        fen: '7k/8/8/8/8/4p3/2PPP3/K2N4 w - - 0 1',
        acceptedMoves: ['d1e3'],
        highlightSquares: ['e3'],
        arrows: [{ from: 'd1', to: 'e3', color: '#B45309' }],
        wrongMoveFeedback:
          'No te preocupes por los peones en d2 y e2: ¡el Caballo salta por encima! Ve directo a e3.',
        successMessage:
          '¡Excelente salto! Por eso el Caballo es tan útil en posiciones cerradas.',
        demoFen: '7k/8/8/8/8/6p1/4PPP1/K4N2 w - - 0 1',
        demoMoves: [
          {
            from: 'f1',
            to: 'g3',
            trailSquares: ['f2', 'f3'],
            caption: 'Ejemplo en otro lado: aunque haya peones delante, el Caballo salta por encima para capturar.',
          },
        ],
      },
    ],
  },
  {
    id: 'piece-king',
    order: 6,
    category: 'pieces',
    categoryLabel: 'Etapa 1 · Movimiento de Piezas',
    title: 'El Rey y el Enroque',
    subtitle: 'La pieza más importante y su jugada protectora',
    pieceIcon: 'k',
    difficultyTag: 'Principiante',
    conceptSummary:
      'El Rey se mueve una sola casilla en cualquier dirección y nunca puede ir a una casilla atacada por el rival. Además, tiene una jugada especial llamada Enroque para ponerse a salvo.',
    keyTakeaways: [
      'El Rey nunca puede quedar en jaque ni ser capturado.',
      'En el enroque, el Rey avanza 2 casillas hacia la Torre y la Torre salta al otro lado.',
      'Solo puedes enrocar si ni el Rey ni esa Torre se han movido antes y no hay jaque.',
    ],
    steps: [
      {
        id: 'king-1',
        title: 'Paso seguro del Rey',
        instruction:
          'Captura el peón negro indefenso en d5 moviendo tu Rey una casilla en diagonal.',
        hint: 'Mueve tu Rey de e4 hasta d5.',
        fen: '7k/8/8/3p4/4K3/8/8/8 w - - 0 1',
        acceptedMoves: ['e4d5'],
        highlightSquares: ['d5'],
        arrows: [{ from: 'e4', to: 'd5', color: '#1B5E3A' }],
        wrongMoveFeedback:
          'El Rey solo da un paso a la vez. Captura el peón en d5.',
        successMessage:
          '¡Bien hecho! En el final de la partida, el Rey también participa activamente.',
        demoFen: '7k/8/8/8/8/1K6/8/8 w - - 0 1',
        demoMoves: [
          {
            from: 'b3',
            to: 'b4',
            caption: 'Ejemplo en otra zona: el Rey da 1 solo paso en cualquier dirección...',
          },
          {
            fen: '7k/8/8/8/1K6/8/8/8 w - - 0 1',
            from: 'b4',
            to: 'c3',
            caption: '...recto o en diagonal, pero nunca hacia una casilla atacada.',
          },
        ],
      },
      {
        id: 'king-2',
        title: 'Realizar el Enroque corto',
        instruction:
          'El camino entre tu Rey (e1) y la Torre (h1) está libre. Mueve tu Rey dos casillas hacia la derecha (g1) para enrocar.',
        hint: 'Haz clic en el Rey de e1 y luego en g1; la Torre saltará automáticamente a f1.',
        fen: '4k3/8/8/8/8/8/5PPP/4K2R w K - 0 1',
        acceptedMoves: ['e1g1'],
        highlightSquares: ['g1'],
        arrows: [{ from: 'e1', to: 'g1', color: '#1B5E3A' }],
        wrongMoveFeedback:
          'Para enrocar en corto, mueve el Rey dos casillas de e1 hasta g1.',
        successMessage:
          '¡Enroque completado! Tu Rey quedó protegido tras los peones y tu Torre entró al juego.',
        demoFen: '4k2r/5ppp/8/8/8/8/8/4K3 b k - 0 1',
        demoMoves: [
          {
            from: 'e8',
            to: 'g8',
            trailSquares: ['f8'],
            caption: 'Ejemplo con Negras: en el enroque corto, el Rey avanza 2 casillas hacia su Torre y esta salta a f8.',
          },
        ],
      },
    ],
  },

  // =========================================================
  // ETAPA 2: REGLAS FUNDAMENTALES DEL AJEDREZ
  // =========================================================
  {
    id: 'rules-check',
    order: 7,
    category: 'rules',
    categoryLabel: 'Etapa 2 · Reglas Fundamentales',
    title: '¿Qué es el Jaque? Las 3 Defensas',
    subtitle: 'Escapar, bloquear o capturar cuando el Rey está bajo ataque',
    pieceIcon: 'k',
    difficultyTag: 'Reglas',
    conceptSummary:
      'El Jaque ocurre cuando una pieza enemiga ataca directamente a tu Rey. Nunca puedes ignorar un jaque ni mover a una casilla atacada: estás obligada a defender al Rey en ese mismo turno usando una de las 3 defensas legales.',
    keyTakeaways: [
      'A — Apartar al Rey: mover tu Rey a una casilla segura que nadie ataque.',
      'B — Bloquear el ataque: interponer una pieza tuya entre el atacante y tu Rey (no sirve contra Caballos).',
      'C — Capturar al atacante: comer directamente la pieza que está dando el jaque.',
    ],
    steps: [
      {
        id: 'check-escape',
        title: 'Defensa 1: Apartar al Rey',
        instruction:
          'La Torre negra en e8 te da Jaque por la columna "e". No puedes capturarla ni cubrirte con piezas: aparta a tu Rey a la única casilla segura.',
        hint: 'Mueve tu Rey de e1 a d2 para salir de la columna atacada.',
        fen: '4r1k1/8/8/8/8/8/5P2/3RKB2 w - - 0 1',
        acceptedMoves: ['e1d2'],
        highlightSquares: ['d2'],
        arrows: [{ from: 'e1', to: 'd2', color: '#1B5E3A' }],
        wrongMoveFeedback:
          'Tu Rey está en jaque en la columna "e". Mueve el Rey a d2 para ponerlo a salvo.',
        successMessage:
          '¡Bien resuelto! Apartar al Rey a una casilla segura es la primera defensa contra el jaque.',
        demoFen: '6k1/1r6/8/8/8/8/5P2/1K1R4 w - - 0 1',
        demoMoves: [
          {
            from: 'b1',
            to: 'a2',
            caption: 'Ejemplo en otra columna: cuando el Rey está en jaque en "b", escapa a una casilla segura como a2.',
          },
        ],
      },
      {
        id: 'check-block',
        title: 'Defensa 2: Bloquear el jaque',
        instruction:
          'Tu Rey no puede moverse a ningún lado, pero tu Alfil en d3 puede tapar la columna "e". Interpón el Alfil para salvar al Rey.',
        hint: 'Mueve tu Alfil de d3 a e2 para bloquear a la Torre negra.',
        fen: '4r1k1/5ppp/8/8/8/3B4/3P1P2/3RKR2 w - - 0 1',
        acceptedMoves: ['d3e2'],
        highlightSquares: ['e2'],
        arrows: [{ from: 'd3', to: 'e2', color: '#1B5E3A' }],
        wrongMoveFeedback:
          'Estás en jaque y el Rey está rodeado. Usa tu Alfil de d3 para bloquear en e2.',
        successMessage:
          '¡Excelente bloqueo! Cubrir el jaque con una pieza propia salvó la posición.',
        demoFen: '5rk1/8/8/8/8/2B5/4P1P1/4RKR1 w - - 0 1',
        demoMoves: [
          {
            from: 'c3',
            to: 'f6',
            trailSquares: ['d4', 'e5'],
            caption: 'Ejemplo en la columna "f": si el Rey no puede salir, interponemos una pieza en medio del ataque.',
          },
        ],
      },
      {
        id: 'check-capture',
        title: 'Defensa 3: Capturar al atacante',
        instruction:
          'El Alfil negro en h4 está dando Jaque desde la diagonal, pero dejó la columna "h" abierta. ¡Elimina el peligro capturando ese Alfil!',
        hint: 'Sube tu Torre de h1 hasta h4 para capturar la pieza que da jaque.',
        fen: '6k1/8/8/8/7b/8/3PP1P1/3RKB1R w - - 0 1',
        acceptedMoves: ['h1h4'],
        highlightSquares: ['h4'],
        arrows: [{ from: 'h1', to: 'h4', color: '#B45309' }],
        wrongMoveFeedback:
          'La mejor forma de responder a este jaque es capturar al Alfil atacante en h4 con tu Torre.',
        successMessage:
          '¡Perfecto, mi princesa hermosa! Capturar al atacante elimina el jaque y te da material.',
        demoFen: '6k1/8/8/b7/8/8/4PP2/R3K3 w - - 0 1',
        demoMoves: [
          {
            from: 'a1',
            to: 'a5',
            trailSquares: ['a2', 'a3', 'a4'],
            caption: 'Ejemplo en el flanco izquierdo: capturar directamente al atacante elimina el jaque al instante.',
          },
        ],
      },
    ],
  },
  {
    id: 'rules-checkmate',
    order: 8,
    category: 'rules',
    categoryLabel: 'Etapa 2 · Reglas Fundamentales',
    title: '¿Qué es el Jaque Mate?',
    subtitle: 'La diferencia clave entre Jaque y Jaque Mate',
    pieceIcon: 'q',
    difficultyTag: 'Reglas',
    conceptSummary:
      'Hay Jaque Mate cuando el Rey está en jaque y NO existe ninguna de las 3 defensas legales: no puede escapar, nadie puede bloquear y nadie puede capturar al atacante. La partida termina al instante (el Rey nunca se captura).',
    keyTakeaways: [
      'Si queda al menos 1 jugada legal para salvar al Rey, es solo Jaque.',
      'Si no hay ninguna defensa legal y el Rey está atacado, es Jaque Mate y ganas de inmediato.',
      'El objetivo de todo el juego es dar Jaque Mate al Rey rival.',
    ],
    steps: [
      {
        id: 'cm-rule-1',
        title: 'Encerrar al Rey en su fila',
        instruction:
          'El Rey negro está atrapado tras sus tres peones en f7, g7 y h7. Lleva tu Torre a a8 para darle Jaque Mate: ni podrá escapar, ni cubrir, ni capturar.',
        hint: 'Sube tu Torre de a1 hasta la esquina a8.',
        fen: '6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1',
        acceptedMoves: ['a1a8'],
        highlightSquares: ['a8'],
        arrows: [{ from: 'a1', to: 'a8', color: '#B45309' }],
        wrongMoveFeedback:
          'Lleva tu Torre a la octava fila en a8 para que el Rey negro no tenga escape.',
        successMessage:
          '¡Jaque Mate! Sus propios peones le quitaron la salida y no hay ninguna defensa posible.',
        demoFen: '1k6/ppp5/8/8/8/8/7R/6K1 w - - 0 1',
        demoMoves: [
          {
            from: 'h2',
            to: 'h8',
            trailSquares: ['h3', 'h4', 'h5', 'h6', 'h7'],
            caption: 'Ejemplo en el lado opuesto: la Torre sube a h8 y deja al Rey sin escape tras sus peones.',
          },
        ],
      },
      {
        id: 'cm-rule-2',
        title: 'Mate con apoyo de otra pieza',
        instruction:
          'Si tu Dama ataca sola, el Rey podría capturarla. Pero tu Alfil en c4 apunta a f7: captura en f7 con la Dama para dar Jaque Mate protegido.',
        hint: 'Mueve tu Dama de d5 a f7 apoyada por el Alfil de c4.',
        fen: '6kr/5ppp/8/3Q4/2B5/8/8/6K1 w - - 0 1',
        acceptedMoves: ['d5f7'],
        highlightSquares: ['f7'],
        arrows: [{ from: 'd5', to: 'f7', color: '#B45309' }],
        wrongMoveFeedback:
          'Para que sea Jaque Mate, la Dama debe quedar defendida. Captura en f7.',
        successMessage:
          '¡Jaque Mate de manual! El Rey no puede comer tu Dama porque el Alfil de c4 la defiende.',
      },
    ],
  },
  {
    id: 'rules-enpassant',
    order: 9,
    category: 'rules',
    categoryLabel: 'Etapa 2 · Reglas Fundamentales',
    title: 'Captura al Paso (En Passant) y Coronación',
    subtitle: 'Las reglas especiales exclusivas de los peones',
    pieceIcon: 'p',
    difficultyTag: 'Reglas',
    conceptSummary:
      'La "Captura al paso" (En Passant) permite comer a un peón rival que acaba de dar un salto doble desde su casilla inicial pasando por una casilla que tu peón atacaba. Además, al llegar a la última fila, todo peón debe coronar obligatoriamente.',
    keyTakeaways: [
      'En Passant solo ocurre cuando el peón rival salta 2 casillas y queda justo al lado del tuyo (fila 5 si eres Blancas, fila 4 si eres Negras).',
      'Debes hacer la captura al paso en tu turno INMEDIATO; si juegas otra cosa, pierdes ese derecho.',
      'Al coronar en la fila 8 (o 1), debes cambiar el peón por Dama, Torre, Alfil o Caballo (nunca otro Rey).',
    ],
    steps: [
      {
        id: 'ep-white',
        title: 'Captura al paso con Blancas',
        instruction:
          'Tu peón está en e5 y el peón negro acaba de saltar dos casillas de d7 a d5. Captúralo "al paso" moviendo tu peón en diagonal a la casilla vacía d6.',
        hint: 'Arrastra tu peón de e5 a d6: el peón negro de d5 desaparecerá automáticamente.',
        fen: '4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 1',
        acceptedMoves: ['e5d6'],
        highlightSquares: ['d6'],
        arrows: [{ from: 'e5', to: 'd6', color: '#BE185D' }],
        wrongMoveFeedback:
          'Para capturar al paso, lleva tu peón de e5 en diagonal hasta d6 (detrás del peón de d5).',
        successMessage:
          '¡Captura al paso perfecta! Comiste el peón de d5 exactamente como si hubiera avanzado solo una casilla.',
        demoFen: '4k3/2p5/8/1P6/8/8/8/4K3 b - - 0 1',
        demoMoves: [
          {
            from: 'c7',
            to: 'c5',
            trailSquares: ['c6'],
            caption: 'Ejemplo en las columnas b/c: primero el peón negro salta dos casillas desde c7 a c5...',
          },
          {
            from: 'b5',
            to: 'c6',
            caption: '...y enseguida puedes capturarlo "al paso" moviendo en diagonal a c6.',
          },
        ],
      },
      {
        id: 'ep-black',
        title: 'Captura al paso con Negras',
        instruction:
          'Ahora juegas con Negras y tienes un peón en c4. El peón blanco acaba de avanzar de d2 a d4. ¡Aprovecha tu única oportunidad de capturarlo al paso en d3!',
        hint: 'Mueve tu peón negro de c4 a la casilla diagonal d3.',
        fen: '4k3/8/8/8/2pP4/8/8/4K3 b - d3 0 1',
        playerColor: 'b',
        acceptedMoves: ['c4d3'],
        highlightSquares: ['d3'],
        arrows: [{ from: 'c4', to: 'd3', color: '#BE185D' }],
        wrongMoveFeedback:
          'Recuerda hacerlo en este mismo turno: lleva tu peón negro de c4 a d3.',
        successMessage:
          '¡Excelente, mi cachetoncita hermosa! Dominas la captura al paso con ambos colores.',
        demoFen: '4k3/8/8/8/6p1/8/5P2/4K3 w - - 0 1',
        demoMoves: [
          {
            from: 'f2',
            to: 'f4',
            trailSquares: ['f3'],
            caption: 'Ejemplo en las columnas f/g: el peón blanco salta dos casillas de f2 a f4...',
          },
          {
            from: 'g4',
            to: 'f3',
            caption: '...y el peón negro lo captura al paso moviendo a f3.',
          },
        ],
      },
      {
        id: 'ep-promo',
        title: 'Regla de Coronación',
        instruction:
          'Tu peón en e7 alcanzó la puerta de la octava fila. Avánzalo a e8 y elige convertirlo en Dama (o Torre) para obtener ventaja decisiva.',
        hint: 'Mueve el peón de e7 a e8 y selecciona la Dama en la ventana de coronación.',
        fen: '6k1/4P2p/5K2/8/8/8/8/8 w - - 0 1',
        acceptedMoves: ['e7e8q', 'e7e8r'],
        highlightSquares: ['e8'],
        arrows: [{ from: 'e7', to: 'e8', color: '#1B5E3A' }],
        wrongMoveFeedback:
          'Lleva el peón de e7 hasta e8 y elige una pieza mayor (Dama o Torre).',
        successMessage:
          '¡Coronación exitosa! Un peón puede transformarse incluso aunque ya tengas otra Dama en el tablero.',
      },
    ],
  },
  {
    id: 'rules-castling',
    order: 10,
    category: 'rules',
    categoryLabel: 'Etapa 2 · Reglas Fundamentales',
    title: 'Reglas del Enroque (Corto y Largo)',
    subtitle: 'Cuándo está permitido enrocar y cuándo está prohibido',
    pieceIcon: 'r',
    difficultyTag: 'Reglas',
    conceptSummary:
      'El enroque es la única jugada donde mueves dos piezas a la vez (Rey y Torre). Tiene 4 reglas estrictas: ninguna de las dos piezas debe haberse movido antes, el camino debe estar libre, el Rey no puede estar en jaque y el Rey no puede cruzar ni caer en casillas atacadas.',
    keyTakeaways: [
      'Enroque corto (O-O): Rey de e1 a g1 y Torre de h1 a f1. Enroque largo (O-O-O): Rey de e1 a c1 y Torre de a1 a d1.',
      'Está PROHIBIDO enrocar si estás en jaque, si el Rey pasa por jaque o si termina en jaque.',
      'Si te dan jaque, cúbrelo con otra pieza o peón si quieres conservar el derecho a enrocar más tarde.',
    ],
    steps: [
      {
        id: 'cast-long',
        title: 'El Enroque Largo (O-O-O)',
        instruction:
          'El flanco de dama entre tu Rey (e1) y tu Torre (a1) está despejado y seguro. Realiza el enroque largo moviendo el Rey dos casillas a la izquierda (c1).',
        hint: 'Haz clic en tu Rey en e1 y llévalo dos casillas hacia la izquierda hasta c1.',
        fen: '4k3/ppp2ppp/8/2b5/7q/2N5/PPP2PPP/R3K3 w Q - 0 1',
        acceptedMoves: ['e1c1'],
        highlightSquares: ['c1'],
        arrows: [{ from: 'e1', to: 'c1', color: '#1B5E3A' }],
        wrongMoveFeedback:
          'Para hacer el enroque largo, mueve el Rey de e1 exactamente dos casillas hasta c1.',
        successMessage:
          '¡Enroque largo completado! Tu Rey quedó en c1 y la Torre saltó directo al centro en d1.',
        demoFen: 'r3k3/ppp2ppp/8/8/8/8/8/4K3 b q - 0 1',
        demoMoves: [
          {
            from: 'e8',
            to: 'c8',
            trailSquares: ['d8'],
            caption: 'Ejemplo con Negras: en el enroque largo, el Rey va 2 casillas a c8 y la Torre salta por encima a d8.',
          },
        ],
      },
      {
        id: 'cast-no-check',
        title: 'No puedes enrocar en jaque',
        instruction:
          'El Alfil negro en b4 te está dando Jaque, así que está prohibido enrocar ahora. Si mueves el Rey perderás el enroque para siempre: bloquea el jaque con tu peón.',
        hint: 'Avanza tu peón de c2 a c3 para tapar el jaque y mantener intacto tu enroque.',
        fen: '4k3/8/8/8/1b6/3P4/PPP2P2/3QK2R w K - 0 1',
        acceptedMoves: ['c2c3'],
        highlightSquares: ['c3'],
        arrows: [{ from: 'c2', to: 'c3', color: '#B45309' }],
        wrongMoveFeedback:
          'Recuerda que no puedes enrocar estando en jaque ni quieres mover el Rey. Bloquea con c2 a c3.',
        successMessage:
          '¡Gran decisión! Cubriste el jaque atacando al Alfil y conservaste el derecho a enrocar.',
      },
    ],
  },
  {
    id: 'rules-draws',
    order: 11,
    category: 'rules',
    categoryLabel: 'Etapa 2 · Reglas Fundamentales',
    title: 'Las Tablas (Ahogado, Repetición y Empates)',
    subtitle: 'Todas las formas en que una partida termina empatada',
    pieceIcon: 'k',
    difficultyTag: 'Reglas',
    conceptSummary:
      'Una partida termina en Tablas (empate) por: 1) Ahogado (el jugador que tiene el turno no está en jaque pero no tiene jugadas legales), 2) Triple repetición de la misma posición (como el Jaque Perpetuo), 3) Material insuficiente para dar mate, 4) 50 jugadas sin capturas ni avances de peón, o 5) Acuerdo mutuo.',
    keyTakeaways: [
      '¡Cuidado con el Ahogado! Cuando vas ganando por mucho, deja siempre que el Rey rival respire o da jaque.',
      'Si vas perdiendo, puedes buscar el Ahogado o un Jaque Perpetuo para rescatar unas tablas.',
      'Rey vs Rey, Rey + Alfil vs Rey, y Rey + Caballo vs Rey son tablas automáticas por material insuficiente.',
    ],
    steps: [
      {
        id: 'draw-avoid-stalemate',
        title: 'Evitar el Ahogado y ganar',
        instruction:
          '¡Ojo! Si mueves tu Dama a g6 dejarás al Rey negro encerrado sin jaque y será empate por Ahogado. En lugar de empatar, da Jaque Mate en una jugada.',
        hint: 'Coloca tu Dama justo frente al Rey negro en g7, apoyada por tu Rey de f6.',
        fen: '7k/8/5K2/6Q1/8/8/8/8 w - - 0 1',
        acceptedMoves: ['g5g7'],
        highlightSquares: ['g7'],
        arrows: [{ from: 'g5', to: 'g7', color: '#B45309' }],
        wrongMoveFeedback:
          '¡Cuidado con regalar tablas por Ahogado! Lleva la Dama a g7 para dar Jaque Mate limpio.',
        successMessage:
          '¡Victoria sin ahogar! Evitaste el empate accidental y cerraste con Jaque Mate.',
      },
      {
        id: 'draw-perpetual',
        title: 'Salvar la partida con Jaque Perpetuo',
        instruction:
          'Tienes mucha desventaja de material y las negras amenazan mate, pero puedes forzar Tablas por jaques continuos. Empieza dando Jaque en la octava fila.',
        hint: 'Mueve tu Dama de e3 a e8 dando jaque, y cuando el Rey vaya a h7 vuelve a dar jaque en e4.',
        fen: '6k1/5pp1/7p/8/8/q3Q3/r4PPP/6K1 w - - 0 1',
        acceptedMoves: ['e3e8'],
        sequence: ['e3e8', 'g8h7', 'e8e4'],
        highlightSquares: ['e8'],
        arrows: [{ from: 'e3', to: 'e8', color: '#BE185D' }],
        midSequencePrompt:
          '¡Eso es! El Rey tuvo que ir a h7. Ahora dale jaque en e4 para repetir la persecución y asegurar las tablas.',
        wrongMoveFeedback:
          'Para salvar esta partida con Jaque Perpetuo, da jaque primero en e8 y luego en e4.',
        successMessage:
          '¡Tablas salvadas como una maestra, la mejor novia del mundo! El rival no puede escapar del jaque perpetuo.',
      },
    ],
  },

  // =========================================================
  // ETAPA 3: TÁCTICAS BÁSICAS DE APERTURA
  // =========================================================
  {
    id: 'opening-center',
    order: 12,
    category: 'openings',
    categoryLabel: 'Etapa 3 · Tácticas de Apertura',
    title: 'Dominar el Centro',
    subtitle: 'Controla e4, d4, e5 y d5 desde el inicio',
    pieceIcon: 'p',
    difficultyTag: 'Apertura',
    conceptSummary:
      'Las cuatro casillas centrales (e4, d4, e5, d5) son el corazón del tablero. Quien controla el centro tiene más espacio y movilidad para todas sus piezas.',
    keyTakeaways: [
      'Comienza avanzando el peón de Rey (e4) o el peón de Dama (d4).',
      'Evita avanzar los peones de las orillas (a3, h3) sin necesidad en la apertura.',
      'Si tu rival no pelea por el centro, ¡ocúpalo con ambos peones centrales!',
    ],
    steps: [
      {
        id: 'center-1',
        title: 'Primera jugada central',
        instruction:
          'Inicia la partida colocando un peón en el centro: juega e4 o d4.',
        hint: 'Avanza el peón de e2 a e4 (o d2 a d4) para controlar el centro.',
        fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
        acceptedMoves: ['e2e4', 'd2d4'],
        highlightSquares: ['e4', 'd4'],
        arrows: [{ from: 'e2', to: 'e4', color: '#1B5E3A' }],
        wrongMoveFeedback:
          'Para una apertura sólida, empieza llevando uno de tus peones centrales a e4 o d4.',
        successMessage:
          '¡Gran comienzo! Con ese peón central abres paso inmediatamente a tu Alfil y a tu Dama.',
      },
      {
        id: 'center-2',
        title: 'Tomar el centro completo',
        instruction:
          'Las negras jugaron una jugada pasiva (a6) en lugar de luchar por el centro. ¡Aprovecha y avanza tu segundo peón central a d4!',
        hint: 'Coloca tus dos peones lado a lado en el centro moviendo de d2 a d4.',
        fen: 'rnbqkbnr/1ppppppp/p7/8/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2',
        acceptedMoves: ['d2d4'],
        highlightSquares: ['d4'],
        arrows: [{ from: 'd2', to: 'd4', color: '#1B5E3A' }],
        wrongMoveFeedback:
          '¡No desperdicies la oportunidad! Avanza el peón de d2 a d4 para controlar todo el centro.',
        successMessage:
          '¡Centro ideal! Con peones en e4 y d4 controlas cuatro casillas clave en territorio rival.',
      },
    ],
  },
  {
    id: 'opening-development',
    order: 13,
    category: 'openings',
    categoryLabel: 'Etapa 3 · Tácticas de Apertura',
    title: 'Desarrollo Rápido de Piezas',
    subtitle: 'Saca Caballos y Alfiles antes de atacar',
    pieceIcon: 'n',
    difficultyTag: 'Apertura',
    conceptSummary:
      'En la apertura queremos activar nuestros Caballos y Alfiles rápidamente. Una regla de oro: desarrolla una pieza nueva en cada turno y no muevas la misma pieza dos veces sin razón.',
    keyTakeaways: [
      'Saca primero los Caballos hacia el centro (Cf3, Cc3).',
      'Desarrolla los Alfiles a casillas activas apuntando al centro o al rey rival.',
      'No saques la Dama muy temprano: pueden atacarla piezas menores rivales.',
    ],
    steps: [
      {
        id: 'dev-1',
        title: 'Caballo al ataque',
        instruction:
          'Después de 1. e4 e5, desarrolla tu Caballo de g1 a f3 para atacar el peón negro de e5.',
        hint: 'Mueve el Caballo de g1 a f3: desarrollas una pieza y creas una amenaza al mismo tiempo.',
        fen: 'rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2',
        acceptedMoves: ['g1f3'],
        highlightSquares: ['f3'],
        arrows: [{ from: 'g1', to: 'f3', color: '#1B5E3A' }],
        wrongMoveFeedback:
          'Desarrolla tu Caballo del flanco de rey a f3 para presionar el peón de e5.',
        successMessage:
          '¡Jugada de libro! Sacaste tu Caballo y obligas al rival a defender su peón.',
      },
      {
        id: 'dev-2',
        title: 'Alfil hacia el punto débil',
        instruction:
          'Las negras defendieron con Cc6. Ahora desarrolla tu Alfil blanco de f1 hacia c4 (o b5) para apuntar al centro y al flanco de rey.',
        hint: 'Saca el Alfil de f1 a c4 (Apertura Italiana) o a b5 (Apertura Española).',
        fen: 'r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3',
        acceptedMoves: ['f1c4', 'f1b5'],
        highlightSquares: ['c4', 'b5'],
        arrows: [{ from: 'f1', to: 'c4', color: '#1B5E3A' }],
        wrongMoveFeedback:
          'Sigue desarrollando tus piezas menores: lleva el Alfil de f1 a c4 o b5.',
        successMessage:
          '¡Magnífico! Con el Caballo en f3 y el Alfil activo ya estás lista para enrocar.',
      },
    ],
  },
  {
    id: 'opening-castle',
    order: 14,
    category: 'openings',
    categoryLabel: 'Etapa 3 · Tácticas de Apertura',
    title: 'Seguridad del Rey y Enroque',
    subtitle: 'Protege a tu Rey antes de abrir el centro',
    pieceIcon: 'r',
    difficultyTag: 'Apertura',
    conceptSummary:
      'Dejar al Rey en el centro es muy arriesgado porque allí se libran las principales batallas. Enrocar temprano resguarda al Rey en la esquina y conecta tus Torres.',
    keyTakeaways: [
      'Intenta enrocar antes de la jugada 10.',
      'Mantén los 3 peones frente a tu Rey enrocado sin moverlos sin necesidad.',
      'Después de enrocar, termina de sacar el otro Alfil para conectar tus Torres.',
    ],
    steps: [
      {
        id: 'castle-1',
        title: 'Resguardar al Rey a tiempo',
        instruction:
          'Ya sacaste tu Caballo y tu Alfil. Es el momento ideal para hacer el enroque corto.',
        hint: 'Mueve el Rey de e1 a g1 para completar el enroque.',
        fen: 'r1bqk2r/pppp1ppp/2n2n2/2b1p3/2B1P3/3P1N2/PPP2PPP/RNBQK2R w KQkq - 4 5',
        acceptedMoves: ['e1g1'],
        highlightSquares: ['g1'],
        arrows: [{ from: 'e1', to: 'g1', color: '#1B5E3A' }],
        wrongMoveFeedback:
          'Tu Rey aún está en el centro. ¡Enroca ahora moviendo el Rey de e1 a g1!',
        successMessage:
          '¡Rey seguro! Ahora puedes planear tu ataque con tranquilidad.',
      },
      {
        id: 'castle-2',
        title: 'Completar el desarrollo',
        instruction:
          'Tu Rey ya está enrocado. Saca tu último Alfil (c1) hacia g5 o e3 para terminar el desarrollo.',
        hint: 'Mueve el Alfil de c1 a g5 (clavando al Caballo) o a e3.',
        fen: 'r1bq1rk1/ppp2ppp/2np1n2/2b1p3/2B1P3/2NP1N2/PPP2PPP/R1BQ1RK1 w - - 0 7',
        acceptedMoves: ['c1g5', 'c1e3'],
        highlightSquares: ['g5', 'e3'],
        arrows: [{ from: 'c1', to: 'g5', color: '#1B5E3A' }],
        wrongMoveFeedback:
          'El Alfil de c1 todavía no ha salido. Llévalo a g5 o a e3.',
        successMessage:
          '¡Excelente desarrollo completo! Todas tus piezas menores están listas para la acción.',
      },
    ],
  },
  {
    id: 'opening-defense',
    order: 15,
    category: 'openings',
    categoryLabel: 'Etapa 3 · Tácticas de Apertura',
    title: 'Defender Ataques Tempranos',
    subtitle: 'Cómo neutralizar el Mate del Pastor con calma',
    pieceIcon: 'q',
    difficultyTag: 'Apertura',
    conceptSummary:
      'Algunos rivales sacan la Dama y el Alfil rápido intentando dar mate en f7 (el "Mate del Pastor"). No entres en pánico: defiende el punto amenazado y gana tiempo atacando su Dama.',
    keyTakeaways: [
      'El punto f7 (para negras) y f2 (para blancas) es el más débil al inicio porque solo lo defiende el Rey.',
      'Cada vez que el rival mueva una pieza, pregúntate: "¿Qué está amenazando?"',
      'Ataca la Dama temprana mientras desarrollas tus propias piezas.',
    ],
    steps: [
      {
        id: 'def-1',
        title: 'Frenar la amenaza en f7',
        instruction:
          'Juegas con Negras. Coach Jorgito puso su Dama en h5 y su Alfil en c4 amenazando Jaque Mate en f7. Avanza el peón g7 a g6 para bloquear y atacar su Dama.',
        hint: 'Mueve el peón de g7 a g6: cortas el paso a la Dama y la obligas a retirarse.',
        fen: 'r1bqkbnr/pppp1ppp/2n5/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR b KQkq - 4 3',
        playerColor: 'b',
        acceptedMoves: ['g7g6'],
        highlightSquares: ['g6'],
        arrows: [{ from: 'g7', to: 'g6', color: '#B45309' }],
        wrongMoveFeedback:
          '¡Cuidado! La Dama en h5 y el Alfil en c4 apuntan a f7. Bloquea a la Dama moviendo g7 a g6.',
        successMessage:
          '¡Defensa perfecta! Con g6 evitas el mate y ganas un turno obligando a la Dama a huir.',
      },
      {
        id: 'def-2',
        title: 'Defender desarrollando',
        instruction:
          'Ahora la Dama blanca está en f3 amenazando f7 otra vez. Desarrolla tu Caballo de g8 a f6 para bloquear el ataque de la Dama.',
        hint: 'Salta con el Caballo de g8 a f6 para tapar la columna f y proteger f7.',
        fen: 'r1bqkbnr/pppp1ppp/8/4p3/2B1P3/5Q2/PPPP1PPP/RNB1K1NR b KQkq - 3 3',
        playerColor: 'b',
        acceptedMoves: ['g8f6', 'd8f6', 'd8e7'],
        highlightSquares: ['f6'],
        arrows: [{ from: 'g8', to: 'f6', color: '#1B5E3A' }],
        wrongMoveFeedback:
          'La Dama blanca apunta directo a f7. Interpón tu Caballo moviendo de g8 a f6.',
        successMessage:
          '¡Muy bien, mi cachetoncita hermosa! Defendiste el mate y además desarrollaste tu Caballo.',
      },
    ],
  },

  // =========================================================
  // ETAPA 4: ESTRATEGIAS DE MEDIO JUEGO
  // =========================================================
  {
    id: 'mid-fork',
    order: 16,
    category: 'middlegame',
    categoryLabel: 'Etapa 4 · Medio Juego',
    title: 'El Ataque Doble (Horquilla)',
    subtitle: 'Ataca dos piezas rivales en una sola jugada',
    pieceIcon: 'n',
    difficultyTag: 'Medio Juego',
    conceptSummary:
      'Una horquilla o ataque doble ocurre cuando una sola pieza ataca a dos piezas valiosas al mismo tiempo. El rival solo podrá salvar una, ¡y tú ganarás la otra!',
    keyTakeaways: [
      'El Caballo es el rey de las horquillas gracias a su salto inesperado.',
      'Los peones también hacen horquillas muy peligrosas contra dos piezas juntas.',
      'Si una de las piezas atacadas es el Rey, el rival está obligado a moverlo.',
    ],
    steps: [
      {
        id: 'fork-1',
        title: 'Horquilla Real de Caballo',
        instruction:
          'Salta con tu Caballo de e4 para dar Jaque al Rey negro en e8 y atacar la Torre en c8 al mismo tiempo.',
        hint: 'Mueve tu Caballo de e4 a d6: ¡ataque doble al Rey y a la Torre!',
        fen: '2r1k3/8/8/8/4N3/8/8/4K3 w - - 0 1',
        acceptedMoves: ['e4d6'],
        highlightSquares: ['d6'],
        arrows: [{ from: 'e4', to: 'd6', color: '#B45309' }],
        wrongMoveFeedback:
          'Busca una casilla donde tu Caballo ataque tanto al Rey (e8) como a la Torre (c8). Prueba d6.',
        successMessage:
          '¡Golpe táctico brillante! El Rey tendrá que apartarse y capturarás la Torre gratis.',
        demoFen: '8/6k1/7r/8/8/6N1/8/4K3 w - - 0 1',
        demoMoves: [
          {
            from: 'g3',
            to: 'f5',
            trailSquares: ['g4', 'g5'],
            caption: 'Ejemplo en el otro flanco: el Caballo salta a f5 dando jaque al Rey y atacando la Torre a la vez.',
          },
        ],
      },
      {
        id: 'fork-2',
        title: 'Horquilla con Peón',
        instruction:
          'Avanza tu peón central para atacar al mismo tiempo al Caballo de c6 y al Alfil de e6.',
        hint: 'Avanza tu peón de d4 a d5.',
        fen: '4k3/8/2n1b3/8/3P4/8/8/4K3 w - - 0 1',
        acceptedMoves: ['d4d5'],
        highlightSquares: ['d5'],
        arrows: [{ from: 'd4', to: 'd5', color: '#1B5E3A' }],
        wrongMoveFeedback:
          'Recuerda que los peones atacan en diagonal. Avanza a d5 para amenazar c6 y e6.',
        successMessage:
          '¡Fantástico! Un humilde peón acaba de atrapar dos piezas enemigas.',
      },
    ],
  },
  {
    id: 'mid-pin',
    order: 17,
    category: 'middlegame',
    categoryLabel: 'Etapa 4 · Medio Juego',
    title: 'La Clavada Táctica',
    subtitle: 'Inmoviliza piezas rivales frente a su Rey o Dama',
    pieceIcon: 'b',
    difficultyTag: 'Medio Juego',
    conceptSummary:
      'Una clavada ocurre cuando atacas una pieza que no puede moverse porque detrás de ella hay una pieza de mayor valor (o el propio Rey). Solo Alfiles, Torres y Damas pueden clavar.',
    keyTakeaways: [
      'Si detrás está el Rey, la clavada es absoluta: la pieza clavada tiene prohibido moverse.',
      'Aprovecha las piezas clavadas atacándolas de nuevo con un peón o un Caballo.',
      'Vigila también las diagonales y columnas abiertas contra tu propio Rey.',
    ],
    steps: [
      {
        id: 'pin-1',
        title: 'Clavar la Dama al Rey',
        instruction:
          'Lleva tu Alfil de c4 a b5 para clavar la Dama negra (d7) contra su propio Rey (e8).',
        hint: 'Mueve el Alfil de c4 a b5.',
        fen: '4k3/3q4/8/8/2B5/8/8/4K3 w - - 0 1',
        acceptedMoves: ['c4b5'],
        highlightSquares: ['b5'],
        arrows: [{ from: 'c4', to: 'b5', color: '#B45309' }],
        wrongMoveFeedback:
          'Alinea tu Alfil con la Dama en d7 y el Rey en e8 llevando el Alfil a b5.',
        successMessage:
          '¡Clavada perfecta! La Dama negra quedó inmovilizada y tendrás que ganarla.',
        demoFen: '8/3k4/8/5q2/8/8/8/4KB2 w - - 0 1',
        demoMoves: [
          {
            from: 'f1',
            to: 'h3',
            trailSquares: ['g2'],
            caption: 'Ejemplo por otra diagonal: el Alfil va a h3 y clava la Dama negra frente a su propio Rey.',
          },
        ],
      },
      {
        id: 'pin-2',
        title: 'Clavada por la columna',
        instruction:
          'Usa tu Torre en a1 para clavar el Caballo negro de e5 contra su Rey en e8.',
        hint: 'Desliza tu Torre de a1 a e1 por la primera fila.',
        fen: '4k3/8/8/4n3/8/8/8/R5K1 w - - 0 1',
        acceptedMoves: ['a1e1'],
        highlightSquares: ['e1'],
        arrows: [{ from: 'a1', to: 'e1', color: '#1B5E3A' }],
        wrongMoveFeedback:
          'Coloca tu Torre en la misma columna "e" que el Caballo y el Rey negro: mueve a e1.',
        successMessage:
          '¡Exacto! El Caballo de e5 no puede escapar sin dejar en jaque a su Rey.',
      },
    ],
  },
  {
    id: 'mid-material',
    order: 18,
    category: 'middlegame',
    categoryLabel: 'Etapa 4 · Medio Juego',
    title: 'Ganar Material Seguro',
    subtitle: 'Detecta piezas sin defensa y cuenta los atacantes',
    pieceIcon: 'r',
    difficultyTag: 'Medio Juego',
    conceptSummary:
      'En el medio juego muchas partidas se deciden al detectar piezas rivales que quedaron sin protección ("piezas colgadas") y capturarlas sin regalar las nuestras.',
    keyTakeaways: [
      'Valores de referencia: Peón 1, Caballo/Alfil 3, Torre 5, Dama 9.',
      'Antes de capturar, verifica si la pieza rival está defendida.',
      'Si tu rival deja una pieza gratis, ¡captúrala con seguridad!',
    ],
    steps: [
      {
        id: 'mat-1',
        title: 'Capturar la pieza colgada',
        instruction:
          'El Caballo negro en e5 avanzó sin nadie que lo proteja. Captúralo con tu Caballo de f3.',
        hint: 'Salta con tu Caballo de f3 a e5.',
        fen: '4k3/ppp5/8/4n3/8/5N2/PPP5/4K3 w - - 0 1',
        acceptedMoves: ['f3e5'],
        highlightSquares: ['e5'],
        arrows: [{ from: 'f3', to: 'e5', color: '#B45309' }],
        wrongMoveFeedback:
          'Hay una pieza negra completamente gratis en e5. Captúrala con tu Caballo de f3.',
        successMessage:
          '¡Ganaste 3 puntos limpios! Observar piezas sin defensa te hará ganar muchísimas partidas.',
      },
      {
        id: 'mat-2',
        title: 'La Torre desprotegida',
        instruction:
          'No te distraigas con el peón defendido de e6. Mira toda la diagonal de tu Alfil en d4: ¡hay una Torre negra sin defensa en a7!',
        hint: 'Mueve tu Alfil de d4 en diagonal hasta a7 para ganar la Torre.',
        fen: '4k3/r4ppp/4p3/8/3B4/8/PP3PPP/4K3 w - - 0 1',
        acceptedMoves: ['d4a7'],
        highlightSquares: ['a7'],
        arrows: [{ from: 'd4', to: 'a7', color: '#B45309' }],
        wrongMoveFeedback:
          'Mira la diagonal hacia la izquierda: tu Alfil de d4 puede capturar la Torre entera en a7.',
        successMessage:
          '¡Gran visión de todo el tablero! Ganar una Torre (5 puntos) es decisivo.',
      },
    ],
  },
  {
    id: 'mid-checkmate',
    order: 19,
    category: 'middlegame',
    categoryLabel: 'Etapa 4 · Medio Juego',
    title: 'Jaque Mate Básico',
    subtitle: 'El golpe final para ganar la partida',
    pieceIcon: 'k',
    difficultyTag: 'Medio Juego',
    conceptSummary:
      'El objetivo final del ajedrez es dar Jaque Mate: atacar al Rey rival de manera que no pueda escapar, ni bloquear el ataque, ni capturar la pieza atacante.',
    keyTakeaways: [
      'El Mate del Pasillo ocurre cuando el Rey queda encerrado detrás de sus propios peones.',
      'La Dama apoyada por el Rey puede dar mate pegada al Rey rival ("el beso de la muerte").',
      'Siempre revisa los posibles jaques en cada turno.',
    ],
    steps: [
      {
        id: 'mate-1',
        title: 'El Mate del Pasillo',
        instruction:
          'Los tres peones negros en f7, g7 y h7 encierran a su propio Rey en la octava fila. Lleva tu Torre a d8 para dar Jaque Mate.',
        hint: 'Sube tu Torre de d1 hasta d8.',
        fen: '6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1',
        acceptedMoves: ['d1d8'],
        highlightSquares: ['d8'],
        arrows: [{ from: 'd1', to: 'd8', color: '#B45309' }],
        wrongMoveFeedback:
          'La última fila está libre. Lleva la Torre hasta d8 para atrapar al Rey negro.',
        successMessage:
          '¡JAQUE MATE! El famoso Mate del Pasillo. ¡Nunca subestimes la octava fila!',
      },
      {
        id: 'mate-2',
        title: 'Mate de Dama apoyada por el Rey',
        instruction:
          'Tu Rey en g6 apoya la casilla g7 frente al Rey negro en g8. Coloca tu Dama en g7 para darle Jaque Mate.',
        hint: 'Lleva tu Dama en diagonal desde e5 hasta g7 (protegida por tu Rey de g6).',
        fen: '6k1/8/6K1/4Q3/8/8/8/8 w - - 0 1',
        acceptedMoves: ['e5g7'],
        highlightSquares: ['g7'],
        arrows: [{ from: 'e5', to: 'g7', color: '#B45309' }],
        wrongMoveFeedback:
          'Acércate en diagonal con la Dama hasta g7 para que tu Rey la proteja y el Rey negro no pueda escapar.',
        successMessage:
          '¡JAQUE MATE! Felicidades, mi princesa hermosa. Ya dominas el mate básico; ahora entrenemos cómo crear capturas eventuales antes del desafío de 100.',
      },
    ],
  },
  {
    id: 'mid-eventual-captures',
    order: 20,
    category: 'middlegame',
    categoryLabel: 'Etapa 4 · Medio Juego',
    title: 'Crear Jugadas para Capturas Eventuales',
    subtitle: 'Prepara primero la amenaza para capturar en la siguiente jugada',
    pieceIcon: 'b',
    difficultyTag: 'Preparación Táctica',
    conceptSummary:
      'En partidas reales no siempre puedes capturar de inmediato. Muchas veces primero creas una amenaza (clavada, horquilla o enfilada) sin comer nada todavía, para lograr la captura en tu siguiente turno.',
    keyTakeaways: [
      'Antes de capturar, pregúntate qué jugada preparatoria deja sin defensa una pieza rival.',
      'Clavar o dar un jaque táctico obliga al oponente a responder y abre la captura eventual.',
      'Si tu pieza queda protegida al amenazar, el rival no podrá escapar del intercambio desfavorable.',
    ],
    steps: [
      {
        id: 'eventual-1',
        title: 'Paso 1 y 2: Clavar primero, capturar después',
        instruction:
          'Todavía no capturas nada: lleva tu Alfil de f1 a b5 para clavar la Dama negra contra su Rey. Cuando ella capture tu Alfil, completa la captura eventual.',
        hint: 'Primero mueve tu Alfil de f1 a b5 apoyado por tu peón de a4.',
        fen: '4k3/3q4/8/8/P7/8/8/5BK1 w - - 0 1',
        acceptedMoves: ['f1b5'],
        sequence: ['f1b5', 'd7b5', 'a4b5'],
        highlightSquares: ['b5'],
        arrows: [{ from: 'f1', to: 'b5', color: '#BE185D' }],
        midSequencePrompt:
          '¡Excelente clavada, mi princesa! La Dama negra quedó obligada a tomar tu Alfil. Ahora recaptura en b5 con tu peón.',
        wrongMoveFeedback:
          'En esta jugada busca crear la clavada sin capturar aún, o completa la captura si ya te respondieron.',
        successMessage:
          '¡Así se prepara una captura eventual, mi cachetoncita hermosa! Primero creaste la clavada y después ganaste la Dama.',
        demoFen: '4k3/8/4q3/8/8/8/3B4/R5K1 w - - 0 1',
        demoMoves: [
          {
            from: 'a1',
            to: 'e1',
            trailSquares: ['b1', 'c1', 'd1'],
            caption: 'Ejemplo con Torre y Alfil: primero clava la Dama frente al Rey sin capturar aún...',
          },
          {
            from: 'e6',
            to: 'e1',
            caption: '...la Dama queda obligada a tomar tu Torre defendida...',
          },
          {
            from: 'd2',
            to: 'e1',
            caption: '...y tu Alfil completa la captura eventual ganando la Dama.',
          },
        ],
      },
      {
        id: 'eventual-2',
        title: 'Horquilla de Caballo y captura eventual',
        instruction:
          'Salta con tu Caballo de d5 a c7 para dar jaque y amenazar la Dama en a8 al mismo tiempo; cuando el Rey se aparte, ¡captúrala!',
        hint: 'Lleva el Caballo de d5 a c7 en tu primer turno.',
        fen: 'q3k3/8/8/3N4/8/8/8/4K3 w - - 0 1',
        acceptedMoves: ['d5c7'],
        sequence: ['d5c7', 'e8d8', 'c7a8'],
        highlightSquares: ['c7'],
        arrows: [{ from: 'd5', to: 'c7', color: '#BE185D' }],
        midSequencePrompt:
          '¡Horquilla perfecta, mi bomboncito! El Rey negro tuvo que escapar a d8. Ahora completa la captura eventual en a8.',
        wrongMoveFeedback:
          'Primero da el salto que ataca a Rey y Dama a la vez (c7), o captura la Dama en a8 tras la respuesta.',
        successMessage:
          '¡Jugada de maestra, mi reina! Creaste la amenaza doble primero y cobraste la Dama después.',
      },
      {
        id: 'eventual-3',
        title: 'Enfilada de Alfil y captura final',
        instruction:
          'Da jaque con tu Alfil en b3 sin capturar todavía; cuando el Rey negro salga del paso, captura la Torre que quedó detrás.',
        hint: 'Mueve tu Alfil de c2 a b3 dando jaque.',
        fen: '6r1/5k2/8/8/8/8/2B5/7K w - - 0 1',
        acceptedMoves: ['c2b3'],
        sequence: ['c2b3', 'f7e7', 'b3g8'],
        highlightSquares: ['b3'],
        arrows: [{ from: 'c2', to: 'b3', color: '#BE185D' }],
        midSequencePrompt:
          '¡Muy bien, mi bebé hermosa! El Rey negro se apartó a e7. Ahora captura la Torre en g8.',
        wrongMoveFeedback:
          'Alinea primero tu Alfil dando jaque en b3 por la diagonal hacia el Rey y la Torre.',
        successMessage:
          '¡Brillante enfilada, mi princhecha hermosa! Dominaste la preparación en dos tiempos.',
      },
    ],
  },
  {
    id: 'mid-prep-defense',
    order: 21,
    category: 'middlegame',
    categoryLabel: 'Etapa 4 · Medio Juego',
    title: 'Trampas, Peones y Defensa Activa',
    subtitle: 'Último entrenamiento antes del desafío de 100 problemas',
    pieceIcon: 'r',
    difficultyTag: 'Preparación Final',
    conceptSummary:
      'Antes de entrar al recorrido de 100 problemas, practica cómo crear trampas con peones, despejar el camino con jaque y proteger al Rey para ganar material eventualmente.',
    keyTakeaways: [
      'Un peón que avanza puede amenazar dos piezas o encerrar por completo a un Alfil rival.',
      'Un jaque preparatorio puede despejar la casilla exacta para coronar un peón.',
      'Ya estás lista para conquistar los 100 problemas concretos, mi princesa.',
    ],
    steps: [
      {
        id: 'prep-1',
        title: 'Avance de peón para captura eventual',
        instruction:
          'Avanza tu peón de d4 a d5 sin capturar nada todavía para atacar dos piezas negras; cuando la Torre huya, captura el Caballo.',
        hint: 'Empuja primero el peón de d4 a d5.',
        fen: '6k1/8/2n1r3/8/3P4/8/8/6K1 w - - 0 1',
        acceptedMoves: ['d4d5'],
        sequence: ['d4d5', 'e6e7', 'd5c6'],
        highlightSquares: ['d5'],
        arrows: [{ from: 'd4', to: 'd5', color: '#BE185D' }],
        midSequencePrompt:
          '¡Eso es, mi cachetoncita hermosa! La Torre huyó a e7. Ahora captura el Caballo en c6.',
        wrongMoveFeedback:
          'Empuja el peón a d5 para amenazar ambas piezas primero, y luego captura en c6.',
        successMessage:
          '¡Capturaste pieza con un simple avance de peón, mi vida!',
      },
      {
        id: 'prep-2',
        title: 'Encerrar una pieza sin salida',
        instruction:
          'No puedes comer el Alfil negro de a5 todavía, pero avanza tu peón de b2 a b4 para dejarlo atrapado sin casillas seguras.',
        hint: 'Mueve el peón de b2 a b4.',
        fen: '6k1/p4ppp/1p6/b7/8/P1P5/1P3PPP/6K1 w - - 0 1',
        acceptedMoves: ['b2b4'],
        highlightSquares: ['b4'],
        arrows: [{ from: 'b2', to: 'b4', color: '#BE185D' }],
        wrongMoveFeedback:
          'Avanza tu peón de b2 a b4 para quitarle cualquier retirada al Alfil negro.',
        successMessage:
          '¡Trampa perfecta, mi bomboncito! El Alfil quedó encerrado y caerá en el siguiente turno.',
      },
      {
        id: 'prep-3',
        title: 'Despejar con jaque para coronar',
        instruction:
          'Da jaque con tu Torre en a8 sin capturar nada aún para apartar al Rey enemigo y coronar tu peón en la siguiente jugada.',
        hint: 'Sube tu Torre de a2 hasta a8 dando jaque.',
        fen: '3k4/1P6/8/8/8/8/R7/6K1 w - - 0 1',
        acceptedMoves: ['a2a8'],
        sequence: ['a2a8', 'd8c7', 'b7b8q'],
        highlightSquares: ['a8'],
        arrows: [{ from: 'a2', to: 'a8', color: '#BE185D' }],
        midSequencePrompt:
          '¡Gran jaque preparatorio, mi princesa! Ahora corona tu peón de b7 a b8 eligiendo Dama.',
        wrongMoveFeedback:
          'Primero lleva tu Torre a a8 para dar jaque y proteger la casilla de coronación b8.',
        successMessage:
          '¡Campeona total, mi novia hermosa! Ya estás 100% lista para tu recorrido de 100 problemas.',
      },
    ],
  },
];
