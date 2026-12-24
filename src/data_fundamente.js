// =========================================================================
// DEUTSCH-STUDIO PRO — STANDALONE A1 -> C2 REPASO INTEGRAL (FUNDAMENTE)
// Pronomen · Dativ vs. Akkusativ · Wechselpräpositionen · Adjektive
// Relativpronomen · Zeiten & Passiv · Mega-Mix A1 -> C2
// =========================================================================

const FUNDAMENTE_META = {
  id: 'fundamente',
  title: 'Repaso Integral A1 → C2',
  shortTitle: 'A1→C2',
  icon: '🧱',
  badge: 'Todos los niveles · A1 → C2 · Infinito (∞)',
  subtitle: 'Repaso completo desde bases críticas (Dativ, Akkusativ, pronombres personales y reflexivos, declinación) hasta C2 sin aburrirte.',
  skills: [
    { id: 'fund-pronomen', label: 'Pronombres (Nom/Akk/Dat/Refl)', colorVar: '--chart-1' },
    { id: 'fund-kasus', label: 'Dativ vs. Akk & Wechselpräp.', colorVar: '--chart-2' },
    { id: 'fund-adjektiv', label: 'Adjektive & Relativpronomen', colorVar: '--chart-3' },
    { id: 'fund-zeiten', label: 'Zeiten, Passiv & Satzbau A1–B2', colorVar: '--chart-1' }
  ],
  tabs: [
    { id: 'fund_kompass', label: '🗺️ Tablas Maestras A1→C2' },
    { id: 'fund_pronomen', label: '👤 Pronombres (∞)' },
    { id: 'fund_kasus', label: '⚔️ Dativ vs. Akk (∞)' },
    { id: 'fund_adjektiv', label: '🎨 Adjektive & Relativ (∞)' },
    { id: 'fund_zeiten', label: '⏳ Zeiten & Passiv (∞)' },
    { id: 'fund_megamix', label: '🌍 Mega-Mix A1→C2 (∞)' }
  ]
};

// -------------------------------------------------------------------------
// REFERENCE TABLES FOR fund_kompass
// -------------------------------------------------------------------------
const KASUS_TABLE = [
  { kasus: 'Nominativ (Sujeto · Wer?)', code: 'RESE', m: 'der / ein', f: 'die / eine', n: 'das / ein', pl: 'die / —' },
  { kasus: 'Akkusativ (Objeto dir. · Wen?)', code: 'NESE', m: 'den / einen', f: 'die / eine', n: 'das / ein', pl: 'die / —' },
  { kasus: 'Dativ (Objeto ind. · Wem?)', code: 'MRMN', m: 'dem / einem', f: 'der / einer', n: 'dem / einem', pl: 'den (+ -n)' },
  { kasus: 'Genitiv (Posesión · Wessen?)', code: 'SRSR', m: 'des (-s) / eines', f: 'der / einer', n: 'des (-s) / eines', pl: 'der / —' }
];

const PRONOMEN_TABLE = [
  { nom: 'ich', akk: 'mich', dat: 'mir', refl: 'mich / mir', note: 'con otro objeto → Dat.' },
  { nom: 'du', akk: 'dich', dat: 'dir', refl: 'dich / dir', note: 'con otro objeto → Dat.' },
  { nom: 'er', akk: 'ihn', dat: 'ihm', refl: 'sich', note: '¡trampa clásica!' },
  { nom: 'sie (ella)', akk: 'sie', dat: 'ihr', refl: 'sich', note: 'Dat. = igual que "ihr" (vosotros)' },
  { nom: 'es', akk: 'es', dat: 'ihm', refl: 'sich', note: 'Dat. gemelo de "er"' },
  { nom: 'wir', akk: 'uns', dat: 'uns', refl: 'uns', note: '¡no cambia!' },
  { nom: 'ihr', akk: 'euch', dat: 'euch', refl: 'euch', note: '¡no cambia!' },
  { nom: 'sie (ellos)', akk: 'sie', dat: 'ihnen', refl: 'sich', note: 'con -en en Dat.' },
  { nom: 'Sie (usted)', akk: 'Sie', dat: 'Ihnen', refl: 'sich', note: 'mayúscula siempre' }
];

const DATIV_AKK_VERBS_REF = [
  { akk: 'anrufen (+ Akk.)', akkEx: 'Ich rufe ihn morgen an.', dat: 'helfen (+ Dat.)', datEx: 'Ich helfe ihm morgen.' },
  { akk: 'fragen (+ Akk.)', akkEx: 'Sie fragt mich kurz.', dat: 'antworten (+ Dat.)', datEx: 'Sie antwortet mir kurz.' },
  { akk: 'kennen (+ Akk.)', akkEx: 'Wir kennen sie gut.', dat: 'vertrauen (+ Dat.)', datEx: 'Wir vertrauen ihr blind.' },
  { akk: 'besuchen (+ Akk.)', akkEx: 'Er besucht den Onkel.', dat: 'folgen (+ Dat.)', datEx: 'Er folgt dem Onkel.' },
  { akk: 'treffen (+ Akk.)', akkEx: 'Ich treffe dich um fünf.', dat: 'begegnen (+ Dat.)', datEx: 'Ich begegne dir oft.' }
];

