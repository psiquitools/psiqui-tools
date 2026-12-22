// Contenido clínico del Examen Mental Guiado.
// Editarlo aquí no requiere tocar la UI.

export type Termino = {
  id: string;
  t: string;   // término clínico
  n: string;   // frase para la nota
  d: string;   // definición breve
  e: string;   // ejemplo literal (opcional)
  c: string;   // no confundir con (opcional)
  k: string;   // palabras clave para el buscador
  f: string;   // banderas: o=orgánico, u=urgencia, f=farmacológico, r=riesgo obligatorio, n=negativo
};

export type Grupo = {
  id: string;
  l: string;
  nl?: string;     // etiqueta en la nota ('' = sin etiqueta)
  norm?: string;   // frase si no hay hallazgos y está marcado como ok
  req?: boolean;
  excl?: boolean;  // selección única (radio)
  it: Termino[];
};

export type Apartado = {
  id: string;
  name: string;
  intro?: string;
  must?: boolean;
  groups: Grupo[];
  qs?: string[];
  tips?: string[];
};

function I(id: string, t: string, n?: string, d?: string, e?: string, c?: string, k?: string, f?: string): Termino {
  return { id, t, n: n || t.toLowerCase(), d: d || '', e: e || '', c: c || '', k: k || '', f: f || '' };
}

