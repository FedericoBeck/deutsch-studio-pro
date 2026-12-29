// =========================================================================
// DEUTSCH-STUDIO PRO (B2 -> C2) — MODULES 4 TO 6, SPRACHPERLEN & TAGES-MIX
// 4. Nominalstil, Partizipien & Konjunktiv I/II
// 5. Verben mit Präpositionen & da-/wo-
// 6. Sprech-Labor (Shadowing, 90s-Monolog Pushed Output & Redewendungen)
// =========================================================================

// -------------------------------------------------------------------------
// MODULE 4: NOMINALSTIL, PARTIZIPIEN & KONJUNKTIV I / II
// -------------------------------------------------------------------------
const SYNTAX_DRILLS = [
  // Nominalstil
  { skillId: 'syn-nominal', tag: '🏛️ Nominalstil', ctx: 'Comprimí la subordinada causal ("Weil die Kosten gestiegen sind"):', tpl: '___ des starken Kostenanstiegs müssen wir sparen.', ans: 'Infolge', opts: ['Infolge', 'Trotz', 'Indem', 'Obwohl'], full: 'Infolge des starken Kostenanstiegs müssen wir sparen.', es: 'A raíz del fuerte aumento de costos tenemos que ahorrar.', trick: 'weil + Verbal → Infolge / Aufgrund + Genitiv. ¡Estilo ejecutivo y de prensa!', hint: 'Buscá una preposición de causa que rija Genitivo ("des starken Kostenanstiegs").' },
  { skillId: 'syn-nominal', tag: '🏛️ Nominalstil', ctx: 'Comprimí "Obwohl die Zeit knapp war":', tpl: '___ der knappen Zeit haben wir alles geschafft.', ans: 'Trotz', opts: ['Trotz', 'Wegen', 'Während', 'Aufgrund'], full: 'Trotz der knappen Zeit haben wir alles geschafft.', es: 'A pesar del poco tiempo logramos hacer todo.', trick: 'obwohl + Verbal → trotz + Genitiv (der/des).', hint: 'Hay contraste concesivo ("a pesar de"), seguido de un Genitivo femenino.' },
  { skillId: 'syn-nominal', tag: '🏛️ Nominalstil', ctx: 'Comprimí "Bevor der Vertrag unterschrieben wird":', tpl: '___ der Vertragsunterzeichnung prüfen wir alle Klauseln.', ans: 'Vor', opts: ['Vor', 'Nach', 'Seit', 'Trotz'], full: 'Vor der Vertragsunterzeichnung prüfen wir alle Klauseln.', es: 'Antes de la firma del contrato revisamos todas las cláusulas.', trick: 'bevor → vor + Dativ; nachdem → nach + Dativ.', hint: 'Indica anterioridad temporal ("antes de") con Dativo femenino.' },
  { skillId: 'syn-nominal', tag: '🏛️ Nominalstil', ctx: 'Comprimí "Nachdem das Gesetz verabschiedet wurde":', tpl: '___ der Verabschiedung des Gesetzes traten Änderungen in Kraft.', ans: 'Nach', opts: ['Nach', 'Vor', 'Aufgrund', 'Während'], full: 'Nach der Verabschiedung des Gesetzes traten Änderungen in Kraft.', es: 'Después de la aprobación de la ley entraron cambios en vigor.', trick: 'nachdem → nach + Dativ. Fijate en la cadena nominal de Genitivo "des Gesetzes".', hint: 'Indica posterioridad ("después de") delante de un Dativo femenino.' },
  { skillId: 'syn-nominal', tag: '🏛️ Nominalstil', ctx: 'Comprimí "Damit das Klima geschützt wird":', tpl: '___ des Klimaschutzes reduzieren wir Emissionen.', ans: 'Zugunsten', opts: ['Zugunsten', 'Mangels', 'Trotz', 'Außer'], full: 'Zugunsten des Klimaschutzes reduzieren wir Emissionen.', es: 'A favor de la protección del clima reducimos emisiones.', trick: 'Preposiciones C2 con Genitiv: zugunsten (a favor de), mangels (por falta de), anhand (mediante).', hint: 'Se actúa "en beneficio / a favor de" la protección del clima (+ Genitivo).' },
  { skillId: 'syn-nominal', tag: '🏛️ Nominalstil', ctx: 'Comprimí "Weil es an Fachkräften fehlt":', tpl: '___ qualifizierter Fachkräfte verzögert sich der Ausbau.', ans: 'Mangels', opts: ['Mangels', 'Trotz', 'Zugunsten', 'Infolge'], full: 'Mangels qualifizierter Fachkräfte verzögert sich der Ausbau.', es: 'Por falta de personal calificado se retrasa la expansión.', trick: 'mangels + Genitiv ("por carencia de") suena impecable en informes C1/C2.', hint: 'Expresa escasez o falta absoluta de algo delante del Genitivo plural.' },
  // Partizipialattribute & Gerundiv
  { skillId: 'syn-partizip', tag: '🧩 Partizip I (activo)', ctx: 'Elegí el participio correcto (acción en curso = "que crece"):', tpl: 'Die schnell ___ Nachfrage überraschte die Branche.', ans: 'wachsende', opts: ['wachsende', 'gewachsene', 'zu wachsende', 'wächst'], full: 'Die schnell wachsende Nachfrage überraschte die Branche.', es: 'La demanda que crece rápidamente sorprendió al sector.', trick: 'Partizip I (Infinitiv + -d + declinación) = activo y simultáneo ("the fast-growing demand").', hint: 'La demanda está creciendo AHORA (sentido activo y en curso), no ya crecida en pasado.' },
  { skillId: 'syn-partizip', tag: '🧩 Partizip II (pasivo)', ctx: 'Elegí el participio correcto ("que fue publicado ayer"):', tpl: 'Der gestern ___ Bericht sorgt für Diskussionen.', ans: 'veröffentlichte', opts: ['veröffentlichte', 'veröffentlichende', 'veröffentlicht', 'veröffentlichen'], full: 'Der gestern veröffentlichte Bericht sorgt für Diskussionen.', es: 'El informe publicado ayer genera discusiones.', trick: 'Partizip II + declinación = pasivo o terminado ("the report published yesterday").', hint: 'El informe no publica nada: YA fue publicado ayer (sentido pasivo/concluido + -e tras "der").' },
  { skillId: 'syn-partizip', tag: '🧩 Gerundiv (zu + P.I)', ctx: 'Comprimí "Probleme, die gelöst werden müssen":', tpl: 'Das sind die noch ___ Probleme.', ans: 'zu lösenden', opts: ['zu lösenden', 'lösenden', 'gelösten', 'lösen'], full: 'Das sind die noch zu lösenden Probleme.', es: 'Esos son los problemas que aún deben resolverse.', trick: 'Gerundiv: "zu + Partizip I + declinación" = pasivo de necesidad ("to be solved").', hint: 'Expresa obligación pasiva ("que tienen que ser resueltos"): lleva "zu" antes del participio presente.' },
  { skillId: 'syn-partizip', tag: '🧩 Gerundiv (zu + P.I)', ctx: 'Comprimí "Fristen, die unbedingt eingehalten werden müssen":', tpl: 'Beachten Sie bitte die ___ Fristen.', ans: 'einzuhaltenden', opts: ['einzuhaltenden', 'eingehaltenen', 'einhaltenden', 'einhalten'], full: 'Beachten Sie bitte die einzuhaltenden Fristen.', es: 'Tenga en cuenta los plazos que deben cumplirse.', trick: 'Con verbo separable, el "zu" se mete en el medio: ein-zu-haltend + terminación (-en plural).', hint: 'En verbos separables el Gerundiv coloca "-zu-" entre el prefijo y la raíz.' },
  { skillId: 'syn-partizip', tag: '🧩 Partizip I (activo)', ctx: 'Comprimí "Mitarbeiter, die im Ausland leben":', tpl: 'Viele im Ausland ___ Fachkräfte kehren zurück.', ans: 'lebende', opts: ['lebende', 'gelebte', 'zu lebende', 'lebend'], full: 'Viele im Ausland lebende Fachkräfte kehren zurück.', es: 'Muchos profesionales que viven en el exterior regresan.', trick: 'Activo + simultáneo: Partizip I ("lebend") + terminación plural sin artículo (-e).', hint: 'Los profesionales viven activamente allí ahora mismo (acción simultánea sin "zu").' },
  { skillId: 'syn-partizip', tag: '🧩 Partizip II (completado)', ctx: 'Comprimí "Ein Vertrag, der bereits unterzeichnet wurde":', tpl: 'Der bereits ___ Vertrag gilt ab sofort.', ans: 'unterzeichnete', opts: ['unterzeichnete', 'unterzeichnende', 'zu unterzeichnende', 'unterzeichneten'], full: 'Der bereits unterzeichnete Vertrag gilt ab sofort.', es: 'El contrato ya firmado rige desde ahora.', trick: 'La palabra "bereits" (ya) te confirma que la acción está terminada → Partizip II + -e tras "der".', hint: 'La acción ya ocurrió (pasivo concluido) y el sustantivo es masculino nominativo con "der".' },
  // Konjunktiv I & II
  { skillId: 'syn-konjunktiv', tag: '📰 Konjunktiv I (prensa)', ctx: 'Estilo indirecto periodístico ("Der Minister sagte, er ___ keine Zeit"):', tpl: 'Der Minister sagte, er ___ derzeit keine Zeit.', ans: 'habe', opts: ['habe', 'hat', 'hatte', 'hätte'], full: 'Der Minister sagte, er habe derzeit keine Zeit.', es: 'El ministro dijo que actualmente no tiene tiempo.', trick: 'Konjunktiv I de "haben" (3.ª sing.): "er habe" (si coincide con el Indicativo, saltás al Konj. II).', hint: 'En prensa y noticias (estilo indirecto neutro) se usa la forma del presente de subjuntivo para "er".' },
  { skillId: 'syn-konjunktiv', tag: '📰 Konjunktiv I (prensa)', ctx: 'Estilo indirecto ("Sie erklärte, das Projekt ___ erfolgreich"):', tpl: 'Sie erklärte, das Projekt ___ sehr erfolgreich.', ans: 'sei', opts: ['sei', 'ist', 'wäre', 'seien'], full: 'Sie erklärte, das Projekt sei sehr erfolgreich.', es: 'Explicó que el proyecto es muy exitoso.', trick: 'Konjunktiv I de "sein": ich sei, du seiest, er/sie/es sei, wir/sie seien.', hint: 'Forma neutra de estilo indirecto de "sein" para 3.ª persona singular.' },
  { skillId: 'syn-konjunktiv', tag: '📰 Konjunktiv I (prensa)', ctx: 'Estilo indirecto ("Die Firma teilte mit, sie ___ neue Stellen schaffen"):', tpl: 'Die Firma teilte mit, sie ___ bald neue Stellen schaffen.', ans: 'werde', opts: ['werde', 'wird', 'würde', 'wurde'], full: 'Die Firma teilte mit, sie werde bald neue Stellen schaffen.', es: 'La empresa informó que pronto creará nuevos puestos.', trick: 'Futuro en estilo indirecto: werden → "er/sie werde + Infinitiv".', hint: 'Usá el Konjunktiv I de "werden" para reportar un plan futuro en tercera persona singular.' },
  { skillId: 'syn-konjunktiv', tag: '📰 Konjunktiv I (Ersatzform)', ctx: '¡Ojo! En "sie" plural, K.I ("haben") = Indicativo → ¿cuál usás?:', tpl: 'Die Zeugen berichteten, sie ___ nichts gehört.', ans: 'hätten', opts: ['hätten', 'haben', 'hatten', 'habe'], full: 'Die Zeugen berichteten, sie hätten nichts gehört.', es: 'Los testigos informaron que no oyeron nada.', trick: 'Regla de oro del Konj. I: cuando "sie (plural)" suena idéntico al Indicativo, se sustituye por Konjunktiv II (hätten / wären / würden).', hint: 'Como "sie haben" no se distingue del Indicativo normal, necesitás la forma de reemplazo (Konj. II plural).' },
  { skillId: 'syn-konjunktiv', tag: '⏳ Konjunktiv II (pasado)', ctx: 'Hipótesis irreal en el pasado ("Si hubiera sabido..."):', tpl: '___ ich das früher gewusst, hätte ich anders gehandelt.', ans: 'Hätte', opts: ['Hätte', 'Habe', 'Wäre', 'Würde'], full: 'Hätte ich das früher gewusst, hätte ich anders gehandelt.', es: 'Si lo hubiera sabido antes, habría actuado distinto.', trick: 'Sin "wenn", el verbo conjugado (Hätte / Wäre) salta al puesto 1. ¡Suena mucho más natural en C1!', hint: '"wissen" arma su pasado con "haben". Sin "wenn", la forma irreal de pasado abre la oración.' },
  { skillId: 'syn-konjunktiv', tag: '⏳ Konjunktiv II (pasado)', ctx: 'Hipótesis con verbo de movimiento ("kommen"):', tpl: 'Wenn der Zug pünktlich gewesen wäre, ___ wir rechtzeitig angekommen.', ans: 'wären', opts: ['wären', 'hätten', 'würden', 'seien'], full: 'Wenn der Zug pünktlich gewesen wäre, wären wir rechtzeitig angekommen.', es: 'Si el tren hubiera estado puntual, habríamos llegado a tiempo.', trick: '"ankommen" forma su pasado con "sein" → en Konj. II pasado lleva siempre "wären".', hint: '"ankommen" es cambio de lugar/estado: pensá qué auxiliar usa en Perfekt y pasalo a Konj. II plural.' }
];

