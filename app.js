'use strict';
/* Sharavan · Éditeur — outil perso. Écrit du JSON dans un repo GitHub privé.
   Aucun contenu éditorial ici : uniquement des libellés d'interface. */

// ───────────── Référentiels (issus de sharavan_design.md) ─────────────
const ARTS = [
  ['architecture', 'Architecture'], ['sculpture', 'Sculpture'], ['arts-visuels', 'Arts visuels'],
  ['musique', 'Musique'], ['litterature', 'Littérature'], ['arts-de-la-scene', 'Arts de la scène'],
  ['cinema', 'Cinéma'], ['arts-mediatiques', 'Arts médiatiques'], ['bande-dessinee', 'Bande dessinée'],
  ['jeux-video', 'Jeux vidéo']
];
const MUSES = ['Calliope', 'Clio', 'Érato', 'Euterpe', 'Melpomène', 'Polymnie', 'Terpsichore', 'Thalie', 'Uranie'].map(m => [m.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''), m]);
const CIBLES = [...ARTS, ['voyage', 'Voyage']];
const QUARTIERS = [['global', 'Sharavan entière'], ...ARTS];
const AXES = [
  ['securite-liberte', 'Sécurité', 'Liberté'], ['innovation-perfectionnement', 'Innovation', 'Perfectionnement'],
  ['individu-collectif', 'Individu', 'Collectif'], ['ouverture-melange', 'Ouverture aux autres', 'Refus du mélange'],
  ['traditions-progression', 'Protection des traditions', 'Progression et intégration'],
  ['sacre-rationnel', 'Sacré', 'Rationnel'], ['plaisir-effort', 'Plaisir', 'Effort'], ['vertical-horizontal', 'Vertical', 'Horizontal']
];
const CIBLES_R = [...CIBLES, ['*declencheur', 'L’art en cause dans le déclencheur'], ['*inedit', 'Un art jamais abordé'], ['*moins', 'L’art le moins consommé'], ['*plus', 'L’art le plus consommé']];
const hasGenre = c => c === '*declencheur' || ARTS.some(a => a[0] === c);
const isArt = c => ARTS.some(a => a[0] === c);
const YEARS = [['', '—'], ...[-3000, -2000, -1500, -1000, -750, -500, -250, -100, 0,
  ...Array.from({ length: 15 }, (_, i) => 100 + i * 100), ...Array.from({ length: 6 }, (_, i) => 1550 + i * 50),
  ...Array.from({ length: 24 }, (_, i) => 1800 + i * 10 + 0)].filter((v, i, a) => a.indexOf(v) === i).sort((a, b) => a - b)
  .map(y => [y, y < 0 ? `${-y} av. J.-C.` : String(y)])];
const yLabel = y => (y == null || y === '' ? '?' : y < 0 ? `${-y} av. J.-C.` : String(y));
const genreLabel = (art, id) => (state.genreLabels[state.lang] || {})[`${art}.${id}`] || (state.genreLabels[state.langs.source] || {})[`${art}.${id}`] || id;
const genreOpts = art => isArt(art) && (state.genres[art] || []).length ? [['', '—'], ...state.genres[art].map(id => [id, genreLabel(art, id)])] : [['', '(aucun genre : onglet Genres)']];
const GENRE_REGLES = [['', 'Tout genre'], ['fixe', 'Un genre précis'], ['inedit', 'Un genre jamais abordé'], ['plus', 'Parmi les genres les plus consommés'], ['moins', 'Parmi les genres les moins consommés'], ['different', 'Un genre différent de celui en cause (déclencheur)'], ['hasard', 'Un genre au hasard']];
const epoqueLabel = o => !o.epoqueOp ? '' : o.epoqueOp === 'entre' ? `entre ${yLabel(o.epoqueDe)} et ${yLabel(o.epoqueA)}` : `${o.epoqueOp === 'avant' ? 'avant' : 'après'} ${yLabel(o.epoqueDe)}`;
const objectifLabel = o => {
  const g = !hasGenre(o.cible) ? '' : { fixe: o.genre ? genreLabel(o.cible, o.genre) : 'genre ?', inedit: 'genre jamais abordé', plus: `un des ${o.top || 3} genres les plus consommés`, moins: `un des ${o.top || 3} genres les moins consommés`, hasard: 'genre au hasard', different: 'genre autre que celui en cause' }[o.genreRegle] || '';
  return [lbl(CIBLES_R, o.cible), g, epoqueLabel(o)].filter(Boolean).join(' · ') + ` ×${o.nombre || 1}`;
};
const AXES_OPTS = AXES.map(a => [a[0], `${a[1]} ↔ ${a[2]}`]);
const RESSOURCES = [['nourriture', 'Nourriture'], ['eau', 'Eau'], ['bonheur', 'Bonheur'], ['celebrite', 'Célébrité']];
const OPS = [['<', '<'], ['<=', '≤'], ['>=', '≥'], ['>', '>']];
const JOURS = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche'].map(j => [j, j]);

// ───────────── Schémas de formulaires ─────────────
const T = (k, label, o) => ({ t: 'text', k, label, ...o });
const A = (k, label, o) => ({ t: 'area', k, label, ...o });
const N = (k, label, o) => ({ t: 'num', k, label, ...o });
const B = (k, label, o) => ({ t: 'bool', k, label, ...o });
const S = (k, label, opts, o) => ({ t: 'select', k, label, opts, ...o });
const L = (k, label, fields, o) => ({ t: 'list', k, label, fields, ...o });
const H = label => ({ t: 'head', label });
const PENCH = { t: 'axes', k: 'penchants', label: 'Penchants' };

const persOpts = () => [['', '—'], ...Object.entries(state.data.personnages).map(([id, e]) => [id, e.obj.nom || id])];
const tableauGiver = () => { const e = Object.entries(state.data.personnages).find(([, p]) => p.obj.tableau); return e && { id: e[0], obj: e[1].obj }; };
const persOptsM = () => [['', '—'], ['muse', 'La muse du joueur'], ...persOpts().slice(1)];
const museGiver = () => { const e = Object.entries(state.data.personnages).find(([, p]) => p.obj.muse); return e && { id: e[0], obj: e[1].obj }; };
const queteOpts = () => [['', '—'], ...Object.entries(state.data.quetes).map(([id, e]) => [id, e.obj.titre || id])];
const etapeOpts = root => [['', 'fin du scénario'], ...(root.etapes || []).map(e => [e.id, `${e.id} · ${e.type || ''}`])];
const lbl = (opts, v) => (opts.find(o => o[0] === v) || [, v || '?'])[1];

const COND_TYPES = [
  ['aleatoire', 'Hasard'], ['quete_terminee', 'Quête terminée'], ['ressource_absente', 'Ressource absente'],
  ['ressource_seuil', 'Seuil de ressource'], ['affinite', 'Affinité avec un personnage'],
  ['personnage_present', 'Personnage présent / absent'], ['nb_oeuvres', "Nombre d'œuvres d'un art"],
  ['position_axe', 'Position sur un axe'], ['serie_meme_genre', 'Série d’œuvres du même genre'], ['premiere_ouverture', 'Première ouverture de l’application'], ['premiere_oeuvre', 'Première œuvre ajoutée'], ['drapeau', 'Drapeau posé (tutoriel vu…)'], ['genre_consomme', 'Œuvres consommées d’un genre'], ['genre_dominant', 'Genre le plus consommé d’un art'], ['genres_inedits', 'Il reste des genres jamais abordés'], ['jour_semaine', 'Jour de la semaine'], ['anciennete', 'Ancienneté de la Sharavan']
];
const COND = {
  aleatoire: () => [N('chance', 'Chance (%)', { min: 0, max: 100 })],
  quete_terminee: () => [S('quete', 'Quête', queteOpts), S('resultat', 'Issue', [['', 'peu importe'], ['succes', 'succès'], ['echec', 'échec']])],
  ressource_absente: () => [S('ressource', 'Ressource', RESSOURCES)],
  ressource_seuil: () => [S('ressource', 'Ressource', RESSOURCES), S('op', 'Opérateur', OPS), N('valeur', 'Valeur')],
  affinite: () => [S('personnage', 'Personnage', persOpts), S('op', 'Opérateur', OPS), N('valeur', 'Valeur')],
  personnage_present: () => [S('personnage', 'Personnage', persOpts), B('present', 'Doit être présent')],
  nb_oeuvres: () => [S('art', 'Art', ARTS), N('min', 'Au moins', { min: 0 })],
  position_axe: () => [S('quartier', 'Où', QUARTIERS), S('axe', 'Axe', AXES_OPTS), S('op', 'Opérateur', OPS), N('valeur', 'Valeur (-3 à 3)')],
  serie_meme_genre: () => [S('art', 'Art', [['', 'N’importe quel art'], ...ARTS]), N('nombre', 'Nombre d’œuvres d’affilée du même genre', { min: 2 })],
  premiere_ouverture: () => [],
  premiere_oeuvre: () => [S('art', 'Art', [['', 'N’importe quel art'], ...ARTS])],
  drapeau: () => [T('nom', 'Drapeau (clé)', { raw: true }), B('present', 'Doit être posé (décoché = pas encore posé)')],
  genre_consomme: () => [S('art', 'Art', ARTS), S('genre', 'Genre', (r, c, o) => genreOpts(o.art)), S('op', 'Opérateur', OPS), N('nombre', 'Nombre d’œuvres', { min: 0 })],
  genre_dominant: () => [S('art', 'Art', ARTS), S('genre', 'Genre', (r, c, o) => genreOpts(o.art))],
  genres_inedits: () => [S('art', 'Art', ARTS)],
  jour_semaine: () => [S('jour', 'Jour', JOURS)],
  anciennete: () => [N('jours', 'Depuis au moins (jours)', { min: 0 })]
};
const condFields = o => [S('type', 'Type', COND_TYPES, { reset: true }), ...(COND[o.type] || (() => []))()];
const condLabel = o => {
  const t = lbl(COND_TYPES, o.type), art = isArt(o.art) ? ` · ${lbl(ARTS, o.art)}` : '';
  switch (o.type) {
    case 'aleatoire': return `${t} ${o.chance ?? '?'}%`;
    case 'drapeau': return `Drapeau « ${o.nom || '?'} » ${o.present === false ? 'non posé' : 'posé'}`;
    case 'serie_meme_genre': return `${o.nombre ?? '?'} œuvres d’affilée du même genre${art}`;
    case 'quete_terminee': return `${t} : ${lbl(queteOpts(), o.quete)}`;
    case 'genre_consomme': return `${t}${art} · ${o.genre ? genreLabel(o.art, o.genre) : '?'} ${o.op || ''} ${o.nombre ?? '?'}`;
    case 'ressource_seuil': return `${lbl(RESSOURCES, o.ressource)} ${o.op || ''} ${o.valeur ?? '?'}`;
    case 'ressource_absente': return `${lbl(RESSOURCES, o.ressource)} absent`;
    case 'nb_oeuvres': return `${lbl(ARTS, o.art)} ≥ ${o.min ?? '?'} œuvres`;
    default: return t + art;
  }
};
const CONDITIONS = (k, label) => L(k, label, condFields, { itemLabel: condLabel, make: () => ({ type: 'aleatoire' }) });
const MODE = k => S(k, 'Combinaison', [['tous', 'Toutes les conditions (ET)'], ['un', 'Au moins une (OU)']]);