// -------------------------------------------------------------------------
// 1. PRONOMEN DRILLS (NOM / AKK / DAT / REFLEXIV / ORDER / POSSESSIV)
// -------------------------------------------------------------------------
const FUND_PRONOMEN_DRILLS = [
  // Personalpronomen Akk vs Dat
  { cefr: 'A2', tag: '👤 Personalpronomen · Dat.', ctx: 'Pronombre base: «er» (helfen rige Dativ)', tpl: 'Ich helfe ___ gern bei dem Umzug.', ans: 'ihm', opts: ['ihn', 'ihm', 'ihr', 'er'], es: 'Lo ayudo con gusto con la mudanza.', trick: 'helfen SIEMPRE pide Dativ → er cambia a ihm.', hint: 'Verificá qué caso exige el verbo helfen (¿objeto directo o indirecto?) y buscá la forma Dativ de tercera persona masculina.' },
  { cefr: 'A2', tag: '👤 Personalpronomen · Akk.', ctx: 'Pronombre base: «er» (anrufen rige Akkusativ)', tpl: 'Sie ruft ___ morgen Vormittag an.', ans: 'ihn', opts: ['ihm', 'ihn', 'er', 'ihnen'], es: 'Ella lo llama mañana a la mañana.', trick: 'anrufen es verbo de Akkusativ (¡falsa intuición del español "llamarle"!) → ihn.', hint: 'En español decís "le llamo", pero en alemán anrufen rige Akkusativ. Buscá el masculino singular en Akkusativ.' },
  { cefr: 'A2', tag: '👤 Personalpronomen · Dat.', ctx: 'Pronombre base: «sie» singular (gefallen rige Dativ)', tpl: 'Das neue Café gefällt ___ wirklich sehr.', ans: 'ihr', opts: ['sie', 'ihr', 'ihm', 'ihnen'], es: 'A ella le gusta mucho el café nuevo.', trick: 'gefallen = "to please to someone" → Dativ de sie (ella) es ihr.', hint: 'El sujeto es "Das neue Café". La persona que recibe el gusto va en Dativ (femenino singular).' },
  { cefr: 'A2', tag: '👤 Personalpronomen · Dat.', ctx: 'Pronombre base: «sie» plural (danken rige Dativ)', tpl: 'Wir danken ___ herzlich für Ihre Hilfe.', ans: 'ihnen', opts: ['sie', 'ihr', 'ihnen', 'ihn'], es: 'Les agradecemos de corazón por su ayuda (a ellos).', trick: 'danken rige Dativ → sie (plural) suma -en → ihnen (minúscula para ellos; mayúscula para usted/es).', hint: 'Es Dativ para "ellos" (tercera persona plural): termina en -en.' },
  { cefr: 'A2', tag: '👤 Personalpronomen · Dat.', ctx: 'Pronombre base: «ich» (zuhören rige Dativ)', tpl: 'Kannst du ___ bitte kurz zuhören?', ans: 'mir', opts: ['mich', 'mir', 'ich', 'mein'], es: '¿Me podés escuchar un momento, por favor?', trick: 'zuhören ("escuchar atentamente a alguien") pide Dativ → ich cambia a mir.', hint: 'El verbo zuhören siempre rige Dativ. Elegí la forma de primera persona singular para ese caso.' },
  { cefr: 'A1', tag: '👤 Personalpronomen · Akk.', ctx: 'Pronombre base: «du» (fragen rige Akkusativ)', tpl: 'Ich frage ___ später noch einmal.', ans: 'dich', opts: ['dir', 'dich', 'du', 'dein'], es: 'Te pregunto más tarde de nuevo.', trick: 'Contraste oro: fragen + Akkusativ (dich) vs. antworten + Dativ (dir).', hint: 'Recordá la pareja: antworten rige Dativ, mientras que fragen rige Akkusativ.' },
  { cefr: 'A2', tag: '👤 Personalpronomen · Dat.', ctx: 'Pronombre base: «du» (antworten rige Dativ)', tpl: 'Er antwortet ___ erst am Montag.', ans: 'dir', opts: ['dich', 'dir', 'du', 'ihr'], es: 'Él te responde recién el lunes.', trick: 'antworten pide siempre Dativ → du pasa a dir.', hint: 'Es la otra mitad del par: antworten exige Dativ en segunda persona singular.' },
  { cefr: 'B1', tag: '👤 Personalpronomen · Dat.', ctx: 'Pronombre base: «Sie» formal (gratulieren rige Dativ)', tpl: 'Ich gratuliere ___ ganz herzlich zum Erfolg!', ans: 'Ihnen', opts: ['Sie', 'Ihnen', 'ihnen', 'Ihr'], es: '¡Lo felicito de corazón por el éxito!', trick: 'gratulieren + Dativ + zu. En trato formal ("Sie"), el Dativ lleva mayúscula obligatoria.', hint: 'gratulieren rige Dativ y el trato es formal (usted): prestá atención a la mayúscula.' },
  { cefr: 'B1', tag: '👤 Personalpronomen · Dat.', ctx: 'Pronombre base: «wir» (vertrauen rige Dativ)', tpl: 'Unser Chef vertraut ___ vollkommen.', ans: 'uns', opts: ['wir', 'uns', 'unser', 'ihnen'], es: 'Nuestro jefe confía plenamente en nosotros.', trick: '¡Buena noticia! Tanto en Akkusativ como en Dativ, "wir" es siempre uns.', hint: 'Primera persona plural en Dativ/Akkusativ: forma corta invariable.' },
  { cefr: 'B1', tag: '👤 Personalpronomen · Akk.', ctx: 'Pronombre base: «es» (das Buch)', tpl: 'Wo ist das Buch? Hast du ___ gesehen?', ans: 'es', opts: ['ihn', 'ihm', 'es', 'sie'], es: '¿Dónde está el libro? ¿Lo viste?', trick: 'das Buch es neutro → en Akkusativ sigue igual que en Nominativ (es).', hint: 'Buscá el pronombre neutro singular (no el masculino): el sustantivo "Buch" lleva artículo neutro "das".' },
  { cefr: 'B1', tag: '👤 Personalpronomen · Dat.', ctx: 'Pronombre base: «der Schlüssel» (passen rige Dativ)', tpl: 'Gehört der Schlüssel ___? (er)', ans: 'ihm', opts: ['ihn', 'ihm', 'ihr', 'sein'], es: '¿Le pertenece la llave a él?', trick: 'gehören ("pertenecer a") siempre exige Dativ → er pasa a ihm.', hint: 'Con gehören siempre preguntamos ¿Wem gehört...? → Dativ masculino singular.' },
  { cefr: 'B1', tag: '👤 Personalpronomen · Akk.', ctx: 'Pronombre base: «die E-Mail» (beantworten rige Akkusativ)', tpl: 'Hast du ___ schon beantwortet?', ans: 'sie', opts: ['ihr', 'sie', 'es', 'ihnen'], es: '¿Ya la respondiste?', trick: '¡Atención! antworten + Dat., pero beantworten (con prefijo be-) + Akkusativ → die E-Mail = sie.', hint: 'El prefijo inseparable be- vuelve transitivo al verbo (Akkusativ). ¿Cuál es la forma femenina singular en Akkusativ?' },
  { cefr: 'B1', tag: '👤 Personalpronomen · Dat.', ctx: 'Pronombre base: «ich» (fehlen rige Dativ)', tpl: 'Du fehlst ___ wirklich sehr.', ans: 'mir', opts: ['mich', 'mir', 'ich', 'dich'], es: 'Te extraño muchísimo (literal: vos me hacés falta).', trick: 'Como "gustar" en español: vos sos el sujeto (du) y quien extraña va en Dativ (mir).', hint: 'Pensalo como "me hacés falta": el verbo fehlen envía la persona afectada al Dativ.' },
  { cefr: 'B1', tag: '👤 Personalpronomen · Dat.', ctx: 'Pronombre base: «er» (schaden rige Dativ)', tpl: 'Zu wenig Schlaf schadet ___ langfristig.', ans: 'ihm', opts: ['ihn', 'ihm', 'er', 'sein'], es: 'Dormir poco lo perjudica a largo plazo.', trick: 'schaden ("hacer daño a") pertenece al club Dativ → er → ihm.', hint: 'schaden siempre exige Dativ; elegí la forma masculina singular de ese caso.' },
  // Reflexivpronomen Akk vs Dat
  { cefr: 'B1', tag: '🪞 Reflexiv · Akk.', ctx: 'No hay otro objeto directo en la oración:', tpl: 'Ich wasche ___ kurz das Gesicht? Nein: Ich wasche ___.', ans: 'mich', opts: ['mir', 'mich', 'ich', 'sich'], es: 'Me lavo (a mí mismo).', trick: 'Regla de oro del reflexivo: si NO hay otro objeto directo, el reflexivo va en Akkusativ (mich/dich).', hint: 'Fijate si hay otro sustantivo en Akkusativ después del espacio: si no hay ninguno, el reflexivo ocupa ese lugar.' },
  { cefr: 'B1', tag: '🪞 Reflexiv · Dat.', ctx: '¡Hay otro objeto directo (die Hände)!', tpl: 'Ich wasche ___ zuerst die Hände.', ans: 'mir', opts: ['mich', 'mir', 'ich', 'sich'], es: 'Primero me lavo las manos.', trick: 'Como "die Hände" ya ocupa el Akkusativ, el reflexivo baja automáticamente al Dativ (mir).', hint: '"die Hände" ya está en Akkusativ. ¿A qué caso baja el reflexivo de primera persona cuando aparece un objeto extra?' },
  { cefr: 'B1', tag: '🪞 Reflexiv · Dat.', ctx: 'Hay objeto directo (diesen Namen):', tpl: 'Ich merke ___ diesen Namen sofort.', ans: 'mir', opts: ['mich', 'mir', 'sich', 'dir'], es: 'Me voy a acordar enseguida de este nombre.', trick: 'sich etwas (Akk.) merken → el "etwas" ocupa Akkusativ, así que la persona va en Dativ (mir/dir).', hint: '"diesen Namen" es el objeto directo. Por eso el pronombre reflexivo de "ich" pasa a Dativ.' },
  { cefr: 'B1', tag: '🪞 Reflexiv · Dat.', ctx: 'Hay objeto directo (das):', tpl: 'Stellst du ___ das eigentlich leicht vor?', ans: 'dir', opts: ['dich', 'dir', 'du', 'sich'], es: '¿En serio te imaginás que eso es fácil?', trick: 'sich etwas (Akk.) vorstellen → "das" ocupa el Akkusativ → du usa dir.', hint: 'En "sich etwas vorstellen", la cosa ("das") ya va en Akkusativ. ¿Qué forma reflexiva de "du" va en Dativ?' },
  { cefr: 'B1', tag: '🪞 Reflexiv · Dat.', ctx: 'Hay objeto directo (eine warme Jacke):', tpl: 'Ich ziehe ___ lieber eine warme Jacke an.', ans: 'mir', opts: ['mich', 'mir', 'sich', 'ihr'], es: 'Mejor me pongo una campera abrigada.', trick: 'Cuando nombrás la prenda ("eine warme Jacke"), esa prenda toma Akkusativ y vos pasás a Dativ.', hint: 'Como "eine warme Jacke" ya es el objeto directo, elegí el reflexivo en Dativ para "ich".' },
  { cefr: 'A2', tag: '🪞 Reflexiv · Akk.', ctx: 'Verbo fijo "sich freuen auf" (sin otro objeto):', tpl: 'Ich freue ___ riesig auf das Wochenende!', ans: 'mich', opts: ['mir', 'mich', 'sich', 'ich'], es: '¡Me ilusiona muchísimo el fin de semana!', trick: 'En "sich freuen", "sich beeilen", "sich interessieren" el reflexivo va siempre en Akkusativ.', hint: 'No hay objeto directo después del verbo (solo una preposición): el reflexivo va en Akkusativ.' },
  // Pronomen-Reihenfolge (Dat + Akk)
  { cefr: 'B1', tag: '🔀 Orden Dat + Akk', ctx: 'Dos pronombres juntos: «das Buch (es)» + «er (ihm)»:', tpl: 'Ich gebe ___ morgen zurück.', ans: 'es ihm', opts: ['ihm es', 'es ihm', 'es ihn', 'ihr es'], es: 'Se lo devuelvo mañana (el libro a él).', trick: 'Regla de hierro de los 2 pronombres: cuando AMBOS son pronombres, ¡Akkusativ va primero y Dativ después! (es ihm).', hint: 'Cuando tanto el objeto directo como el indirecto son pronombres, el orden se invierte respecto a dos sustantivos: Akkusativ primero.' },
  { cefr: 'B1', tag: '🔀 Orden Dat + Akk', ctx: 'Dos pronombres juntos: «die Lösung (sie)» + «ich (mir)»:', tpl: 'Zeigst du ___ bitte noch einmal?', ans: 'sie mir', opts: ['mir sie', 'sie mir', 'sie mich', 'ihr mir'], es: '¿Me la mostrés una vez más, por favor?', trick: 'Primero el objeto (sie, Akk.), después la persona (mir, Dat.). ¡Igual que "she shows it to me"!', hint: 'Aplicá el orden de dos pronombres: primero la cosa en Akkusativ y enseguida la persona en Dativ.' },
  // Possessivartikel nach Kasus
  { cefr: 'A2', tag: '🎒 Possessiv · Dat.', ctx: 'mit + Dativ · masculino (der Bruder):', tpl: 'Ich fahre am Samstag mit ___ Bruder nach Köln.', ans: 'meinem', opts: ['mein', 'meinen', 'meinem', 'meiner'], es: 'Voy el sábado con mi hermano a Colonia.', trick: 'mit SIEMPRE exige Dativ. Masculino Dativ = terminación -em (igual que dem).', hint: 'La preposición mit activa Dativ y "Bruder" es masculino. Pensá en la terminación de MRMN.' },
  { cefr: 'A2', tag: '🎒 Possessiv · Dat.', ctx: 'helfen + Dativ · plural (die Nachbarn):', tpl: 'Wir helfen ___ Nachbarn beim Umzug.', ans: 'unseren', opts: ['unsere', 'unserem', 'unseren', 'unserer'], es: 'Ayudamos a nuestros vecinos con la mudanza.', trick: 'Dativ Plural (MRMN): terminación -en + -n en el sustantivo (den Nachbarn / unseren Nachbarn).', hint: 'helfen exige Dativ y "Nachbarn" es plural. Acordate de la última letra de MRMN.' }
];