export const SECCIONES: Apartado[] = [
  // ── 1. ASPECTO ────────────────────────────────────────────────────────────
  {
    id: 'aspecto', name: 'Aspecto y actitud',
    groups: [
      {
        id: 'asp', nl: '', l: 'Aspecto', norm: 'aspecto cuidado, aparenta la edad referida', it: [
          I('cuidado', 'Cuidado', 'aspecto cuidado', '', '', '', '', 'n'),
          I('descuidado', 'Descuidado', 'aspecto descuidado',
            'Higiene deficiente, ropa sucia o maloliente.',
            '', '', 'sucio desaliñado mal olor higiene'),
          I('apmas', 'Aparenta más edad', 'aparenta más edad de la referida',
            'Envejece más de lo que corresponde a su edad cronológica.',
            '', '', ''),
          I('apmenos', 'Aparenta menos edad', 'aparenta menos edad de la referida',
            'Aparenta menos edad de la que tiene.',
            '', '', ''),
          I('extrav', 'Vestimenta llamativa o extravagante', 'vestimenta llamativa',
            'Ropa extravagante, colores llamativos o maquillaje excesivo.',
            '', '', 'ropa rara colores maquillaje excesivo'),
        ],
      },
      {
        id: 'nut', l: 'Estado nutricional', norm: 'estado nutricional conservado', excl: true, it: [
          I('nutcons', 'Estado nutricional conservado', 'estado nutricional conservado', '', '', '', '', 'n'),
          I('bajopeso', 'Bajo peso aparente', 'bajo peso aparente',
            'Aspecto demacrado o desnutrido para su estatura y edad.',
            '', '', 'delgado demacrado desnutrido'),
          I('sobrepeso', 'Sobrepeso aparente', 'sobrepeso aparente', '', '', '', ''),
        ],
      },
      {
        id: 'act', l: 'Actitud', norm: 'actitud colaboradora', it: [
          I('colab', 'Colaboradora', 'actitud colaboradora', '', '', '', '', 'n'),
          I('reticente', 'Reticente', 'reticente',
            'Responde con monosílabos o se niega a dar información.',
            '', '', 'no quiere hablar contesta poco'),
          I('suspicaz', 'Suspicaz', 'suspicaz',
            'Actitud de desconfianza hacia el entrevistador.',
            '', '', 'desconfiado mira de reojo'),
          I('hostil', 'Hostil', 'hostil',
            'Tono amenazante o verbalmente agresivo.',
            '', '', 'enfadado agresivo verbal amenaza', 'r'),
          I('desinh', 'Desinhibida', 'desinhibida',
            'Confianza excesiva o humor inapropiado sin relación con la situación.',
            '', '', 'confianzudo bromea excesivo'),
          I('demand', 'Demandante', 'demandante',
            'Exige de forma persistente atención o actuaciones concretas.',
            '', '', ''),
          I('negat', 'Negativista', 'negativista',
            'Se opone activamente a las instrucciones o preguntas.',
            '', 'Reticencia (evitación pasiva; el negativismo es activo).',
            'se niega a todo oposición activa'),
        ],
      },
      {
        id: 'cont', l: 'Contacto', norm: 'contacto adecuado', it: [
          I('csint', 'Sintónico', 'contacto sintónico',
            'Responde emocionalmente de forma apropiada y recíproca al entrevistador.',
            '', '', '', 'n'),
          I('cdist', 'Distante', 'contacto distante',
            'Poca reciprocidad emocional a pesar de la interacción verbal.',
            '', '', 'frío distante no conecta'),
          I('recemoc', 'Escasa reciprocidad emocional', 'escasa reciprocidad emocional',
            'No devuelve el tono emocional del entrevistador aunque responda verbalmente.',
            '', '', 'no conecta no empatiza'),
          I('cvev', 'Contacto visual evitativo', 'contacto visual evitativo',
            'Evita la mirada de forma sostenida.',
            '', '', 'no me mira'),
          I('cvfijo', 'Mirada fija', 'mirada fija',
            'Mantiene contacto visual fijo, sin los parpadeos habituales.',
            '', '', 'mira fijamente sin parpadear'),
        ],
      },
    ],
  },

  // ── 2. CONCIENCIA Y ATENCIÓN ──────────────────────────────────────────────
  {
    id: 'conciencia', name: 'Conciencia y atención',
    groups: [
      {
        id: 'niv', nl: '', l: 'Nivel de conciencia', norm: 'consciente, alerta', excl: true, it: [
          I('vigil', 'Vigil, alerta', 'consciente y alerta', '', '', '', '', 'n'),
          I('somn', 'Somnolencia', 'somnoliento',
            'Tiende a dormirse; difícil de mantener despierto durante la entrevista.',
            '', '', 'dormido adormilado', 'o'),
          I('obnub', 'Obnubilación', 'obnubilado',
            'Confuso y adormilado; responde a estímulos pero sin lucidez.',
            '', '', 'confuso adormilado embotado', 'o'),
          I('fluct', 'Nivel fluctuante', 'nivel de conciencia fluctuante',
            'Alterna períodos de lucidez con períodos de confusión.',
            '', '', 'a ratos bien a ratos confuso', 'o'),
        ],
      },
      {
        id: 'aten', nl: '', l: 'Atención', norm: 'atención y concentración conservadas', it: [
          I('atcons', 'Conservada', 'atención conservada', '', '', '', '', 'n'),
          I('hipopro', 'Hipoprosexia', 'hipoprosexia',
            'Le cuesta mantener la atención; responde tarde o no retiene instrucciones.',
            '', '', 'le cuesta concentrarse no se fija'),
          I('distr', 'Distraibilidad', 'distraibilidad',
            'Cualquier estímulo externo interrumpe el hilo de la entrevista.',
            '', '', 'cualquier ruido lo distrae'),
          I('inatfl', 'Inatención fluctuante', 'inatención fluctuante',
            'Se pierde a ratos; propio de los cuadros confusionales.',
            '', '', 'se pierde a ratos no sigue', 'o'),
        ],
      },
    ],
  },

  // ── 3. ORIENTACIÓN ────────────────────────────────────────────────────────
  {
    id: 'orientacion', name: 'Orientación',
    groups: [
      {
        id: 'or', nl: '', l: 'Orientación', norm: 'orientado en tiempo, espacio y persona', it: [
          I('or3', 'Orientado en las tres esferas', 'orientado en tiempo, espacio y persona', '', '', '', '', 'n'),
          I('dtemp', 'Desorientación temporal', 'desorientación temporal',
            'No sabe la fecha, el día o el año.',
            '', '', 'no sabe la fecha el día', 'o'),
          I('desp', 'Desorientación espacial', 'desorientación espacial',
            'No sabe dónde está.',
            '', '', 'no sabe dónde está', 'o'),
          I('dauto', 'Desorientación autopsíquica', 'desorientación autopsíquica',
            'No reconoce su propio nombre o no identifica a familiares.',
            '', '', 'no sabe quién es su nombre', 'o'),
        ],
      },
    ],
  },

  // ── 4. MEMORIA Y COGNICIÓN ───────────────────────────────────────────────
  {
    id: 'memoria', name: 'Memoria y cognición',
    groups: [
      {
        id: 'mem', l: 'Memoria', norm: 'sin alteraciones groseras de memoria a la exploración', it: [
          I('mrec', 'Déficit de memoria reciente', 'déficit de memoria reciente',
            'No recuerda lo ocurrido en las últimas horas o días.',
            '', '', 'olvida lo que le acabo de decir', 'o'),
          I('mrem', 'Déficit de memoria remota', 'déficit de memoria remota',
            'No recuerda eventos del pasado lejano.',
            '', '', '', 'o'),
          I('fabul', 'Fabulaciones', 'fabulaciones',
            'Rellena huecos de memoria con información inventada sin darse cuenta.',
            '', '', 'rellena huecos inventa recuerdos', 'o'),
          I('quejas', 'Quejas subjetivas de memoria', 'quejas subjetivas de memoria sin déficit objetivable',
            'Refiere olvidos, pero sin déficit objetivable en la exploración.',
            '', '', ''),
        ],
      },
      {
        id: 'abs', l: 'Abstracción', norm: 'capacidad de abstracción conservada', it: [
          I('concreto', 'Pensamiento concreto', 'pensamiento concreto, con interpretación literal de refranes',
            'Interpreta los refranes de forma literal; sin capacidad de abstracción.',
            '', '', 'literal refranes no entiende metáforas'),
        ],
      },
    ],
  },

  // ── 5. LENGUAJE ───────────────────────────────────────────────────────────
  {
    id: 'lenguaje', name: 'Lenguaje',
    groups: [
      {
        id: 'len', nl: '', l: 'Lenguaje', norm: 'lenguaje fluido, de tono, volumen y velocidad normales', it: [
          I('presion', 'Presión del habla', 'presión del habla',
            'Habla sin parar, difícil de interrumpir; volumen y velocidad por encima de lo habitual.',
            '', '', 'habla sin parar no se le puede interrumpir'),
          I('hipof', 'Hipofonía', 'hipofonía',
            'Volumen muy bajo; hay que pedirle que repita.',
            '', '', 'habla bajito'),
          I('hiperf', 'Hiperfonía', 'hiperfonía',
            'Habla excesivamente alto, inapropiado para el contexto.',
            '', '', 'grita habla alto'),
          I('mutismo', 'Mutismo', 'mutismo',
            'No emite ninguna palabra.',
            '', '', 'no habla nada'),
          I('ecolalia', 'Ecolalia', 'ecolalia',
            'Repite de forma automática lo que dice el entrevistador.',
            '', '', 'repite lo que le digo'),
          I('verbig', 'Verbigeración', 'verbigeración',
            'Repite palabras o frases sin sentido ni estímulo claro.',
            '', '', 'repite palabras sin sentido'),
          I('parafas', 'Parafasias', 'parafasias',
            'Sustituye palabras por otras incorrectas (error en la selección de la palabra).',
            '', 'Disartria (articulación, no selección).', 'cambia palabras dice palabras equivocadas', 'o'),
          I('disart', 'Disartria', 'disartria',
            'Articulación defectuosa; habla arrastrada o pastosa.',
            '', 'Parafasias (selección, no articulación).', 'habla arrastrada pastosa', 'o'),
        ],
      },
    ],
  },

  // ── 6. TÓXICOS ────────────────────────────────────────────────────────────
  {
    id: 'sustancias', name: 'Tóxicos',
    intro: 'Signos observables de intoxicación o abstinencia en el momento de la entrevista.',
    groups: [
      {
        id: 'tox', nl: '', l: 'Estado', norm: 'sin signos de intoxicación ni abstinencia', excl: true, it: [
          I('notox', 'Sin signos de intoxicación ni abstinencia', 'sin signos de intoxicación ni abstinencia',
            'No se aprecian signos clínicos sugestivos de consumo activo ni síndrome de abstinencia.',
            '', '', '', 'n'),
          I('intox', 'Signos de intoxicación', 'signos de intoxicación',
            'Comportamiento, habla o estado mental sugestivos de consumo reciente.',
            '', '', 'borracho drogado colocado aliento alcohólico', 'o'),
          I('absleve', 'Síntomas de abstinencia leves', 'síntomas de abstinencia leves',
            'Síntomas autonómicos leves: temblor fino, sudoración, ligera taquicardia.',
            '', '', 'tiritar nervioso resaca temblor', 'o'),
          I('absmod', 'Síntomas de abstinencia moderados', 'síntomas de abstinencia moderados',
            'Temblor visible, diaforesis, inquietud, leve confusión.',
            '', '', 'sudoración temblor medio', 'o'),
          I('absgrave', 'Síntomas de abstinencia graves', 'síntomas de abstinencia graves',
            'Riesgo vital: puede incluir convulsiones, alucinaciones y agitación grave.',
            '', '', 'convulsion epilepsia delirium tremens', 'ou'),
        ],
      },
    ],
    tips: [
      'Los síntomas de abstinencia de alcohol pueden aparecer a las 6-24 h del último consumo; las convulsiones, entre las 12-48 h.',
      'La acatisia puede confundirse con agitación por intoxicación: descártala antes de repetir el antipsicótico.',
    ],
  },

  // ── 7. PENSAMIENTO ────────────────────────────────────────────────────────
  {
    id: 'pensamiento', name: 'Pensamiento',
    intro: 'Curso, forma y contenido por separado. Toca ⓘ para ver qué es cada término.',
    groups: [
      {
        id: 'curso', l: 'Curso', norm: 'curso de velocidad y fluidez normales', it: [
          I('taqui', 'Taquipsiquia', 'taquipsiquia',
            'Curso acelerado; discurso rápido y abundante que cuesta interrumpir.',
            '', 'Presión del habla: puede existir sin aceleración ideativa (p. ej. ansiedad).',
            'rapido acelerado habla mucho no para atropella'),
          I('fuga', 'Fuga de ideas', 'fuga de ideas',
            'Saltos entre ideas por asociaciones superficiales (sonido, rima), sin llegar a la meta.',
            '«Vine en coche, coche rojo, rojo como la sangre, ¿usted se salva?»',
            'Pérdida de asociaciones: en la fuga el nexo se puede reconstruir.',
            'salta de un tema a otro rima juegos de palabras'),
          I('bradi', 'Bradipsiquia', 'bradipsiquia, con latencia de respuesta aumentada',
            'Curso enlentecido; respuestas lentas, latencia aumentada, discurso escaso.',
            '', 'Bloqueo (interrupción brusca, no lentitud global).',
            'lento tarda en contestar pausas largas'),
          I('bloqueo', 'Bloqueo del pensamiento', 'bloqueos del pensamiento',
            'Interrupción brusca del hilo sin causa aparente; puede vivirse como que le quitan el pensamiento.',
            '«Le decía que mi hermano… (silencio) …perdón, ¿de qué hablábamos?»',
            '', 'se queda en blanco se para de golpe pierde el hilo'),
        ],
      },
      {
        id: 'forma', l: 'Forma', norm: 'discurso coherente, organizado y dirigido a una meta', it: [
          I('circ', 'Circunstancialidad', 'circunstancialidad',
            'Llega a la respuesta tras muchos rodeos y detalles innecesarios.',
            '', 'Tangencialidad: en la circunstancialidad sí responde al final.',
            'rodeos detalles se enrolla tarda en llegar al punto'),
          I('tang', 'Tangencialidad', 'tangencialidad',
            'La respuesta se aparta de la pregunta sin volver a ella.',
            '', 'Circunstancialidad: sí llega a la meta.',
            'no contesta lo que pregunto se va por las ramas'),
          I('perdas', 'Pérdida de asociaciones (descarrilamiento)', 'pérdida de asociaciones',
            'Las ideas se suceden sin relación lógica comprensible; el discurso pierde la dirección.',
            '«Trabajo en la frutería. Los gobiernos ya no miran las estrellas. Mi perro necesita zapatos.»',
            '', 'no se entiende cambia de tema sin relación ideas sueltas'),
          I('incoh', 'Incoherencia (disgregación)', 'incoherencia',
            'Desorganización que alcanza la estructura de la frase; discurso incomprensible («ensalada de palabras»).',
            '', 'Afasia de Wernicke y confusional: descarta organicidad en debut o inicio brusco.',
            'no se le entiende nada ensalada de palabras frases sin sentido', 'o'),
          I('persev', 'Perseveración', 'perseveración',
            'Repite la misma respuesta o idea ante preguntas distintas.',
            '', 'Verbigeración (sin estímulo) y ecolalia (repite al otro). Sugiere organicidad.',
            'repite lo mismo contesta igual a todo', 'o'),
          I('neolog', 'Neologismos', 'neologismos',
            'Palabras inventadas o palabras existentes con significado privado.',
            '«Me están haciendo la transcordiación.»',
            '', 'palabras inventadas palabras raras que no existen'),
          I('pobrez', 'Pobreza del contenido', 'pobreza del contenido del pensamiento',
            'Discurso de cantidad suficiente que transmite muy poca información; vago y repetitivo.',
            '', 'Pobreza del habla (alogia): cantidad escasa, no poca información.',
            'habla pero no dice nada vacío vago'),
        ],
      },
      {
        id: 'tipo', l: 'Contenido: tipo de idea', nl: 'Contenido', norm: 'no se objetivan ideas delirantes, sobrevaloradas ni obsesivas', it: [
          I('idel', 'Idea delirante', 'ideación delirante',
            'Creencia falsa con convicción absoluta, irreductible a la argumentación.',
            '', 'Idea sobrevalorada (sin convicción absoluta).',
            'cree cosas falsas convencido nadie le saca de ahi lo persiguen'),
          I('ideloid', 'Idea deliroide (secundaria)', 'ideas deliroides',
            'Idea de aspecto delirante comprensible a partir del estado de ánimo (ruina en la depresión, grandeza en la manía).',
            '', 'Idea delirante primaria, que no se deriva del ánimo.',
            'delirio por la depresion ruina culpa comprensible por el animo'),
          I('percdel', 'Percepción delirante', 'percepción delirante',
            'Una percepción normal adquiere de golpe un significado anormal y autorreferencial.',
            '«Vi el semáforo ponerse en rojo y supe que me iban a matar esa noche.»',
            '', 've algo normal y le da significado señal mensaje especial'),
          I('isobre', 'Idea sobrevalorada', 'idea sobrevalorada',
            'Creencia no absurda que domina la vida con carga afectiva desproporcionada; admite algo de duda.',
            '', 'Idea delirante (convicción absoluta) e idea obsesiva (egodistónica).',
            'obsesionado con una idea preocupacion que domina cuerpo peso'),
          I('iobs', 'Idea obsesiva', 'ideas obsesivas',
            'Pensamiento intrusivo, reconocido como propio, egodistónico, que genera ansiedad y lucha.',
            '', 'Inserción del pensamiento (se vive como ajeno); rumiación (egosintónica).',
            'pensamientos que no quiere imagenes intrusivas manias comprobar'),
          I('rumia', 'Rumiaciones', 'rumiaciones',
            'Pensamientos repetitivos y egosintónicos sobre culpa, preocupaciones o el pasado.',
            '', 'Obsesiones: son egodistónicas y se resisten.',
            'le da vueltas a todo no deja de pensar en lo mismo'),
          I('insert', 'Inserción del pensamiento', 'vivencia de inserción del pensamiento',
            'Algunos pensamientos se viven como ajenos, puestos desde fuera.',
            '«Esa idea me la meten por la antena.»',
            '', 'le meten ideas pensamientos que no son suyos'),
          I('robo', 'Robo del pensamiento', 'vivencia de robo del pensamiento',
            'Vivencia de que le sustraen los pensamientos desde fuera.',
            '', '', 'le quitan los pensamientos se los roban'),
          I('difus', 'Difusión del pensamiento', 'vivencia de difusión del pensamiento',
            'Vivencia de que sus pensamientos son conocidos por los demás sin que los verbalice.',
            '', '', 'los demas saben lo que piensa le leen la mente'),
          I('control', 'Vivencias de control o pasividad', 'vivencias de control',
            'Actos, emociones o impulsos se viven como impuestos o dirigidos por una fuerza externa.',
            '«No muevo yo el brazo; lo mueven ellos a distancia.»',
            'Despersonalización (juicio de realidad conservado).',
            'lo controlan lo manejan como marioneta'),
        ],
      },
      {
        id: 'tema', l: 'Contenido: temática', nl: 'Temática', it: [
          I('perj', 'Perjuicio o persecución', 'perjuicio',
            'Creencia de que alguien quiere dañarle, espiarle o conspira contra él.',
            '', '', 'lo persiguen le quieren hacer daño envenenar espiar', 'r'),
          I('autoref', 'Autorreferencia', 'autorreferencia',
            'Interpreta hechos neutros como mensajes dirigidos específicamente a él.',
            '«Cuando la tele dice "hay que cambiar", me lo dicen a mí.»',
            '', 'todo va con el la tele le habla hablan de el'),
          I('grand', 'Grandeza', 'grandeza',
            'Creencia de poderes, misión o riqueza extraordinarios.',
            '', '', 'se cree importante poderes elegido millonario'),
          I('celo', 'Celotipia', 'celotipia',
            'Convicción de infidelidad de la pareja sobre pruebas triviales.',
            '', 'Explora consumo de alcohol y riesgo hacia la pareja.',
            'celos infidelidad pareja', 'r'),
          I('erot', 'Erotomanía', 'erotomanía',
            'Convicción de que otra persona, a menudo de mayor estatus, está enamorada de él.',
            '', 'Explora acoso y riesgo hacia la persona objeto.',
            'alguien famoso esta enamorado', 'r'),
          I('ruina', 'Ruina', 'ruina',
            'Convicción de haber perdido todos los bienes o de pobreza inminente.',
            '', 'Suele ser deliroide en la depresión psicótica: revisa ideación suicida.',
            'pobre arruinado sin dinero', 'r'),
          I('culpa', 'Culpa', 'culpa',
            'Convicción de haber cometido faltas graves o de merecer castigo.',
            '', 'Revisa ideación suicida.',
            'culpable pecado castigo merece', 'r'),
          I('hipoc', 'Hipocondría o somática', 'hipocondría',
            'Convicción de padecer una enfermedad grave o de tener una alteración corporal.',
            '', 'No pases por alto patología médica real.',
            'enfermedad grave cuerpo podrido cancer'),
          I('nihil', 'Nihilista (Cotard)', 'nihilismo (Cotard)',
            'Negación de la existencia del propio cuerpo, de órganos o del mundo.',
            '«Estoy muerto por dentro; no tengo estómago.»',
            '', 'esta muerto no tiene organos no existe', 'or'),
          I('relig', 'Mística o religiosa', 'místico-religiosa',
            'Contenido religioso con convicción delirante y vivencia personal de revelación o misión.',
            '', 'Creencias religiosas compartidas por su comunidad.',
            'dios religion mision divina'),
          I('infest', 'Infestación (parasitosis)', 'infestación',
            'Convicción de estar infestado por parásitos o insectos bajo la piel.',
            '', 'Descarta cocaína, anfetaminas y abstinencias.',
            'bichos parasitos piel insectos', 'o'),
          I('capgras', 'Falsa identificación (Capgras)', 'falsa identificación (Capgras)',
            'Convicción de que un familiar conocido ha sido sustituido por un impostor idéntico.',
            '', 'Frecuente en demencia y lesión cerebral: descarta organicidad.',
            'impostor sustituido no es su familiar', 'or'),
        ],
      },
      {
        id: 'cdel', l: 'Características del delirio', nl: '', it: [
          I('sist', 'Sistematizado', 'delirio sistematizado',
            'Ideas articuladas en una narrativa coherente y estable.'),
          I('nosist', 'No sistematizado', 'delirio no sistematizado',
            'Ideas fragmentarias, cambiantes, sin estructura.'),
          I('repercu', 'Con repercusión conductual', 'con repercusión conductual',
            'El paciente actúa conforme al delirio (se aísla, se defiende, denuncia, se arma).',
            '', 'Obliga a explorar riesgo de violencia y de autolesión.',
            'actua por el delirio se defiende cuchillo cerrojos', 'ur'),
          I('critica', 'Sin crítica', 'sin crítica de las ideas',
            'No admite ninguna duda sobre sus ideas.'),
        ],
      },
    ],
    qs: [
      '¿Has notado que tus pensamientos van más rápido o más lento de lo habitual?',
      '¿A veces te quedas en blanco de golpe, como si te quitaran el pensamiento?',
      '¿Sientes que alguien te mete ideas en la cabeza o que los demás saben lo que piensas?',
      '¿Has notado cosas raras a tu alrededor, como si tuvieran un significado especial para ti?',
      '¿Hay alguien que quiera hacerte daño? ¿Quién? ¿Por qué? ¿Qué has hecho al respecto?',
      '¿Qué tan seguro estás, del 0 al 100? ¿Podría haber otra explicación?',
      '¿Te vienen pensamientos o imágenes que no quieres y te cuesta quitarte?',
      '¿Qué significa «perro que ladra no muerde»?',
    ],
    tips: [
      'Pregunta por la convicción y por si actúa conforme a la idea: cambia la valoración del riesgo.',
      'Distingue lo que observas (forma, curso) de lo que el paciente refiere (contenido).',
      'Un primer episodio psicótico, sobre todo por encima de los 40 años o con inicio brusco, necesita estudio orgánico.',
    ],
  },

  // ── 8. PERCEPCIÓN ─────────────────────────────────────────────────────────
  {
    id: 'percepcion', name: 'Percepción',
    intro: '¿Percepción sin objeto, distorsionada o vivencia de extrañeza? Luego modalidad y juicio de realidad.',
    groups: [
      {
        id: 'mod', l: 'Alucinaciones por modalidad', nl: 'Alucinaciones', norm: 'no refiere alteraciones sensoperceptivas', it: [
          I('aud', 'Auditivas', 'auditivas',
            'Percepción sin objeto en modalidad auditiva; desde ruidos simples hasta voces.',
            '', 'Pseudoalucinaciones (dentro de la cabeza).',
            'oye voces oye cosas le hablan escucha'),
          I('vis', 'Visuales', 'visuales',
            'Percepción visual sin objeto; desde destellos hasta figuras complejas.',
            '', 'Orientan a causa orgánica o tóxica más que a psicosis primaria.',
            've cosas que no estan ve gente bichos sombras', 'o'),
          I('tact', 'Táctiles', 'táctiles',
            'Sensaciones en la piel sin estímulo: hormigueos, picaduras, tocamientos.',
            '', 'Muy asociadas a cocaína, anfetaminas y abstinencia alcohólica.',
            'siente bichos en la piel le tocan picores', 'o'),
          I('olf', 'Olfativas o gustativas', 'olfativas o gustativas',
            'Percepción de olores o sabores sin estímulo, habitualmente desagradables.',
            '', 'Piensa en epilepsia del lóbulo temporal y lesiones orbitofrontales.',
            'huele raro sabe raro olor a quemado', 'o'),
          I('cenest', 'Cenestésicas', 'cenestésicas',
            'Sensaciones anómalas en el interior del cuerpo, a menudo con explicación delirante.',
            '«Me están estirando los intestinos con un imán.»',
            '', 'siente cosas dentro del cuerpo organos se mueven'),
          I('pseudo', 'Pseudoalucinaciones', 'pseudoalucinaciones',
            'Percepción vívida que el paciente sitúa dentro de su cabeza, sin corporeidad externa.',
            '«No es que lo oiga con los oídos; es dentro de mi cabeza.»',
            '', 'voz dentro de la cabeza no por los oidos'),
          I('ilus', 'Ilusiones', 'ilusiones',
            'Percepción distorsionada de un objeto real.',
            '«El abrigo colgado parecía un hombre.»',
            'Alucinación (no hay objeto real).',
            'confunde cosas ve una cosa como otra', 'o'),
          I('alucin', 'Alucinosis', 'alucinosis',
            'Alucinaciones con juicio de realidad conservado: el paciente sabe que no son reales.',
            '', 'Orienta fuertemente a causa orgánica o tóxica (alcohol, alucinógenos, Charles Bonnet).',
            'sabe que no es real pero lo ve', 'o'),
          I('hipnag', 'Hipnagógicas o hipnopómpicas', 'alucinaciones hipnagógicas o hipnopómpicas',
            'Alucinaciones al dormirse o al despertar; pueden ser normales, frecuentes en narcolepsia.',
            '', '', 'al dormirse al despertar oye su nombre'),
        ],
      },
      {
        id: 'audc', l: 'Características de las voces', nl: 'Voces', it: [
          I('terc', 'En tercera persona', 'en tercera persona',
            'Las voces hablan del paciente («él/ella»), no se dirigen a él. Primer rango de Schneider.'),
          I('coment', 'Comentadoras', 'comentadoras de sus actos',
            'Comentan lo que el paciente hace o piensa. Primer rango de Schneider.',
            '«Ahora se levanta, ahora va al baño…»', '', 'comentan lo que hace narran'),
          I('dialog', 'Dialogantes', 'dialogantes',
            'Dos o más voces que conversan entre sí sobre el paciente. Primer rango.',
            '', '', ''),
          I('imper', 'Imperativas', 'imperativas',
            'Voces que ordenan hacer algo; pregunta qué, si ha obedecido y si puede resistirse.',
            '«Me dicen que salte por la ventana.»',
            '', 'le ordenan le mandan hacer cosas', 'ur'),
          I('sonor', 'Sonorización o eco del pensamiento', 'sonorización del pensamiento',
            'Oye sus propios pensamientos en voz alta, justo al pensarlos. Primer rango.',
            '', 'Difusión del pensamiento (los demás lo saben, sin que lo oiga).',
            'oye sus pensamientos en voz alta eco'),
          I('insult', 'Insultantes o amenazantes', 'de contenido insultante o amenazante',
            'Voces de contenido peyorativo o amenazante.',
            '', '', 'insultan amenazan', 'r'),
        ],
      },
      {
        id: 'obs', l: 'Lo que observas', nl: '', norm: 'sin conducta alucinatoria durante la entrevista', it: [
          I('conda', 'Conducta alucinatoria', 'conducta alucinatoria durante la entrevista',
            'Signos de responder a estímulos no presentes, aunque el paciente lo niegue.',
            '(Gira la cabeza hacia la puerta, se queda escuchando.)',
            '', 'mira a la nada parece escuchar algo responde a nadie'),
          I('solil', 'Soliloquios', 'soliloquios',
            'Habla solo, en voz baja, como respondiendo a alguien.',
            '', '', 'habla solo murmura'),
          I('risas', 'Risas inmotivadas', 'risas inmotivadas',
            'Ríe sin motivo aparente, a veces en relación con experiencias alucinatorias.',
            '', '', 'se rie solo sin motivo'),
          I('niega', 'Niega alucinaciones de forma explícita', 'niega alteraciones sensoperceptivas',
            'Lo has preguntado de forma directa y lo niega.',
            '', '', '', 'n'),
        ],
      },
      {
        id: 'desp', l: 'Vivencias de extrañeza', nl: '', it: [
          I('desper', 'Despersonalización', 'despersonalización',
            'Sensación de extrañeza respecto a uno mismo, con juicio de realidad conservado.',
            '«Es como si me viera desde fuera, como un robot.»',
            'Vivencias de control (sí se atribuyen a fuerza externa).',
            'se siente raro como fuera de si como un robot'),
          I('desrea', 'Desrealización', 'desrealización',
            'Sensación de que el entorno es irreal o de cartón piedra, con juicio de realidad conservado.',
            '', '', 'el mundo parece irreal decorado pelicula'),
        ],
      },
    ],
    qs: [
      '¿Alguna vez oyes voces o ruidos cuando no hay nadie cerca?',
      '¿Las oyes con los oídos o dentro de la cabeza? ¿De dónde vienen?',
      '¿Qué dicen? ¿Hablan de ti o te hablan a ti? ¿Te ordenan hacer algo? ¿Lo has hecho?',
      '¿Ves cosas que otros no ven? ¿Notas olores, sabores o sensaciones raras en la piel o el cuerpo?',
      '¿Has sentido que tú o lo que te rodea es irreal o extraño?',
    ],
    tips: [
      'Si no lo has preguntado de forma directa, no escribas «niega».',
      'Visuales, táctiles, olfativas o alucinosis: piensa primero en causa orgánica o tóxica.',
      'Voces imperativas: explora siempre qué ordenan, si ha obedecido y riesgo.',
    ],
  },

  // ── 9. AFECTO Y ÁNIMO ─────────────────────────────────────────────────────
  {
    id: 'afecto', name: 'Afecto y ánimo',
    groups: [
      {
        id: 'an', l: 'Ánimo', norm: 'eutímico', excl: true, it: [
          I('eut', 'Eutímico', 'eutímico', '', '', '', '', 'n'),
          I('hipot', 'Hipotimia', 'ánimo hipotímico',
            'Ánimo bajo, triste o deprimido de forma sostenida.',
            '', '', 'triste deprimido bajo', 'r'),
          I('hipert', 'Hipertimia o expansividad', 'ánimo hipertímico, expansivo',
            'Ánimo elevado, eufórico o expansivo.',
            '', '', 'eufórico contento de mas'),
          I('disf', 'Disforia o irritabilidad', 'ánimo disfórico, irritable',
            'Ánimo marcado por la irritabilidad, la rabia o el malestar.',
            '', '', 'enfadado irritable'),
          I('ansio', 'Ansiedad', 'ansiedad',
            'Tensión interna, angustia o miedo que el paciente refiere de forma directa.',
            '', '', 'nervioso angustiado'),
          I('labilan', 'Labilidad del ánimo', 'labilidad del ánimo',
            'Variabilidad del estado anímico desproporcionada al contexto.',
            '', '', 'cambia de humor estados de ánimo variables'),
        ],
      },
      {
        id: 'af', l: 'Afecto observado', norm: 'afecto reactivo, congruente y de rango normal', it: [
          I('aplan', 'Aplanamiento afectivo', 'aplanamiento afectivo',
            'Reducción severa de la expresión emocional en cara, voz y gestos.',
            '', '', 'no expresa emociones cara de palo'),
          I('embotado', 'Embotamiento afectivo', 'embotamiento afectivo',
            'Expresión emocional reducida pero no ausente; como entumecida.',
            '', 'Aplanamiento (más severo, casi ausente).', 'embotado plano poco expresivo'),
          I('restringido', 'Rango restringido', 'rango expresivo restringido',
            'Expresividad emocional reducida respecto al contexto, sin llegar al aplanamiento.',
            '', '', 'poco expresivo rango estrecho'),
          I('incong', 'Incongruente', 'afecto incongruente',
            'La emoción expresada no corresponde al contenido del discurso.',
            '', '', 'se rie de algo triste'),
          I('labil', 'Labilidad afectiva', 'labilidad afectiva',
            'Cambios rápidos e injustificados del estado emocional durante la entrevista.',
            '', '', 'cambia de llorar a reir'),
        ],
      },
      {
        id: 'res', l: 'Resonancia afectiva', norm: 'resonancia afectiva conservada', it: [
          I('rescons', 'Resonancia afectiva conservada', 'resonancia afectiva conservada',
            'El entrevistador siente que el paciente le «acompaña» emocionalmente.',
            '', '', '', 'n'),
          I('resdis', 'Resonancia afectiva disminuida', 'resonancia afectiva disminuida',
            'Sensación de distancia emocional a pesar de la interacción verbal.',
            '', '', 'frío distante no empatiza'),
          I('resaus', 'Resonancia afectiva ausente', 'resonancia afectiva ausente',
            'Entrevista vacía emocionalmente; alta especificidad para síntoma negativo en esquizofrenia.',
            '', '', 'entrevista vacía no conecta'),
        ],
      },
    ],
  },

  // ── 10. CAPACIDAD HEDÓNICA ────────────────────────────────────────────────
  {
    id: 'hedonia', name: 'Capacidad hedónica',
    intro: 'Interés, motivación y disfrute. Explorar separadamente del ánimo.',
    groups: [
      {
        id: 'hed', nl: '', l: 'Interés y disfrute', norm: 'capacidad hedónica conservada', it: [
          I('hedcons', 'Conservada', 'capacidad hedónica conservada', '', '', '', '', 'n'),
          I('pierdin', 'Pérdida del interés', 'pérdida del interés',
            'No le llaman la atención las cosas que antes le gustaban.',
            '', '', 'ya no le interesa nada apatía', 'r'),
          I('pierdil', 'Pérdida de la ilusión', 'pérdida de la ilusión',
            'Ausencia de anticipación positiva; nada le motiva o ilusiona.',
            '', '', 'no tiene ilusiones no le apetece nada', 'r'),
          I('anhed', 'Anhedonia', 'anhedonia',
            'Incapacidad de experimentar placer en actividades antes placenteras.',
            '', '', 'no disfruta de nada', 'r'),
          I('desesp', 'Desesperanza', 'desesperanza',
            'Visión persistente de que nada va a cambiar o mejorar.',
            '', '', 'no ve futuro nada va a cambiar', 'r'),
        ],
      },
    ],
  },

  // ── 11. PSICOMOTRICIDAD ───────────────────────────────────────────────────
  {
    id: 'psicomotricidad', name: 'Psicomotricidad',
    groups: [
      {
        id: 'pm', nl: '', l: 'Psicomotricidad', norm: 'sin alteraciones psicomotoras', it: [
          I('inquiet', 'Inquietud', 'inquietud psicomotriz',
            'Incapacidad de estar quieto; se mueve o manipula objetos constantemente.',
            '', '', 'no para quieto'),
          I('agit', 'Agitación', 'agitación psicomotriz',
            'Inquietud intensa con potencial o real pérdida del control conductual.',
            '', '', 'agitado violento no se puede contener', 'or'),
          I('enlent', 'Enlentecimiento', 'enlentecimiento psicomotor',
            'Movimientos lentos, escasos; latencia aumentada al iniciar el movimiento.',
            '', '', 'lento se mueve despacio'),
          I('acat', 'Acatisia', 'acatisia',
            'Sensación interna de inquietud con necesidad de moverse, sobre todo las piernas; efecto adverso de antipsicóticos.',
            '', '', 'no puede estar sentado inquietud de piernas', 'f'),
          I('temb', 'Temblor', 'temblor',
            'Temblor visible. Reposo → parkinsonismo; acción → litio o valproato.',
            '', '', 'tiembla', 'f'),
          I('rigid', 'Rigidez o signos extrapiramidales', 'signos extrapiramidales',
            'Rigidez en rueda dentada u otros signos extrapiramidales; efecto adverso de antipsicóticos.',
            '', '', 'rigido rueda dentada', 'f'),
          I('discin', 'Discinesias', 'movimientos discinéticos',
            'Movimientos involuntarios repetitivos, típicamente en boca, lengua o extremidades.',
            '', '', 'movimientos boca lengua', 'f'),
          I('catat', 'Signos catatónicos', 'signos catatónicos',
            'Inmovilidad, mutismo, negativismo, flexibilidad cérea u otros signos catatónicos.',
            '', '', 'inmovil rigido negativismo flexibilidad cerea mutismo estupor', 'ou'),
        ],
      },
    ],
  },

  // ── 12. SUEÑO, APETITO Y ESFERA SEXUAL ────────────────────────────────────
  {
    id: 'somaticas', name: 'Sueño, apetito y sexualidad',
    groups: [
      {
        id: 'sue', l: 'Sueño', norm: 'sueño conservado', it: [
          I('inscon', 'Insomnio de conciliación', 'insomnio de conciliación',
            'Le cuesta quedarse dormido.',
            '', 'El tipo de insomnio orienta: conciliación → ansiedad; mantenimiento → alcohol/apnea; despertar precoz → depresión.', ''),
          I('insman', 'Insomnio de mantenimiento', 'insomnio de mantenimiento',
            'Se despierta durante la noche y le cuesta volver a dormirse.',
            '', '', ''),
          I('desp', 'Despertar precoz', 'despertar precoz',
            'Se despierta demasiado pronto sin poder volver a dormirse.',
            '', '', ''),
          I('dismnec', 'Menor necesidad de sueño', 'disminución de la necesidad de sueño',
            'Duerme pocas horas y no se siente cansado.',
            '', 'No es insomnio: el paciente no sufre por no dormir.', 'duerme poco y no se cansa'),
          I('invrs', 'Inversión del ritmo sueño-vigilia', 'inversión del ritmo sueño-vigilia',
            'Duerme de día y está activo de noche.',
            '', '', 'duerme de día activo de noche'),
          I('hipers', 'Hipersomnia', 'hipersomnia',
            'Duerme en exceso o de forma difícil de controlar durante el día.',
            '', '', ''),
        ],
      },
      {
        id: 'ape', l: 'Apetito', norm: 'apetito conservado', it: [
          I('hipor', 'Hiporexia', 'hiporexia',
            'Come poco, ha perdido el apetito.'),
          I('anorexpond', 'Anorexia con pérdida ponderal', 'anorexia con pérdida ponderal',
            'Pérdida del apetito acompañada de pérdida de peso objetivable.',
            '', '', 'no come y ha adelgazado'),
          I('hiperor', 'Hiperorexia', 'hiperorexia',
            'Come en exceso.'),
          I('aumpond', 'Aumento ponderal', 'aumento ponderal referido',
            'Ha ganado peso de forma notable en las últimas semanas.',
            '', '', 'ha engordado subida de peso'),
        ],
      },
      {
        id: 'sex', l: 'Esfera sexual', norm: 'libido conservada', it: [
          I('libcons', 'Libido conservada', 'libido conservada', '', '', '', '', 'n'),
          I('libdis', 'Disminución del deseo sexual', 'disminución del deseo sexual referida',
            'Reducción del interés o del deseo sexual respecto a su nivel habitual.',
            '', '', 'no tiene ganas no apetece'),
          I('libaum', 'Aumento del deseo sexual', 'aumento del deseo sexual referido',
            'Incremento marcado del deseo sexual; puede ser signo de hipomanía o manía.',
            '', '', 'más ganas hipersexual libido disparada'),
          I('desinh_sex', 'Desinhibición sexual', 'desinhibición sexual',
            'Conductas sexuales inapropiadas al contexto (en la entrevista o referidas).',
            '', '', 'se desnuda tocamientos inapropiados comentarios sexuales'),
          I('sexriesg', 'Conductas sexuales de riesgo', 'conductas sexuales de riesgo referidas',
            'Prácticas de riesgo sin protección o con múltiples parejas, referidas como cambio reciente.',
            '', '', 'múltiples parejas sin protección'),
        ],
      },
    ],
  },

  // ── 13. RIESGO ────────────────────────────────────────────────────────────
  {
    id: 'riesgo', name: 'Riesgo', must: true,
    intro: 'Obligatorio. Marca también lo que el paciente niega de forma explícita.',
    groups: [
      {
        id: 'suic', l: 'Ideación suicida', req: true, nl: '', it: [
          I('nieg', 'Niega ideas de muerte e ideación suicida', 'niega ideas de muerte e ideación autolítica',
            'Lo has preguntado de forma directa, incluido el pasado reciente.',
            '', 'La ausencia de verbalización no excluye riesgo.',
            '', 'n'),
          I('pasiva', 'Ideas pasivas de muerte', 'ideas pasivas de muerte',
            'Deseo de estar muerto o de no despertar, sin pensamiento de quitarse la vida.',
            '«Ojalá no despertara.»', '',
            'ojala no despertar estar muerto cansado de vivir'),
          I('activa', 'Ideación suicida activa sin plan', 'ideación autolítica activa, sin plan estructurado',
            'Pensamiento de quitarse la vida, sin método ni plan concreto.',
            '', '', 'piensa en matarse quitarse la vida suicidarse', 'r'),
          I('plan', 'Con plan estructurado', 'ideación autolítica con plan estructurado',
            'Ha pensado método, lugar o momento.',
            '', '', 'plan metodo como cuando', 'ur'),
          I('intenc', 'Con intencionalidad', 'con intencionalidad',
            'Expresa intención de llevarlo a cabo o no puede asegurar que no lo hará.',
            '', '', 'intencion lo va a hacer', 'ur'),
          I('prepar', 'Preparativos o actos de despedida', 'preparativos o actos de despedida',
            'Acumula medios, escribe notas, regala objetos o cierra asuntos.',
            '', '', 'despedida nota regalar acumular pastillas', 'ur'),
          I('medios', 'Acceso a medios letales', 'acceso a medios letales',
            'Tiene a mano el método pensado (fármacos acumulados, armas, altura).',
            '', '', 'pastillas en casa arma', 'ur'),
          I('tent', 'Tentativa reciente', 'tentativa autolítica reciente',
            'Intento de suicidio en días o semanas previos; describe método y circunstancias.',
            '', 'Autolesión sin finalidad suicida.',
            'intento suicidio sobredosis', 'ur'),
        ],
      },
      {
        id: 'auto', l: 'Autolesiones', nl: '', it: [
          I('noautol', 'Niega autolesiones', 'niega autolesiones', '', '', '', '', 'n'),
          I('autol', 'Autolesiones sin finalidad suicida', 'autolesiones sin finalidad suicida',
            'Daño autoinfligido para regular emociones, sin intención de morir; describe método y frecuencia.',
            '«Me corto para que se me pase la angustia, no para morirme.»',
            'Tentativa: pregunta siempre por la intención.',
            'se corta se quema se pega', 'r'),
        ],
      },
      {
        id: 'het', l: 'Heteroagresividad', req: true, nl: '', it: [
          I('niehet', 'Niega ideación heteroagresiva', 'niega ideación heteroagresiva',
            'Lo has preguntado de forma directa.',
            '', '', '', 'n'),
          I('hetid', 'Ideación heteroagresiva hacia persona identificada', 'ideación heteroagresiva hacia persona identificada',
            'Piensa en dañar a alguien concreto; explora plan, medios y motivación.',
            '«Si vuelvo a ver a mi vecino le voy a abrir la cabeza.»',
            'Las obsesiones de daño egodistónicas no son ideación heteroagresiva.',
            'quiere hacer daño a alguien matar a', 'u'),
          I('agrrec', 'Conducta agresiva reciente', 'conducta heteroagresiva reciente',
            'Agresiones físicas recientes; describe contra quién y en qué contexto.',
            '', '', 'pego agredio rompio cosas', 'r'),
          I('armas', 'Acceso a armas', 'acceso a armas',
            '', '', '', 'arma cuchillo pistola', 'u'),
        ],
      },
      {
        id: 'men', l: 'Menores o personas dependientes a cargo', req: true, nl: '', it: [
          I('nomen', 'Sin menores ni dependientes a cargo', 'sin menores ni personas dependientes a su cargo', '', '', '', '', 'n'),
          I('menor', 'Tiene menores o dependientes a cargo', 'con menores o personas dependientes a su cargo',
            'Pregunta quién los cuida ahora y si el cuadro afecta a su cuidado.',
            '', '', 'hijos niños cuida a su madre'),
          I('menriesgo', 'Posible riesgo para menores o dependientes', 'posible situación de riesgo para menores o dependientes a cargo',
            'Negligencia por el cuadro, inclusión en el delirio o ideas de suicidio ampliado.',
            '«Si me voy, me llevo a mis hijos conmigo.»',
            '', 'hijos en el delirio suicidio ampliado negligencia', 'u'),
        ],
      },
      {
        id: 'fac', l: 'Factores de riesgo y protectores', nl: '', it: [
          I('antent', 'Tentativas previas', 'antecedentes de tentativas autolíticas', '', '', '', 'intentos anteriores'),
          I('toxac', 'Consumo activo de tóxicos', 'consumo activo de tóxicos', '', '', '', 'alcohol drogas', 'o'),
          I('impuls', 'Impulsividad', 'impulsividad'),
          I('aislam', 'Aislamiento o escaso apoyo', 'escaso apoyo sociofamiliar'),
          I('estres', 'Pérdida o estresor reciente', 'estresor vital reciente', '', '', '', 'separacion despido duelo'),
          I('prot', 'Factores protectores presentes', 'refiere factores protectores',
            'Nombra cuáles en el texto libre (hijos, creencias, vínculo terapéutico, proyectos).'),
        ],
      },
    ],
    qs: [
      '¿Has pensado que no vale la pena vivir, o que estarías mejor muerto?',
      '¿Has pensado en quitarte la vida? ¿Cómo lo harías? ¿Cuándo? ¿Tienes acceso a eso?',
      '¿Qué te ha frenado hasta ahora?',
      '¿Lo has intentado alguna vez? ¿Qué pasó?',
      '¿Has pensado en hacer daño a alguien? ¿A quién?',
      '¿Quién cuida de tus hijos o de las personas a tu cargo mientras tanto?',
    ],
    tips: [
      'Preguntar por el suicidio no lo induce. Hazlo de forma directa y escalonada.',
      'NICE NG225 (autolesiones, 2022) desaconseja usar escalas para predecir el suicidio o decidir el tratamiento: úsalas para estructurar la entrevista, no para clasificar.',
      'Si hay plan, intencionalidad, tentativa reciente o riesgo para terceros: avisa al adjunto antes de cerrar la valoración.',
    ],
  },

  // ── 14. JUICIO E INSIGHT ──────────────────────────────────────────────────
  {
    id: 'juicio', name: 'Juicio e insight',
    groups: [
      {
        id: 'ins', nl: '', l: 'Conciencia de enfermedad', norm: 'conciencia de enfermedad presente', excl: true, it: [
          I('inspres', 'Presente', 'conciencia de enfermedad presente', '', '', '', '', 'n'),
          I('inspar', 'Parcial', 'conciencia de enfermedad parcial',
            'Reconoce que algo no está bien, pero no lo atribuye a una enfermedad mental.'),
          I('insaus', 'Ausente', 'sin conciencia de enfermedad',
            'Niega por completo estar enfermo o necesitar tratamiento.',
            '', '', 'no cree que este enfermo'),
        ],
      },
      {
        id: 'jr', nl: '', l: 'Juicio de realidad', norm: 'juicio de realidad conservado', excl: true, it: [
          I('jrcons', 'Conservado', 'juicio de realidad conservado', '', '', '', '', 'n'),
          I('jralt', 'Alterado', 'juicio de realidad alterado',
            'Interpreta la realidad de forma que no se corresponde con los datos objetivos.'),
        ],
      },
      {
        id: 'adh', nl: '', l: 'Tratamiento', it: [
          I('acept', 'Acepta el tratamiento propuesto', 'acepta el tratamiento propuesto', '', '', '', '', 'n'),
          I('rech', 'Rechaza el tratamiento', 'rechaza el tratamiento propuesto',
            'No acepta el tratamiento propuesto en esta valoración.'),
        ],
      },
    ],
  },
];

export type TerminoRef = { apartado: Apartado; grupo: Grupo; termino: Termino };
export const IDX: Record<string, TerminoRef> = {};
SECCIONES.forEach(s => s.groups.forEach(g => g.it.forEach(i => {
  IDX[`${s.id}/${i.id}`] = { apartado: s, grupo: g, termino: i };
})));

export const MSG_ORGANICO = 'Descarta causa orgánica, tóxica o farmacológica antes de cerrar el diagnóstico: constantes, glucemia capilar, analítica con iones, función renal y hepática, hemograma, TSH, tóxicos en orina y revisión de fármacos. Valora neuroimagen o neurología según la clínica. Ajústalo al protocolo de tu hospital.';
export const MSG_URGENCIA = 'Posible urgencia. Avisa al adjunto antes de cerrar la valoración.';
export const MSG_FARMACO = 'Revisa causa farmacológica: antipsicóticos, cambios de dosis recientes, ISRS, litio, interacciones.';
