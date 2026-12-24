// =========================================================================
// DEUTSCH-STUDIO PRO (B2 -> C2) — MODULES 1 TO 3 DATA & GENERATORS
// 1. Modalpartikeln & Nuancen
// 2. Funktionsverbgefüge & Kollokationen
// 3. Konnektoren & Satzbau C1
// =========================================================================

function pickFromPool(pool, seenSet, prefix, keyFn) {
  if (!pool || !pool.length) return null;
  const set = seenSet || new Set();
  let unseen = pool.filter(item => !set.has(prefix + keyFn(item)));
  if (unseen.length === 0) {
    for (const k of [...set]) {
      if (k.startsWith(prefix)) set.delete(k);
    }
    unseen = pool.slice();
  }
  const picked = unseen[Math.floor(Math.random() * unseen.length)];
  set.add(prefix + keyFn(picked));
  return picked;
}

function shuffleArr(arr) {
  const copy = arr.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function buildSmartOptions(correct, distractors, count = 4) {
  const pool = [...new Set(distractors.filter(d => d && d !== correct))];
  const chosen = shuffleArr(pool).slice(0, count - 1);
  const opts = shuffleArr([correct, ...chosen]);
  return { options: opts, correct: opts.indexOf(correct) };
}

// -------------------------------------------------------------------------
// MODULE 1: MODALPARTIKELN & NUANCEN
// -------------------------------------------------------------------------
const PARTIKEL_REF = [
  { p: 'doch', tone: 'Consenso / suavizante / reproche leve', en: 'after all / surely / come on', ex: 'Das weißt du doch selbst!', es: '¡Si eso ya lo sabés vos mismo!' },
  { p: 'mal', tone: 'Atenúa pedidos (casual, cordial)', en: 'just / quickly', ex: 'Schau dir das mal kurz an.', es: 'Pegale una miradita rápida a esto.' },
  { p: 'eben', tone: 'Resignación / hecho inmutable', en: 'just / simply (that is how it is)', ex: 'Deutsch ist eben nicht immer logisch.', es: 'El alemán simplemente no siempre es lógico.' },
  { p: 'halt', tone: 'Igual que "eben", más coloquial/cálido', en: 'just / simply (colloquial)', ex: 'Man muss halt dranbleiben.', es: 'Hay que seguir firme, no queda otra.' },
  { p: 'ja', tone: 'Asombro o dato que ambos conocen', en: 'as we know / indeed / surprisingly', ex: 'Du bist ja schon fertig!', es: '¡Ah, ya terminaste!' },
  { p: 'wohl', tone: 'Suposición probable (~80%)', en: 'probably / I suppose', ex: 'Er hat den Zug wohl verpasst.', es: 'Seguramente perdió el tren.' },
  { p: 'etwa', tone: 'Duda incrédula en preguntas (¿acaso?)', en: 'surely not / really?', ex: 'Hast du etwa alles allein gemacht?', es: '¿Acaso hiciste todo solo?' },
  { p: 'bloß', tone: 'Urgencia, advertencia o énfasis intenso', en: 'just / whatever you do', ex: 'Vergiss bloß deinen Pass nicht!', es: '¡Por nada del mundo te olvides el pasaporte!' },
  { p: 'ruhig', tone: 'Permiso relajado y generoso', en: 'feel free to / go ahead', ex: 'Du kannst ruhig noch einen Kaffee nehmen.', es: 'Tomate otro café tranquilo.' },
  { p: 'eigentlich', tone: 'Curiosidad casual / matiz oculto', en: 'actually / by the way', ex: 'Wo wohnst du eigentlich genau?', es: 'Che, ¿dónde vivís exactamente?' },
  { p: 'schon', tone: 'Tranquilizador / impaciencia leve', en: 'it will be fine / already / who cares', ex: 'Das wird schon gut gehen.', es: 'Ya va a salir todo bien.' },
  { p: 'denn', tone: 'Pregunta amistosa / con sorpresa real', en: 'then / I wonder (softens W-questions)', ex: 'Was machst du denn hier?', es: '¿Y vos qué hacés acá?' }
];

const PARTIKEL_SCENARIOS = [
  // doch
  { p: 'doch', skillId: 'part-konsens', tone: 'Recordatorio afectuoso / evidente', ctx: 'Un amigo se olvida algo obvio que ya hablaron:', tpl: 'Das haben wir ___ gestern besprochen.', es: 'Si eso ya lo hablamos ayer.', opts: ['doch', 'etwa', 'ruhig', 'denn'], hint: 'Querés recordar amablemente un dato que el otro ya sabe. Se usa mucho en afirmaciones con aire de "pero si ya...".' },
  { p: 'doch', skillId: 'part-konsens', tone: 'Invitación cálida / insistencia amable', ctx: 'Recibiendo a un colega en tu oficina:', tpl: 'Komm ___ rein und setz dich!', es: '¡Pasá nomás y sentate!', opts: ['doch', 'etwa', 'wohl', 'eben'], hint: 'En imperativo, esta partícula vuelve la orden mucho más acogedora y persuasiva ("dale, pasá").' },
  { p: 'doch', skillId: 'part-konsens', tone: 'Sorpresa / contradicción suave', ctx: 'Esperabas algo difícil pero salió rápido:', tpl: 'Das ist ___ gar nicht so kompliziert.', es: 'Al final no es tan complicado.', opts: ['doch', 'etwa', 'denn', 'bloß'], hint: 'Sirve para contrastar la realidad actual con una expectativa negativa previa.' },
  { p: 'doch', skillId: 'part-konsens', tone: 'Reproche cariñoso', ctx: 'Ves a alguien estresado sin motivo:', tpl: 'Mach dir ___ keinen Kopf!', es: '¡No te hagas problema, hombre!', opts: ['doch', 'etwa', 'wohl', 'eigentlich'], hint: 'Suaviza una orden negativa y le agrega cercanía empática ("dale, no te preocupes").' },
  // mal
  { p: 'mal', skillId: 'part-ton', tone: 'Pedido relajado y natural', ctx: 'Pidiendo un favor corto en el trabajo:', tpl: 'Kannst du mir ___ kurz helfen?', es: '¿Me podés dar una mano un segundo?', opts: ['mal', 'etwa', 'eben', 'wohl'], hint: 'Esta partícula achica el esfuerzo percibido del favor (equivale a "un toque" o "just quickly").' },
  { p: 'mal', skillId: 'part-ton', tone: 'Propuesta casual', ctx: 'Sugiriendo probar algo nuevo:', tpl: 'Lass uns ___ etwas anderes ausprobieren.', es: 'Probemos algo distinto.', opts: ['mal', 'etwa', 'denn', 'bloß'], hint: 'Hace que una sugerencia suene ligera, espontánea y sin presión.' },
  { p: 'mal', skillId: 'part-ton', tone: 'Imperativo cotidiano suavizado', ctx: 'En un café, pasándole el menú a alguien:', tpl: 'Schau dir ___ die Tageskarte an.', es: 'Fijate un momento el menú del día.', opts: ['mal', 'etwa', 'eben', 'ja'], hint: 'Sin esta partícula, el imperativo suena seco; agregarla lo vuelve cotidiano y amable.' },
  // eben / halt
  { p: 'eben', skillId: 'part-konsens', tone: 'Hecho inmutable / resignación', ctx: 'Aceptando que la burocracia lleva tiempo:', tpl: 'Das dauert ___ seine Zeit.', es: 'Eso simplemente lleva su tiempo.', opts: ['eben', 'denn', 'etwa', 'ruhig'], hint: 'Marca que no se puede cambiar el hecho ("es así y punto"). Versión más estándar que su par coloquial.' },
  { p: 'halt', skillId: 'part-konsens', tone: 'Resignación coloquial cálida', ctx: 'Charla relajada entre amigos sobre el clima:', tpl: 'Im Winter wird es ___ früh dunkel.', es: 'En invierno se hace de noche temprano, qué se le va a hacer.', opts: ['halt', 'etwa', 'denn', 'bloß'], hint: 'Es la hermana más coloquial y suave del sur/oeste alemán para expresar aceptación tranquila.' },
  { p: 'eben', skillId: 'part-konsens', tone: 'Conclusión inevitable', ctx: 'No queda lugar en el tren directo:', tpl: 'Dann nehmen wir ___ den nächsten Zug.', es: 'Entonces tomamos el próximo tren y listo.', opts: ['eben', 'etwa', 'ruhig', 'denn'], hint: 'Se usa después de "Dann..." para aceptar la única alternativa lógica con naturalidad.' },
  // ja
  { p: 'ja', skillId: 'part-ton', tone: 'Asombro genuino', ctx: 'Entrás a la sala y ves a alguien que no esperabas:', tpl: 'Du sprichst ___ fließend Deutsch!', es: '¡Pero si hablás alemán con total fluidez!', opts: ['ja', 'etwa', 'denn', 'ruhig'], hint: 'Transmite sorpresa positiva o admiración inmediata ante lo que acabás de percibir.' },
  { p: 'ja', skillId: 'part-konsens', tone: 'Conocimiento compartido', ctx: 'Explicando un contexto que ambos manejan:', tpl: 'Wie du ___ weißt, starten wir morgen.', es: 'Como ya sabés, arrancamos mañana.', opts: ['ja', 'etwa', 'bloß', 'mal'], hint: 'Se usa en afirmaciones para señalar "dato conocido por ambos, te lo refresco".' },
  { p: 'ja', skillId: 'part-ton', tone: 'Advertencia enfática', ctx: 'Consejo urgente antes de una entrevista:', tpl: 'Komm ___ pünktlich zum Gespräch!', es: '¡Asegurate de llegar puntual a la entrevista!', opts: ['ja', 'etwa', 'wohl', 'denn'], hint: 'Con entonación fuerte en imperativo equivale a "sin falta / por favor no falles".' },
  // wohl
  { p: 'wohl', skillId: 'part-vermutung', tone: 'Suposición probable (~80%)', ctx: 'Tu jefe no responde hace horas:', tpl: 'Er steckt ___ wieder in einem Meeting.', es: 'Seguramente está de nuevo en una reunión.', opts: ['wohl', 'etwa', 'denn', 'bloß'], hint: 'Reemplaza a "wahrscheinlich" con un toque mucho más idiomático y natural.' },
  { p: 'wohl', skillId: 'part-vermutung', tone: 'Pregunta reflexiva (me pregunto)', ctx: 'Mirando una cartelera llena de opciones:', tpl: 'Ob das ___ die richtige Entscheidung ist?', es: 'Me pregunto si será la decisión correcta.', opts: ['wohl', 'bloß', 'ruhig', 'halt'], hint: 'En preguntas con "ob..." o W-Fragen, expresa una duda introspectiva ("me pregunto...").' },
  { p: 'wohl', skillId: 'part-vermutung', tone: 'Deducción lógica sobre el pasado', ctx: 'Alguien llegó tarde con el paraguas mojado:', tpl: 'Es hat unterwegs ___ stark geregnet.', es: 'Se ve que llovió fuerte en el camino.', opts: ['wohl', 'etwa', 'denn', 'ruhig'], hint: 'Al hacer una inferencia a partir de una pista visual, esta partícula equivale a "se ve que / probablemente".' },
  // etwa
  { p: 'etwa', skillId: 'part-vermutung', tone: 'Incredulidad en pregunta sí/no', ctx: 'Ves la heladera vacía a la medianoche:', tpl: 'Hast du ___ den ganzen Kuchen gegessen?', es: '¿Acaso te comiste toda la torta?', opts: ['etwa', 'ruhig', 'eben', 'mal'], hint: 'Solo aparece en preguntas totales (sí/no) y suena a "¿de verdad? espero que no".' },
  { p: 'etwa', skillId: 'part-vermutung', tone: 'Sorpresa escéptica', ctx: 'Un compañero dice que se va sin avisar:', tpl: 'Willst du ___ schon nach Hause gehen?', es: '¿En serio ya te querés ir a casa?', opts: ['etwa', 'halt', 'wohl', 'ruhig'], hint: 'Sirve para cuestionar algo inesperado con tono de incredulidad ("¿acaso...?").' },
  // bloß
  { p: 'bloß', skillId: 'part-ton', tone: 'Advertencia dramática / firme', ctx: 'Saliendo apurado al aeropuerto:', tpl: 'Vergiss ___ deinen Reisepass nicht!', es: '¡Por nada del mundo te olvides el pasaporte!', opts: ['bloß', 'ruhig', 'wohl', 'denn'], hint: 'Refuerza fuertemente un aviso o prohibición ("ni se te ocurra").' },
  { p: 'bloß', skillId: 'part-ton', tone: 'Exclamación de deseo o frustración', ctx: 'Buscando un documento perdido:', tpl: 'Wo habe ich ___ meine Brille hingelegt?', es: '¿Dónde diablos habré dejado los anteojos?', opts: ['bloß', 'ruhig', 'eben', 'halt'], hint: 'En preguntas con W-, añade impaciencia o exasperación auténtica.' },
  // ruhig
  { p: 'ruhig', skillId: 'part-ton', tone: 'Permiso generoso y relajado', ctx: 'Ofreciendo confianza a un invitado:', tpl: 'Du kannst ___ noch etwas länger bleiben.', es: 'Quedate un rato más tranquilo.', opts: ['ruhig', 'etwa', 'bloß', 'denn'], hint: 'Elimina cualquier culpa del interlocutor y le da luz verde total ("con total tranquilidad").' },
  { p: 'ruhig', skillId: 'part-ton', tone: 'Invitación sin apuro', ctx: 'Explicándole algo complejo a alguien:', tpl: 'Frag ___ nach, wenn etwas unklar ist.', es: 'Preguntá nomás sin miedo si algo no queda claro.', opts: ['ruhig', 'etwa', 'wohl', 'denn'], hint: 'Invita a actuar sin dudar ni incomodarse (no significa "en silencio" acá).' },
  // eigentlich
  { p: 'eigentlich', skillId: 'part-ton', tone: 'Cambio de tema curioso', ctx: 'En medio de una charla informal:', tpl: 'Woher kennst du ihn ___?', es: 'A todo esto, ¿de dónde lo conocés?', opts: ['eigentlich', 'bloß', 'ruhig', 'halt'], hint: 'Introduce una pregunta espontánea por pura curiosidad ("por cierto / en realidad").' },
  { p: 'eigentlich', skillId: 'part-ton', tone: 'Plan original vs. realidad', ctx: 'Hablando de una contradicción leve:', tpl: 'Ich wollte ___ früh ins Bett gehen.', es: 'En realidad pensaba irme a dormir temprano.', opts: ['eigentlich', 'etwa', 'denn', 'ruhig'], hint: 'Anticipa un "aber..." implícito: muestra la intención original antes del giro.' },
  // schon
  { p: 'schon', skillId: 'part-konsens', tone: 'Tranquilizador / optimista', ctx: 'Alguien está nervioso antes de exponer:', tpl: 'Das wird ___ klappen, vertrau mir!', es: 'Vas a ver que sale bien, ¡confiá!', opts: ['schon', 'etwa', 'denn', 'bloß'], hint: 'Suaviza la ansiedad futura ("ya vas a ver que se resuelve").' },
  { p: 'schon', skillId: 'part-ton', tone: 'Impaciencia amable en pregunta', ctx: 'Cuando una queja no importa demasiado:', tpl: 'Was macht das ___ aus?', es: '¿Y eso qué importa al fin y al cabo?', opts: ['schon', 'ruhig', 'halt', 'eben'], hint: 'En preguntas retóricas refuerza la idea de "poco o nada".' },
  // denn
  { p: 'denn', skillId: 'part-ton', tone: 'Interés sincero en pregunta', ctx: 'Ves a alguien concentrado en un proyecto:', tpl: 'Woran arbeitest du ___ gerade?', es: '¿En qué estás trabajando ahora?', opts: ['denn', 'eben', 'ruhig', 'wohl'], hint: 'Suaviza las preguntas directas para que no suenen a interrogatorio policial.' },
  { p: 'denn', skillId: 'part-ton', tone: 'Sorpresa amistosa', ctx: 'Te cruzás con un conocido en otra ciudad:', tpl: 'Was machst du ___ in München?', es: '¿Y vos qué andás haciendo en Múnich?', opts: ['denn', 'eben', 'halt', 'ruhig'], hint: 'Exclusiva de preguntas: le agrega curiosidad cálida y conexión con el contexto inmediato.' }
];

const PARTIKEL_TON_DUELL = [
  { p: 'etwa', promptDe: 'Kommst du etwa zu spät?', promptEs: '¿Acaso llegás tarde?', ans: 'Incredulidad / sorpresa escéptica', wrong: ['Permiso relajado', 'Resignación inevitable', 'Orden cariñosa'], hint: 'Fijate que aparece en una pregunta sí/no y el hablante espera que la respuesta sea "no".' },
  { p: 'ruhig', promptDe: 'Nimm dir ruhig noch ein Stück.', promptEs: 'Agarrate otro pedazo tranquilo.', ans: 'Permiso relajado y generoso', wrong: ['Reproche impaciente', 'Duda incrédula', 'Suposición lógica'], hint: 'Acá NO habla de silencio: le saca toda la vergüenza al invitado.' },
  { p: 'wohl', promptDe: 'Sie hat die Nachricht wohl übersehen.', promptEs: 'Seguramente se le pasó el mensaje.', ans: 'Suposición probable (~80%)', wrong: ['Dato obvio que ambos saben', 'Advertencia urgente', 'Pregunta amistosa'], hint: 'El hablante no lo confirma al 100%, solo lo deduce.' },
  { p: 'bloß', promptDe: 'Sag ihm bloß nichts davon!', promptEs: '¡Por nada del mundo le digas nada!', ans: 'Advertencia intensa / urgencia', wrong: ['Invitación relajada', 'Cambio de tema casual', 'Consenso tranquilo'], hint: 'En imperativos negativos suena casi a "¡ni se te ocurra!".' },
  { p: 'denn', promptDe: 'Wie spät ist es denn?', promptEs: 'Che, ¿qué hora es?', ans: 'Pregunta suavizada por interés real', wrong: ['Resignación inevitable', 'Contradicción seca', 'Exclamación de asombro'], hint: 'Se usa exclusivamente en preguntas para sacarles frialdad.' },
  { p: 'eben', promptDe: 'Fehler passieren eben.', promptEs: 'Los errores pasan, así es la vida.', ans: 'Hecho inevitable / resignación serena', wrong: ['Duda escéptica', 'Permiso generoso', 'Urgencia máxima'], hint: 'Transmite "no hay nada que hacer al respecto, es un hecho".' },
  { p: 'doch', promptDe: 'Frag ihn doch einfach!', promptEs: '¡Pero preguntale y listo!', ans: 'Sugerencia insistente y alentadora', wrong: ['Duda incrédula', 'Inferencia pasada', 'Tristeza profunda'], hint: 'Empuja al otro con empatía a hacer algo obvio.' },
  { p: 'ja', promptDe: 'Das ist ja der Wahnsinn!', promptEs: '¡Pero esto es una locura!', ans: 'Asombro o reacción inmediata', wrong: ['Pregunta amistosa', 'Permiso tranquilo', 'Suposición tímida'], hint: 'Suele acompañar exclamaciones espontáneas al descubrir algo.' },
  { p: 'schon', promptDe: 'Mach dir keine Sorgen, es wird schon klappen.', promptEs: 'No te preocupes, ya va a salir bien.', ans: 'Optimismo tranquilizador', wrong: ['Reproche duro', 'Incredulidad total', 'Hecho pasado'], hint: 'Le baja la ansiedad al interlocutor sobre el futuro.' },
  { p: 'eigentlich', promptDe: 'Kommst du eigentlich aus Berlin?', promptEs: 'Por cierto, ¿vos sos de Berlín?', ans: 'Curiosidad casual / transición natural', wrong: ['Prohibición firme', 'Resignación amarga', 'Advertencia urgente'], hint: 'Sirve para abrir un tema nuevo sin sonar brusco.' },
  { p: 'mal', promptDe: 'Gib mir mal kurz den Stift.', promptEs: 'Pasame un segundo el lápiz.', ans: 'Atenuación amable del pedido', wrong: ['Exasperación total', 'Suposición probable', 'Contradicción irónica'], hint: 'Minimiza el costo del favor pedido.' },
  { p: 'halt', promptDe: 'So bin ich halt.', promptEs: 'Y bueno, así soy yo.', ans: 'Aceptación coloquial / relajada', wrong: ['Pregunta escéptica', 'Orden urgente', 'Sorpresa positiva'], hint: 'Muy frecuente en el habla cotidiana para cerrar una explicación con calma.' }
];

const PARTIKEL_OPENERS = ['', 'Ehrlich gesagt: ', 'Kurz gesagt: ', 'Unter uns: ', 'Na ja, '];
const PARTIKEL_CLOSERS = ['', ' Alles gut.', ' Verstehst du?', ' Keine Sorge.', ' Im Ernst!'];

function nextPartikelDrill(seenSet) {
  const s = pickFromPool(PARTIKEL_SCENARIOS, seenSet, 'pk:', x => x.tpl);
  const useOpener = Math.random() < 0.35;
  const opener = useOpener ? PARTIKEL_OPENERS[Math.floor(Math.random() * PARTIKEL_OPENERS.length)] : '';
  const filled = s.tpl.replace('___', s.p);
  const optsObj = buildSmartOptions(s.p, s.opts, 4);
  return {
    id: 'pk-' + s.p + '-' + s.tpl.slice(0, 14),
    moduleId: 'partikeln',
    skillId: s.skillId,
    tag: `🎭 ${s.tone}`,
    context: s.ctx,
    promptDe: s.tpl,
    promptEs: s.es,
    options: optsObj.options,
    correct: optsObj.correct,
    speakDe: opener ? `${opener}${filled}` : filled,
    trickTitle: `Nuance: ${s.tone}`,
    trickText: `En contexto: "${filled}". ${PARTIKEL_REF.find(r => r.p === s.p)?.en ? `Puente EN: "${PARTIKEL_REF.find(r => r.p === s.p).en}".` : ''}`,
    ottoHint: s.hint
  };
}

function nextTonDuell(seenSet) {
  const t = pickFromPool(PARTIKEL_TON_DUELL, seenSet, 'td:', x => x.promptDe);
  const optsObj = buildSmartOptions(t.ans, t.wrong, 4);
  return {
    id: 'td-' + t.p,
    moduleId: 'partikeln',
    skillId: 'part-ton',
    tag: '🎯 Ton-Duell C1',
    context: `¿Qué matiz emocional/pragmático agrega «${t.p}»?`,
    promptDe: t.promptDe,
    promptEs: t.promptEs,
    options: optsObj.options,
    correct: optsObj.correct,
    speakDe: t.promptDe,
    trickTitle: `Matiz de "${t.p}"`,
    trickText: `Los nativos usan "${t.p}" para expresar: ${t.ans.toLowerCase()}.`,
    ottoHint: t.hint
  };
}

// -------------------------------------------------------------------------
// MODULE 2: FUNKTIONSVERBGEFÜGE (FVG) & KOLLOKATIONEN
// -------------------------------------------------------------------------
const FVG_BANK = [
  { verb: 'üben', prep: 'an', caseTag: '+ Dat.', noun: 'Kritik', simple: 'kritisieren', es: 'criticar', tpl: '{S} {V} Kritik ___ dem neuen Entwurf.', ans: 'an', opts: ['an', 'auf', 'über', 'für'], fullEx: 'Die Jury übt Kritik an dem neuen Entwurf.', mirrorSrc: 'Sie kritisierten das Konzept.', mirrorC1: 'Sie übten Kritik an dem Konzept.', hint: 'Esta FVG de crítica lleva siempre la preposición de contacto + Dativo.' },
  { verb: 'ausüben', prep: 'auf', caseTag: '+ Akk.', noun: 'Einfluss', simple: 'beeinflussen', es: 'ejercer influencia sobre', tpl: '{S} {V} großen Einfluss ___ die Entscheidung.', ans: 'auf', opts: ['auf', 'an', 'über', 'mit'], fullEx: 'Die Presse übt großen Einfluss auf die Entscheidung aus.', mirrorSrc: 'Die Medien beeinflussen den Markt.', mirrorC1: 'Die Medien üben Einfluss auf den Markt aus.', hint: 'Influencia dirigida hacia algo: preposición direccional + Acusativo.' },
  { verb: 'stellen', prep: 'in', caseTag: '+ Akk.', noun: 'Frage', simple: 'bezweifeln / anzweifeln', es: 'poner en tela de juicio', tpl: '{S} {V} die ganze Strategie ___ Frage.', ans: 'in', opts: ['in', 'zur', 'auf', 'unter'], fullEx: 'Der Experte stellt die ganze Strategie in Frage.', mirrorSrc: 'Wir bezweifeln diese Zahl.', mirrorC1: 'Wir stellen diese Zahl in Frage.', hint: 'Expresión fija sin artículo ("en duda/cuestión"): va con la preposición locativa de dirección.' },
  { verb: 'stehen', prep: 'zur', caseTag: 'zu + der', noun: 'Verfügung', simple: 'verfügbar sein', es: 'estar disponible', tpl: '{S} {V} dir jederzeit ___ Verfügung.', ans: 'zur', opts: ['zur', 'in', 'auf', 'für'], fullEx: 'Das Team steht dir jederzeit zur Verfügung.', mirrorSrc: 'Ich bin morgen für dich erreichbar.', mirrorC1: 'Ich stehe dir morgen zur Verfügung.', hint: '"Verfügung" es femenino; la contracción fija equivale a "para/a disposición".' },
  { verb: 'nehmen', prep: 'in', caseTag: '+ Akk.', noun: 'Kauf', simple: 'akzeptieren (Nachteil)', es: 'aceptar como mal menor', tpl: '{S} {V} die Verzögerung ___ Kauf.', ans: 'in', opts: ['in', 'auf', 'zur', 'mit'], fullEx: 'Wir nehmen die Verzögerung in Kauf.', mirrorSrc: 'Er akzeptierte den Risikoanstieg.', mirrorC1: 'Er nahm den Risikoanstieg in Kauf.', hint: 'Metáfora comercial literal: "tomar ___ compra" (= asumir el costo).' },
  { verb: 'treffen', prep: 'eine', caseTag: 'Akk.', noun: 'Entscheidung', simple: 'entscheiden', es: 'tomar una decisión', tpl: '{S} {V} heute endlich eine klare ___.', ans: 'Entscheidung', opts: ['Entscheidung', 'Lösung', 'Antwort', 'Wahlung'], fullEx: 'Wir treffen heute endlich eine klare Entscheidung.', mirrorSrc: 'Wir entschieden uns schnell.', mirrorC1: 'Wir trafen schnell eine Entscheidung.', hint: '¡Nunca uses "machen"! Con "treffen" se combina el sustantivo de "decidir".' },
  { verb: 'nehmen', prep: 'auf', caseTag: '+ Akk.', noun: 'Rücksicht', simple: 'berücksichtigen', es: 'tener consideración con', tpl: '{S} {V} viel Rücksicht ___ die Nachbarn.', ans: 'auf', opts: ['auf', 'an', 'für', 'zu'], fullEx: 'Er nimmt viel Rücksicht auf die Nachbarn.', mirrorSrc: 'Bitte beachtet die Ruhezeiten.', mirrorC1: 'Bitte nehmt Rücksicht auf die Ruhezeiten.', hint: 'Dirigir consideración hacia alguien: misma preposición que "achten" y "warten".' },
  { verb: 'nehmen', prep: 'in', caseTag: '+ Akk.', noun: 'Anspruch', simple: 'benötigen / nutzen', es: 'exigir tiempo / aprovechar un servicio', tpl: 'Das Projekt {V} sehr viel Zeit ___ Anspruch.', ans: 'in', opts: ['in', 'auf', 'unter', 'zur'], fullEx: 'Das Projekt nimmt sehr viel Zeit in Anspruch.', mirrorSrc: 'Die Planung braucht viel Zeit.', mirrorC1: 'Die Planung nimmt viel Zeit in Anspruch.', hint: 'FVG fija muy usada en mails formales y C1 para hablar de tiempo o recursos.' },
  { verb: 'leisten', prep: 'zu', caseTag: '+ Dat.', noun: 'Beitrag', simple: 'beitragen', es: 'hacer una contribución a', tpl: '{S} {V} einen wichtigen Beitrag ___ diesem Thema.', ans: 'zu', opts: ['zu', 'für', 'auf', 'an'], fullEx: 'Sie leistet einen wichtigen Beitrag zu diesem Thema.', mirrorSrc: 'Er half dem Klimaschutz.', mirrorC1: 'Er leistete einen Beitrag zum Klimaschutz.', hint: 'El sustantivo "Beitrag" gobierna siempre la misma preposición que el verbo "beitragen".' },
  { verb: 'bringen', prep: 'zum', caseTag: 'zu + dem', noun: 'Ausdruck', simple: 'ausdrücken', es: 'expresar / manifestar', tpl: '{S} {V} seine Bedenken klar ___ Ausdruck.', ans: 'zum', opts: ['zum', 'ins', 'zur', 'am'], fullEx: 'Er bringt seine Bedenken klar zum Ausdruck.', mirrorSrc: 'Sie drückte ihre Freude aus.', mirrorC1: 'Sie brachte ihre Freude zum Ausdruck.', hint: '"Ausdruck" es masculino; contracción fija con "zu" + Dativo.' },
  { verb: 'stellen', prep: 'unter', caseTag: '+ Akk.', noun: 'Beweis', simple: 'beweisen', es: 'demostrar / poner a prueba', tpl: '{S} {V} seine Kompetenz ___ Beweis.', ans: 'unter', opts: ['unter', 'in', 'auf', 'zur'], fullEx: 'Sie stellt ihre Kompetenz unter Beweis.', mirrorSrc: 'Er bewies seine Geduld.', mirrorC1: 'Er stellte seine Geduld unter Beweis.', hint: 'Literalmente colocar algo "debajo de" la prueba.' },
  { verb: 'ziehen', prep: 'in', caseTag: '+ Akk.', noun: 'Betracht', simple: 'überlegen / bedenken', es: 'tomar en consideración', tpl: '{S} {V} auch andere Optionen ___ Betracht.', ans: 'in', opts: ['in', 'zur', 'auf', 'mit'], fullEx: 'Wir ziehen auch andere Optionen in Betracht.', mirrorSrc: 'Sie überlegte sich einen Umzug.', mirrorC1: 'Sie zog einen Umzug in Betracht.', hint: 'FVG clásica con "ziehen": arrastrar una idea dentro de la mirada.' },
  { verb: 'bringen', prep: 'zur', caseTag: 'zu + der', noun: 'Sprache', simple: 'ansprechen / erwähnen', es: 'sacar a relucir un tema', tpl: '{S} {V} das Problem offen ___ Sprache.', ans: 'zur', opts: ['zur', 'in', 'zum', 'auf'], fullEx: 'Er bringt das Problem offen zur Sprache.', mirrorSrc: 'Sie sprach den Fehler an.', mirrorC1: 'Sie brachte den Fehler zur Sprache.', hint: '"Sprache" es femenino: llevás el tema "a la palabra".' },
  { verb: 'legen', prep: 'auf', caseTag: '+ Akk.', noun: 'Wert', simple: 'wichtig finden', es: 'darle mucha importancia a', tpl: '{S} {V} großen Wert ___ Pünktlichkeit.', ans: 'auf', opts: ['auf', 'an', 'in', 'zu'], fullEx: 'Die Firma legt großen Wert auf Pünktlichkeit.', mirrorSrc: 'Qualität ist mir sehr wichtig.', mirrorC1: 'Ich lege großen Wert auf Qualität.', hint: 'Apoyar "valor" encima de algo: preposición de contacto vertical + Acusativo.' },
  { verb: 'nehmen', prep: 'zur', caseTag: 'zu + der', noun: 'Kenntnis', simple: 'bemerken / erfahren', es: 'tomar nota / darse por enterado', tpl: '{S} {V} Ihren Einwand ___ Kenntnis.', ans: 'zur', opts: ['zur', 'in', 'zum', 'mit'], fullEx: 'Wir nehmen Ihren Einwand zur Kenntnis.', mirrorSrc: 'Ich habe die Info bemerkt.', mirrorC1: 'Ich habe die Info zur Kenntnis genommen.', hint: '"Kenntnis" es femenino (como casi todo en -nis aquí); lleva contracción femenina con "zu".' },
  { verb: 'leisten', prep: 'Folge', caseTag: '+ Dat.', noun: 'Folge', simple: 'befolgen', es: 'obedecer / seguir una indicación', tpl: '{S} {V} der Anweisung ___ .', ans: 'Folge', opts: ['Folge', 'Grund', 'Kraft', 'Wert'], fullEx: 'Alle leisten der Anweisung Folge.', mirrorSrc: 'Er befolgte das Gesetz.', mirrorC1: 'Er leistete dem Gesetz Folge.', hint: 'Pareja formal con "leisten" + Dativo: equivale a acatar o seguir una orden.' },
  { verb: 'treten', prep: 'in', caseTag: '+ Akk.', noun: 'Kraft', simple: 'gültig werden', es: 'entrar en vigor', tpl: 'Die neue Regel {V} ab Januar ___ Kraft.', ans: 'in', opts: ['in', 'zur', 'auf', 'unter'], fullEx: 'Die neue Regel tritt ab Januar in Kraft.', mirrorSrc: 'Das Gesetz gilt ab Mai.', mirrorC1: 'Das Gesetz tritt ab Mai in Kraft.', hint: 'Literalmente: pisar dentro del vigor/la fuerza.' },
  { verb: 'bringen', prep: 'zum', caseTag: 'zu + dem', noun: 'Abschluss', simple: 'beenden / abschließen', es: 'llevar a término / concluir', tpl: '{S} {V} die Verhandlungen ___ Abschluss.', ans: 'zum', opts: ['zum', 'zur', 'ins', 'am'], fullEx: 'Sie bringen die Verhandlungen zum Abschluss.', mirrorSrc: 'Wir beendeten das Projekt.', mirrorC1: 'Wir brachten das Projekt zum Abschluss.', hint: '"Abschluss" es masculino: contracción fija de dirección.' },
  { verb: 'nehmen', prep: 'von', caseTag: '+ Dat.', noun: 'Abschied', simple: 'sich verabschieden', es: 'despedirse de', tpl: '{S} {V} langsam Abschied ___ dem Sommer.', ans: 'von', opts: ['von', 'aus', 'mit', 'zu'], fullEx: 'Wir nehmen langsam Abschied von dem Sommer.', mirrorSrc: 'Er verabschiedete sich von uns.', mirrorC1: 'Er nahm Abschied von uns.', hint: 'Separación o despedida: siempre la misma preposición de origen + Dativo.' },
  { verb: 'ziehen', prep: 'in', caseTag: '+ Akk.', noun: 'Erwägung', simple: 'erwägen', es: 'sopesar / contemplar', tpl: '{S} {V} einen Jobwechsel ernsthaft ___ Erwägung.', ans: 'in', opts: ['in', 'zur', 'auf', 'unter'], fullEx: 'Er zieht einen Jobwechsel ernsthaft in Erwägung.', mirrorSrc: 'Wir erwägen eine Kooperation.', mirrorC1: 'Wir ziehen eine Kooperation in Erwägung.', hint: 'Igual que "Betracht": "ziehen" + preposición locativa de dirección.' },
  { verb: 'nehmen', prep: 'auf', caseTag: '+ Akk.', noun: 'Bezug', simple: 'sich beziehen', es: 'hacer referencia a', tpl: '{S} {V} hiermit Bezug ___ unser Telefonat.', ans: 'auf', opts: ['auf', 'an', 'in', 'mit'], fullEx: 'Ich nehme hiermit Bezug auf unser Telefonat.', mirrorSrc: 'Ich beziehe mich auf Ihre Mail.', mirrorC1: 'Ich nehme Bezug auf Ihre Mail.', hint: 'Fórmula reina de mails formales en alemán; igual preposición que "sich beziehen".' },
  { verb: 'stellen', prep: 'in', caseTag: '+ Akk.', noun: 'Aussicht', simple: 'versprechen', es: 'prometer / dar perspectiva de', tpl: '{S} {V} eine Gehaltserhöhung ___ Aussicht.', ans: 'in', opts: ['in', 'zur', 'auf', 'für'], fullEx: 'Die Chefin stellt eine Gehaltserhöhung in Aussicht.', mirrorSrc: 'Sie versprach uns mehr Budget.', mirrorC1: 'Sie stellte uns mehr Budget in Aussicht.', hint: 'Colocar algo "en perspectiva/panorama" (sin artículo).' },
  { verb: 'setzen', prep: 'aufs', caseTag: 'auf + das', noun: 'Spiel', simple: 'riskieren', es: 'poner en juego / arriesgar', tpl: '{S} {V} seinen guten Ruf ___ Spiel.', ans: 'aufs', opts: ['aufs', 'ins', 'zur', 'ans'], fullEx: 'Er setzt seinen guten Ruf aufs Spiel.', mirrorSrc: 'Du riskierst deinen Erfolg.', mirrorC1: 'Du setzt deinen Erfolg aufs Spiel.', hint: '"Spiel" es neutro (das Spiel): contracción coloquial-estándar de "auf das".' },
  { verb: 'stehen', prep: 'zur', caseTag: 'zu + der', noun: 'Debatte', simple: 'diskutiert werden', es: 'estar en debate', tpl: 'Diese Lösung {V} momentan gar nicht ___ Debatte.', ans: 'zur', opts: ['zur', 'in', 'auf', 'zum'], fullEx: 'Diese Lösung steht momentan gar nicht zur Debatte.', mirrorSrc: 'Darüber wird nicht diskutiert.', mirrorC1: 'Das steht nicht zur Debatte.', hint: '"Debatte" es femenino: contracción con "zu" + Dativo.' },
  { verb: 'stehen', prep: 'im', caseTag: 'in + dem', noun: 'Mittelpunkt', simple: 'zentral sein', es: 'ocupar el centro / ser protagonista', tpl: 'Nachhaltigkeit {V} ___ Mittelpunkt der Tagung.', ans: 'im', opts: ['im', 'am', 'zum', 'ins'], fullEx: 'Nachhaltigkeit steht im Mittelpunkt der Tagung.', mirrorSrc: 'Das Klima ist heute zentral.', mirrorC1: 'Das Klima steht heute im Mittelpunkt.', hint: 'Ubicación estática (¿Wo?): "Mittelpunkt" es masculino → contracción con Dativo.' },
  { verb: 'geben', prep: 'zu', caseTag: '+ Dat.', noun: 'Anlass', simple: 'verursachen / auslösen', es: 'dar motivo a', tpl: 'Der Bericht {V} Anlass ___ neuer Kritik.', ans: 'zu', opts: ['zu', 'für', 'auf', 'an'], fullEx: 'Der Bericht gibt Anlass zu neuer Kritik.', mirrorSrc: 'Sein Ton provozierte Zweifel.', mirrorC1: 'Sein Ton gab Anlass zu Zweifeln.', hint: 'Dar pie/motivo hacia algo: preposición direccional clásica con Dativo.' },
  { verb: 'setzen', prep: 'in', caseTag: '+ Akk.', noun: 'Gang', simple: 'starten / aktivieren', es: 'poner en marcha', tpl: '{S} {V} eine wichtige Reform ___ Gang.', ans: 'in', opts: ['in', 'zur', 'auf', 'unter'], fullEx: 'Das Parlament setzt eine wichtige Reform in Gang.', mirrorSrc: 'Sie starteten die Maschine.', mirrorC1: 'Sie setzten die Maschine in Gang.', hint: 'Literalmente poner algo "en movimiento/marcha".' },
  { verb: 'spielen', prep: 'eine', caseTag: 'Akk.', noun: 'Rolle', simple: 'wichtig sein', es: 'cumplir un papel / ser clave', tpl: 'Timing {V} dabei eine entscheidende ___.', ans: 'Rolle', opts: ['Rolle', 'Kraft', 'Sache', 'Lage'], fullEx: 'Timing spielt dabei eine entscheidende Rolle.', mirrorSrc: 'Erfahrung ist hier wichtig.', mirrorC1: 'Erfahrung spielt hier eine Rolle.', hint: 'Igual que en inglés ("play a role"): un clásico de C1 para argumentar.' }
];

const FVG_SUBJECTS = [
  { label: 'Der Vorstand', conj: { üben: 'übt', ausüben: 'übt ... aus', stellen: 'stellt', stehen: 'steht', nehmen: 'nimmt', treffen: 'trifft', leisten: 'leistet', bringen: 'bringt', ziehen: 'zieht', legen: 'legt', treten: 'tritt', geben: 'gibt', setzen: 'setzt', spielen: 'spielt' } },
  { label: 'Die Leitung', conj: { üben: 'übt', ausüben: 'übt ... aus', stellen: 'stellt', stehen: 'steht', nehmen: 'nimmt', treffen: 'trifft', leisten: 'leistet', bringen: 'bringt', ziehen: 'zieht', legen: 'legt', treten: 'tritt', geben: 'gibt', setzen: 'setzt', spielen: 'spielt' } },
  { label: 'Wir', conj: { üben: 'üben', ausüben: 'üben ... aus', stellen: 'stellen', stehen: 'stehen', nehmen: 'nehmen', treffen: 'treffen', leisten: 'leisten', bringen: 'bringen', ziehen: 'ziehen', legen: 'legen', treten: 'treten', geben: 'geben', setzen: 'setzen', spielen: 'spielen' } },
  { label: 'Viele Fachleute', conj: { üben: 'üben', ausüben: 'üben ... aus', stellen: 'stellen', stehen: 'stehen', nehmen: 'nehmen', treffen: 'treffen', leisten: 'leisten', bringen: 'bringen', ziehen: 'ziehen', legen: 'legen', treten: 'treten', geben: 'geben', setzen: 'setzen', spielen: 'spielt' } }
];

function nextFvgDrill(seenSet) {
  const item = pickFromPool(FVG_BANK, seenSet, 'fvg:', x => x.noun + x.verb);
  const usesTemplateSubj = item.tpl.includes('{S}');
  const subj = usesTemplateSubj ? FVG_SUBJECTS[Math.floor(Math.random() * FVG_SUBJECTS.length)] : null;
  let promptDe = item.tpl;
  let speakDe = item.fullEx;

  if (subj) {
    const rawVerb = subj.conj[item.verb] || item.verb;
    if (rawVerb.includes(' ... ')) {
      const [v1, v2] = rawVerb.split(' ... ');
      promptDe = promptDe.replace('{S}', subj.label).replace('{V}', v1).replace(/\.$/, ` ${v2}.`);
    } else {
      promptDe = promptDe.replace('{S}', subj.label).replace('{V}', rawVerb);
    }
    speakDe = promptDe.replace('___', item.ans).replace(/\s+\./g, '.');
  } else {
    const vSimple = FVG_SUBJECTS[0].conj[item.verb] || item.verb;
    promptDe = promptDe.replace('{V}', vSimple);
    speakDe = promptDe.replace('___', item.ans).replace(/\s+\./g, '.');
  }

  const optsObj = buildSmartOptions(item.ans, item.opts, 4);
  return {
    id: 'fvg-' + item.noun.toLowerCase(),
    moduleId: 'fvg',
    skillId: 'fvg-kollokation',
    tag: `🏛️ FVG · ${item.caseTag}`,
    context: `Equivalente B2: «${item.simple}» → Elevá el registro a C1:`,
    promptDe,
    promptEs: `(${item.es})`,
    options: optsObj.options,
    correct: optsObj.correct,
    speakDe,
    trickTitle: `${item.noun} + ${item.verb} (${item.caseTag})`,
    trickText: `Guardala siempre como bloque entero: "${item.fullEx}" — así reemplazás "${item.simple}" por un alemán ejecutivo/académico.`,
    ottoHint: item.hint
  };
}

function nextFvgMirror(seenSet) {
  const item = pickFromPool(FVG_BANK, seenSet, 'fvg-mir:', x => x.mirrorC1);
  const distractors = shuffleArr(FVG_BANK.filter(x => x.mirrorC1 !== item.mirrorC1)).slice(0, 3).map(x => x.mirrorC1);
  const optsObj = buildSmartOptions(item.mirrorC1, distractors, 4);
  return {
    id: 'fvg-mir-' + item.noun.toLowerCase(),
    moduleId: 'fvg',
    skillId: 'fvg-register',
    tag: '🪞 Registro B2 → C1',
    context: 'Transformá esta frase B2 en su equivalente formal con Funktionsverbgefüge:',
    sourceDe: item.mirrorSrc,
    sourceEs: `Equivalente: ${item.es}`,
    targetHint: `Usá el sustantivo clave: «${item.noun}»`,
    expected: item.mirrorC1,
    options: optsObj.options,
    correct: optsObj.correct,
    speakDe: item.mirrorC1,
    trickTitle: `Upgrade C1: ${item.noun}`,
    trickText: `En lugar de "${item.simple}", en C1/C2 se prefiere: "${item.mirrorC1}".`,
    ottoHint: `Buscá la oración que combine «${item.noun}» con su verbo ligero correcto (${item.caseTag}).`
  };
}

// -------------------------------------------------------------------------
// MODULE 3: KONNEKTOREN & SATZBAU C1
// -------------------------------------------------------------------------
const KONNEKTOR_DRILLS = [
  { skillId: 'konn-doppel', tag: '⚖️ Doble conector', tpl: '___ schneller wir arbeiten, ___ früher sind wir fertig.', ans: 'Je ... desto', opts: ['Je ... desto', 'Zwar ... aber', 'Weder ... noch', 'Sowohl ... als auch'], full: 'Je schneller wir arbeiten, desto früher sind wir fertig.', es: 'Cuanto más rápido trabajamos, antes terminamos.', trick: 'Con comparativos (-er) siempre va "Je ..., desto ...". ¡El verbo de "desto" va pegado al comparativo!', hint: 'Mirá los dos comparativos (schneller / früher). ¿Qué pareja correlativa une dos grados crecientes?' },
  { skillId: 'konn-doppel', tag: '⚖️ Doble conector', tpl: 'Er spricht ___ fließend Deutsch ___ auch Spanisch.', ans: 'sowohl ... als', opts: ['sowohl ... als', 'weder ... noch', 'zwar ... aber', 'einerseits ... andererseits'], full: 'Er spricht sowohl fließend Deutsch als auch Spanisch.', es: 'Habla tanto alemán fluido como español.', trick: 'Suma positiva "both ... and": sowohl ... als auch (el verbo concuerda en plural si une dos sujetos).', hint: 'Fijate en el "auch" al final: necesita su pareja aditiva positiva (= "both ... and").' },
  { skillId: 'konn-doppel', tag: '⚖️ Doble conector', tpl: 'Sie trinkt ___ Kaffee ___ Tee.', ans: 'weder ... noch', opts: ['weder ... noch', 'sowohl ... als', 'entweder ... oder', 'je ... desto'], full: 'Sie trinkt weder Kaffee noch Tee.', es: 'No toma ni café ni té.', trick: 'Negación doble "neither ... nor". Ojo: NO agregues "nicht" ni "kein" aparte.', hint: 'Excluye las dos bebidas al mismo tiempo (equivale a "neither ... nor").' },
  { skillId: 'konn-doppel', tag: '⚖️ Doble conector', tpl: 'Der Plan ist ___ mutig, ___ finanziell riskant.', ans: 'zwar ... aber', opts: ['zwar ... aber', 'weder ... noch', 'je ... umso', 'sobald ... dann'], full: 'Der Plan ist zwar mutig, aber finanziell riskant.', es: 'El plan es sin duda audaz, pero riesgoso financieramente.', trick: 'Concesión elegante: concedes un punto positivo y enseguida presentás el contraste.', hint: 'Concede una cualidad ("admittedly...") antes de introducir la objeción.' },
  { skillId: 'konn-c1', tag: '🔗 Nebensatz (Verbo al final)', tpl: 'Man lernt eine Sprache, ___ man sie täglich aktiv nutzt.', ans: 'indem', opts: ['indem', 'trotzdem', 'deshalb', 'sondern'], full: 'Man lernt eine Sprache, indem man sie täglich aktiv nutzt.', es: 'Uno aprende un idioma usándolo activamente cada día.', trick: 'Instrumental "by + -ing": en inglés traducís "by using it" → en alemán "indem man ... nutzt".', hint: 'Explica el MEDIO o método ("by doing something"), y manda el verbo conjugado al final.' },
  { skillId: 'konn-c1', tag: '🔗 Nebensatz (Verbo al final)', tpl: 'Ich komme mit, ___ du es dir anders überlegst.', ans: 'es sei denn', opts: ['es sei denn', 'sodass', 'obwohl', 'damit'], full: 'Ich komme mit, es sei denn, du überlegst es dir anders.', es: 'Voy con vos, a menos que cambies de opinión.', trick: '"unless": fórmula muy idiomática de C1. ¡Ojo! Tras "es sei denn," va Hauptsatz (Pos. 2).', hint: 'Introduce una excepción ("a menos que / unless"). A diferencia de otros, mantiene orden normal detrás.' },
  { skillId: 'konn-c1', tag: '🔗 Contraste C1', tpl: 'Norddeutschland ist flach, ___ der Süden sehr bergig ist.', ans: 'wohigegen', opts: ['wohigegen', 'sodass', 'infolge', 'obgleich'], full: 'Norddeutschland ist flach, wohingegen der Süden sehr bergig ist.', es: 'El norte es plano, mientras que el sur es muy montañoso.', trick: 'Contraste directo entre dos características opuestas ("whereas"). El verbo viaja al final.', hint: 'Compara dos opuestos simultáneos (como "whereas" en inglés). ¡Ojo a la ortografía correcta de contraste!' },
  { skillId: 'konn-c1', tag: '🔗 Consecuencia', tpl: 'Es regnete stundenlang, ___ alle Flüge verspätet waren.', ans: 'sodass', opts: ['sodass', 'obwohl', 'falls', 'indem'], full: 'Es regnete stundenlang, sodass alle Flüge verspätet waren.', es: 'Llovió durante horas, de modo que todos los vuelos se retrasaron.', trick: 'Consecuencia lógica ("so that / as a result") con verbo al final. Equivale a "deshalb" pero subordinado.', hint: 'La segunda parte es el RESULTADO directo de la primera ("de modo que").' },
  { skillId: 'konn-c1', tag: '🔗 Precisión C1', tpl: 'Die Studie ist wertvoll, ___ sie langfristige Trends zeigt.', ans: 'insofern als', opts: ['insofern als', 'trotz', 'weder', 'statt dass'], full: 'Die Studie ist wertvoll, insofern als sie langfristige Trends zeigt.', es: 'El estudio es valioso en la medida en que muestra tendencias a largo plazo.', trick: '"insofar as": conector estrella en presentaciones y textos C1/C2.', hint: 'Restringe o precisa el porqué exacto ("en la medida en que").' },
  { skillId: 'konn-c1', tag: '🔗 Concesivo formal', tpl: '___ der Termin knapp war, lieferte das Team pünktlich.', ans: 'Obgleich', opts: ['Obgleich', 'Trotzdem', 'Deshalb', 'Aufgrund'], full: 'Obgleich der Termin knapp war, lieferte das Team pünktlich.', es: 'Aunque el plazo era ajustado, el equipo entregó a tiempo.', trick: 'Hermano formal y elegante de "obwohl" (manda el verbo al final).', hint: 'Es una subordinada concesiva ("aunque") y el verbo conjugado "war" cierra la primera cláusula.' },
  { skillId: 'konn-gen', tag: '💎 Präposition + Genitiv', tpl: '___ des starken Verkehrs kamen wir zu spät an.', ans: 'Aufgrund', opts: ['Aufgrund', 'Trotzdem', 'Weil', 'Während'], full: 'Aufgrund des starken Verkehrs kamen wir zu spät an.', es: 'Debido al tráfico intenso llegamos tarde.', trick: 'Causa en Nominalstil: Aufgrund + Genitiv ("des ... -s"). Ideal para sonar C1/C2 en reuniones.', hint: 'Sigue un sintagma nominal en Genitivo ("des starken Verkehrs"): buscá una preposición causal.' },
  { skillId: 'konn-gen', tag: '💎 Präposition + Genitiv', tpl: '___ des schlechten Wetters fand das Konzert draußen statt.', ans: 'Trotz', opts: ['Trotz', 'Wegen', 'Infolge', 'Indem'], full: 'Trotz des schlechten Wetters fand das Konzert draußen statt.', es: 'A pesar del mal tiempo, el concierto se hizo afuera.', trick: 'Concesión + Genitiv: "Trotz + Genitiv" reemplaza una frase con "obwohl".', hint: 'Hay un contraste claro (mal tiempo vs. concierto al aire libre) delante de un Genitivo.' },
  { skillId: 'konn-gen', tag: '💎 Präposition + Genitiv', tpl: '___ der Digitalisierung ändern sich viele Berufe.', ans: 'Infolge', opts: ['Infolge', 'Trotz', 'Obwohl', 'Sodass'], full: 'Infolge der Digitalisierung ändern sich viele Berufe.', es: 'A raíz de la digitalización cambian muchas profesiones.', trick: '"como consecuencia de" + Genitiv. Muy frecuente en periodismo (FAZ, Zeit, Spiegel).', hint: 'Marca una consecuencia directa de un proceso nominal en Genitivo.' },
  { skillId: 'konn-gen', tag: '💎 Präposition + Genitiv', tpl: '___ meines Aufenthalts in Wien lernte ich viel.', ans: 'Während', opts: ['Während', 'Infolge', 'Aufgrund', 'Sobald'], full: 'Während meines Aufenthalts in Wien lernte ich viel.', es: 'Durante mi estadía en Viena aprendí mucho.', trick: 'Como preposición temporal siempre pide Genitiv en registro estándar C1.', hint: 'Indica simultaneidad temporal delante de "meines Aufenthalts" (Genitivo).' },
  { skillId: 'konn-c1', tag: '⚖️ Nebensatz vs. Adverb', tpl: 'Er war erschöpft; ___ blieb er bis zum Ende.', ans: 'trotzdem', opts: ['trotzdem', 'obwohl', 'indem', 'damit'], full: 'Er war erschöpft; trotzdem blieb er bis zum Ende.', es: 'Estaba agotado; sin embargo se quedó hasta el final.', trick: 'Adverbio conector en Posición 1: el verbo ("blieb") salta inmediatamente a Posición 2.', hint: 'Mirá el orden detrás del punto y coma: el verbo "blieb" está en Pos. 2 (no al final).' },
  { skillId: 'konn-c1', tag: '🔗 Alternativa C1', tpl: '___ er selbst anruft, schickte er eine kurze Mail.', ans: 'Anstatt dass', opts: ['Anstatt dass', 'Damit', 'Sodass', 'Weil'], full: 'Anstatt dass er selbst anruft, schickte er eine kurze Mail.', es: 'En vez de llamar él mismo, mandó un mail corto.', trick: 'Acción reemplazada ("instead of"). Si el sujeto fuera el mismo en ambos lados, podés usar "anstatt ... zu".', hint: 'Contrasta una acción esperada con otra que efectivamente se realizó ("en lugar de").' }
];

// Fix minor spelling typo in wohingegen item cleanly
KONNEKTOR_DRILLS.forEach(d => {
  if (d.ans === 'wohigegen') {
    d.ans = 'wohingegen';
    d.opts = ['wohingegen', 'sodass', 'infolge', 'obgleich'];
    d.full = 'Norddeutschland ist flach, wohingegen der Süden sehr bergig ist.';
  }
});

const KONNEKTOR_MIXER = [
  { id: 'km1', hint: 'Doble conector con comparativo: Cuanto antes...', tokens: ['Je', 'eher', 'wir', 'losgehen,', 'desto', 'entspannter', 'kommen', 'wir', 'an'], sol: 'Je eher wir losgehen, desto entspannter kommen wir an', punct: '.', es: 'Cuanto antes salgamos, más tranquilos llegamos.' },
  { id: 'km2', hint: 'Subordinada instrumental (by + -ing):', tokens: ['Du', 'verbesserst', 'deinen', 'Stil,', 'indem', 'du', 'laut', 'mitliest'], sol: 'Du verbesserst deinen Stil, indem du laut mitliest', punct: '.', es: 'Mejorás tu estilo leyendo en voz alta.' },
  { id: 'km3', hint: 'Nominalstil causal con Genitivo (Pos. 2 inversión):', tokens: ['Aufgrund', 'des', 'Streiks', 'fiel', 'der', 'Zug', 'leider', 'aus'], sol: 'Aufgrund des Streiks fiel der Zug leider aus', punct: '.', es: 'Debido a la huelga lamentablemente se canceló el tren.' },
  { id: 'km4', hint: 'Concesivo elegante (obgleich) + inversión en la principal:', tokens: ['Obgleich', 'es', 'spät', 'war,', 'blieb', 'er', 'noch', 'wach'], sol: 'Obgleich es spät war, blieb er noch wach', punct: '.', es: 'Aunque era tarde, se quedó despierto.' },
  { id: 'km5', hint: 'Adverbio conector "trotzdem" en Pos. 1:', tokens: ['Trotzdem', 'hat', 'sie', 'das', 'Projekt', 'pünktlich', 'beendet'], sol: 'Trotzdem hat sie das Projekt pünktlich beendet', punct: '.', es: 'A pesar de eso, terminó el proyecto a tiempo.' },
  { id: 'km6', hint: 'FVG + Nominalstil con trotz:', tokens: ['Trotz', 'seiner', 'Müdigkeit', 'traf', 'er', 'eine', 'kluge', 'Entscheidung'], sol: 'Trotz seiner Müdigkeit traf er eine kluge Entscheidung', punct: '.', es: 'A pesar del cansancio, tomó una decisión inteligente.' },
  { id: 'km7', hint: 'Excepción con "es sei denn" (mantiene orden normal):', tokens: ['Wir', 'treffen', 'uns,', 'es', 'sei', 'denn,', 'es', 'regnet'], sol: 'Wir treffen uns, es sei denn, es regnet', punct: '.', es: 'Nos vemos, a menos que llueva.' },
  { id: 'km8', hint: 'Contraste directo con "wohingegen":', tokens: ['Sie', 'arbeitet', 'morgens,', 'wohingegen', 'er', 'abends', 'produktiver', 'ist'], sol: 'Sie arbeitet morgens, wohingegen er abends produktiver ist', punct: '.', es: 'Ella trabaja de mañana, mientras que él es más productivo de noche.' },
  { id: 'km9', hint: 'Doble conector "weder ... noch" (sin "nicht"):', tokens: ['Er', 'hat', 'weder', 'Zeit', 'noch', 'Lust', 'dafür'], sol: 'Er hat weder Zeit noch Lust dafür', punct: '.', es: 'No tiene ni tiempo ni ganas para eso.' },
  { id: 'km10', hint: 'Consecuencia subordinada con "sodass":', tokens: ['Sie', 'sprach', 'klar,', 'sodass', 'alle', 'es', 'sofort', 'verstanden'], sol: 'Sie sprach klar, sodass alle es sofort verstanden', punct: '.', es: 'Habló claro, de modo que todos lo entendieron enseguida.' },
  { id: 'km11', hint: 'Doble conector "zwar ... aber":', tokens: ['Es', 'ist', 'zwar', 'schwer,', 'aber', 'es', 'lohnt', 'sich'], sol: 'Es ist zwar schwer, aber es lohnt sich', punct: '.', es: 'Es difícil, sin duda, pero vale la pena.' },
  { id: 'km12', hint: 'Causa con "infolge" + Genitivo:', tokens: ['Infolge', 'der', 'Krise', 'sank', 'die', 'Nachfrage', 'deutlich'], sol: 'Infolge der Krise sank die Nachfrage deutlich', punct: '.', es: 'A raíz de la crisis bajó claramente la demanda.' }
];

function nextKonnektorDrill(seenSet) {
  const d = pickFromPool(KONNEKTOR_DRILLS, seenSet, 'kn:', x => x.tpl);
  const optsObj = buildSmartOptions(d.ans, d.opts, 4);
  return {
    id: 'kn-' + d.ans.replace(/\s+/g, '-') + '-' + d.tpl.slice(0, 8),
    moduleId: 'konnektoren',
    skillId: d.skillId,
    tag: d.tag,
    context: 'Elegí el conector C1 exacto (observá el orden verbal y el caso):',
    promptDe: d.tpl,
    promptEs: d.es,
    options: optsObj.options,
    correct: optsObj.correct,
    speakDe: d.full,
    trickTitle: `Patrón: ${d.ans}`,
    trickText: d.trick,
    ottoHint: d.hint
  };
}

function nextKonnektorMixer(seenSet) {
  const m = pickFromPool(KONNEKTOR_MIXER, seenSet, 'km:', x => x.id);
  return {
    id: m.id,
    moduleId: 'konnektoren',
    skillId: 'konn-c1',
    hint: m.hint,
    es: m.es,
    tokens: m.tokens.slice(),
    solutions: [m.sol],
    punctuation: m.punct,
    speakDe: m.sol + m.punct
  };
}