const SYNTAX_MIRROR = [
  { src: 'Weil die Preise gestiegen sind, kaufen viele weniger.', c1: 'Infolge des Preisanstiegs kaufen viele weniger.', hint: 'Usá Nominalstil con Infolge + Genitivo.', skillId: 'syn-nominal' },
  { src: 'Obwohl es stark regnete, gingen wir spazieren.', c1: 'Trotz des starken Regens gingen wir spazieren.', hint: 'Comprimí "obwohl + Verb" a "Trotz + Genitiv".', skillId: 'syn-nominal' },
  { src: 'Der Artikel, der gestern veröffentlicht wurde, ist klug.', c1: 'Der gestern veröffentlichte Artikel ist klug.', hint: 'Reemplazá el Relativsatz por Partizip II delante de "Artikel".', skillId: 'syn-partizip' },
  { src: 'Die Daten, die noch geprüft werden müssen, liegen bereit.', c1: 'Die noch zu prüfenden Daten liegen bereit.', hint: 'Usá el Gerundiv: zu + Partizip I + declinación.', skillId: 'syn-partizip' },
  { src: 'Wenn ich das gewusst hätte, wäre ich geblieben.', c1: 'Hätte ich das gewusst, wäre ich geblieben.', hint: 'Quitá "wenn" y mové el auxiliar irreal a Posición 1.', skillId: 'syn-konjunktiv' },
  { src: 'Er sagte: „Ich bin mit dem Ergebnis zufrieden.“', c1: 'Er sagte, er sei mit dem Ergebnis zufrieden.', hint: 'Pasalo a estilo indirecto con Konjunktiv I de "sein".', skillId: 'syn-konjunktiv' },
  { src: 'Bevor die Sitzung beginnt, schicke ich die Agenda.', c1: 'Vor Beginn der Sitzung schicke ich die Agenda.', hint: 'Convertí "bevor" en preposición nominal + Genitivo.', skillId: 'syn-nominal' },
  { src: 'Studierende, die an dem Kurs teilnehmen, brauchen ein Buch.', c1: 'Die an dem Kurs teilnehmenden Studierenden brauchen ein Buch.', hint: 'Partizip I (acción activa en curso) antes del sustantivo.', skillId: 'syn-partizip' }
];

function nextSyntaxDrill(seenSet) {
  const d = pickFromPool(SYNTAX_DRILLS, seenSet, 'syn:', x => x.tpl);
  const optsObj = buildSmartOptions(d.ans, d.opts, 4);
  return {
    id: 'syn-' + d.ans.replace(/\s+/g, '-').toLowerCase(),
    moduleId: 'c1_syntax',
    skillId: d.skillId,
    tag: d.tag,
    context: d.ctx,
    promptDe: d.tpl,
    promptEs: d.es,
    options: optsObj.options,
    correct: optsObj.correct,
    speakDe: d.full,
    trickTitle: d.tag,
    trickText: d.trick,
    ottoHint: d.hint
  };
}

function nextSyntaxMirror(seenSet) {
  const m = pickFromPool(SYNTAX_MIRROR, seenSet, 'syn-mir:', x => x.c1);
  const distractors = shuffleArr(SYNTAX_MIRROR.filter(x => x.c1 !== m.c1)).slice(0, 3).map(x => x.c1);
  const optsObj = buildSmartOptions(m.c1, distractors, 4);
  return {
    id: 'syn-mir-' + m.skillId + '-' + m.c1.slice(0, 10),
    moduleId: 'c1_syntax',
    skillId: m.skillId,
    tag: '🪞 Compresión C1/C2',
    context: 'Reescribí esta frase en estilo C1 compacto o estilo indirecto:',
    sourceDe: m.src,
    sourceEs: 'Elevá el registro sin perder el sentido.',
    targetHint: m.hint,
    expected: m.c1,
    options: optsObj.options,
    correct: optsObj.correct,
    speakDe: m.c1,
    trickTitle: 'Transformación C1',
    trickText: `Versión compacta: "${m.c1}".`,
    ottoHint: m.hint
  };
}