// -------------------------------------------------------------------------
// 2. DATIV VS. AKKUSATIV & WECHSELPRÄPOSITIONEN
// -------------------------------------------------------------------------
const FUND_KASUS_DRILLS = [
  // Dativ- vs Akkusativ-Verben
  { cefr: 'A2', tag: '⚔️ Dativ-Verb', ctx: 'gefallen exige Dativ · masculino (der Vorschlag):', tpl: 'Gefällt dir ___ Vorschlag?', ans: 'der', opts: ['der', 'den', 'dem', 'des'], es: '¿Te gusta la propuesta?', trick: '¡Trampa genial! El sujeto que "agrada" es "der Vorschlag" → ¡Nominativ! El Dativ ya es "dir".', hint: '¡No te apures! Preguntate qué palabra hace la acción de agradar: el sujeto va en Nominativ, no en Dativ.' },
  { cefr: 'A2', tag: '⚔️ Dativ-Verb', ctx: 'folgen exige Dativ · masculino (der Trainer):', tpl: 'Die Mannschaft folgt ___ Trainer.', ans: 'dem', opts: ['der', 'den', 'dem', 'des'], es: 'El equipo sigue al entrenador.', trick: 'folgen rige siempre Dativ → der Trainer pasa a dem Trainer.', hint: 'folgen pertenece al club Dativ. Aplicá la marca MRMN para masculino singular.' },
  { cefr: 'A2', tag: '⚔️ Dativ-Verb', ctx: 'danken exige Dativ · femenino (die Lehrerin):', tpl: 'Er dankt ___ Lehrerin für den Tipp.', ans: 'der', opts: ['die', 'der', 'dem', 'den'], es: 'Él le agradece a la profesora por el consejo.', trick: 'En Dativ femenino, "die" se transforma en "der" (MRMN → R!).', hint: 'danken siempre pide Dativ y "Lehrerin" es femenino singular.' },
  { cefr: 'A2', tag: '⚔️ Dativ-Verb', ctx: 'helfen exige Dativ · plural (die Kinder):', tpl: 'Oma hilft ___ Kindern bei den Hausaufgaben.', ans: 'den', opts: ['die', 'der', 'dem', 'den'], es: 'La abuela ayuda a los chicos con la tarea.', trick: 'Dativ Plural: el artículo "die" cambia a "den" y el sustantivo suma -n (Kindern).', hint: 'helfen rige Dativ y el sustantivo está en plural (incluso ves la -n extra en Kindern).' },
  { cefr: 'A2', tag: '⚔️ Akkusativ-Verb', ctx: 'besuchen exige Akkusativ · masculino (der Freund):', tpl: 'Am Wochenende besuche ich ___ Freund in Graz.', ans: 'einen', opts: ['ein', 'einen', 'einem', 'einer'], es: 'El fin de semana visito a un amigo en Graz.', trick: 'besuchen rige Akkusativ (NESE): solo el masculino cambia a -en.', hint: 'besuchen pide objeto directo (Akkusativ). ¿Cómo cambia el artículo indefinido masculino?' },
  { cefr: 'B1', tag: '⚔️ Dativ-Verb', ctx: 'begegnen exige Dativ · femenino (eine Kollegin):', tpl: 'Gestern bin ich ___ alten Kollegin begegnet.', ans: 'einer', opts: ['eine', 'einer', 'einem', 'einen'], es: 'Ayer me crucé con una excompañera.', trick: 'begegnen rige Dativ (+ auxiliar sein en Perfekt!). Femenino Dativ → einer.', hint: 'A diferencia de treffen (+ Akk.), begegnen exige Dativ. Buscá el indefinido femenino en Dativ.' },
  { cefr: 'B1', tag: '⚔️ Dativ-Verb', ctx: 'glauben (+ persona) exige Dativ · masculino (der Arzt):', tpl: 'Ich glaube ___ Arzt jedes Wort.', ans: 'dem', opts: ['der', 'den', 'dem', 'des'], es: 'Le creo cada palabra al médico.', trick: 'glauben: la PERSONA a quien le creés va en Dativ (dem Arzt); la COSA que creés va en Akkusativ (jedes Wort).', hint: 'La persona receptora del verbo glauben va en Dativ masculino.' },
  // Feste Präpositionen
  { cefr: 'A2', tag: '📌 Feste Präp. · Dat.', ctx: 'seit + Dativ · neutro (das Jahr):', tpl: 'Sie wohnt seit ___ Jahr in Hamburg.', ans: 'einem', opts: ['ein', 'einen', 'einem', 'einer'], es: 'Ella vive desde hace un año en Hamburgo.', trick: 'Club Dativ fijo: aus, bei, mit, nach, seit, von, zu → neutro lleva -em.', hint: 'La preposición "seit" rige SIEMPRE Dativ. "Jahr" es neutro.' },
  { cefr: 'A2', tag: '📌 Feste Präp. · Akk.', ctx: 'ohne + Akkusativ · masculino (der Schirm):', tpl: 'Er geht ohne ___ Schirm in den Regen.', ans: 'einen', opts: ['ein', 'einen', 'einem', 'der'], es: 'Él sale a la lluvia sin paraguas.', trick: 'Club Akkusativ fijo: durch, für, gegen, ohne, um → masculino lleva -en.', hint: 'Recordá la sigla FUDO (für, um, durch, ohne, gegen): siempre piden Akkusativ.' },
  { cefr: 'A2', tag: '📌 Feste Präp. · Dat.', ctx: 'gegenüber + Dativ · femenino (die Post):', tpl: 'Die Bäckerei liegt ___ Post gegenüber.', ans: 'der', opts: ['die', 'der', 'dem', 'den'], es: 'La panadería queda enfrente del correo.', trick: 'gegenüber rige Dativ y en "die Post" (femenino) pasa a "der Post".', hint: 'gegenüber exige Dativ. ¿Qué artículo femenino corresponde en Dativ?' },
  { cefr: 'B1', tag: '📌 Feste Präp. · Akk.', ctx: 'durch + Akkusativ · masculino (der Tunnel):', tpl: 'Der Zug fährt durch ___ Tunnel.', ans: 'den', opts: ['der', 'den', 'dem', 'des'], es: 'El tren pasa por el túnel.', trick: '"durch" (a través de) siempre activa Akkusativ (NESE).', hint: 'durch pertenece al grupo fijo de Akkusativ. Elegí el masculino singular para ese caso.' },
  { cefr: 'B2', tag: '📌 Präp. + Genitiv', ctx: 'trotz + Genitiv · masculino (der Sturm):', tpl: 'Trotz ___ Sturms gingen wir wandern.', ans: 'des', opts: ['der', 'den', 'dem', 'des'], es: 'A pesar de la tormenta salimos a caminar.', trick: 'Genitiv masculino/neutro (SRSR): artículo "des" + "-s" al final del sustantivo.', hint: 'Mirá la "-s" final en "Sturms": es pista directa del Genitiv masculino.' },
  // Wechselpräpositionen (Wo? Dat vs Wohin? Akk)
  { cefr: 'A2', tag: '🧭 Wechselpräp. · Wo? (Dat.)', ctx: 'liegen = quieto (Wo? → Dativ) · masculino (der Tisch):', tpl: 'Das Buch liegt auf ___ Tisch.', ans: 'dem', opts: ['der', 'den', 'dem', 'das'], es: 'El libro está apoyado sobre la mesa.', trick: 'liegen es posición estática (¿Wo?) → siempre Dativ (dem Tisch).', hint: 'liegen indica ubicación fija sin movimiento hacia otro lado (¿Wo?). Usá Dativ masculino.' },
  { cefr: 'A2', tag: '🧭 Wechselpräp. · Wohin? (Akk.)', ctx: 'legen = acción/movimiento (Wohin? → Akkusativ):', tpl: 'Ich lege das Buch auf ___ Tisch.', ans: 'den', opts: ['der', 'den', 'dem', 'das'], es: 'Pongo el libro sobre la mesa.', trick: 'legen es acción direccional (¿Wohin?) → siempre Akkusativ (den Tisch).', hint: 'legen expresa movimiento hacia un destino (¿Wohin?). Usá Akkusativ masculino.' },
  { cefr: 'A2', tag: '🧭 Wechselpräp. · Wo? (Dat.)', ctx: 'hängen (intransitivo, quieto) · femenino (die Wand):', tpl: 'Das Bild hängt an ___ Wand.', ans: 'der', opts: ['die', 'der', 'dem', 'den'], es: 'El cuadro está colgado en la pared.', trick: 'Está quieto allí (¿Wo?) → Dativ femenino → "der Wand".', hint: 'El cuadro no se está moviendo (¿Wo?). Elegí el femenino singular en Dativ.' },
  { cefr: 'A2', tag: '🧭 Wechselpräp. · Wohin? (Akk.)', ctx: 'hängen (transitivo, colgar algo) · femenino (die Wand):', tpl: 'Er hängt das Bild an ___ Wand.', ans: 'die', opts: ['die', 'der', 'dem', 'den'], es: 'Él cuelga el cuadro en la pared.', trick: 'Hay movimiento hacia la pared (¿Wohin?) → Akkusativ femenino → "die Wand".', hint: 'Acá hay una persona llevando el cuadro hacia la pared (¿Wohin?). Buscá femenino en Akkusativ.' },
  { cefr: 'A2', tag: '🧭 Wechselpräp. · Wohin? (Akk.)', ctx: 'gehen = dirección (Wohin? → Akkusativ) · masculino (der Park):', tpl: 'Wir gehen jetzt in ___ Park.', ans: 'den', opts: ['der', 'den', 'dem', 'das'], es: 'Ahora vamos al parque.', trick: 'Cambio de lugar (¿Wohin?) → Akkusativ masculino (in den Park).', hint: 'Con gehen hacia un lugar se responde ¿Wohin? → Akkusativ masculino.' },
  { cefr: 'A2', tag: '🧭 Wechselpräp. · Wo? (Dat.)', ctx: 'spazieren = dentro del lugar (Wo? → Dativ):', tpl: 'Wir spazieren gemütlich in ___ Park.', ans: 'dem', opts: ['der', 'den', 'dem', 'das'], es: 'Paseamos tranquilos por el parque.', trick: 'Ya están adentro del parque (¿Wo?) → Dativ (in dem = im Park).', hint: 'La acción ocurre ya dentro del mismo lugar (¿Wo?). Usá Dativ masculino.' },
  { cefr: 'B1', tag: '🧭 Wechselpräp. · Wohin? (Akk.)', ctx: 'stellen = colocar vertical (¿Wohin?) · neutro (das Regal):', tpl: 'Sie stellt die Vase in ___ Regal.', ans: 'das', opts: ['das', 'dem', 'den', 'der'], es: 'Ella pone el florero en el estante.', trick: 'stellen es siempre movimiento (¿Wohin?) → Akkusativ neutro = das (= ins Regal).', hint: 'stellen es poner algo hacia un sitio (¿Wohin?). Elegí el neutro en Akkusativ.' },
  { cefr: 'B1', tag: '🧭 Wechselpräp. · Wo? (Dat.)', ctx: 'stehen = estar parado/quieto (¿Wo?) · neutro (das Regal):', tpl: 'Die Vase steht schon in ___ Regal.', ans: 'dem', opts: ['das', 'dem', 'den', 'der'], es: 'El florero ya está en el estante.', trick: 'stehen es posición fija (¿Wo?) → Dativ neutro = dem (= im Regal).', hint: 'El florero ya está quieto ahí (¿Wo?). Buscá la forma neutra de Dativ.' }
];