const EFF_TYPES = [
  ['ressource', 'Ressource'], ['voix_axe', 'Voix sur un axe'], ['affinite', 'Affinité'], ['habitant_arrive', 'Arrivée d’un habitant'],
  ['habitant_part', 'Départ d’un habitant'], ['titre', 'Titre (mot / adjectif)'], ['apparence', 'Apparence d’un quartier'],
  ['recommandation', 'Recommandation d’œuvre'], ['drapeau', 'Pose un drapeau (tutoriel vu…)'], ['lance_quete', 'Lance une quête']
];
const EFF = {
  ressource: () => [S('ressource', 'Ressource', RESSOURCES), N('delta', 'Variation (+/-)')],
  voix_axe: () => [S('quartier', 'Quartier', QUARTIERS), S('axe', 'Axe', AXES_OPTS), N('delta', 'Voix (+/-)')],
  affinite: () => [S('personnage', 'Personnage', persOpts), N('delta', 'Variation (+/-)')],
  habitant_arrive: () => [S('personnage', 'Personnage', persOpts)],
  habitant_part: () => [S('personnage', 'Personnage', persOpts)],
  titre: () => [S('partie', 'Partie', [['mot', 'mot'], ['adjectif', 'adjectif']]), T('valeur', 'Valeur')],
  apparence: () => [S('quartier', 'Quartier', QUARTIERS), T('valeur', 'Apparence (description)')],
  drapeau: () => [T('nom', 'Drapeau (clé)', { raw: true })],
  recommandation: () => [T('valeur', 'Œuvre')],
  lance_quete: () => [S('quete', 'Quête', queteOpts)]
};
const effFields = o => [S('type', 'Type', EFF_TYPES, { reset: true }), N('chance', 'Chance (%) — vide = toujours', { min: 0, max: 100, keep: ['chance'] }), ...(EFF[o.type] || (() => []))()];
const effLabel = o => (o.type === 'drapeau' ? `Drapeau « ${o.nom || '?'} »` : lbl(EFF_TYPES, o.type)) + (o.chance != null ? ` (${o.chance}%)` : '');
const EFFETS = (k, label) => L(k, label, effFields, { itemLabel: effLabel, make: () => ({ type: 'ressource' }) });

const VERS = S('vers', 'Étape suivante', (r) => etapeOpts(r));
const STEP_TYPES = [['texte', 'Texte'], ['choix', 'Choix'], ['aleatoire', 'Branches au hasard'], ['scrutin', 'Scrutin (vote)'], ['attente', 'Attente'], ['fin', 'Fin']];
const FX = [['', 'Aucun'], ['secousse', 'Secousse'], ['cri', 'Cri (grand, appuyé)'], ['murmure', 'Murmure (petit, pâle)'], ['fondu', 'Apparition lente']];
const TAGS = [['b', 'gras'], ['i', 'italique'], ['shake', 'secoué'], ['big', 'grand'], ['small', 'petit'], ['glow', 'lueur']];
const BULLE = [
  S('affichage', 'Affichage du texte', [['', 'Narration moyenne (défaut)'], ['lent', 'Narration lente'], ['rapide', 'Narration rapide'], ['instantane', 'Instantané']]),
  S('effet', 'Effet de la bulle', FX),
  N('intensite', 'Intensité de la secousse (1 à 3)', { min: 1, max: 3, show: o => o.effet === 'secousse' }),
  B('didascalie', 'Didascalie (pas de cadre de personnage)')
];
const questSpeakers = r => [['', 'Narrateur'], ['joueur', 'Le joueur'], ['donneur', 'Donneur de la quête'], ...(r.distribution || []).filter(x => x.cle).map(x => [x.cle, `${x.cle}${x.personnage ? ' (' + lbl(persOpts(), x.personnage) + ')' : ''}`])];
const QUI = S('qui', 'Qui parle', r => questSpeakers(r));
const STEP = {
  texte: () => [QUI, A('texte', 'Texte'), ...BULLE, VERS, EFFETS('effets', 'Effets')],
  choix: () => [QUI, A('texte', 'Texte'), ...BULLE, L('choix', 'Choix (2 à 4)', () => [T('label', 'Libellé du choix', { chips: true }), VERS, EFFETS('effets', 'Effets du choix')], { itemLabel: c => c.label || '(choix)', make: () => ({ label: '' }), max: 4 })],
  aleatoire: () => [L('branches', 'Branches', () => [N('chance', 'Poids / chance (%)', { min: 0, max: 100 }), VERS], { itemLabel: b => `${b.chance ?? '?'}% → ${b.vers || 'fin'}`, make: () => ({}) })],
  scrutin: () => [
    A('mesure', 'Mesure proposée'),
    S('parametre', 'Le résultat dépend du penchant de', QUARTIERS),
    S('axe', 'sur l’axe', AXES_OPTS),
    S('sens', 'Un score élevé favorise', [['adopte', 'l’adoption'], ['rejete', 'le rejet']]),
    N('coutBonheur', 'Coût en bonheur pour influencer', { min: 0 }),
    EFFETS('effetsAdopte', 'Si adoptée'), EFFETS('effetsRejete', 'Si rejetée'), VERS
  ],
  attente: () => [N('jours', 'Attente (jours)', { min: 0 }), VERS],
  fin: () => [S('issue', 'Issue', [['succes', 'succès'], ['echec', 'échec'], ['neutre', 'neutre']]), A('texte', 'Texte de fin'), ...BULLE, EFFETS('effets', 'Effets')]
};
const stepFields = o => [S('type', 'Type d’écran', STEP_TYPES, { reset: true }), ...(STEP[o.type] || (() => []))()];

const targets = n => [n.vers, ...(n.choix || []).map(c => c.vers), ...(n.branches || []).map(b => b.vers)].filter(Boolean);
const flowTag = (o, arr) => { const inc = arr.filter(n => targets(n).includes(o.id)).map(n => n.id); return inc.length > 1 ? ` ⇄ ${inc.join('+')}` : (!inc.length && arr.indexOf(o) > 0 ? ' ⚠ inaccessible' : ''); };
const dOpts = arr => [['', 'fin du dialogue'], ...(arr || []).map(n => [n.id, `${n.id} · ${(n.texte || n.type || '').slice(0, 24)}`])];
const DVERS = k => S('vers', 'Suite', (r, ctx) => dOpts(ctx[k]));
const DNODE_TYPES = [['perso', 'Réplique du personnage'], ['joueur', 'Choix du joueur'], ['hasard', 'Réaction au hasard (ses choix)']];
const DNODE = k => ({
  perso: () => [S('qui', 'Qui parle', () => [['', 'Ce personnage'], ...persOpts().slice(1)]), A('texte', 'Réplique'), ...BULLE, L('variantes', 'Variantes (une tirée au hasard)', () => [A('texte', 'Variante')], { itemLabel: v => (v.texte || '(vide)').slice(0, 30), make: () => ({ texte: '' }) }), EFFETS('effets', 'Effets'), DVERS(k)],
  joueur: () => [L('choix', 'Réponses du joueur (2 à 4)', () => [T('label', 'Réponse', { chips: true }), DVERS(k), EFFETS('effets', 'Effets')], { itemLabel: c => c.label || '(réponse)', make: () => ({ label: '' }), max: 4 })],
  hasard: () => [L('branches', 'Réactions possibles du personnage', () => [N('chance', 'Poids / chance (%)', { min: 0, max: 100 }), DVERS(k)], { itemLabel: b => `${b.chance ?? '?'}% → ${b.vers || 'fin'}`, make: () => ({}) })]
});
const DIALOGUE = (k, label) => L(k, label, o => [S('type', 'Qui parle', DNODE_TYPES, { reset: true }), ...((DNODE(k)[o.type]) || (() => []))()],
  { itemLabel: (o, arr) => `${o.id} · ${o.type === 'perso' ? (o.texte || '(vide)').slice(0, 22) : lbl(DNODE_TYPES, o.type)}${flowTag(o, arr)}`, make: () => ({ type: 'perso' }), auto: 'r' });