// -------------------------------------------------------------------------
// MODULE 5: VERBEN MIT PRÄPOSITIONEN (REKTION) & DA-/WO-
// -------------------------------------------------------------------------
const REKTION_BANK = [
  { v: 'bemüht sich', inf: 'sich bemühen', prep: 'um', cas: 'A', obj: 'einen guten Stil', es: 'esforzarse por', da: 'darum', wo: 'worum' },
  { v: 'achtet', inf: 'achten', prep: 'auf', cas: 'A', obj: 'die Aussprache', es: 'prestar atención a', da: 'darauf', wo: 'worauf' },
  { v: 'verlässt sich', inf: 'sich verlassen', prep: 'auf', cas: 'A', obj: 'sein Team', es: 'confiar en / depender de', da: 'darauf', wo: 'worauf' },
  { v: 'besteht', inf: 'bestehen (+Material)', prep: 'aus', cas: 'D', obj: 'drei Modulen', es: 'constar de', da: 'daraus', wo: 'woraus' },
  { v: 'besteht', inf: 'bestehen (+Forderung)', prep: 'auf', cas: 'D', obj: 'einem klaren Vertrag', es: 'insistir en', da: 'darauf', wo: 'worauf' },
  { v: 'gewöhnt sich', inf: 'sich gewöhnen', prep: 'an', cas: 'A', obj: 'das schnelle Tempo', es: 'acostumbrarse a', da: 'daran', wo: 'woran' },
  { v: 'verzichtet', inf: 'verzichten', prep: 'auf', cas: 'A', obj: 'den zweiten Kaffee', es: 'renunciar a', da: 'darauf', wo: 'worauf' },
  { v: 'zweifelt', inf: 'zweifeln', prep: 'an', cas: 'D', obj: 'dieser Lösung', es: 'dudar de', da: 'daran', wo: 'woran' },
  { v: 'freut sich', inf: 'sich freuen (Zukunft)', prep: 'auf', cas: 'A', obj: 'den Urlaub', es: 'ilusionarse con (futuro)', da: 'darauf', wo: 'worauf' },
  { v: 'freut sich', inf: 'sich freuen (Gegenwart)', prep: 'über', cas: 'A', obj: 'das Feedback', es: 'alegrarse por (ya pasó)', da: 'darüber', wo: 'worüber' },
  { v: 'leidet', inf: 'leiden', prep: 'unter', cas: 'D', obj: 'dem hohen Druck', es: 'sufrir por (causa crónica)', da: 'darunter', wo: 'worunter' },
  { v: 'trägt ... bei', inf: 'beitragen', prep: 'zu', cas: 'D', obj: 'dem Erfolg', es: 'contribuir a', da: 'dazu', wo: 'wozu' },
  { v: 'hängt ... ab', inf: 'abhängen', prep: 'von', cas: 'D', obj: 'der Erfahrung', es: 'depender de', da: 'davon', wo: 'wovon' },
  { v: 'erinnert sich', inf: 'sich erinnern', prep: 'an', cas: 'A', obj: 'unser Gespräch', es: 'acordarse de', da: 'daran', wo: 'woran' },
  { v: 'warnt', inf: 'warnen', prep: 'vor', cas: 'D', obj: 'übereilten Schritten', es: 'advertir sobre', da: 'davor', wo: 'wovor' },
  { v: 'profitiert', inf: 'profitieren', prep: 'von', cas: 'D', obj: 'der Routine', es: 'beneficiarse de', da: 'davon', wo: 'wovon' },
  { v: 'neigt', inf: 'neigen', prep: 'zu', cas: 'D', obj: 'Perfektionismus', es: 'tender a', da: 'dazu', wo: 'wozu' },
  { v: 'setzt sich ... auseinander', inf: 'sich auseinandersetzen', prep: 'mit', cas: 'D', obj: 'dem Thema', es: 'analizar a fondo', da: 'damit', wo: 'womit' },
  { v: 'bezieht sich', inf: 'sich beziehen', prep: 'auf', cas: 'A', obj: 'den Bericht', es: 'referirse a', da: 'darauf', wo: 'worauf' },
  { v: 'führt', inf: 'führen', prep: 'zu', cas: 'D', obj: 'neuen Ideen', es: 'conducir a', da: 'dazu', wo: 'wozu' },
  { v: 'weist ... hin', inf: 'hinweisen', prep: 'auf', cas: 'A', obj: 'einen Fehler', es: 'señalar / advertir', da: 'darauf', wo: 'worauf' },
  { v: 'eignet sich', inf: 'sich eignen', prep: 'für', cas: 'A', obj: 'tägliches Training', es: 'servir / ser apto para', da: 'dafür', wo: 'wofür' },
  { v: 'rechnet', inf: 'rechnen', prep: 'mit', cas: 'D', obj: 'einer Verzögerung', es: 'contar con / esperar', da: 'damit', wo: 'womit' },
  { v: 'stößt', inf: 'stoßen', prep: 'auf', cas: 'A', obj: 'starke Resonanz', es: 'encontrarse con', da: 'darauf', wo: 'worauf' },
  { v: 'sorgt', inf: 'sorgen', prep: 'für', cas: 'A', obj: 'gute Stimmung', es: 'procurar / asegurar', da: 'dafür', wo: 'wofür' },
  { v: 'nimmt ... teil', inf: 'teilnehmen', prep: 'an', cas: 'D', obj: 'dem Workshop', es: 'participar en', da: 'daran', wo: 'woran' },
  { v: 'träumt', inf: 'träumen', prep: 'von', cas: 'D', obj: 'einem Jahr in Berlin', es: 'soñar con', da: 'davon', wo: 'wovon' },
  { v: 'konzentriert sich', inf: 'sich konzentrieren', prep: 'auf', cas: 'A', obj: 'die Hauptsache', es: 'concentrarse en', da: 'darauf', wo: 'worauf' },
  { v: 'kümmert sich', inf: 'sich kümmern', prep: 'um', cas: 'A', obj: 'die Details', es: 'ocuparse de', da: 'darum', wo: 'worum' },
  { v: 'wartet', inf: 'warten', prep: 'auf', cas: 'A', obj: 'die Antwort', es: 'esperar por', da: 'darauf', wo: 'worauf' },
  { v: 'interessiert sich', inf: 'sich interessieren', prep: 'für', cas: 'A', obj: 'Wissenschaft', es: 'interesarse por', da: 'dafür', wo: 'wofür' },
  { v: 'streitet sich', inf: 'sich streiten', prep: 'über', cas: 'A', obj: 'die Details', es: 'discutir por un tema', da: 'darüber', wo: 'worüber' }
];

const REKTION_SUBJECTS = ['Er', 'Sie', 'Der Experte', 'Die Teamleiterin', 'Mein Kollege'];
const ALL_PREPS = ['auf', 'an', 'um', 'für', 'über', 'von', 'vor', 'zu', 'mit', 'aus', 'unter'];
const ALL_WO = ['worauf', 'woran', 'worum', 'wofür', 'worüber', 'wovon', 'wovor', 'wozu', 'womit', 'woraus', 'worunter'];
const ALL_DA = ['darauf', 'daran', 'darum', 'dafür', 'darüber', 'davon', 'davor', 'dazu', 'damit', 'daraus', 'darunter'];

function nextRektionDrill(seenSet) {
  const r = pickFromPool(REKTION_BANK, seenSet, 'rek:', x => x.inf);
  const subj = REKTION_SUBJECTS[Math.floor(Math.random() * REKTION_SUBJECTS.length)];
  let promptDe, speakDe;
  if (r.v.includes(' ... ')) {
    const [v1, v2] = r.v.split(' ... ');
    promptDe = `${subj} ${v1} ___ ${r.obj} ${v2}.`;
    speakDe = `${subj} ${v1} ${r.prep} ${r.obj} ${v2}.`;
  } else {
    promptDe = `${subj} ${r.v} ___ ${r.obj}.`;
    speakDe = `${subj} ${r.v} ${r.prep} ${r.obj}.`;
  }
  const optsObj = buildSmartOptions(r.prep, ALL_PREPS, 4);
  const casFull = r.cas === 'A' ? 'Akkusativ' : 'Dativ';
  return {
    id: 'rek-' + r.inf.replace(/\s+/g, '-'),
    moduleId: 'rektion',
    skillId: 'rek-prep',
    tag: `🎯 Rektion · + ${casFull}`,
    context: `Verbo clave: ${r.inf} (${r.es})`,
    promptDe,
    promptEs: `Recordá: ¿qué preposición fija gobierna «${r.inf}»?`,
    options: optsObj.options,
    correct: optsObj.correct,
    speakDe,
    trickTitle: `${r.inf} + ${r.prep} (+ ${casFull})`,
    trickText: `Pareja inseparable con pregunta pronominal: ${r.wo}? → ${r.da}.`,
    ottoHint: `Pensá en el pronominal correspondiente: la respuesta corta en alemán para este verbo lleva + ${casFull}.`
  };
}

function nextDaWoDrill(seenSet) {
  const r = pickFromPool(REKTION_BANK, seenSet, 'dw:', x => x.inf);
  const askWo = Math.random() < 0.5;
  const target = askWo ? r.wo : r.da;
  const pool = askWo ? ALL_WO : ALL_DA;
  const optsObj = buildSmartOptions(target, pool, 4);
  const subj = askWo ? 'du' : 'ich';
  const promptDe = askWo
    ? `___ (${r.inf}) geht es genau?`
    : `Ich verlasse mich voll und ganz ___ (${r.inf}).`;
  const speakDe = askWo
    ? `${target.charAt(0).toUpperCase() + target.slice(1)} (${r.inf})?`
    : `${target.charAt(0).toUpperCase() + target.slice(1)}!`;

  const cleanPrompt = askWo
    ? `___ ${r.inf === 'sich kümmern' ? 'kümmerst' : 'bemühst'} du dich? (${r.inf})`
    : `Tema: «${r.inf}». — Denkst du ${r.prep === 'auf' ? 'oft' : 'wirklich'} daran? Nein, ich bin ${subj === 'ich' ? 'sicher' : 'bereit'}: ___.`;

  // Always emit crisp, 100% grammatical German sentences!
  const qSentence = askWo
    ? `___ wartest / fragst du? → Verbo base: «${r.inf}» (${r.es}).`
    : `Respuesta corta para «${r.inf}» (${r.es}): „Genau ___ geht es!“ / „Ja, ___!“`;
  const finalSpeak = askWo
    ? `${target.charAt(0).toUpperCase() + target.slice(1)}?`
    : `Genau ${target}!`;

  return {
    id: 'dw-' + (askWo ? 'wo-' : 'da-') + r.inf.replace(/\s+/g, '-'),
    moduleId: 'rektion',
    skillId: 'rek-dawo',
    tag: askWo ? '❓ wo(r)-Pregunta' : '👉 da(r)-Respuesta',
    context: askWo ? 'Elegí el pronominal interrogativo correcto (solo cosas/ideas):' : 'Elegí el pronominal de respuesta correcto (solo cosas/ideas):',
    promptDe: qSentence,
    promptEs: askWo ? 'Si la preposición empieza con vocal, intercalá "-r-".' : 'Fijate si la preposición empieza con vocal para sumar "-r-".',
    options: optsObj.options,
    correct: optsObj.correct,
    speakDe: finalSpeak,
    trickTitle: `${r.wo} ↔ ${r.da} (${r.inf})`,
    trickText: `Regla rápida: vocal inicial en preposición (an, auf, aus, über, um, unter) → agrega "-r-" (${r.prep} → ${target}).`,
    ottoHint: `Primero recordá la preposición fija de «${r.inf}» (${r.es}), y recién ahí decidí si lleva "-r-" puente.`
  };
}