// -------------------------------------------------------------------------
// 3. ADJEKTIVDEKLINATION & RELATIVPRONOMEN
// -------------------------------------------------------------------------
const FUND_ADJEKTIV_DRILLS = [
  // Adjektivdeklination (3 types)
  { cefr: 'B1', tag: '🎨 Adj. + best. Artikel', ctx: 'Nominativ masc. después de «der»:', tpl: 'Der ___ Kaffee schmeckt fantastisch.', ans: 'heiße', opts: ['heiße', 'heißer', 'heißen', 'heißes'], es: 'El café caliente sabe fantástico.', trick: 'El artículo "der" YA lleva la marca -r → el adjetivo descansa con -e.', hint: 'En declinación débil (con artículo definido), en Nominativ singular siempre va la terminación más simple.' },
  { cefr: 'B1', tag: '🎨 Adj. + best. Artikel', ctx: 'Akkusativ masc. después de «den»:', tpl: 'Ich trinke den ___ Kaffee ohne Zucker.', ans: 'heißen', opts: ['heiße', 'heißer', 'heißen', 'heißem'], es: 'Tomo el café caliente sin azúcar.', trick: 'Regla del cubo débil: en TODO lo que no sea Nom. sing. o Akk. fem./neut., el adjetivo lleva -en.', hint: 'Ya estamos fuera del Nominativ: tras "den", el adjetivo masculino lleva terminación débil de caso oblicuo.' },
  { cefr: 'B1', tag: '🎨 Adj. + best. Artikel', ctx: 'Dativ fem. después de «der»:', tpl: 'Wir sitzen in der ___ Bäckerei.', ans: 'kleinen', opts: ['kleine', 'kleiner', 'kleinen', 'kleinem'], es: 'Estamos sentados en la pequeña panadería.', trick: 'Dativ con artículo definido = ¡SIEMPRE -en en los 4 géneros!', hint: 'En Dativ con artículo definido no hay excepciones: la terminación es siempre la misma.' },
  { cefr: 'B1', tag: '🎨 Adj. + unbest. Artikel', ctx: 'Nominativ masc. después de «ein»:', tpl: 'Das ist ein ___ Film.', ans: 'guter', opts: ['gute', 'guter', 'guten', 'gutes'], es: 'Esa es una buena película.', trick: '"ein" NO muestra si es masculino o neutro → el adjetivo hace el trabajo y muestra la -r de der.', hint: 'Como "ein" no tiene terminación, el adjetivo debe tomar la letra característica de "der".' },
  { cefr: 'B1', tag: '🎨 Adj. + unbest. Artikel', ctx: 'Nominativ neutro después de «ein»:', tpl: 'Das ist ein ___ Buch.', ans: 'gutes', opts: ['gute', 'guter', 'guten', 'gutes'], es: 'Ese es un buen libro.', trick: '"ein" no distingue género → el adjetivo carga la -s de das.', hint: '"Buch" es neutro y "ein" no lleva señal de género. ¿Qué terminación hereda de "das"?' },
  { cefr: 'B1', tag: '🎨 Adj. + unbest. Artikel', ctx: 'Akkusativ masc. después de «einen»:', tpl: 'Ich habe einen ___ Plan.', ans: 'klaren', opts: ['klare', 'klarer', 'klaren', 'klares'], es: 'Tengo un plan claro.', trick: '"einen" ya marca el Akkusativ masculino → el adjetivo copia -en.', hint: 'El artículo indefinido ya trae la marca del caso y género; en Akk. masculino se usa la misma terminación.' },
  { cefr: 'B2', tag: '🎨 Adj. sin artículo (Null)', ctx: 'Dativ masc. SIN artículo (mit + Dativ):', tpl: 'Er trinkt Tee mit ___ Zucker.', ans: 'braunem', opts: ['brauner', 'braunen', 'braunem', 'braune'], es: 'Toma té con azúcar negro (moreno).', trick: 'Sin artículo, el adjetivo SE CONVIERTE en el artículo: copia la terminación de "dem" → -em.', hint: 'Al no haber artículo, el adjetivo debe cargar la marca completa del Dativ masculino ("dem").' },
  { cefr: 'B2', tag: '🎨 Adj. sin artículo (Null)', ctx: 'Nominativ neutro SIN artículo:', tpl: '___ Wasser tut immer gut.', ans: 'Kaltes', opts: ['Kalte', 'Kalter', 'Kalten', 'Kaltes'], es: 'El agua fría siempre cae bien.', trick: 'Sin artículo, el adjetivo carga la marca de "das" → -es.', hint: 'Sin artículo delante de un sustantivo neutro en Nominativ, el adjetivo toma la marca de "das".' },
  { cefr: 'B2', tag: '🎨 Adj. + Plural', ctx: 'Dativ Plural con «den»:', tpl: 'Ich spreche mit den ___ Gästen.', ans: 'neuen', opts: ['neue', 'neuer', 'neuen', 'neuem'], es: 'Hablo con los nuevos invitados.', trick: 'Todo plural en Dativ con artículo lleva -en (y también -n en el sustantivo Gästen).', hint: 'Es Dativ plural tras artículo definido: terminación más frecuente de todo el sistema.' },
  // Relativpronomen
  { cefr: 'B1', tag: '🔗 Relativ · Akk. masc.', ctx: 'Antecedente: «der Mann» (objeto de kennen):', tpl: 'Das ist der Mann, ___ ich schon lange kenne.', ans: 'den', opts: ['der', 'den', 'dem', 'dessen'], es: 'Ese es el hombre al que conozco desde hace tiempo.', trick: 'El caso del relativo depende del verbo de SU propia cláusula ("kennen" → Akk. masc. = den).', hint: 'No mires la primera frase: en la subordinada "kennen" pide Akkusativ para masculino singular.' },
  { cefr: 'B1', tag: '🔗 Relativ · Dat. masc.', ctx: 'Antecedente: «der Freund» (objeto de helfen):', tpl: 'Der Freund, ___ ich geholfen habe, dankt mir.', ans: 'dem', opts: ['der', 'den', 'dem', 'dessen'], es: 'El amigo a quien ayudé me agradece.', trick: '"helfen" rige Dativ → masculino Dativ = dem.', hint: 'El verbo de la cláusula relativa es "helfen", que siempre exige Dativ.' },
  { cefr: 'B2', tag: '🔗 Relativ · Dat. Plural', ctx: 'Antecedente: «die Leute» (objeto de vertrauen):', tpl: 'Die Leute, ___ ich vertraue, sind ehrlich.', ans: 'denen', opts: ['die', 'den', 'denen', 'deren'], es: 'La gente en la que confío es honesta.', trick: '¡Trampa estrella B2! El Dativ Plural del Relativpronomen NO es "den", sino "denen" (más largo).', hint: 'Recordá que en plural Dativ, el pronombre relativo agrega una sílaba extra respecto al artículo.' },
  { cefr: 'B2', tag: '🔗 Relativ · Genitiv masc.', ctx: 'Posesión ("cuyo perro"): antecedente «der Nachbar»:', tpl: 'Der Nachbar, ___ Hund so laut bellt, reist oft.', ans: 'dessen', opts: ['dem', 'den', 'dessen', 'deren'], es: 'El vecino cuyo perro ladra tan fuerte viaja seguido.', trick: 'Relativo posesivo: masculino/neutro → dessen; femenino/plural → deren.', hint: 'Expresa posesión ("cuyo") referido a un sustantivo masculino singular.' },
  { cefr: 'B2', tag: '🔗 Relativ · Genitiv fem.', ctx: 'Posesión ("cuya idea"): antecedente «die Kollegin»:', tpl: 'Die Kollegin, ___ Idee gewann, freut sich.', ans: 'deren', opts: ['die', 'der', 'dessen', 'deren'], es: 'La colega cuya idea ganó está contenta.', trick: 'Posesión con antecedente femenino singular (o plural) → deren.', hint: 'Expresa posesión ("cuya") referido a una persona femenina singular.' },
  { cefr: 'B2', tag: '🔗 Relativ · Dat. fem.', ctx: 'Antecedente: «die Stadt» (in + Dativ):', tpl: 'Die Stadt, in ___ ich wohne, ist sehr grün.', ans: 'der', opts: ['die', 'der', 'dem', 'deren'], es: 'La ciudad en la que vivo es muy verde.', trick: 'in + wohnen (¿Wo?) → Dativ femenino → "in der".', hint: 'wohnen es ubicación estática (¿Wo?) y "Stadt" es femenino singular.' }
];