const SCENE_USAGES = [['presentation', 'Présentation (la muse est choisie)'], ['accueil', 'Accueil du joueur dans le monde'], ['tutoriel', 'Tutoriel'], ['explication', 'Explication'], ['conseil', 'Conseil / réaction'], ['autre', 'Autre']];
const SCENES = L('scenes', 'Scènes de la muse', () => [
  T('nom', 'Titre de la scène'),
  S('usage', 'Usage', SCENE_USAGES),
  B('uneFois', 'Une seule fois'),
  MODE('conditionsMode'),
  CONDITIONS('conditions', 'Conditions de déclenchement'),
  DIALOGUE('dialogue', 'Dialogue'),
  { t: 'play', local: 'dialogue', label: '▶ Jouer cette scène' }
], { itemLabel: o => `${lbl(SCENE_USAGES, o.usage)} · ${o.nom || '(sans titre)'}`, make: () => ({}) });
const PERSONNAGE = [
  T('nom', 'Nom'),
  S('quartier', 'Quartier / affiliation', [['', '—'], ['terres-libres', 'Terres libres (sans affiliation)'], ...ARTS]),
  B('unique', 'Habitant unique'),
  B('tableau', 'Donne les quêtes du tableau (ex. le panneau)'),
  B('maire', 'Maire du quartier'),
  B('porteVoix', 'Porte-voix'),
  S('muse', 'Est la muse (patronne)', [['', '—'], ...MUSES]),
  A('description', 'Description'),
  { t: 'image', k: 'image', label: 'Image' },
  PENCH,
  ...[
    H('Apparition'),
    MODE('apparitionMode'),
    CONDITIONS('apparition', 'Conditions d’apparition'),
    DIALOGUE('dialogueArrivee', 'Dialogue d’arrivée'),
    { t: 'play', which: 'dialogueArrivee', label: '▶ Jouer l’arrivée' },
    H('Départ'),
    MODE('departMode'),
    CONDITIONS('depart', 'Conditions de départ'),
    DIALOGUE('dialogueDepart', 'Dialogue de départ'),
    { t: 'play', which: 'dialogueDepart', label: '▶ Jouer le départ' }
  ].map(f => ({ ...f, show: o => o.quartier !== 'terres-libres' && !o.muse })),
  // Muses : toujours présentes ; leurs scènes mettent en scène l'accueil, les tutoriels, les explications
  ...[H('Scènes (accueil, tutoriels…)'), SCENES].map(f => ({ ...f, show: o => !!o.muse })),
  // Terres libres : on les rencontre, ils n'arrivent ni ne partent
  ...[
    H('Rencontre (terres libres)'),
    DIALOGUE('dialogueRencontre', 'Dialogue de rencontre'),
    { t: 'play', which: 'dialogueRencontre', label: '▶ Jouer la rencontre' }
  ].map(f => ({ ...f, show: o => o.quartier === 'terres-libres' }))
];
const QUETE = [
  T('titre', 'Titre'),
  S('donneur', 'Donnée par', persOptsM),
  { t: 'note', show: o => o.prise === 'tableau' && !o.donneur, text: () => { const t = tableauGiver(); return t ? `Sans donneur précisé, une quête du tableau est donnée par : ${t.obj.nom || t.id}.` : 'Aucun personnage n’est marqué « donne les quêtes du tableau ».'; } },
  S('repetition', 'Répétition', [['oneshot', 'Une seule fois (one-shot)'], ['repetitive', 'Répétitive']]),
  N('delaiJours', 'Délai avant retour (jours)', { min: 0, show: o => o.repetition === 'repetitive' }),
  S('prise', 'Comment elle arrive', [['tableau', 'Manuelle (tableau)'], ['aleatoire', 'Aléatoire'], ['automatique', 'Automatique (déclencheurs)']]),
  N('difficulte', 'Difficulté (1 à 5)', { min: 1, max: 5 }),
  A('resume', 'Résumé'),
  H('Distribution'),
  L('distribution', 'Personnages de la quête', () => [T('cle', 'Clé, utilisable dans les textes : {clé}', { raw: true }), S('personnage', 'Personnage', persOptsM), T('role', 'Rôle (note)', { opt: true })],
    { itemLabel: o => `${o.cle || '?'} → ${lbl(persOpts(), o.personnage)}`, make: () => ({}) }),
  H('Déclencheurs'),
  MODE('declencheursMode'),
  CONDITIONS('declencheurs', 'Déclencheurs'),
  H('Objectifs (consommation)'),
  L('objectifs', 'Objectifs', () => [
    S('cible', 'Art / voyage', CIBLES_R),
    S('genreRegle', 'Choix du genre (au moment où la quête est prise)', GENRE_REGLES, { show: o => hasGenre(o.cible) }),
    S('genre', 'Genre', (r, c, o) => genreOpts(o.cible === '*declencheur' ? '' : o.cible), { show: o => hasGenre(o.cible) && o.genreRegle === 'fixe' }),
    N('top', 'Parmi les N premiers genres', { min: 1, show: o => hasGenre(o.cible) && ['plus', 'moins'].includes(o.genreRegle) }),
    S('epoqueOp', 'Époque', [['', 'Toutes'], ['avant', 'Avant'], ['apres', 'Après'], ['entre', 'Entre']], { show: o => o.cible !== 'voyage' }),
    S('epoqueDe', 'Année', YEARS, { num: true, show: o => !!o.epoqueOp && o.cible !== 'voyage' }),
    S('epoqueA', '… et l’année', YEARS, { num: true, show: o => o.epoqueOp === 'entre' && o.cible !== 'voyage' }),
    N('nombre', 'Nombre d’œuvres', { min: 1 })],
    { itemLabel: o => objectifLabel(o), make: () => ({ nombre: 1 }) }),
  H('Écrans'),
  L('etapes', 'Écrans / étapes', stepFields, { itemLabel: (o, arr) => `${o.id} · ${lbl(STEP_TYPES, o.type)}${flowTag(o, arr)}`, make: () => ({ type: 'texte' }), auto: 'e' }),
  H('Complications'),
  L('complications', 'Complications possibles', () => [A('texte', 'Texte'), N('chance', 'Chance (%)', { min: 0, max: 100 }), N('difficulteMin', 'Difficulté minimale', { min: 1, max: 5 }), EFFETS('effets', 'Effets')],
    { itemLabel: c => `${c.chance ?? '?'}% · diff ≥ ${c.difficulteMin ?? '?'}`, make: () => ({}) }),
  H('Récompenses'),
  EFFETS('recompenses', 'Effets en cas de réussite'),
  { t: 'play', which: 'quete', label: '▶ Jouer la quête' }
];
const KINDS = {
  personnages: { title: 'Personnages', one: 'personnage', fields: PERSONNAGE, name: o => o.nom, sub: o => [o.muse && 'muse ' + lbl(MUSES, o.muse), o.maire && 'maire', o.unique && 'unique', o.quartier].filter(Boolean).join(' · ') },
  quetes: { title: 'Quêtes', one: 'quête', fields: QUETE, name: o => o.titre, sub: o => [lbl(persOpts(), o.donneur) !== '?' && o.donneur ? lbl(persOpts(), o.donneur) : '', o.repetition].filter(Boolean).join(' · ') }
};

// ───────────── Stockage : GitHub ou local ─────────────
const store = {
  get cfg() { return JSON.parse(localStorage.getItem('cfg') || '{}'); },
  set cfg(v) { localStorage.setItem('cfg', JSON.stringify(v)); }
};
const b64 = s => btoa(unescape(encodeURIComponent(s)));
const unb64 = s => decodeURIComponent(escape(atob(s.replace(/\n/g, ''))));

function backend() {
  const c = store.cfg;
  if (!c.token || !c.repo) return localBackend;
  const base = `https://api.github.com/repos/${c.repo}/contents/`;
  const hdr = { Authorization: `Bearer ${c.token}`, Accept: 'application/vnd.github+json' };
  const br = c.branch || 'main';
  const call = async (path, opt = {}) => {
    const r = await fetch(base + path + (opt.method ? '' : `?ref=${br}`), { ...opt, headers: { ...hdr, ...(opt.headers || {}) } });
    if (r.status === 404) return null;
    if (!r.ok) throw new Error(`GitHub ${r.status} : ${(await r.text()).slice(0, 120)}`);
    return r.json();
  };
  return {
    name: 'GitHub',
    async list(dir) { const r = await call(dir); return (r || []).filter(f => f.name.endsWith('.json')).map(f => ({ name: f.name, sha: f.sha })); },
    async get(path) { const r = await call(path); return r && { obj: JSON.parse(unb64(r.content)), sha: r.sha }; },
    async put(path, obj, sha, msg) {
      const body = sha => JSON.stringify({ message: msg, content: b64(JSON.stringify(obj, null, 2) + '\n'), sha, branch: br });
      try { return (await call(path, { method: 'PUT', body: body(sha) })).content.sha; } catch (e) {
        // 409/422 = sha périmé (commits enchaînés trop vite, ou fichier modifié ailleurs) : on relit le sha courant et on retente une fois
        if (!/GitHub (409|422)/.test(e.message)) throw e;
        await new Promise(r => setTimeout(r, 600));
        const cur = await call(path);
        return (await call(path, { method: 'PUT', body: body(cur && cur.sha) })).content.sha;
      }
    },
    async putBin(path, dataUrl, msg) {
      const prev = await call(path);
      await call(path, { method: 'PUT', body: JSON.stringify({ message: msg, content: dataUrl.split(',')[1], sha: prev && prev.sha, branch: br }) });
    },
    async blobUrl(path) {
      const r = await fetch(base + path + `?ref=${br}`, { headers: { ...hdr, Accept: 'application/vnd.github.raw' } });
      if (!r.ok) return null;
      return URL.createObjectURL(await r.blob());
    },
    async del(path, sha, msg) { await call(path, { method: 'DELETE', body: JSON.stringify({ message: msg, sha, branch: br }) }); }
  };
}
const localBackend = {
  name: 'Local (pas de GitHub configuré)',
  async list(dir) { return Object.keys(localStorage).filter(k => k.startsWith(`L:${dir}/`)).map(k => ({ name: k.slice(dir.length + 3), sha: 'x' })); },
  async get(path) { const v = localStorage.getItem('L:' + path); return v && { obj: JSON.parse(v), sha: 'x' }; },
  async put(path, obj) { localStorage.setItem('L:' + path, JSON.stringify(obj)); return 'x'; },
  async putBin(path, dataUrl) { localStorage.setItem('L:' + path, dataUrl); },
  async blobUrl(path) { return localStorage.getItem('L:' + path); },
  async del(path) { localStorage.removeItem('L:' + path); }
};