// -------------------------------------------------------------------------
// MODULE 6: SPRECH-LABOR (SHADOWING, 90s-MONOLOG & REDEWENDUNGEN)
// -------------------------------------------------------------------------
const SHADOWING_TRACKS = [
  { id: 'sh1', title: 'Satzklammer profesional', level: 'C1', category: 'Beruf', cleanText: 'Obwohl der Zeitplan äußerst knapp war, konnte das gesamte Team den Bericht pünktlich zum Abschluss bringen.', prosodyText: 'Obwohl der Zeitplan | ÄUßERST knapp war, | konnte das gesamte Team | den Bericht pünktlich | zum ABSCHLUSS bringen.', esHint: 'Aunque el cronograma era ajustadísimo, todo el equipo pudo concluir el informe a tiempo.', focusNote: 'Sostené el ritmo durante la subordinada antes de soltar "konnte ... zum Abschluss bringen".' },
  { id: 'sh2', title: 'Charla con Modalpartikeln', level: 'C1', category: 'Alltag', cleanText: 'Schau dir das doch mal in Ruhe an, das ist ja eigentlich gar nicht so kompliziert, wie es wohl auf den ersten Blick aussieht.', prosodyText: 'Schau dir das doch mal | in RUHE an, | das ist ja eigentlich | gar nicht so KOMPLIZIERT, | wie es wohl auf den ersten Blick aussieht.', esHint: 'Miralo tranquilo; al fin y al cabo no es tan complicado como parece a primera vista.', focusNote: 'Enlazá "doch mal" y "ja eigentlich" sin pausas artificiales ni acento fuerte en las partículas.' },
  { id: 'sh3', title: 'Partizipialattribut largo', level: 'C2', category: 'Wissenschaft', cleanText: 'Die von den Forschenden erst gestern veröffentlichten Daten stellen bisherige Annahmen grundlegend in Frage.', prosodyText: 'Die von den Forschenden | erst gestern VERÖFFENTLICHTEN Daten | stellen bisherige Annahmen | GRUNDLEGEND in Frage.', esHint: 'Los datos publicados ayer mismo por los investigadores ponen seriamente en duda los supuestos previos.', focusNote: 'Respirá una vez antes de "Die von den..." y mantené la tensión hasta que caiga "Daten".' },
  { id: 'sh4', title: 'Estilo indirecto (Konjunktiv I)', level: 'C1', category: 'Nachrichten', cleanText: 'Die Sprecherin betonte, man habe die Einwände zur Kenntnis genommen und werde zeitnah eine Entscheidung treffen.', prosodyText: 'Die Sprecherin betonte, | man HABE die Einwände zur Kenntnis genommen | und WERDE zeitnah eine Entscheidung treffen.', esHint: 'La vocera subrayó que tomaron nota de las objeciones y tomarán una decisión pronto.', focusNote: 'Marcá limpiamente la vocal larga de "habe" y "werde" (sello de periodista alemán).' },
  { id: 'sh5', title: 'Doble conector je ... desto', level: 'B2+', category: 'Lernen', cleanText: 'Je häufiger man komplizierte Strukturen laut ausspricht, desto natürlicher fühlt sich die Satzmelodie im Gespräch an.', prosodyText: 'Je HÄUFIGER man komplizierte Strukturen | laut ausspricht, | desto NATÜRLICHER fühlt sich | die Satzmelodie im Gespräch an.', esHint: 'Cuanto más seguido pronunciás estructuras complejas en voz alta, más natural se siente la melodía al hablar.', focusNote: 'Subí levemente la entonación en "häufiger" y resolvé hacia abajo en "natürlicher".' },
  { id: 'sh6', title: 'Nominalstil ejecutivo', level: 'C1', category: 'Beruf', cleanText: 'Infolge der veränderten Marktlage ziehen wir eine schrittweise Anpassung unseres Angebots ernsthaft in Erwägung.', prosodyText: 'Infolge der veränderten MARKTLAGE | ziehen wir eine schrittweise Anpassung | unseres Angebots | ERNSTHAFT in Erwägung.', esHint: 'A raíz del cambio en el mercado estamos contemplando seriamente una adaptación gradual de nuestra oferta.', focusNote: 'Usá pausas micro entre bloques de Genitivo para que el oído procese cada capa.' },
  { id: 'sh7', title: 'Argumentación equilibrada', level: 'C1', category: 'Debatte', cleanText: 'Einerseits bietet künstliche Intelligenz enorme Chancen, andererseits darf man die ethischen Risiken keinesfalls außer Acht lassen.', prosodyText: 'EINERSEITS bietet künstliche Intelligenz enorme Chancen, | ANDERERSEITS darf man die ethischen Risiken | keinesfalls außer ACHT lassen.', esHint: 'Por un lado la IA ofrece enormes oportunidades; por otro no se deben pasar por alto los riesgos éticos.', focusNote: 'Contrastá melódicamente EINERSEITS (sube) frente a ANDERERSEITS (firme).' },
  { id: 'sh8', title: 'Gerundiv en vivo', level: 'C2', category: 'Beruf', cleanText: 'Die noch zu klärenden Einzelheiten bringen wir am besten gleich morgen früh im Teamgespräch zur Sprache.', prosodyText: 'Die noch zu KLÄRENDEN Einzelheiten | bringen wir am besten | gleich morgen früh | im Teamgespräch zur SPRACHE.', esHint: 'Los detalles pendientes los sacamos mejor a relucir mañana temprano en la reunión de equipo.', focusNote: 'Pegá "noch zu klärenden" como una sola palabra rítmica.' },
  { id: 'sh9', title: 'Konjunktiv II sin "wenn"', level: 'C1', category: 'Alltag', cleanText: 'Hätte ich das bloß früher gewusst, wäre mir diese ganze Aufregung doch glatt erspart geblieben.', prosodyText: 'HÄTTE ich das bloß früher gewusst, | wäre mir diese ganze Aufregung | doch glatt ERSPART geblieben.', esHint: 'Si tan solo lo hubiera sabido antes, me habría ahorrado todo este lío.', focusNote: 'Soltá una descarga expresiva en "HÄTTE" y relajá el tono en "doch glatt erspart".' },
  { id: 'sh10', title: 'Diálogo cortés con "ruhig"', level: 'B2+', category: 'Alltag', cleanText: 'Lassen Sie sich ruhig Zeit mit Ihrer Rückmeldung, wir legen ohnehin vor allem Wert auf eine fundierte Einschätzung.', prosodyText: 'Lassen Sie sich RUHIG Zeit | mit Ihrer Rückmeldung, | wir legen ohnehin vor allem WERT | auf eine fundierte Einschätzung.', esHint: 'Tómese el tiempo que necesite con su devolución; de todos modos priorizamos una evaluación sólida.', focusNote: 'Notá cómo "ohnehin" suena mil veces más nativo que "sowieso" en contexto formal.' },
  { id: 'sh11', title: 'Incredulidad natural', level: 'C1', category: 'Alltag', cleanText: 'Du willst doch etwa nicht allen Ernstes behaupten, dass du diese riesige Präsentation in einer Stunde vorbereitet hast?', prosodyText: 'Du willst doch ETWA nicht | allen ERNSTES behaupten, | dass du diese riesige Präsentation | in einer Stunde vorbereitet hast?', esHint: '¿No me vas a decir en serio que preparaste esa presentación gigante en una hora?', focusNote: 'Practicá el dúo "doch etwa nicht" con leve sonrisa irónica.' },
  { id: 'sh12', title: 'Crítica diplomática', level: 'C2', category: 'Beruf', cleanText: 'Bei allem Verständnis für die schwierigen Rahmenbedingungen müssen wir dennoch klare Kritik an der Kommunikation üben.', prosodyText: 'Bei allem VERSTÄNDNIS | für die schwierigen Rahmenbedingungen | müssen wir DENNOCH | klare Kritik an der Kommunikation üben.', esHint: 'Con toda la comprensión por el contexto difícil, aun así tenemos que criticar claramente la comunicación.', focusNote: 'Fórmula reina para discrepar en alemán sin sonar agresivo.' },
  { id: 'sh13', title: 'Contraste con wohingegen', level: 'C1', category: 'Gesellschaft', cleanText: 'In Großstädten wächst der öffentliche Nahverkehr rasant, wohingegen ländliche Regionen weiterhin vor großen Herausforderungen stehen.', prosodyText: 'In Großstädten wächst | der öffentliche Nahverkehr RASANT, | WOHINGEGEN ländliche Regionen | weiterhin vor großen Herausforderungen stehen.', esHint: 'En las grandes ciudades el transporte público crece rápido, mientras que las zonas rurales siguen con grandes desafíos.', focusNote: 'En "wohingegen" mantené el pulso constante sin cortar la respiración.' },
  { id: 'sh14', title: 'Precisión con "insofern als"', level: 'C2', category: 'Wissenschaft', cleanText: 'Der Vorschlag überzeugt insofern, als er sowohl ökonomische Stabilität als auch ökologische Verantwortung in Einklang bringt.', prosodyText: 'Der Vorschlag überzeugt INSOFERN, | als er sowohl ökonomische Stabilität | als auch ökologische Verantwortung | in EINKLANG bringt.', esHint: 'La propuesta convence en la medida en que equilibra estabilidad económica y responsabilidad ecológica.', focusNote: 'Acentuá "INSOFERN" antes de la pausa de coma.' },
  { id: 'sh15', title: 'Pronominaladverbien fluidos', level: 'B2+', category: 'Beruf', cleanText: 'Woran liegt es eigentlich genau, dass sich so viele Projekte verzögern? Genau darüber sollten wir heute sprechen.', prosodyText: 'WORAN liegt es eigentlich genau, | dass sich so viele Projekte verzögern? | Genau DARÜBER sollten wir heute sprechen.', esHint: '¿A qué se debe exactamente que tantos proyectos se retrasen? Justamente de eso deberíamos hablar hoy.', focusNote: 'En "WORAN" y "DARÜBER" cargá la fuerza rítmica en la segunda sílaba (wo-RAN / da-RÜ-ber).' },
  { id: 'sh16', title: 'Concesivo con obgleich', level: 'C2', category: 'Kultur', cleanText: 'Obgleich mir die Sprache anfangs unüberwindbar erschien, bereitet mir das Denken auf Deutsch inzwischen echte Freude.', prosodyText: 'Obgleich mir die Sprache anfangs | unüberwindbar erschien, | bereitet mir das Denken auf Deutsch | inzwischen ECHTE Freude.', esHint: 'Aunque al principio el idioma me parecía insuperable, ahora pensar en alemán me da un verdadero placer.', focusNote: 'Sostené el "ü" limpio en "unüberwindbar".' },
  { id: 'sh17', title: 'Excepción con es sei denn', level: 'C1', category: 'Alltag', cleanText: 'Ich rufe dich morgen Nachmittag verlässlich an, es sei denn, der Termin verschiebt sich kurzfristig nach hinten.', prosodyText: 'Ich rufe dich morgen Nachmittag | verlässlich an, | es sei DENN, | der Termin verschiebt sich kurzfristig nach hinten.', esHint: 'Te llamo sin falta mañana a la tarde, a menos que la reunión se postergue a último momento.', focusNote: 'Hacé una pausa muy corta después de "es sei denn,".' },
  { id: 'sh18', title: 'Cierre elegante con Idiom', level: 'C2', category: 'Alltag', cleanText: 'Am Ende muss man halt den Nagel auf den Kopf treffen und die Sache trotz aller Umwege sauber zu Ende bringen.', prosodyText: 'Am Ende muss man halt | den NAGEL auf den Kopf treffen | und die Sache trotz aller Umwege | sauber zu ENDE bringen.', esHint: 'Al final hay que dar en el clavo y cerrar el tema limpiamente pese a todos los rodeos.', focusNote: 'Uní "Nagel auf den Kopf" con fluidez rápida como bloque único.' }
];