// -------------------------------------------------------------------------
// 4. ZEITEN, PASSIV & SATZBAU (A1 -> B2)
// -------------------------------------------------------------------------
const FUND_ZEITEN_DRILLS = [
  { cefr: 'A2', tag: '⏪ Perfekt · sein/haben', ctx: 'Cambio de estado (quedarse dormido):', tpl: 'Ich ___ gestern sofort eingeschlafen.', ans: 'bin', opts: ['habe', 'bin', 'war', 'wurde'], es: 'Ayer me dormí enseguida.', trick: 'einschlafen es cambio de estado (despierto → dormido) → siempre con "sein".', hint: 'Pensá si "einschlafen" es una acción transitiva o un cambio de estado/proceso.' },
  { cefr: 'A2', tag: '⏪ Perfekt · bleiben', ctx: 'Excepción clásica de movimiento:', tpl: 'Wir ___ am Wochenende zu Hause geblieben.', ans: 'sind', opts: ['haben', 'sind', 'waren', 'werden'], es: 'El fin de semana nos quedamos en casa.', trick: 'Trío sagrado con "sein" sin movimiento: sein, bleiben, werden.', hint: 'bleiben no es movimiento, pero integra el famoso trío de excepciones que llevan "sein".' },
  { cefr: 'B1', tag: '📜 Präteritum · Key Verb', ctx: 'Pasado narrativo de «wissen»:', tpl: 'Er ___ damals noch nicht, was passieren würde.', ans: 'wusste', opts: ['wisste', 'wusste', 'gewusst', 'weißte'], es: 'Él en ese momento no sabía aún qué iba a pasar.', trick: 'wissen es verbo mixto: vocal cambia a "u" en pasado (wusste / gewusst).', hint: 'wissen cambia su vocal interna en pasado y pierde la "i".' },
  { cefr: 'B1', tag: '📜 Präteritum · Key Verb', ctx: 'Pasado narrativo de «denken»:', tpl: 'Sie ___ sofort an dich.', ans: 'dachte', opts: ['denkte', 'dachte', 'gedacht', 'duchte'], es: 'Ella pensó enseguida en vos.', trick: 'denken → dachte → gedacht (hermano de bringen → brachte → gebracht).', hint: 'Es un verbo mixto primo de bringen: muta la vocal y suma -ch-.' },
  { cefr: 'B1', tag: '⏳ Plusquamperfekt', ctx: 'Acción anterior a otra pasada (nachdem):', tpl: 'Nachdem er den Brief gelesen ___, rief er an.', ans: 'hatte', opts: ['hat', 'hatte', 'ist', 'war'], es: 'Después de haber leído la carta, llamó.', trick: 'Con "nachdem" + pasado en la principal (rief an), la subordinada baja un escalón más al Plusquamperfekt (hatte/war + P.II).', hint: 'La oración principal ya está en pasado ("rief an"). La lectura pasó ANTES → necesitás el auxiliar en pasado.' },
  { cefr: 'B1', tag: '⚙️ Vorgangspassiv', ctx: 'Acción en proceso (la casa es construida):', tpl: 'Das Haus ___ gerade renoviert.', ans: 'wird', opts: ['ist', 'wird', 'hat', 'wurde'], es: 'La casa está siendo renovada ahora mismo.', trick: 'Vorgangspassiv (proceso) = werden + Partizip II.', hint: 'La palabra "gerade" indica proceso en curso (no resultado terminado).' },
  { cefr: 'B2', tag: '⚙️ Zustandspassiv', ctx: 'Estado resultante (la puerta ya está cerrada):', tpl: 'Um 20 Uhr ___ die Tür geschlossen.', ans: 'ist', opts: ['ist', 'wird', 'hat', 'bleibt'], es: 'A las 20 hs la puerta está cerrada (estado).', trick: 'Zustandspassiv (resultado ya listo) = sein + Partizip II.', hint: 'Acá no describe el movimiento de cerrarla, sino el estado resultante en el que se encuentra.' },
  { cefr: 'B2', tag: '⚙️ Passiv + Modalverb', ctx: 'Voz pasiva con müssen:', tpl: 'Der Antrag muss bis Freitag eingereicht ___.', ans: 'werden', opts: ['sein', 'werden', 'haben', 'worden'], es: 'La solicitud debe presentarse antes del viernes.', trick: 'En Pasivo + Modal, el cierre es siempre: Partizip II + werden (infinitivo).', hint: 'Con un modal en presente, la voz pasiva de proceso cierra con el infinitivo del auxiliar pasivo.' },
  { cefr: 'B2', tag: '⚙️ Passiv Präteritum', ctx: 'Voz pasiva en pasado simple:', tpl: 'Die Straße ___ letztes Jahr neu gebaut.', ans: 'wurde', opts: ['ist', 'wurde', 'worden', 'war'], es: 'La calle fue construida de nuevo el año pasado.', trick: 'Präteritum de "werden" (pasivo) = wurde + Partizip II (¡sin "worden"!).', hint: 'Necesitás el pasado simple (Präteritum) de proceso pasivo, sin Perfekt.' },
  { cefr: 'B1', tag: '🔗 Infinitiv mit zu', ctx: '¿Necesita «zu» antes de gehen?:', tpl: 'Ich habe leider keine Zeit, heute ins Kino ___ gehen.', ans: 'zu', opts: ['zu', 'um', 'für', '—'], es: 'Lamentablemente no tengo tiempo de ir hoy al cine.', trick: 'Después de "Zeit haben", "Lust haben", "versuchen" o "hoffen" va siempre "zu + Infinitiv".', hint: 'No es verbo modal ni de percepción: "Zeit haben" exige la partícula de infinitivo.' },
  { cefr: 'B1', tag: '🔗 Sin «zu»', ctx: 'Verbo de percepción / movimiento:', tpl: 'Wir gehen jetzt zusammen einkaufen (sin partícula). → Ich lasse dich ___ fahren.', ans: 'ruhig', opts: ['zu', 'ruhig', 'um', 'für'], es: 'Te dejo manejar tranquilo.', trick: 'Con lassen, sehen, hören, gehen y modales ¡JAMÁS se pone "zu" antes del infinitivo!', hint: 'El verbo "lassen" nunca permite "zu" delante del segundo verbo.' },
  { cefr: 'B2', tag: '🔀 Passiv Perfekt', ctx: '¡Clásico B2! Perfekt del pasivo:', tpl: 'Der Fehler ist endlich korrigiert ___.', ans: 'worden', opts: ['geworden', 'worden', 'werden', 'wurde'], es: 'El error finalmente ha sido corregido.', trick: '¡Ojo! Como verbo pleno = geworden ("se volvió"); como auxiliar del Pasivo = worden (sin "ge-").', hint: 'En la voz pasiva en Perfekt, el participio pierde el prefijo inicial "ge-".' }
];