// ───────────── État ─────────────
const state = { genres: {}, genreLabels: {}, glSha: {}, langs: { source: 'fr', langues: ['fr'] }, lang: 'fr', loaded: new Set(), imgCache: {}, tab: 'personnages', data: { personnages: {}, quetes: {} }, edit: null, q: '' };
const $ = s => document.querySelector(s);
const el = (tag, props = {}, ...kids) => {
  const e = Object.assign(document.createElement(tag), props);
  kids.flat().forEach(k => k != null && e.append(k));
  return e;
};
function toast(msg, bad) {
  const t = $('#toast'); t.textContent = msg; t.className = bad ? 'warn' : ''; t.hidden = false;
  clearTimeout(toast.h); toast.h = setTimeout(() => (t.hidden = true), bad ? 6000 : 2200);
}
const slug = s => (s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

async function loadAll() {
  const be = backend();
  const cache = JSON.parse(localStorage.getItem('cache') || '{}');
  state.loaded = new Set();
  try {
    const l = await fetchF(be, cache, 'langues.json');
    if (l) { state.langs = l.obj; state.langsSha = l.sha; }
    if (!state.langs.langues.includes(state.lang)) state.lang = state.langs.source;
    const g = await fetchF(be, cache, 'genres.json'); state.genres = g ? g.obj : {}; state.genresSha = g && g.sha;
    for (const L of state.langs.langues) { const r = await fetchF(be, cache, `i18n/${L}/genres.json`); state.genreLabels[L] = r ? r.obj : {}; state.glSha[L] = r && r.sha; }
    for (const kind of Object.keys(KINDS))
      state.data[kind] = build(kind, await listLoad(be, cache, kind), await listLoad(be, cache, `i18n/${src()}/${kind}`));
    localStorage.setItem('cache', JSON.stringify(cache));
  } catch (e) {
    toast('Hors ligne ou erreur : cache utilisé. ' + e.message, true);
    state.genres = (cache['genres.json'] || {}).obj || {}; for (const L of state.langs.langues) state.genreLabels[L] = (cache[`i18n/${L}/genres.json`] || {}).obj || {};
    for (const kind of Object.keys(KINDS)) state.data[kind] = build(kind, fromCache(cache, kind), fromCache(cache, `i18n/${src()}/${kind}`));
  }
}

// ───────────── Traductions : structure + textes séparés ─────────────
// Structure : <kind>/<id>.json (sans texte). Textes : i18n/<langue>/<kind>/<id>.json, clés plates « chemin.id.champ ».
const uid = () => Math.random().toString(36).slice(2, 6);
const src = () => state.langs.source;
const ro = () => !!state.edit && state.edit.lang !== src();
const dk = (kind, id, lang) => `draft:${kind}:${id || '_new'}:${lang}`;
function tmerge(fields, st, map, path) {
  const o = { ...st };
  for (const f of fields) {
    if ((f.t === 'text' || f.t === 'area') && !f.raw) o[f.k] = map[path + f.k] ?? st[f.k] ?? '';
    else if (f.t === 'list') o[f.k] = (st[f.k] || []).map(it => { it = { ...it }; if (!it.id) it.id = uid(); return tmerge(f.fields(it), it, map, `${path}${f.k}.${it.id}.`); });
  }
  return o;
}
function tsplit(fields, obj, path, texts) {
  const s = { ...obj };
  for (const f of fields) {
    if ((f.t === 'text' || f.t === 'area') && !f.raw) { if (obj[f.k]) texts[path + f.k] = obj[f.k]; delete s[f.k]; }
    else if (f.t === 'list') s[f.k] = (obj[f.k] || []).map(it => { if (!it.id) it.id = uid(); return tsplit(f.fields(it), it, `${path}${f.k}.${it.id}.`, texts); });
  }
  return s;
}
async function fetchF(be, cache, path, sha) {
  const c = cache[path];
  if (c && sha && c.sha === sha && be.name === 'GitHub') return c;
  const r = await be.get(path); if (r) cache[path] = r; return r;
}
async function listLoad(be, cache, dir) {
  const out = {};
  await Promise.all((await be.list(dir)).map(async f => { const r = await fetchF(be, cache, `${dir}/${f.name}`, f.sha); if (r) out[f.name.replace(/\.json$/, '')] = r; }));
  return out;
}
function fromCache(cache, dir) {
  const o = {}; for (const [p, v] of Object.entries(cache)) if (p.startsWith(dir + '/') && !p.slice(dir.length + 1).includes('/')) o[p.slice(dir.length + 1).replace(/\.json$/, '')] = v; return o;
}
function build(kind, structs, texts) {
  const out = {}, K = KINDS[kind], S = src();
  for (const [id, s] of Object.entries(structs)) {
    const tm = (texts[id] && texts[id].obj) || {};
    const merged = tmerge(K.fields, s.obj, tm, ''), sp = {};
    const struct = tsplit(K.fields, JSON.parse(JSON.stringify(merged)), '', sp);
    out[id] = { obj: merged, struct, rawStruct: JSON.stringify(s.obj), sha: s.sha, texts: { [S]: sp }, rawTexts: { [S]: JSON.stringify(tm) }, tsha: { [S]: texts[id] && texts[id].sha } };
  }
  return out;
}
async function loadLang(L) {
  if (L === src() || state.loaded.has(L)) return;
  const be = backend(), cache = JSON.parse(localStorage.getItem('cache') || '{}');
  for (const kind of Object.keys(KINDS)) {
    let tx; try { tx = await listLoad(be, cache, `i18n/${L}/${kind}`); } catch { tx = fromCache(cache, `i18n/${L}/${kind}`); }
    for (const [id, e] of Object.entries(state.data[kind])) {
      const t = tx[id]; e.texts[L] = (t && t.obj) || {}; e.tsha[L] = t && t.sha; e.rawTexts[L] = JSON.stringify(e.texts[L]);
    }
  }
  localStorage.setItem('cache', JSON.stringify(cache)); state.loaded.add(L);
}

// ───────────── Rendu des formulaires ─────────────
function draft() { if (state.edit) localStorage.setItem(dk(state.edit.kind, state.edit.id, state.edit.lang), JSON.stringify(state.edit.obj)); }

function renderFields(fields, obj, root, rerender, ctx = {}) {
  const f = el('div');
  let cur = f;
  fields.forEach((d, idx) => {
    if (d.show && !d.show(obj)) return;
    if (d.t === 'head' && !ctx.path) {
      // section repliable : ouverte d'office si elle contient déjà quelque chose
      const key = 'sec:' + d.label, rest = [];
      for (let j = idx + 1; j < fields.length && fields[j].t !== 'head'; j++) rest.push(fields[j]);
      state.open = state.open || new Set(); state.secSeen = state.secSeen || new Set();
      if (!state.secSeen.has(key)) { state.secSeen.add(key); if (rest.some(r => r.k && (Array.isArray(obj[r.k]) ? obj[r.k].length : obj[r.k] && r.t !== 'axes'))) state.open.add(key); }
      const det = el('details', { className: 'sec', open: state.open.has(key) }, el('summary', { textContent: d.label }));
      det.ontoggle = () => (det.open ? state.open.add(key) : state.open.delete(key));
      f.append(det); cur = det; return;
    }
    cur.append(renderField(d, obj, root, rerender, ctx));
  });
  return f;
}
function styleBar(inp) {
  return el('div', { className: 'chips' }, TAGS.map(([t, l]) => el('button', {
    type: 'button', className: 'mini', textContent: `[${t}] ${l}`, onclick: () => {
      const a = inp.selectionStart ?? inp.value.length, b = inp.selectionEnd ?? a, sel = inp.value.slice(a, b);
      inp.value = inp.value.slice(0, a) + `[${t}]${sel}[/${t}]` + inp.value.slice(b);
      inp.dispatchEvent(new Event('input')); inp.focus();
      const c = a + t.length + 2 + sel.length; inp.setSelectionRange(c, c);
    }
  })));
}
function chips(inp) {
  const q = state.edit.kind === 'quetes';
  const list = q ? ['joueur', 'genre', 'muse', ...(state.edit.obj.distribution || []).map(x => x.cle).filter(Boolean)] : ['joueur', 'nom'];
  return el('div', { className: 'chips' }, list.map(k => el('button', {
    type: 'button', className: 'mini', textContent: `{${k}}`, onclick: () => {
      const p = inp.selectionStart ?? inp.value.length;
      inp.value = inp.value.slice(0, p) + `{${k}}` + inp.value.slice(inp.selectionEnd ?? p);
      inp.dispatchEvent(new Event('input')); inp.focus(); inp.setSelectionRange(p + k.length + 2, p + k.length + 2);
    }
  })));
}
function hintOf(d, ctx) {
  const h = ro() && state.edit.hints && state.edit.hints[(ctx.path || '') + d.k];
  return h ? el('small', { className: 'hint', textContent: `${src()} : ${h}` }) : null;
}
function renderField(d, obj, root, rerender, ctx = {}) {
  const change = () => draft();
  switch (d.t) {
    case 'play': return el('button', { className: 'btn', textContent: d.label, onclick: () => d.local ? play(null, obj[d.local]) : d.which === 'quete' ? playQuest() : play(d.which) });
    case 'image': return imageField(d, obj);
    case 'note': return el('p', { className: 'mut', textContent: d.text(obj) });
    case 'head': return el('h3', { className: 'sub', textContent: d.label });
    case 'text': case 'num': {
      const i = el('input', { type: d.t === 'num' ? 'number' : 'text', value: obj[d.k] ?? '', disabled: (d.t === 'num' || d.raw) && ro() });
      if (d.min != null) i.min = d.min; if (d.max != null) i.max = d.max;
      if (d.t === 'num') i.inputMode = 'decimal';
      i.oninput = () => { if (i.value === '') delete obj[d.k]; else obj[d.k] = d.t === 'num' ? Number(i.value) : i.value; change(); };
      return d.chips ? el('div', {}, el('label', {}, d.label, hintOf(d, ctx), i), chips(i)) : el('label', {}, d.label, hintOf(d, ctx), i);
    }
    case 'area': {
      const i = el('textarea', { value: obj[d.k] ?? '' });
      i.oninput = () => { obj[d.k] = i.value; change(); };
      return el('div', {}, el('label', {}, d.label, hintOf(d, ctx), i), chips(i), styleBar(i));
    }
    case 'bool': {
      const i = el('input', { type: 'checkbox', checked: !!obj[d.k], disabled: ro() });
      i.onchange = () => { obj[d.k] = i.checked; change(); };
      return el('label', { className: 'chk' }, i, d.label);
    }
    case 'select': {
      const opts = typeof d.opts === 'function' ? d.opts(root, ctx, obj) : d.opts;
      const s = el('select', { disabled: ro() });
      if (!opts.some(o => String(o[0]) === String(obj[d.k] ?? ''))) s.append(el('option', { value: obj[d.k] ?? '', textContent: obj[d.k] != null && obj[d.k] !== '' ? (d.num ? yLabel(obj[d.k]) : String(obj[d.k])) : '—', selected: true }));
      opts.forEach(([v, l]) => s.append(el('option', { value: v, textContent: l, selected: String(v) === String(obj[d.k] ?? '') })));
      if (obj[d.k] == null && !opts.some(o => o[0] === '')) s.value = opts[0] ? '' : '';
      s.onchange = () => {
        if (d.reset) { for (const k of Object.keys(obj)) if (!['id', 'type', 'chance'].includes(k)) delete obj[k]; }
        if (s.value === '') delete obj[d.k]; else obj[d.k] = d.num ? Number(s.value) : s.value;
        change(); if (d.reset) rerender();
      };
      return el('label', {}, d.label, s);
    }
    case 'axes': {
      const v = (obj[d.k] = obj[d.k] || {});
      const box = el('div', {}, el('h3', { className: 'sub', textContent: d.label }));
      for (const [id, a, b] of AXES) {
        const out = el('span'), r = el('input', { type: 'range', min: -3, max: 3, step: 1, value: v[id] ?? 0, disabled: ro() });
        const show = () => (out.textContent = v[id] == null ? 'non défini' : (v[id] > 0 ? '+' : '') + v[id]);
        r.oninput = () => { v[id] = Number(r.value); show(); change(); };
        const x = el('button', { className: 'mini', textContent: '×', onclick: () => { delete v[id]; r.value = 0; show(); change(); } });
        show();
        box.append(el('div', { className: 'axe' }, el('div', { className: 'l' }, el('span', { textContent: a }), out, el('span', { textContent: b })), r, x));
      }
      return box;
    }
    case 'list': {
      const arr = (obj[d.k] = obj[d.k] || []);
      const box = el('div', {}, el('h3', { className: 'sub', textContent: `${d.label} (${arr.length})` }));
      arr.forEach((it, i) => {
        const det = el('details', { className: 'item' });
        const mv = (n) => el('button', { className: 'mini', textContent: n < 0 ? '↑' : '↓', onclick: e => { e.preventDefault(); const j = i + n; if (j < 0 || j >= arr.length) return; [arr[i], arr[j]] = [arr[j], arr[i]]; change(); rerender(); } });
        const rm = el('button', { className: 'mini del', textContent: '✕', onclick: e => { e.preventDefault(); if (confirm('Supprimer cet élément ?')) { arr.splice(i, 1); change(); rerender(); } } });
        if (!it.id) it.id = uid();
        det.append(el('summary', {}, el('span', { textContent: d.itemLabel ? d.itemLabel(it, arr) : (it.type || '…') }), ...(ro() ? [] : [mv(-1), mv(1), rm])));
        det.append(renderFields(d.fields(it), it, root, rerender, { ...ctx, [d.k]: arr, path: `${ctx.path || ''}${d.k}.${it.id}.` }));
        if (state.open && state.open.has(det.dataset.k = `${d.k}:${it.id || i}`)) det.open = true;
        det.ontoggle = () => { state.open = state.open || new Set(); det.open ? state.open.add(det.dataset.k) : state.open.delete(det.dataset.k); };
        box.append(det);
      });
      if (!ro() && (!d.max || arr.length < d.max)) box.append(el('button', {
        className: 'btn', textContent: '+ Ajouter', onclick: () => {
          const n = d.make ? d.make() : {};
          n.id = uid();
          if (d.auto) n.id = d.auto + (1 + Math.max(0, ...arr.map(x => parseInt(String(x.id).slice(d.auto.length)) || 0)));
          arr.push(n); change(); rerender();
        }
      }));
      return box;
    }
  }
}
// ───────────── Image du personnage ─────────────
async function imgUrl(obj) {
  if (state.edit && state.edit.pending && obj === state.edit.obj) return state.edit.pending.dataUrl;
  if (!obj.image) return null;
  if (!(obj.image in state.imgCache)) { try { state.imgCache[obj.image] = await backend().blobUrl(obj.image); } catch { state.imgCache[obj.image] = null; } }
  return state.imgCache[obj.image];
}
function portrait(url, cls = '') {
  return url ? el('img', { className: 'portrait ' + cls, src: url }) : el('div', { className: 'portrait shadow ' + cls, textContent: '?' });
}
function processImage(file) {
  return new Promise((res, rej) => {
    const ext = { 'image/png': 'png', 'image/jpeg': 'jpg', 'image/webp': 'webp', 'image/gif': 'gif' }[file.type];
    if (!ext) return rej(new Error('Format non supporté (png, jpg, webp, gif).'));
    const fr = new FileReader();
    fr.onload = () => {
      if (file.size < 1.5e6) return res({ dataUrl: fr.result, ext });
      const im = new Image();
      im.onload = () => {
        const k = Math.min(1, 1024 / Math.max(im.width, im.height)), c = document.createElement('canvas');
        c.width = Math.round(im.width * k); c.height = Math.round(im.height * k);
        c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
        const png = ext === 'png';
        res({ dataUrl: c.toDataURL(png ? 'image/png' : 'image/jpeg', .9), ext: png ? 'png' : 'jpg' });
      };
      im.onerror = () => rej(new Error('Image illisible.'));
      im.src = fr.result;
    };
    fr.readAsDataURL(file);
  });
}
function imageField(d, obj) {
  const box = el('div', { className: 'drop' });
  const prev = el('div', { className: 'prev' });
  const paint = async () => { prev.replaceChildren(portrait(await imgUrl(obj))); };
  const take = async f => {
    if (!f) return;
    try { state.edit.pending = await processImage(f); draft(); paint(); toast('Image prête (enregistre pour l’envoyer)'); } catch (e) { toast(e.message, true); }
  };
  const inp = el('input', { type: 'file', accept: 'image/*', hidden: true, onchange: () => take(inp.files[0]) });
  box.ondragover = e => { e.preventDefault(); box.classList.add('over'); };
  box.ondragleave = () => box.classList.remove('over');
  box.ondrop = e => { if (ro()) return; e.preventDefault(); box.classList.remove('over'); take(e.dataTransfer.files[0]); };
  box.append(prev, el('div', {}, el('div', { textContent: 'Glisse une image ici, ou' }),
    ...(ro() ? [] : [el('div', { className: 'row' }, el('button', { className: 'btn', textContent: 'Choisir un fichier', onclick: () => inp.click() }),
      el('button', { className: 'btn del', textContent: 'Retirer', onclick: () => { state.edit.pending = null; delete obj.image; paint(); } })), inp])));
  paint();
  return el('div', {}, el('h3', { className: 'sub', textContent: d.label }), box);
}

// ───────────── Lecteur (dialogues et quêtes) ─────────────
const playerName = () => localStorage.getItem('playerName') || 'Joueur';
const persName = pid => (state.data.personnages[pid] && state.data.personnages[pid].obj.nom) || pid || '';
const fill = (t, vars) => (t || '').replace(/\{([^}]+)\}/g, (m, k) => vars[k] ?? m);
async function pidImg(pid) {
  if (state.edit.kind === 'personnages' && pid === state.edit.id) return imgUrl(state.edit.obj);
  const e = state.data.personnages[pid]; return e ? imgUrl(e.obj) : null;
}
function closePlayer() { clearTimeout(state.tt); $('#player').hidden = true; document.body.classList.remove('playing'); }
// cast : [{key, name, url}] ; panel dessine tous les portraits, le locuteur actif est en pleine lumière
function rich(text) {
  const root = document.createDocumentFragment(), stack = [root], tags = [];
  const re = /\[(\/?)(b|i|shake|big|small|glow)\]/g; let last = 0, m;
  const add = t => { for (const c of t) stack[stack.length - 1].append(el('span', { className: 'ch', textContent: c })); };
  while ((m = re.exec(text))) {
    add(text.slice(last, m.index)); last = re.lastIndex;
    if (!m[1]) { const sp = el('span', { className: 't-' + m[2] }); stack[stack.length - 1].append(sp); stack.push(sp); tags.push(m[2]); }
    else if (tags[tags.length - 1] === m[2]) { stack.pop(); tags.pop(); }
    else add(m[0]);
  }
  add(text.slice(last)); return root;
}
function panel(cast, activeKey, who, text, buttons, note, fmt = {}, gate = false) {
  const P = $('#player'), btns = el('div', { className: 'btns' }, buttons);
  btns.hidden = gate; // les propositions du joueur n'apparaissent qu'une fois le texte entièrement affiché
  const nm = el('input', { className: 'pn', value: playerName(), oninput: e => localStorage.setItem('playerName', e.target.value) });
  P.replaceChildren(
    el('div', { className: 'ph' }, ...(fmt.didascalie ? [el('b')] : [...cast.map(c => el('span', { className: 'cs' + (c.key === activeKey ? ' on' : '') }, portrait(c.url, 'sm'))), el('b', { textContent: who || '' })]), el('button', { className: 'mini', textContent: '✕', onclick: closePlayer })),
    say(text, fmt, () => (btns.hidden = false)),
    ...(note ? [el('small', { className: 'mut', textContent: note })] : []),
    btns,
    el('label', { className: 'pnl' }, 'Nom du joueur (test) ', nm));
  P.onclick = e => { if (!e.target.closest('button,input')) state.skip && state.skip(); };
  P.hidden = false; document.body.classList.add('playing');
}
function say(text, fmt, onDone = () => { }) {
  const p = el('p', { className: 'say' + (fmt.effet ? ' fx-' + fmt.effet : '') + (fmt.didascalie ? ' didasc' : '') });
  p.style.setProperty('--amp', ({ 1: '2px', 2: '4px', 3: '8px' })[fmt.intensite] || '4px');
  p.append(text ? rich(text) : document.createTextNode('…'));
  // affichage progressif : les effets ne se déclenchent qu'à la pose de chaque lettre
  const chars = [...p.querySelectorAll('.ch')], ms = { lent: 90, rapide: 18, instantane: 0 }[fmt.affichage] ?? 45;
  clearTimeout(state.tt); let i = 0;
  const skip = () => { clearTimeout(state.tt); while (i < chars.length) chars[i++].classList.add('on'); onDone(); };
  const step = () => {
    if (i >= chars.length) return onDone();
    const c = chars[i++]; c.classList.add('on');
    const pause = /[.!?…]/.test(c.textContent) ? 6 : /[,;:]/.test(c.textContent) ? 3 : /\s/.test(c.textContent) ? .3 : 1;
    state.tt = setTimeout(step, ms * pause);
  };
  state.skip = skip;
  if (!ms || !chars.length) skip(); else step();
  return p;
}
const pick = arr => { const t = arr.reduce((s, b) => s + (b.chance ?? 1), 0); let r = Math.random() * t; for (const b of arr) { r -= b.chance ?? 1; if (r <= 0) return b; } return arr[arr.length - 1]; };
const effNote = e => (e || []).length ? 'Effets : ' + e.map(effLabel).join(', ') : '';