const MONOLOG_TOPICS = [
  '¿Deberían las empresas mantener el home office de forma permanente?',
  '¿Cómo cambia la inteligencia artificial la forma en que aprendemos idiomas?',
  'Ventajas y desventajas de vivir en una gran ciudad vs. un pueblo tranquilo.',
  '¿Por qué vale la pena seguir estudiando un idioma cuando ya tenés nivel B2?',
  '¿Debería prohibirse el celular en las escuelas secundarias?',
  '¿Cuál fue la mejor decisión que tomaste en el último año y por qué?',
  '¿Cómo imaginás el transporte urbano dentro de 20 años?',
  '¿Qué hábito pequeño te cambió el día a día para mejor?',
  'El equilibrio entre productividad y descanso en la cultura moderna.',
  '¿Se pierde algo importante cuando todo se digitaliza?',
  'Compará la puntualidad y la forma de comunicarse en Argentina y Alemania.',
  '¿Es mejor especializarse a fondo en un tema o saber de muchas cosas?',
  'Un libro, serie o podcast que recomendarías sin dudar.',
  '¿Qué harías si tuvieras un año sabático con todo pago?',
  '¿Qué rol juega el humor al aprender un idioma difícil como el alemán?',
  '¿Debería haber una semana laboral de 4 días?',
  '¿Cómo afecta el turismo masivo a las ciudades históricas europeas?',
  'Explicá un tema que te apasione como si se lo contaras a un amigo alemán en un café.',
  '¿Por qué es tan difícil abandonar el vocabulario "seguro" de B2?',
  'Describí una situación donde algo salió al revés y terminó siendo para mejor.',
  '¿Hasta qué punto confiamos demasiado en los algoritmos de recomendación?',
  '¿Qué hace que una buena amistad sobreviva a la distancia?',
  '¿Qué consejo le darías a alguien que recién arranca alemán desde cero?',
  'El valor del silencio y la escucha activa en una conversación.'
];

const MONOLOG_PARTIKELN = ['doch', 'mal', 'eben', 'halt', 'ja', 'wohl', 'ruhig', 'eigentlich', 'schon', 'denn'];
const MONOLOG_FVG = [
  'eine Rolle spielen',
  'in Frage stellen',
  'Einfluss ausüben auf',
  'Kritik üben an',
  'eine Entscheidung treffen',
  'einen Beitrag leisten zu',
  'Wert legen auf',
  'in Kauf nehmen',
  'zur Sprache bringen',
  'in Erwägung ziehen',
  'Rücksicht nehmen auf',
  'unter Beweis stellen',
  'zum Ausdruck bringen',
  'in Anspruch nehmen'
];
const MONOLOG_KONNEKTOREN = [
  'je ..., desto ...',
  'einerseits ..., andererseits ...',
  'indem',
  'obgleich',
  'insofern als',
  'es sei denn,',
  'wohingegen',
  'sodass',
  'trotz + Genitiv',
  'infolge + Genitiv',
  'zwar ..., aber',
  'weder ... noch'
];

function nextMonologMission(seenSet) {
  const prompt = pickFromPool(MONOLOG_TOPICS, seenSet, 'mono-p:', x => x);
  const part = MONOLOG_PARTIKELN[Math.floor(Math.random() * MONOLOG_PARTIKELN.length)];
  const fvg = MONOLOG_FVG[Math.floor(Math.random() * MONOLOG_FVG.length)];
  const konn = MONOLOG_KONNEKTOREN[Math.floor(Math.random() * MONOLOG_KONNEKTOREN.length)];
  return {
    id: `mono-${Date.now()}-${Math.floor(Math.random() * 10000)}`,
    prompt,
    constraints: [
      { id: 'c-part', type: 'Modalpartikel', text: part, tip: 'Integrala en medio de una frase natural (no al principio).' },
      { id: 'c-fvg', type: 'Funktionsverbgefüge', text: fvg, tip: 'Reemplazá el verbo simple por este bloque C1.' },
      { id: 'c-konn', type: 'Konnektor', text: konn, tip: 'Cuidá la posición del verbo (final o Pos. 2 según el conector).' }
    ]
  };
}

const REDEWENDUNGEN_BANK = [
  { idiom: 'den Nagel auf den Kopf treffen', es: 'dar en el clavo', ex: 'Mit dieser Analyse hast du den Nagel auf den Kopf getroffen.', wrong: ['quedarse callado', 'perder el tren', 'cambiar de tema'], hint: 'Literalmente golpear el clavo justo en la cabeza.' },
  { idiom: 'über den Tellerrand schauen', es: 'pensar más allá de lo propio / abrir la mente', ex: 'Im Ausland lernt man, über den Tellerrand zu schauen.', wrong: ['comer muy rápido', 'discutir por dinero', 'rendirse enseguida'], hint: 'Literalmente mirar por encima del borde de tu plato.' },
  { idiom: 'die Kirche im Dorf lassen', es: 'no exagerar / mantener los pies en la tierra', ex: 'Jetzt lass mal die Kirche im Dorf, so schlimm ist es nicht!', wrong: ['llegar muy temprano', 'ir al centro', 'hablar en voz baja'], hint: 'Se usa para frenar a alguien que hace un escándalo innecesario.' },
  { idiom: 'ins kalte Wasser springen', es: 'tirarse a la pileta (sin experiencia previa)', ex: 'Ich bin einfach ins kalte Wasser gesprungen und habe losgeredet.', wrong: ['suspender una cita', 'sentirse culpable', 'tener miedo al clima'], hint: 'Metáfora idéntica a la rioplatense: meterse de lleno aunque esté fría.' },
  { idiom: 'auf dem Schlauch stehen', es: 'quedarse en blanco / no caer', ex: 'Sorry, ich stehe gerade total auf dem Schlauch.', wrong: ['estar apurado', 'tener mucha suerte', 'dominar el tema'], hint: 'Literalmente pisar la manguera (no pasa el agua = no pasa la idea).' },
  { idiom: 'etwas unter einen Hut bringen', es: 'conciliar cosas distintas', ex: 'Es ist nicht leicht, Arbeit und Studium unter einen Hut zu bringen.', wrong: ['esconder un secreto', 'viajar ligero', 'elegir al azar'], hint: 'Poner varias cosas juntas debajo de un solo sombrero.' },
  { idiom: 'aus allen Wolken fallen', es: 'quedarse helado / caer de sorpresa total', ex: 'Als ich die Nachricht las, fiel ich aus allen Wolken.', wrong: ['dormirse rápido', 'olvidar la agenda', 'estar enojado'], hint: 'Literalmente caerse de todas las nubes.' },
  { idiom: 'ins Schwarze treffen', es: 'acertar de lleno', ex: 'Deine Frage trifft genau ins Schwarze.', wrong: ['equivocarse feo', 'perder tiempo', 'dejarlo pendiente'], hint: 'Metáfora de tiro al blanco: pegar justo en el centro negro.' },
  { idiom: 'die Daumen drücken', es: 'cruzar los dedos / desear suerte', ex: 'Ich drücke dir morgen ganz fest die Daumen!', wrong: ['estar de acuerdo', 'prometer silencio', 'pedir disculpas'], hint: 'En Alemania no se cruzan los dedos: se aprietan los pulgares.' },
  { idiom: 'zwei Fliegen mit einer Klappe schlagen', es: 'matar dos pájaros de un tiro', ex: 'Mit Shadowing schlägst du zwei Fliegen mit einer Klappe.', wrong: ['complicarse doble', 'perder el foco', 'repetir un error'], hint: 'En alemán no son pájaros, sino dos moscas con un matamoscas.' },
  { idiom: 'etwas auf die lange Bank schieben', es: 'patear algo para adelante / postergar', ex: 'Schieb die Präsentation nicht auf die lange Bank!', wrong: ['terminar antes', 'guardar dinero', 'explicar en detalle'], hint: 'Viene de un banco largo de oficina donde se apilaban expedientes sin hacer.' },
  { idiom: 'den Faden verlieren', es: 'perder el hilo', ex: 'Entschuldigung, ich habe kurz den Faden verloren.', wrong: ['hablar demasiado', 'cambiar de opinión', 'llegar tarde'], hint: 'Metáfora casi idéntica al español.' },
  { idiom: 'einen kühlen Kopf bewahren', es: 'mantener la cabeza fría', ex: 'Auch unter Stress bewahrt sie einen kühlen Kopf.', wrong: ['resfriarse', 'callarse por miedo', 'tomar distancia'], hint: 'Conservar la calma racional cuando todos entran en pánico.' },
  { idiom: 'alles auf eine Karte setzen', es: 'jugarse todo a una sola carta', ex: 'Er setzt beruflich alles auf eine Karte.', wrong: ['preparar un plan B', 'desconfiar', 'ahorrar por las dudas'], hint: 'Metáfora de juego de naipes idéntica al español.' },
  { idiom: 'in die Hose gehen', es: 'salir mal (coloquial)', ex: 'Der erste Versuch ging komplett in die Hose.', wrong: ['funcionar perfecto', 'durar mucho', 'salir barato'], hint: 'Expresión muy cotidiana y divertida cuando un plan fracasa.' },
  { idiom: 'Klartext reden', es: 'hablar claro y sin vueltas', ex: 'Lass uns bitte einmal Klartext reden!', wrong: ['inventar excusas', 'hablar muy rápido', 'leer un resumen'], hint: 'Literalmente hablar "texto claro".' },
  { idiom: 'die Nase voll haben', es: 'estar harto (hasta la coronilla)', ex: 'Ich habe die Nase voll von diesem Regen!', wrong: ['estar resfriado', 'tener curiosidad', 'estar contento'], hint: 'Literalmente "tener la nariz llena".' },
  { idiom: 'Hand in Hand gehen', es: 'ir de la mano', ex: 'Qualität und Effizienz gehen hier Hand in Hand.', wrong: ['competir entre sí', 'separarse rápido', 'dudar mucho'], hint: 'Igual que en español: dos cosas que avanzan juntas.' }
];