// Clean tiny prompt wording in two drills for maximum clarity
FUND_PRONOMEN_DRILLS.forEach(d => {
  if (d.tpl.startsWith('Ich wasche ___ kurz')) {
    d.tpl = 'Morgens wasche ich ___ zuerst.';
    d.context = 'Sin otro objeto directo en la oración:';
  }
});
FUND_ZEITEN_DRILLS.forEach(d => {
  if (d.tpl.includes('einkaufen (sin partícula)')) {
    d.tpl = 'Ich lasse dich heute ___ fahren.';
    d.opts = ['zu', 'selbst', 'um', 'für'];
    d.ans = 'selbst';
    d.trick = 'Con lassen, sehen, hören, gehen y modales ¡JAMÁS se pone "zu" antes del infinitivo!';
  }
});

function buildFundCard(raw, prefix, skillId) {
  const optsObj = buildSmartOptions(raw.ans, raw.opts, 4);
  const fullDe = raw.tpl.replace('___', raw.ans);
  return {
    id: `${prefix}-${raw.tpl.slice(0, 14).replace(/\s+/g, '-')}`,
    moduleId: 'fundamente',
    skillId,
    cefr: raw.cefr,
    tag: raw.tag,
    context: raw.ctx || raw.context || '',
    promptDe: raw.tpl,
    promptEs: raw.es,
    options: optsObj.options,
    correct: optsObj.correct,
    speakDe: fullDe,
    trickTitle: `${raw.cefr} · ${raw.tag}`,
    trickText: raw.trick,
    ottoHint: raw.hint
  };
}