async function play(key, nodesArg) {
  const { obj } = state.edit, nodes = nodesArg || obj[key] || [];
  if (!nodes.length) return toast('Ce dialogue est vide.', true);
  const selfId = state.edit.id || '_self', selfName = obj.nom || 'Personnage';
  const ids = [...new Set(nodes.map(n => n.qui).filter(Boolean))];
  const cast = [{ key: 'self', name: selfName, url: await imgUrl(obj) }, ...(await Promise.all(ids.map(async p => ({ key: p, name: persName(p), url: await pidImg(p) }))))];
  const vars = () => ({ joueur: playerName(), nom: selfName });
  const byId = id => nodes.find(n => n.id === id);
  const end = () => panel(cast, null, '', '— fin du dialogue —', [el('button', { className: 'btn', textContent: '↺ Rejouer', onclick: () => go(nodes[0], 0) })]);
  const go = (n, depth) => {
    if (!n || depth > 60) return end();
    if (n.type === 'hasard') { const b = (n.branches || []).length ? pick(n.branches) : null; return go(b && byId(b.vers), depth + 1); }
    if (n.type === 'joueur') return panel(cast, null, playerName(), 'Que réponds-tu ?', (n.choix || []).map(c => el('button', { className: 'btn', textContent: fill(c.label, vars()) || '…', onclick: () => go(byId(c.vers), depth + 1) })), '', { affichage: 'instantane' }, true);
    const lines = [n.texte, ...(n.variantes || []).map(v => v.texte)].filter(x => x != null);
    const nx = byId(n.vers), k = n.qui || 'self', who = k === 'self' ? selfName : persName(k);
    panel(cast, k, who, fill(lines[Math.floor(Math.random() * lines.length)], vars()), [el('button', { className: 'btn pri', textContent: nx ? 'Suivant ›' : 'Fin', onclick: () => go(nx, depth + 1) })], effNote(n.effets), n);
  };
  go(nodes[0], 0);
}