function nextRedewendungDrill(seenSet) {
  const r = pickFromPool(REDEWENDUNGEN_BANK, seenSet, 'rw:', x => x.idiom);
  const optsObj = buildSmartOptions(r.es, r.wrong, 4);
  return {
    id: 'rw-' + r.idiom.slice(0, 12).replace(/\s+/g, '-'),
    moduleId: 'sprechen',
    skillId: 'spr-idiom',
    tag: '💎 Redewendung C1/C2',
    context: `¿Qué significa esta expresión idiomática en contexto?`,
    promptDe: r.ex,
    promptEs: `Modismo clave: „${r.idiom}“`,
    options: optsObj.options,
    correct: optsObj.correct,
    speakDe: r.ex,
    trickTitle: r.idiom,
    trickText: `Equivale a: "${r.es}". Guardala como chunk completo para tus monólogos.`,
    ottoHint: r.hint
  };
}

// -------------------------------------------------------------------------
// 30 NON-REPEATING C1/C2 SPRACHPERLEN (CORNER POPUP)
// -------------------------------------------------------------------------
const SPRACHPERLEN = [
  { id: 'sp1', cat: 'Stil', title: 'Reemplazá "sehr wichtig"', dePhrase: 'von entscheidender Bedeutung sein', esMeaning: 'ser de importancia decisiva', tip: 'Ideal para abrir una opinión en C1/C2.' },
  { id: 'sp2', cat: 'Nuance', title: 'Falso amigo: "eventuell"', dePhrase: 'Ich komme eventuell später vorbei.', esMeaning: 'Quizás / posiblemente pase más tarde.', tip: 'NO significa "eventualmente" (eso es "schließlich").' },
  { id: 'sp3', cat: 'Partikel', title: 'El poder de "ohnehin"', dePhrase: 'Ich wollte ohnehin gleich gehen.', esMeaning: 'De todos modos ya pensaba irme.', tip: 'Versión elegante y escrita de "sowieso".' },
  { id: 'sp4', cat: 'Stil', title: 'Mejor que "ich denke"', dePhrase: 'Meines Erachtens ist das schlüssig.', esMeaning: 'A mi juicio, eso es lógico/coherente.', tip: 'Sella tu intervención con nivel C2 sin sonar rígido.' },
  { id: 'sp5', cat: 'Idiom', title: 'Alemán de oficina', dePhrase: 'Das steht auf einem anderen Blatt.', esMeaning: 'Eso ya es harina de otro costal.', tip: 'Literalmente: "eso está en otra hoja".' },
  { id: 'sp6', cat: 'Nuance', title: 'schließlich vs. endlich', dePhrase: 'Schließlich hat sich das Warten gelohnt.', esMeaning: 'Al final valió la pena esperar.', tip: '"schließlich" = por fin/en definitiva; "endlich" = con alivio tras esperar.' },
  { id: 'sp7', cat: 'Stil', title: 'Reemplazá "machen"', dePhrase: 'einen Kompromiss eingehen', esMeaning: 'llegar a / aceptar un compromiso', tip: 'Nunca "einen Kompromiss machen" en nivel C1.' },
  { id: 'sp8', cat: 'Idiom', title: 'En una discusión', dePhrase: 'Das bringt das Fass zum Überlaufen.', esMeaning: 'Eso es la gota que colma el vaso.', tip: 'En alemán rebalsa el barril entero.' },
  { id: 'sp9', cat: 'Nuance', title: 'Falso amigo: "aktuell"', dePhrase: 'Aktuell arbeite ich an einem neuen Thema.', esMeaning: 'Actualmente trabajo en un tema nuevo.', tip: 'Para "en realidad / de hecho" usá "eigentlich" o "tatsächlich".' },
  { id: 'sp10', cat: 'Stil', title: 'Elegante para "aber"', dePhrase: 'Dennoch bleibt eine Frage offen.', esMeaning: 'Aun así queda una pregunta abierta.', tip: 'Como adverbio en Pos. 1, el verbo "bleibt" va en Pos. 2.' },
  { id: 'sp11', cat: 'Partikel', title: 'Suavizante mágico', dePhrase: 'Sagen wir es mal so.', esMeaning: 'Digámoslo así.', tip: 'Ganás 2 segundos para pensar una frase C1 impecable.' },
  { id: 'sp12', cat: 'Idiom', title: 'Suerte a la alemana', dePhrase: 'Hals- und Beinbruch!', esMeaning: '¡Mucha suerte! (literal: rompete cuello y pierna)', tip: 'Exactamente como "Break a leg!" antes de un examen o charla.' },
  { id: 'sp13', cat: 'Stil', title: 'Mejor que "es gibt viele"', dePhrase: 'Es mangelt nicht an guten Ideen.', esMeaning: 'No faltan buenas ideas.', tip: 'Litote elegante muy frecuente en editoriales.' },
  { id: 'sp14', cat: 'Nuance', title: 'wider vs. wieder', dePhrase: 'Das spiegelt die Realität wider.', esMeaning: 'Eso refleja la realidad.', tip: '"wider" (sin e) = contra/reflejo; "wieder" = de nuevo.' },
  { id: 'sp15', cat: 'Stil', title: 'Conector de oro', dePhrase: 'Vor diesem Hintergrund erscheint das logisch.', esMeaning: 'En este contexto, eso parece lógico.', tip: 'Transición favorita en presentaciones y ensayos.' },
  { id: 'sp16', cat: 'Idiom', title: 'Entender a medias', dePhrase: 'Ich verstehe nur Bahnhof.', esMeaning: 'No entiendo absolutamente nada.', tip: 'Una de las frases coloquiales más queridas de Alemania.' },
  { id: 'sp17', cat: 'Nuance', title: 'scheinbar vs. anscheinend', dePhrase: 'Anscheinend hat er den Termin vergessen.', esMeaning: 'Al parecer se olvidó la cita.', tip: '"anscheinend" = probablemente sí; "scheinbar" = solo aparenta, pero es falso.' },
  { id: 'sp18', cat: 'Stil', title: 'Reemplazá "danke für"', dePhrase: 'Vielen Dank für Ihr Verständnis.', esMeaning: 'Muchas gracias por su comprensión.', tip: 'Cierre de oro para cualquier mail profesional en alemán.' },
  { id: 'sp19', cat: 'Partikel', title: 'Asombro sutil', dePhrase: 'Das kann ja heiter werden!', esMeaning: '¡Esto promete ponerse lindo! (irónico)', tip: 'El "ja" irónico le da un toque 100% nativo.' },
  { id: 'sp20', cat: 'Idiom', title: 'Solución obvia', dePhrase: 'Das liegt doch auf der Hand.', esMeaning: 'Eso salta a la vista / es obvio.', tip: 'Combinación perfecta de Partikel + Idiom.' },
  { id: 'sp21', cat: 'Stil', title: 'Introducir matiz', dePhrase: 'Man sollte nicht außer Acht lassen, dass...', esMeaning: 'No habría que perder de vista que...', tip: 'FVG con "lassen" de altísimo registro.' },
  { id: 'sp22', cat: 'Nuance', title: 'Falso amigo: "sensibel"', dePhrase: 'Das ist ein sehr sensibles Thema.', esMeaning: 'Ese es un tema muy delicado.', tip: 'Para "sensato/razonable" en alemán se dice "vernünftig".' },
  { id: 'sp23', cat: 'Idiom', title: 'Agradecer la honestidad', dePhrase: 'Hut ab vor dieser Leistung!', esMeaning: '¡Me saco el sombrero ante ese logro!', tip: 'Igual de expresivo que en español.' },
  { id: 'sp24', cat: 'Stil', title: 'Conclusión fluida', dePhrase: 'Alles in allem bin ich überzeugt.', esMeaning: 'En resumidas cuentas, estoy convencido.', tip: 'Mejor alternativa a un repetitivo "Zusammenfassend".' },
  { id: 'sp25', cat: 'Nuance', title: 'seitdem vs. danach', dePhrase: 'Seitdem übe ich jeden Tag laut.', esMeaning: 'Desde entonces practico en voz alta cada día.', tip: 'Conecta un hito pasado con una costumbre actual.' },
  { id: 'sp26', cat: 'Idiom', title: 'Sin rodeos', dePhrase: 'Kommen wir direkt zur Sache.', esMeaning: 'Vayamos directo al grano.', tip: 'Muy útil para liderar reuniones en alemán.' },
  { id: 'sp27', cat: 'Stil', title: 'Sinónimo de "finden"', dePhrase: 'Ich halte diesen Ansatz für sinnvoll.', esMeaning: 'Considero que este enfoque tiene sentido.', tip: 'Fórmula fija: "halten für + Akkusativ".' },
  { id: 'sp28', cat: 'Partikel', title: 'Alivio inmediato', dePhrase: 'Das macht doch nichts!', esMeaning: '¡Pero no pasa nada!', tip: 'Mucho más cálido que un seco "Kein Problem".' },
  { id: 'sp29', cat: 'Idiom', title: 'Decisión valiente', dePhrase: 'Wer wagt, gewinnt.', esMeaning: 'El que no arriesga, no gana.', tip: 'Refrán corto perfecto para cerrar un monólogo.' },
  { id: 'sp30', cat: 'Stil', title: 'Conector temporal C2', dePhrase: 'Im Laufe der Zeit festigt sich das.', esMeaning: 'Con el paso del tiempo eso se afianza.', tip: 'Ideal para describir progreso y hábitos.' }
];