function nextFundPronomenDrill(seenSet) {
  const r = pickFromPool(FUND_PRONOMEN_DRILLS, seenSet, 'fp:', x => x.tpl);
  return buildFundCard(r, 'fp', 'fund-pronomen');
}

function nextFundKasusDrill(seenSet) {
  const r = pickFromPool(FUND_KASUS_DRILLS, seenSet, 'fk:', x => x.tpl);
  return buildFundCard(r, 'fk', 'fund-kasus');
}

function nextFundAdjektivDrill(seenSet) {
  const r = pickFromPool(FUND_ADJEKTIV_DRILLS, seenSet, 'fa:', x => x.tpl);
  return buildFundCard(r, 'fa', 'fund-adjektiv');
}

function nextFundZeitenDrill(seenSet) {
  const r = pickFromPool(FUND_ZEITEN_DRILLS, seenSet, 'fz:', x => x.tpl);
  return buildFundCard(r, 'fz', 'fund-zeiten');
}

function nextMegaMixCard(seenSet, lastBucket) {
  const buckets = [
    { id: 'fund_pronomen', fn: () => nextFundPronomenDrill(seenSet) },
    { id: 'fund_kasus', fn: () => nextFundKasusDrill(seenSet) },
    { id: 'fund_adjektiv', fn: () => nextFundAdjektivDrill(seenSet) },
    { id: 'fund_zeiten', fn: () => nextFundZeitenDrill(seenSet) },
    { id: 'partikeln', fn: () => ({ ...nextPartikelDrill(seenSet), cefr: 'C1' }) },
    { id: 'fvg', fn: () => ({ ...nextFvgDrill(seenSet), cefr: 'C1' }) },
    { id: 'konnektoren', fn: () => ({ ...nextKonnektorDrill(seenSet), cefr: 'C1' }) },
    { id: 'c1_syntax', fn: () => ({ ...nextSyntaxDrill(seenSet), cefr: 'C2' }) },
    { id: 'rektion', fn: () => ({ ...(Math.random() < 0.6 ? nextRektionDrill(seenSet) : nextDaWoDrill(seenSet)), cefr: 'B2' }) },
    { id: 'sprechen', fn: () => ({ ...nextRedewendungDrill(seenSet), cefr: 'C2' }) }
  ];
  const eligible = buckets.filter(b => b.id !== lastBucket);
  const pick = eligible[Math.floor(Math.random() * eligible.length)];
  const card = pick.fn();
  return { ...card, megaBucket: pick.id, cefr: card.cefr || 'B2' };
}