async function playQuest() {
  const { obj } = state.edit, steps = obj.etapes || [];
  if (!steps.length) return toast('Cette quête n’a aucun écran.', true);
  const roles = { donneur: obj.donneur || (obj.prise === 'tableau' && tableauGiver() ? tableauGiver().id : '') };
  (obj.distribution || []).forEach(x => { if (x.cle) roles[x.cle] = x.personnage || ''; });
  for (const k of Object.keys(roles)) if (roles[k] === 'muse') roles[k] = museGiver() ? museGiver().id : '';
  const pids = [...new Set(Object.values(roles).filter(Boolean))];
  const cast = await Promise.all(pids.map(async p => ({ key: p, name: persName(p), url: await pidImg(p) })));
  const vars = () => { const v = { joueur: playerName(), genre: '‹genre›', muse: museGiver() ? museGiver().obj.nom : 'la muse' }; for (const [k, p] of Object.entries(roles)) v[k] = p ? persName(p) : k; return v; };
  const byId = id => steps.find(x => x.id === id);
  const diff = obj.difficulte || 1;
  const comps = (obj.complications || []).filter(c => diff >= (c.difficulteMin || 1) && Math.random() * 100 < (c.chance ?? 0));
  const end = () => panel(cast, null, '', '— fin de la quête —', [el('button', { className: 'btn', textContent: '↺ Rejouer', onclick: start }), el('button', { className: 'btn', textContent: 'Fermer', onclick: closePlayer })], effNote(obj.recompenses) && 'Récompenses (si réussite) — ' + effNote(obj.recompenses));
  const go = (n, depth) => {
    if (!n || depth > 80) return end();
    const k = n.qui === undefined ? '' : n.qui, pid = roles[k], v = vars();
    const who = k === 'joueur' ? playerName() : pid ? persName(pid) : '';
    const text = fill(n.texte, v), nx = byId(n.vers);
    const next = (label = 'Suivant ›') => [el('button', { className: 'btn pri', textContent: nx ? label : 'Fin', onclick: () => go(nx, depth + 1) })];
    switch (n.type) {
      case 'choix': return panel(cast, pid, who, text, (n.choix || []).map(c => el('button', { className: 'btn', textContent: fill(c.label, v) || '…', onclick: () => go(byId(c.vers), depth + 1) })), (n.effets || []).length ? effNote(n.effets) : '', n, true);
      case 'aleatoire': { const b = (n.branches || []).length ? pick(n.branches) : null; return go(b && byId(b.vers), depth + 1); }
      case 'attente': return panel(cast, null, '', `⏳ ${n.jours ?? '?'} jour(s) plus tard…`, next());
      case 'scrutin': {
        const ax = lbl(AXES_OPTS, n.axe), cost = n.coutBonheur ? ` (coût : ${n.coutBonheur} bonheur)` : '';
        const resolve = bias => {
          const p = Math.min(.95, Math.max(.05, .5 + bias)); const ok = Math.random() < p;
          panel(cast, null, 'Scrutin', `${ok ? '✔ Mesure adoptée' : '✘ Mesure rejetée'} (résultat simulé)`, next(), effNote(ok ? n.effetsAdopte : n.effetsRejete));
        };
        return panel(cast, null, 'Scrutin', fill(n.mesure, v), [
          el('button', { className: 'btn', textContent: 'Influencer pour' + cost, onclick: () => resolve(.25) }),
          el('button', { className: 'btn', textContent: 'Laisser libre cours', onclick: () => resolve(0) }),
          el('button', { className: 'btn', textContent: 'Influencer contre' + cost, onclick: () => resolve(-.25) })], `Dépend du penchant : ${lbl(QUARTIERS, n.parametre)} · ${ax}`);
      }
      case 'fin': return panel(cast, pid, who, text, [el('button', { className: 'btn', textContent: '↺ Rejouer', onclick: start }), el('button', { className: 'btn', textContent: 'Fermer', onclick: closePlayer })], `Issue : ${lbl([['succes', 'succès'], ['echec', 'échec'], ['neutre', 'neutre']], n.issue)}. ${effNote(n.effets)} ${effNote(obj.recompenses) && n.issue === 'succes' ? 'Récompenses — ' + effNote(obj.recompenses) : ''}`, n);
      default: return panel(cast, pid, who, text, next(), effNote(n.effets), n);
    }
  };
  const start = () => {
    const ob = (obj.objectifs || []).map(objectifLabel).join(' ; ');
    const info = [ob && 'Objectifs : ' + ob, comps.length ? '⚠ Complications tirées : ' + comps.map(c => `${fill(c.texte, vars()) || '…'} ${effNote(c.effets)}`).join(' / ') : (obj.complications || []).length ? 'Aucune complication tirée cette fois.' : ''].filter(Boolean).join('\n');
    panel(cast, null, obj.titre || 'Quête', fill(obj.resume, vars()), [el('button', { className: 'btn pri', textContent: 'Commencer ›', onclick: () => go(steps[0], 0) })], info);
  };
  start();
}