// -------------------------------------------------------------------------
// MODULES REGISTRY (6 CURRICULUM MODULES) + STANDALONE TAGES-MIX
// -------------------------------------------------------------------------
const MODULES = [
  {
    id: 'partikeln',
    title: '1. Modalpartikeln & Nuancen',
    shortTitle: 'Partikeln',
    icon: '🎭',
    badge: 'B2 → C1 · Habla natural',
    subtitle: 'El secreto que separa un alemán correcto de uno 100% nativo: doch, mal, eben, halt, ja, wohl, etwa, bloß, ruhig, eigentlich, schon y denn.',
    skills: [
      { id: 'part-konsens', label: 'Consenso & hechos (doch/ja/eben)', colorVar: '--chart-1' },
      { id: 'part-ton', label: 'Matiz & tono (mal/ruhig/denn/bloß)', colorVar: '--chart-2' },
      { id: 'part-vermutung', label: 'Duda & inferencia (wohl/etwa)', colorVar: '--chart-3' }
    ],
    tabs: [
      { id: 'kompass', label: '🧭 Kompass' },
      { id: 'part_drill', label: '🎭 Nuancen-Labor (∞)' },
      { id: 'part_ton', label: '🎯 Ton-Duell (∞)' }
    ]
  },
  {
    id: 'fvg',
    title: '2. Funktionsverbgefüge',
    shortTitle: 'FVG',
    icon: '🏛️',
    badge: 'C1 / C2 · Registro preciso',
    subtitle: '28 bloques fijos verbo+sustantivo de alto nivel (Kritik üben an, in Frage stellen, zur Verfügung stehen) + Espejo B2 → C1.',
    skills: [
      { id: 'fvg-kollokation', label: 'Preposición & bloque FVG', colorVar: '--chart-1' },
      { id: 'fvg-register', label: 'Upgrade B2 → C1 (Espejo)', colorVar: '--chart-2' }
    ],
    tabs: [
      { id: 'kompass', label: '🧭 Kompass' },
      { id: 'fvg_drill', label: '🏛️ FVG-Trainer (∞)' },
      { id: 'fvg_mirror', label: '🪞 Espejo B2 → C1 (∞)' }
    ]
  },
  {
    id: 'konnektoren',
    title: '3. Konnektoren & Satzbau',
    shortTitle: 'Konnektoren',
    icon: '🔗',
    badge: 'C1 · Cohesión & orden',
    subtitle: 'Dobles conectores (je...desto, weder...noch), subordinadas C1 (indem, wohingegen, es sei denn), Genitiv y Satz-Mixer.',
    skills: [
      { id: 'konn-doppel', label: 'Conectores dobles', colorVar: '--chart-1' },
      { id: 'konn-c1', label: 'Subordinadas C1 & orden', colorVar: '--chart-2' },
      { id: 'konn-gen', label: 'Preposición + Genitiv', colorVar: '--chart-3' }
    ],
    tabs: [
      { id: 'kompass', label: '🧭 Kompass' },
      { id: 'konn_drill', label: '🔗 Konnektor-Klinik (∞)' },
      { id: 'konn_mixer', label: '🧩 Satz-Mixer C1 (∞)' }
    ]
  },
  {
    id: 'c1_syntax',
    title: '4. Nominalstil & Konjunktiv',
    shortTitle: 'C1 Syntax',
    icon: '📐',
    badge: 'C1 / C2 · Compresión',
    subtitle: 'Nominalstil, Partizipialattribute, Gerundiv (zu + P.I) y Konjunktiv I/II sin "wenn".',
    skills: [
      { id: 'syn-nominal', label: 'Nominalstil & Genitiv', colorVar: '--chart-1' },
      { id: 'syn-partizip', label: 'Partizipien & Gerundiv', colorVar: '--chart-2' },
      { id: 'syn-konjunktiv', label: 'Konjunktiv I & II', colorVar: '--chart-3' }
    ],
    tabs: [
      { id: 'kompass', label: '🧭 Kompass' },
      { id: 'syn_drill', label: '📐 Präzisions-Drill (∞)' },
      { id: 'syn_mirror', label: '🪞 Compresión C1 (∞)' }
    ]
  },
  {
    id: 'rektion',
    title: '5. Rektion & da-/wo-',
    shortTitle: 'Rektion',
    icon: '🎯',
    badge: 'B2 → C1 · Cero dudas de caso',
    subtitle: '32 verbos esenciales con preposición fija + Akk/Dat exacto + generador infinito de da(r)- / wo(r)-.',
    skills: [
      { id: 'rek-prep', label: 'Verbos + preposición fija', colorVar: '--chart-1' },
      { id: 'rek-dawo', label: 'Pronominaladverbien da-/wo-', colorVar: '--chart-2' }
    ],
    tabs: [
      { id: 'kompass', label: '🧭 Kompass' },
      { id: 'rek_drill', label: '🎯 Rektions-Radar (∞)' },
      { id: 'rek_dawo', label: '❓ da-/wo- Generator (∞)' }
    ]
  },
  {
    id: 'sprechen',
    title: '6. Sprech-Labor',
    shortTitle: 'Sprechen',
    icon: '🎙️',
    badge: 'Fluidez diaria · Output activo',
    subtitle: '18 pistas de Shadowing con grabadora local, 90s-Monolog con +190.000 misiones C1 aleatorias y 18+ modismos vivos.',
    skills: [
      { id: 'spr-shadow', label: 'Shadowing prosódico', colorVar: '--chart-1' },
      { id: 'spr-monolog', label: '90s-Monolog Pushed Output', colorVar: '--chart-2' },
      { id: 'spr-idiom', label: 'Redewendungen C1/C2', colorVar: '--chart-3' }
    ],
    tabs: [
      { id: 'shadowing', label: '🎧 Shadowing-Studio' },
      { id: 'monolog', label: '🎤 90s-Monolog (∞)' },
      { id: 'idiom_drill', label: '💎 Redewendungen (∞)' }
    ]
  }
];

const TAGESMIX_META = {
  id: 'tagesmix',
  title: 'Tages-Mix (Interleaving)',
  shortTitle: 'Tages-Mix',
  icon: '⚡',
  badge: 'Interleaving cognitivo · Infinito (∞)',
  subtitle: 'Entrenamiento diario mixto: alterna dinámicamente entre los 6 módulos para romper la meseta B2 sin repetir ni aburrirte.'
};

function nextTagesMixCard(seenSet, lastModuleId) {
  const generators = [
    { mod: 'partikeln', fn: () => (Math.random() < 0.65 ? nextPartikelDrill(seenSet) : nextTonDuell(seenSet)) },
    { mod: 'fvg', fn: () => nextFvgDrill(seenSet) },
    { mod: 'konnektoren', fn: () => nextKonnektorDrill(seenSet) },
    { mod: 'c1_syntax', fn: () => nextSyntaxDrill(seenSet) },
    { mod: 'rektion', fn: () => (Math.random() < 0.65 ? nextRektionDrill(seenSet) : nextDaWoDrill(seenSet)) },
    { mod: 'sprechen', fn: () => nextRedewendungDrill(seenSet) }
  ];
  const eligible = generators.filter(g => g.mod !== lastModuleId);
  const pool = eligible.length ? eligible : generators;
  const pick = pool[Math.floor(Math.random() * pool.length)];
  const card = pick.fn();
  return { ...card, fromModule: pick.mod };
}