// ───────────── Vues ─────────────
function renderLang() {
  const sel = $('#lang'); sel.replaceChildren();
  state.langs.langues.forEach(l => sel.append(el('option', { value: l, textContent: l.toUpperCase() + (l === src() ? ' ★' : ''), selected: l === state.lang })));
  sel.disabled = !!state.edit;
  sel.onchange = () => { state.lang = sel.value; render(); };
}
function renderTabs() {
  renderLang();
  const t = $('#tabs'); t.replaceChildren();
  [['personnages', 'Personnages'], ['quetes', 'Quêtes'], ['genres', 'Genres'], ['manques', 'Manques'], ['reglages', 'Réglages']].forEach(([k, l]) =>
    t.append(el('button', { className: state.tab === k ? 'on' : '', textContent: l, onclick: () => { if (state.edit && !confirm('Quitter sans enregistrer ?')) return; state.edit = null; state.tab = k; render(); } })));
}
function render() {
  renderTabs();
  const m = $('#main'), bar = $('#bar'); m.replaceChildren(); bar.hidden = true; bar.replaceChildren();
  document.querySelectorAll('.fab').forEach(x => x.remove());
  closePlayer();
  if (state.edit) return renderEdit();
  if (state.tab === 'reglages') return renderSettings();
  if (state.tab === 'manques') return renderMissing();
  if (state.tab === 'genres') return renderGenres();
  renderList();
}
function renderList() {
  const kind = state.tab, K = KINDS[kind], m = $('#main');
  const q = el('input', { placeholder: 'Rechercher…', value: state.q, oninput: () => { state.q = q.value; fill(); } });
  const list = el('div');
  m.append(q, el('small', { className: 'mut', textContent: backend().name }), list);
  function fill() {
    list.replaceChildren();
    const ents = Object.entries(state.data[kind]).filter(([id, e]) => (id + (K.name(e.obj) || '')).toLowerCase().includes(state.q.toLowerCase()));
    if (!ents.length) list.append(el('p', { textContent: `Aucun(e) ${K.one}.` }));
    ents.sort((a, b) => a[0].localeCompare(b[0])).forEach(([id, e]) =>
      list.append(el('button', { className: 'card', onclick: () => open(kind, id) }, K.name(e.obj) || '(sans nom)', el('small', { textContent: id + ' · ' + K.sub(e.obj) }))));
  }
  fill();
  const absentes = kind === 'personnages' && state.lang === src() ? MUSES.filter(([k]) => !Object.values(state.data.personnages).some(p => p.obj.muse === k)) : [];
  if (absentes.length) m.insertBefore(el('button', { className: 'btn', textContent: `Créer les muses manquantes (${absentes.length})`, onclick: () => createMuses(absentes) }), list);
  if (state.lang !== src()) m.append(el('p', { className: 'mut', textContent: `Langue d’édition : ${state.lang.toUpperCase()}. Ouvre un élément pour traduire ses textes (la structure n’est modifiable qu’en ${src().toUpperCase()}).` }));
  document.body.append(el('button', { className: 'fab', textContent: '+', onclick: () => state.lang !== src() ? toast(`Création uniquement en ${src().toUpperCase()}.`, true) : open(kind, null) }));
}
async function createMuses(list) {
  if (!confirm(`Créer ${list.length} fiche(s) de muse (nom seulement, à compléter) ?`)) return;
  for (const [key, nom] of list) {
    state.edit = { kind: 'personnages', id: null, obj: { nom, muse: key, unique: true }, lang: src(), pending: null };
    await save();
    if (state.edit) { state.edit = null; break; } // erreur : save() a gardé l'édition ouverte
  }
  state.edit = null; render();
}
async function open(kind, id) {
  const lang = state.lang, K = KINDS[kind];
  if (lang !== src()) await loadLang(lang);
  const e = id && state.data[kind][id];
  let obj = e ? tmerge(K.fields, JSON.parse(JSON.stringify(e.struct)), e.texts[lang] || {}, '') : {};
  const d = localStorage.getItem(dk(kind, id, lang));
  if (d && confirm('Un brouillon non enregistré existe. Le reprendre ?')) obj = JSON.parse(d);
  state.edit = { kind, id, obj, lang, hints: lang !== src() && e ? e.texts[src()] : null }; state.open = new Set(); state.secSeen = new Set(); render(); scrollTo(0, 0);
}
function renderEdit() {
  const { kind, id, obj } = state.edit, K = KINDS[kind], m = $('#main'), bar = $('#bar');
  const form = el('div');
  const paint = () => { const y = scrollY; form.replaceChildren(renderFields(K.fields, obj, obj, paint)); scrollTo(0, y); };
  m.append(el('h2', { textContent: (id ? `${K.one} · ${id}` : `Nouveau ${K.one}`) + ` · ${state.edit.lang.toUpperCase()}` + (ro() ? ' (traduction)' : '') }));
  if (kind === 'quetes' && !id && !ro()) {
    const TPL = {
      habitude: () => ({ prise: 'automatique', repetition: 'repetitive', donneur: 'muse', declencheurs: [{ type: 'serie_meme_genre', nombre: 10 }], objectifs: [{ cible: '*declencheur', genreRegle: 'different', nombre: 3 }], etapes: [{ id: 'e1', type: 'texte', qui: 'donneur', texte: '', effets: [] }] }),
      tableau: () => ({ prise: 'tableau', repetition: 'oneshot', etapes: [{ id: 'e1', type: 'texte', qui: 'donneur', texte: '', effets: [] }] })
    };
    const ts = el('select', { onchange: () => { if (ts.value) { const t = TPL[ts.value](); const keep = obj.titre; for (const k of Object.keys(obj)) delete obj[k]; Object.assign(obj, t); if (keep) obj.titre = keep; state.open = new Set(); state.secSeen = new Set(); draft(); paint(); } } },
      [['', 'Quête vide'], ['habitude', 'Réaction aux habitudes du joueur (donnée par la muse)'], ['tableau', 'Quête du tableau (one-shot)']].map(([v, l]) => el('option', { value: v, textContent: l })));
    m.append(el('label', {}, 'Partir d’un modèle (structure seulement, sans texte)', ts));
  }
  m.append(form);
  paint();
  const stat = id ? kind === 'personnages' ? usedBy(id) : '' : '';
  if (stat) m.append(el('p', { className: 'mut', textContent: stat }));
  bar.hidden = false;
  bar.append(
    el('button', { className: 'btn', textContent: 'Fermer', onclick: () => { if (confirm('Fermer ? (le brouillon est conservé)')) { state.edit = null; render(); } } }),
    ...(id && !ro() ? [el('button', { className: 'btn del', textContent: 'Supprimer', onclick: () => remove(kind, id) })] : []),
    el('button', { className: 'btn pri', textContent: 'Enregistrer', onclick: () => save() }));
}
function usedBy(pid) {
  const qs = Object.values(state.data.quetes).filter(e => e.obj.donneur === pid).map(e => e.obj.titre || '(sans titre)');
  return qs.length ? 'Quêtes données : ' + qs.join(', ') : 'Aucune quête donnée.';
}
async function save() {
  const { kind, obj, lang } = state.edit, K = KINDS[kind], be = backend(), S = src();
  const cacheSet = (p, v) => { const c = JSON.parse(localStorage.getItem('cache') || '{}'); c[p] = v; localStorage.setItem('cache', JSON.stringify(c)); };
  let id = state.edit.id;
  try {
    if (lang !== S) {
      const e = state.data[kind][id], texts = {};
      tsplit(K.fields, JSON.parse(JSON.stringify(obj)), '', texts);
      if (JSON.stringify(texts) !== e.rawTexts[lang]) {
        const p = `i18n/${lang}/${kind}/${id}.json`;
        e.tsha[lang] = await be.put(p, texts, e.tsha[lang], `traduction ${lang} : ${kind}/${id}`);
        e.texts[lang] = texts; e.rawTexts[lang] = JSON.stringify(texts); cacheSet(p, { obj: texts, sha: e.tsha[lang] });
      }
      localStorage.removeItem(dk(kind, id, lang));
      toast('Traduction enregistrée ✔'); state.edit = null; return render();
    }
    if (!id) {
      id = slug(K.name(obj));
      if (!id) return toast('Donne d’abord un nom / titre.', true);
      const base = id; let n = 2; while (state.data[kind][id]) id = `${base}-${n++}`;
    }
    obj.id = id;
    const pend = state.edit.pending;
    if (pend) {
      const ip = `images/${id}.${pend.ext}`;
      await be.putBin(ip, pend.dataUrl, `image : ${id}`);
      obj.image = ip; delete state.imgCache[ip]; state.edit.pending = null;
    }
    const prev = state.data[kind][id], texts = {};
    const struct = tsplit(K.fields, JSON.parse(JSON.stringify(obj)), '', texts);
    const msg = `${prev ? 'maj' : 'ajout'} ${K.one} : ${id}`;
    let sha = prev && prev.sha;
    if (!prev || JSON.stringify(struct) !== prev.rawStruct) { sha = await be.put(`${kind}/${id}.json`, struct, sha, msg); cacheSet(`${kind}/${id}.json`, { obj: struct, sha }); }
    let tsha = prev && prev.tsha[S];
    if (JSON.stringify(texts) !== (prev ? prev.rawTexts[S] : '{}')) { const p = `i18n/${S}/${kind}/${id}.json`; tsha = await be.put(p, texts, tsha, msg); cacheSet(p, { obj: texts, sha: tsha }); }
    state.data[kind][id] = {
      obj: tmerge(K.fields, struct, texts, ''), struct, rawStruct: JSON.stringify(struct), sha,
      texts: { ...(prev ? prev.texts : {}), [S]: texts }, rawTexts: { ...(prev ? prev.rawTexts : {}), [S]: JSON.stringify(texts) }, tsha: { ...(prev ? prev.tsha : {}), [S]: tsha }
    };
    localStorage.removeItem(dk(kind, state.edit.id, lang)); localStorage.removeItem(dk(kind, id, lang));
    toast('Enregistré ✔'); state.edit = null; render();
  } catch (e) { toast(e.message, true); }
}
async function remove(kind, id) {
  if (!confirm(`Supprimer définitivement « ${id} » (structure et toutes les traductions) ?`)) return;
  const be = backend();
  try {
    await be.del(`${kind}/${id}.json`, state.data[kind][id].sha, `suppression ${KINDS[kind].one} : ${id}`);
    for (const L of state.langs.langues) { const p = `i18n/${L}/${kind}/${id}.json`; const r = await be.get(p).catch(() => null); if (r) await be.del(p, r.sha, `suppression textes ${L} : ${id}`); }
    delete state.data[kind][id]; state.langs.langues.forEach(L => localStorage.removeItem(dk(kind, id, L))); state.edit = null; toast('Supprimé'); render();
  } catch (e) { toast(e.message, true); }
}
function missing(fields, obj, path, out, key, map, sm) {
  for (const f of fields) {
    if (f.show && !f.show(obj)) continue;
    if ((f.t === 'text' || f.t === 'area') && !f.raw && !f.opt && !map[key + f.k] && (sm === map || sm[key + f.k])) out.push(path + f.label);
    if (f.t === 'list') (obj[f.k] || []).forEach((it, i) => missing(f.fields(it), it, `${path}${f.label} #${i + 1} › `, out, `${key}${f.k}.${it.id}.`, map, sm));
  }
}
async function renderMissing() {
  const m = $('#main'), L = state.lang; let total = 0;
  if (L !== src()) await loadLang(L);
  if (state.tab !== 'manques' || state.edit) return;
  m.append(el('p', { className: 'mut', textContent: L === src() ? 'Textes laissés vides, à écrire.' : `Textes à traduire en ${L.toUpperCase()}.` }));
  for (const [kind, K] of Object.entries(KINDS)) for (const [id, e] of Object.entries(state.data[kind])) {
    const out = [], map = e.texts[L] || {}; missing(K.fields, e.struct, '', out, '', map, L === src() ? map : (e.texts[src()] || {})); if (!out.length) continue; total += out.length;
    m.append(el('details', { className: 'item' }, el('summary', {}, el('span', { textContent: `${K.name(e.obj) || id} (${out.length})` })), el('ul', {}, out.map(x => el('li', { textContent: x }))),
      el('button', { className: 'btn', textContent: 'Ouvrir', onclick: () => { state.tab = kind; open(kind, id); } })));
  }
  if (!total) m.append(el('p', { className: 'ok', textContent: 'Rien ne manque.' }));
}
function renderGenres() {
  const m = $('#main'), L = state.lang, S = src(), isSrc = L === S;
  if (!state.gd || state.gd.lang !== L) state.gd = { lang: L, art: state.gd ? state.gd.art : ARTS[0][0], ids: JSON.parse(JSON.stringify(state.genres)), labs: { ...(state.genreLabels[L] || {}) } };
  const gd = state.gd, art = gd.art, ids = (gd.ids[art] = gd.ids[art] || []);
  const sel = el('select', { onchange: () => { gd.art = sel.value; render(); } }, ARTS.map(([v, l]) => el('option', { value: v, textContent: l, selected: v === art })));
  m.append(el('p', { className: 'mut', textContent: isSrc ? 'Genres propres à chaque art. Ils alimentent les menus « genre » des quêtes.' : `Traduction des noms de genres en ${L.toUpperCase()} (la liste se modifie en ${S.toUpperCase()}).` }), el('label', {}, 'Art', sel));
  ids.forEach(id => {
    const key = `${art}.${id}`, hint = !isSrc && (state.genreLabels[S] || {})[key];
    const i = el('input', { value: gd.labs[key] || '', placeholder: hint || id, oninput: () => (gd.labs[key] = i.value) });
    m.append(el('div', { className: 'row' }, i, ...(isSrc ? [el('button', { className: 'mini del', textContent: '✕', onclick: () => { ids.splice(ids.indexOf(id), 1); render(); } })] : [])));
  });
  if (isSrc) {
    const n = el('input', { placeholder: 'Nouveau genre…' });
    m.append(el('div', { className: 'row' }, n, el('button', { className: 'btn', textContent: '+ Ajouter', onclick: () => {
      const label = n.value.trim(), id = slug(label); if (!id) return;
      if (ids.includes(id)) return toast('Ce genre existe déjà.', true);
      ids.push(id); gd.labs[`${art}.${id}`] = label; render();
    } })));
  }
  m.append(el('button', { className: 'btn pri', textContent: 'Enregistrer les genres', onclick: async () => {
    const be = backend(), msg = 'genres';
    try {
      const labs = Object.fromEntries(Object.entries(gd.labs).filter(([, v]) => v));
      if (isSrc && JSON.stringify(gd.ids) !== JSON.stringify(state.genres)) { state.genresSha = await be.put('genres.json', gd.ids, state.genresSha, msg); state.genres = JSON.parse(JSON.stringify(gd.ids)); }
      if (JSON.stringify(labs) !== JSON.stringify(state.genreLabels[L] || {})) { state.glSha[L] = await be.put(`i18n/${L}/genres.json`, labs, state.glSha[L], `${msg} ${L}`); state.genreLabels[L] = labs; }
      toast('Genres enregistrés ✔');
    } catch (e) { toast(e.message, true); }
  } }));
}
function renderSettings() {
  const c = store.cfg, m = $('#main'), lg = JSON.parse(JSON.stringify(state.langs));
  const f = (k, label, type = 'text', ph = '') => el('label', {}, label, el('input', { type, value: c[k] || '', placeholder: ph, autocomplete: 'off', oninput: e => (c[k] = e.target.value.trim()) }));
  m.append(
    el('p', { className: 'mut', textContent: 'Sans jeton, tout est stocké localement sur cet appareil (mode test). Avec jeton : un commit par enregistrement.' }),
    f('repo', 'Repo (propriétaire/nom)', 'text', 'toi/sharavan-content'), f('branch', 'Branche', 'text', 'main'),
    f('token', 'Jeton GitHub (fine-grained, ce repo seulement, Contents: lecture/écriture)', 'password'),
    el('div', { className: 'row' },
      el('button', { className: 'btn pri', textContent: 'Enregistrer et recharger', onclick: async () => { store.cfg = c; await loadAll(); renderLang(); toast('Réglages enregistrés'); } }),
      el('button', { className: 'btn', textContent: 'Vider le cache', onclick: () => { localStorage.removeItem('cache'); toast('Cache vidé'); } })),
    el('h3', { className: 'sub', textContent: 'Langues du jeu' }),
    el('label', {}, 'Langue source (celle où tu écris)', el('input', { value: state.langs.source, oninput: e => (lg.source = e.target.value.trim().toLowerCase()) })),
    el('label', {}, 'Langues (codes séparés par des virgules : fr, en, de…)', el('input', { value: state.langs.langues.join(', '), oninput: e => (lg.langues = e.target.value.split(',').map(x => x.trim().toLowerCase()).filter(Boolean)) })),
    el('button', { className: 'btn pri', textContent: 'Enregistrer les langues', onclick: async () => {
      if (!lg.source || !lg.langues.includes(lg.source)) lg.langues = [...new Set([lg.source || 'fr', ...lg.langues])];
      try { state.langsSha = await backend().put('langues.json', lg, state.langsSha, 'langues du jeu'); state.langs = { ...lg }; state.loaded = new Set(); renderLang(); toast('Langues enregistrées'); } catch (e) { toast(e.message, true); }
    } }));
}

// ───────────── Démarrage ─────────────
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => { });
(async () => { render(); await loadAll(); render(); })();