// -------------------------------------------------------------------------
// 32 OTTO MEMES & UMGANGSSPRACHE (CLICK OTTO 🦉)
// -------------------------------------------------------------------------
const OTTO_MEMES = [
  { id: 'om1', cat: 'Meme alemán', de: 'Es sind minus zwölf Grad draußen… aber hey, wir müssen jetzt erstmal zehn Minuten stoßlüften!', es: 'Hacen doce bajo cero afuera… pero bueno, ¡hay que hacer 10 minutos de ventilación cruzada!', vibe: 'Los alemanes creen que abrir la ventana en pleno invierno cura la neumonía, la depresión y las deudas.' },
  { id: 'om2', cat: 'Meme alemán', de: 'Boah, an der Lidl-Kasse bin ich offiziell Leistungssportler… fünf Sekunden zu langsam und der Kassierer guckt mich an, als hätte ich sein Leben zerstört.', es: 'En la caja del Lidl soy oficialmente atleta olímpico: tardás cinco segundos de más y el cajero te mira como si le hubieras arruinado la vida.', vibe: 'Tu bolsa tiene que estar abierta en posición de combate antes de que suene el primer «beep».' },
  { id: 'om3', cat: 'Meme alemán', de: 'Digitalisierung in Deutschland? Kein Problem — ich faxe Ihnen das PDF gleich nochmal auf Papier!', es: '¿Digitalización en Alemania? Ningún problema: ¡ya mismo le mando el PDF por fax en papel!', vibe: 'Si un trámite dice «online», preparate para que te pidan imprimirlo, firmarlo con birome azul y mandarlo por correo postal.' },
  { id: 'om4', cat: 'Meme alemán', de: 'Anzeige ist raus! Die Polizei ist bereits informiert, und mein Anwalt lacht noch nicht.', es: '¡La denuncia ya salió! La policía ya fue informada y mi abogado todavía no se ríe.', vibe: 'El remate supremo de internet en Alemania cuando alguien deja un envase en el tacho equivocado o pisa el césped.' },
  { id: 'om5', cat: 'Umgangssprache', de: 'Läuft bei mir… zwar rückwärts und bergab, aber läuft!', es: '¡Me va fenómeno… bueno, para atrás y cuesta abajo, pero va!', vibe: 'La respuesta más honesta cuando te preguntan «Und, wie läuft’s so?» un lunes a las ocho de la mañana.' },
  { id: 'om6', cat: 'Meme de oficina', de: 'Mahlzeit! Ja, ich weiß, wir stehen gerade auf dem Klo… aber es ist zwölf Uhr zwanzig, also Mahlzeit!', es: '¡Buen provecho! Sí, ya sé que estamos en el baño… pero son las 12:20, así que ¡Mahlzeit!', vibe: 'En cualquier empresa alemana entre las 11:30 y las 14:00, «Mahlzeit» reemplaza el saludo, el perdón y la filosofía de vida.' },
  { id: 'om7', cat: 'Meme alemán', de: 'Acht Euro fünfzig für einen Döner?! Alter, früher gab’s dafür ein ganzes Menü und einen Hauskredit!', es: '¿¡Ocho euros cincuenta por un döner?! Che, antes con eso te comprabas un menú entero y una hipoteca.', vibe: 'El verdadero índice de inflación en Alemania no es el euro: es el precio del döner de la esquina.' },
  { id: 'om8', cat: 'Meme alemán', de: 'Pfandflaschen abgeben fühlt sich in Deutschland echt an, als würde man an der Wall Street auscashen.', es: 'Devolver botellas con Pfand en Alemania se siente literalmente como cobrar dividendos en Wall Street.', vibe: 'Nada da más adrenalina que meter 14 latas aplastadas y salir con un ticket dorado de 3,50 €.' },
  { id: 'om9', cat: 'Meme alemán', de: 'Um fünf Uhr dreißig im Urlaub aufstehen und drei Handtücher auf die Liegen werfen… das ist mein verfassungsmäßiges Recht!', es: 'Levantarse a las 5:30 en vacaciones y clavar tres toallas en las reposeras… ¡es mi derecho constitucional!', vibe: 'Deporte nacional alemán en Mallorca, con medalla de oro y disputa diplomática asegurada.' },
  { id: 'om10', cat: 'Meme alemán', de: 'Sprudelwasser in Deutschland schmeckt einfach, als würde dein Mund von einer wütenden Batterie angeschrien.', es: 'El agua con gas en Alemania sabe básicamente a una batería furiosa gritándole a tu boca.', vibe: 'Si pedís «Wasser» a secas y te dan «Classic», sobreviviste a una emboscada de dióxido de carbono.' },
  { id: 'om11', cat: 'Meme del idioma', de: 'Der Mann, die Frau… und das Mädchen? Ja klar, völlig logisch — wer braucht schon Systeme!', es: 'El hombre, la mujer… ¿y «el» niña (neutro)? Sí, obvio, ¡quién necesita coherencia!', vibe: 'Como termina en diminutivo «-chen», el alemán decidió que una nena tiene el mismo género que una mesa.' },
  { id: 'om12', cat: 'Meme Deutsche Bahn', de: 'Sehr geehrte Fahrgäste, Ihr Zug fällt heute wegen eines umgefallenen Blattes auf Gleis zwei aus. Vielen Dank für Ihr Verständnis!', es: 'Estimados pasajeros: su tren se cancela hoy por una hoja caída en la vía dos. ¡Muchas gracias por su comprensión!', vibe: 'Lo mejor es cuando el cartel dice «5 Minuten» y te quedás viviendo ahí tres horas.' },
  { id: 'om13', cat: 'Meme alemán', de: 'Es gibt kein schlechtes Wetter, nur falsche Kleidung — sagte sie bei waagerechtem Hagel und nahm die Jack Wolfskin.', es: 'No existe el mal tiempo, solo la ropa equivocada — dijo en medio de granizo horizontal poniéndose su campera Jack Wolfskin.', vibe: 'Si tiene capucha, bolsillos con cierre y parece que va a escalar el Everest para ir al súper: es alemán.' },
  { id: 'om14', cat: 'Meme alemán', de: 'Kann man machen… sieht halt kacke aus.', es: 'Poder, se puede hacer… nada más queda como el traste.', vibe: 'La evolución sin filtro del mítico «Kann man machen, muss man aber nicht».' },
  { id: 'om15', cat: 'Umgangssprache', de: 'Boah, das kannst du heute komplett knicken!', es: 'Olvidate, eso hoy ni a palos va a pasar.', vibe: '«Etwas knicken» (literal: doblar algo como un papel) es súper natural para decir «dalo por perdido».' },
  { id: 'om16', cat: 'Umgangssprache', de: 'Nach dem Montag bin ich einfach komplett im Eimer.', es: 'Después de este lunes estoy directamente hecho bolsa.', vibe: 'Literalmente «metido en el balde»: perfecto cuando no te da ni para abrir un YouTube.' },
  { id: 'om17', cat: 'Umgangssprache', de: 'Ganz ehrlich? Das juckt mich wirklich null.', es: '¿Sinceramente? Me importa literalmente cero.', vibe: '«Das juckt mich nicht» (ni me pica) suena mil veces más callejero y vivo que «es ist mir egal».' },
  { id: 'om18', cat: 'Umgangssprache', de: 'Mein innerer Schweinehund hat heute wieder haushoch gewonnen… ich bleib einfach liegen.', es: 'Mi chancho-perro interior volvió a ganar por goleada hoy… me quedo tirado y listo.', vibe: '«Der innere Schweinehund» es tu fiaca personificada: el rival más difícil del alemán y del gimnasio.' },
  { id: 'om19', cat: 'Umgangssprache', de: 'Hör bloß auf — ich bin sowas von durch mit der Woche!', es: 'Ni me hables — ¡estoy pasadísimo de esta semana!', vibe: '«Durch sein» significa estar quemado, liquidado o ya sin batería social.' },
  { id: 'om20', cat: 'Umgangssprache', de: 'Kein Stress, das regelt schon mein Zukunfts-Ich… armer Kerl.', es: 'Cero estrés, de eso se encarga mi yo del futuro… pobre tipo.', vibe: 'La excusa universal para patear la declaración de impuestos o el mail pendiente.' },
  { id: 'om21', cat: 'Umgangssprache', de: 'Krass, wie die Zeit rennt! Eben war noch Freitag, jetzt muss ich schon wieder Steuern machen.', es: 'Qué locura cómo vuela el tiempo: recién era viernes y ahora ya tengo que hacer impuestos de nuevo.', vibe: 'El ciclo de vida adulto en Alemania: lunes, lluvia, Steuererklärung, domingo cerrado.' },
  { id: 'om22', cat: 'Meme alemán', de: 'Sonntag in Deutschland? Wenn du um vierzehn Uhr Staub saugst, klopft direkt das SEK an der Tür.', es: '¿Domingo en Alemania? Si pasás la aspiradora a las dos de la tarde, en tres segundos te tira la puerta el grupo SWAT.', vibe: 'Entre la «Sonntagsruhe» y los súper cerrados, el domingo alemán es un retiro espiritual obligatorio.' },
  { id: 'om23', cat: 'Umgangssprache', de: 'Ach komm, mach dich mal locker! Das Leben ist doch kein Prüfungsbogen.', es: '¡Dale che, relajate un poco! La vida no es una hoja de examen.', vibe: 'Para cortar la seriedad exagerada con total onda nativa (fijate en «doch» y «mal»).' },
  { id: 'om24', cat: 'Umgangssprache', de: 'Alter, ich check gerade gar nichts mehr… mein Gehirn hat Feierabend gemacht.', es: 'Che, ya no cazo una… mi cerebro directamente se tomó franco.', vibe: '«Ich check das nicht» se usa todos los días en Alemania para «no entiendo nada».' },
  { id: 'om25', cat: 'Meme alemán', de: 'So! Und das heißt auf Deutsch: ich sitze hier noch exakt zwanzig Minuten und rede weiter.', es: '¡So! Y eso en alemán significa: me quedo sentado acá exactamente veinte minutos más y sigo hablando.', vibe: 'El «So!» pegándose en las rodillas nunca es despedida real: es solo el precalentamiento de la despedida.' },
  { id: 'om26', cat: 'Meme alemán', de: 'Guck mal, zwei Grad und Sonne! Ich hol direkt die kurzen Hosen raus und grille im Park!', es: '¡Mirá, dos grados y sol! Ya mismo me pongo el short y prendo la parrilla en el parque.', vibe: 'Primer rayo de sol después de seis meses grises y toda Alemania entra en modo Caribe instantáneo.' },
  { id: 'om27', cat: 'Umgangssprache', de: 'Nee du, da bin ich raus. Das ist mir ehrlich gesagt zu wild.', es: 'No, gracias, de esa me bajo. Sinceramente me parece demasiado heavy.', vibe: '«Da bin ich raus» = «count me out». Limpio, diplomático y súper actual.' },
  { id: 'om28', cat: 'Umgangssprache', de: 'Einmal mit Profis arbeiten… nur ein einziges Mal!', es: 'Trabajar con profesionales una vez… ¡una sola vez te pido!', vibe: 'La frase meme por excelencia cuando algo sale mal en el trabajo, un proyecto o la vida misma.' },
  { id: 'om29', cat: 'Umgangssprache', de: 'Tja… hätte man mal vorher drüber nachgedacht, ne?', es: 'Y bueh… se podría haber pensado antes, ¿no?', vibe: 'La combinación mortal de «Tja» + ironía pasivo-agresiva. Usar con extrema precaución.' },
  { id: 'om30', cat: 'Meme alemán', de: 'Wenn ein Deutscher „nicht schlecht“ sagt, bedeutet das offiziell: besser als die Mona Lisa!', es: 'Cuando un alemán dice «no está mal», oficialmente significa: mejor que la Mona Lisa.', vibe: 'Y si dice «kann man essen» sobre tu comida, te acaba de pedir casamiento.' },
  { id: 'om31', cat: 'Umgangssprache', de: 'Komm, hör auf zu labern — wir bestellen jetzt einfach was und fertig.', es: 'Dale, dejá de dar vueltas — pedimos algo ya mismo y listo.', vibe: '«Labern» es el arte de hablar mucho sin decir nada (o chamuyar). Ultra frecuente en la calle.' },
  { id: 'om32', cat: 'Meme del idioma', de: 'Nur fünf Minuten Deutsch lernen, hab ich gesagt… und zack, erklär ich dir gerade den Unterschied zwischen scheinbar und anscheinend!', es: 'Solo cinco minutos de alemán, me dije… ¡y pum, acá estoy explicándote la diferencia entre «scheinbar» y «anscheinend»!', vibe: 'Bonus de Otto: «anscheinend» = parece que sí; «scheinbar» = solo hace facha, es puro verso.' }
];
