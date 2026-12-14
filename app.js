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
const CIBLES = [...ARTS, ['voyage', 'Voyage']];
const QUARTIERS = [['global', 'Sharavan entière'], ...ARTS];
const AXES = [
  ['securite-liberte', 'Sécurité', 'Liberté'], ['innovation-perfectionnement', 'Innovation', 'Perfectionnement'],
  ['individu-collectif', 'Individu', 'Collectif'], ['ouverture-melange', 'Ouverture aux autres', 'Refus du mélange'],
  ['traditions-progression', 'Protection des traditions', 'Progression et intégration'],
  ['sacre-rationnel', 'Sacré', 'Rationnel'], ['plaisir-effort', 'Plaisir', 'Effort'], ['vertical-horizontal', 'Vertical', 'Horizontal']
];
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
const queteOpts = () => [['', '—'], ...Object.entries(state.data.quetes).map(([id, e]) => [id, e.obj.titre || id])];
const etapeOpts = root => [['', 'fin du scénario'], ...(root.etapes || []).map(e => [e.id, `${e.id} · ${e.type || ''}`])];
const lbl = (opts, v) => (opts.find(o => o[0] === v) || [, v || '?'])[1];

const COND_TYPES = [
  ['aleatoire', 'Hasard'], ['quete_terminee', 'Quête terminée'], ['ressource_absente', 'Ressource absente'],
  ['ressource_seuil', 'Seuil de ressource'], ['affinite', 'Affinité avec un personnage'],
  ['personnage_present', 'Personnage présent / absent'], ['nb_oeuvres', "Nombre d'œuvres d'un art"],
  ['position_axe', 'Position sur un axe'], ['jour_semaine', 'Jour de la semaine'], ['anciennete', 'Ancienneté de la Sharavan']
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
  jour_semaine: () => [S('jour', 'Jour', JOURS)],
  anciennete: () => [N('jours', 'Depuis au moins (jours)', { min: 0 })]
};
const condFields = o => [S('type', 'Type', COND_TYPES, { reset: true }), ...(COND[o.type] || (() => []))()];
const condLabel = o => lbl(COND_TYPES, o.type);
const CONDITIONS = (k, label) => L(k, label, condFields, { itemLabel: condLabel, make: () => ({ type: 'aleatoire' }) });
const MODE = k => S(k, 'Combinaison', [['tous', 'Toutes les conditions (ET)'], ['un', 'Au moins une (OU)']]);

const EFF_TYPES = [
  ['ressource', 'Ressource'], ['voix_axe', 'Voix sur un axe'], ['affinite', 'Affinité'], ['habitant_arrive', 'Arrivée d’un habitant'],
  ['habitant_part', 'Départ d’un habitant'], ['titre', 'Titre (mot / adjectif)'], ['apparence', 'Apparence d’un quartier'],
  ['recommandation', 'Recommandation d’œuvre'], ['lance_quete', 'Lance une quête']
];
const EFF = {
  ressource: () => [S('ressource', 'Ressource', RESSOURCES), N('delta', 'Variation (+/-)')],
  voix_axe: () => [S('quartier', 'Quartier', QUARTIERS), S('axe', 'Axe', AXES_OPTS), N('delta', 'Voix (+/-)')],
  affinite: () => [S('personnage', 'Personnage', persOpts), N('delta', 'Variation (+/-)')],
  habitant_arrive: () => [S('personnage', 'Personnage', persOpts)],
  habitant_part: () => [S('personnage', 'Personnage', persOpts)],
  titre: () => [S('partie', 'Partie', [['mot', 'mot'], ['adjectif', 'adjectif']]), T('valeur', 'Valeur')],
  apparence: () => [S('quartier', 'Quartier', QUARTIERS), T('valeur', 'Apparence (description)')],
  recommandation: () => [T('valeur', 'Œuvre')],
  lance_quete: () => [S('quete', 'Quête', queteOpts)]
};
const effFields = o => [S('type', 'Type', EFF_TYPES, { reset: true }), N('chance', 'Chance (%) — vide = toujours', { min: 0, max: 100, keep: ['chance'] }), ...(EFF[o.type] || (() => []))()];
const effLabel = o => lbl(EFF_TYPES, o.type) + (o.chance != null ? ` (${o.chance}%)` : '');
const EFFETS = (k, label) => L(k, label, effFields, { itemLabel: effLabel, make: () => ({ type: 'ressource' }) });

const VERS = S('vers', 'Étape suivante', (r) => etapeOpts(r));
const STEP_TYPES = [['texte', 'Texte'], ['choix', 'Choix'], ['aleatoire', 'Branches au hasard'], ['scrutin', 'Scrutin (vote)'], ['attente', 'Attente'], ['fin', 'Fin']];
const STEP = {
  texte: () => [A('texte', 'Texte'), VERS, EFFETS('effets', 'Effets')],
  choix: () => [A('texte', 'Texte'), L('choix', 'Choix (2 à 4)', () => [T('label', 'Libellé du choix'), VERS, EFFETS('effets', 'Effets du choix')], { itemLabel: c => c.label || '(choix)', make: () => ({ label: '' }), max: 4 })],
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
  fin: () => [S('issue', 'Issue', [['succes', 'succès'], ['echec', 'échec'], ['neutre', 'neutre']]), A('texte', 'Texte de fin'), EFFETS('effets', 'Effets')]
};
const stepFields = o => [S('type', 'Type d’écran', STEP_TYPES, { reset: true }), ...(STEP[o.type] || (() => []))()];

const dOpts = arr => [['', 'fin du dialogue'], ...(arr || []).map(n => [n.id, `${n.id} · ${(n.texte || n.type || '').slice(0, 24)}`])];
const DVERS = k => S('vers', 'Suite', (r, ctx) => dOpts(ctx[k]));
const DNODE_TYPES = [['perso', 'Réplique du personnage'], ['joueur', 'Choix du joueur'], ['hasard', 'Réaction au hasard (ses choix)']];
const DNODE = k => ({
  perso: () => [A('texte', 'Réplique'), L('variantes', 'Variantes (une tirée au hasard)', () => [A('texte', 'Variante')], { itemLabel: v => (v.texte || '(vide)').slice(0, 30), make: () => ({ texte: '' }) }), EFFETS('effets', 'Effets'), DVERS(k)],
  joueur: () => [L('choix', 'Réponses du joueur (2 à 4)', () => [T('label', 'Réponse'), DVERS(k), EFFETS('effets', 'Effets')], { itemLabel: c => c.label || '(réponse)', make: () => ({ label: '' }), max: 4 })],
  hasard: () => [L('branches', 'Réactions possibles du personnage', () => [N('chance', 'Poids / chance (%)', { min: 0, max: 100 }), DVERS(k)], { itemLabel: b => `${b.chance ?? '?'}% → ${b.vers || 'fin'}`, make: () => ({}) })]
});
const DIALOGUE = (k, label) => L(k, label, o => [S('type', 'Qui parle', DNODE_TYPES, { reset: true }), ...((DNODE(k)[o.type]) || (() => []))()],
  { itemLabel: o => `${o.id} · ${o.type === 'perso' ? (o.texte || '(vide)').slice(0, 22) : lbl(DNODE_TYPES, o.type)}`, make: () => ({ type: 'perso' }), auto: 'r' });

const PERSONNAGE = [
  T('nom', 'Nom'),
  S('quartier', 'Quartier', [['', '—'], ...ARTS]),
  B('unique', 'Habitant unique'),
  B('maire', 'Maire du quartier'),
  B('porteVoix', 'Porte-voix'),
  A('description', 'Description'),
  { t: 'image', k: 'image', label: 'Image' },
  PENCH,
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
];
const QUETE = [
  T('titre', 'Titre'),
  S('donneur', 'Donnée par', persOpts),
  S('repetition', 'Répétition', [['oneshot', 'Une seule fois (one-shot)'], ['repetitive', 'Répétitive']]),
  N('delaiJours', 'Délai avant retour (jours)', { min: 0, show: o => o.repetition === 'repetitive' }),
  S('prise', 'Comment elle arrive', [['tableau', 'Manuelle (tableau)'], ['aleatoire', 'Aléatoire'], ['automatique', 'Automatique (déclencheurs)']]),
  N('difficulte', 'Difficulté (1 à 5)', { min: 1, max: 5 }),
  A('resume', 'Résumé'),
  H('Déclencheurs'),
  MODE('declencheursMode'),
  CONDITIONS('declencheurs', 'Déclencheurs'),
  H('Objectifs (consommation)'),
  L('objectifs', 'Objectifs', () => [S('cible', 'Art / voyage', CIBLES), T('genre', 'Genre', { opt: true }), T('epoque', 'Époque', { opt: true }), N('nombre', 'Nombre', { min: 1 })],
    { itemLabel: o => `${lbl(CIBLES, o.cible)} ×${o.nombre || '?'}`, make: () => ({ nombre: 1 }) }),
  H('Écrans'),
  L('etapes', 'Écrans / étapes', stepFields, { itemLabel: (o) => `${o.id} · ${lbl(STEP_TYPES, o.type)}`, make: () => ({ type: 'texte' }), auto: 'e' }),
  H('Complications'),
  L('complications', 'Complications possibles', () => [A('texte', 'Texte'), N('chance', 'Chance (%)', { min: 0, max: 100 }), N('difficulteMin', 'Difficulté minimale', { min: 1, max: 5 }), EFFETS('effets', 'Effets')],
    { itemLabel: c => `${c.chance ?? '?'}% · diff ≥ ${c.difficulteMin ?? '?'}`, make: () => ({}) }),
  H('Récompenses'),
  EFFETS('recompenses', 'Effets en cas de réussite')
];
const KINDS = {
  personnages: { title: 'Personnages', one: 'personnage', fields: PERSONNAGE, name: o => o.nom, sub: o => [o.maire && 'maire', o.unique && 'unique', o.quartier].filter(Boolean).join(' · ') },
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
      const r = await call(path, { method: 'PUT', body: JSON.stringify({ message: msg, content: b64(JSON.stringify(obj, null, 2) + '\n'), sha, branch: br }) });
      return r.content.sha;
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
const state = { imgCache: {}, tab: 'personnages', data: { personnages: {}, quetes: {} }, edit: null, q: '' };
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
  try {
    for (const kind of Object.keys(KINDS)) {
      const files = await be.list(kind);
      const out = {};
      await Promise.all(files.map(async f => {
        const path = `${kind}/${f.name}`, id = f.name.replace(/\.json$/, '');
        const c = cache[path];
        if (c && c.sha === f.sha && be.name === 'GitHub') return (out[id] = c);
        const r = await be.get(path);
        if (r) out[id] = cache[path] = r;
      }));
      state.data[kind] = out;
    }
    localStorage.setItem('cache', JSON.stringify(cache));
  } catch (e) {
    toast('Hors ligne ou erreur : cache utilisé. ' + e.message, true);
    for (const kind of Object.keys(KINDS)) {
      state.data[kind] = {};
      for (const [p, v] of Object.entries(cache)) if (p.startsWith(kind + '/')) state.data[kind][p.slice(kind.length + 1).replace(/\.json$/, '')] = v;
    }
  }
}

// ───────────── Rendu des formulaires ─────────────
function draft() { if (state.edit) localStorage.setItem(`draft:${state.edit.kind}:${state.edit.id || '_new'}`, JSON.stringify(state.edit.obj)); }

function renderFields(fields, obj, root, rerender, ctx = {}) {
  const f = el('div');
  for (const d of fields) {
    if (d.show && !d.show(obj)) continue;
    f.append(renderField(d, obj, root, rerender, ctx));
  }
  return f;
}
function renderField(d, obj, root, rerender, ctx = {}) {
  const change = () => draft();
  switch (d.t) {
    case 'play': return el('button', { className: 'btn', textContent: d.label, onclick: () => play(d.which) });
    case 'image': return imageField(d, obj);
    case 'head': return el('h3', { className: 'sub', textContent: d.label });
    case 'text': case 'num': {
      const i = el('input', { type: d.t === 'num' ? 'number' : 'text', value: obj[d.k] ?? '' });
      if (d.min != null) i.min = d.min; if (d.max != null) i.max = d.max;
      if (d.t === 'num') i.inputMode = 'decimal';
      i.oninput = () => { if (i.value === '') delete obj[d.k]; else obj[d.k] = d.t === 'num' ? Number(i.value) : i.value; change(); };
      return el('label', {}, d.label, i);
    }
    case 'area': {
      const i = el('textarea', { value: obj[d.k] ?? '' });
      i.oninput = () => { obj[d.k] = i.value; change(); };
      return el('label', {}, d.label, i);
    }
    case 'bool': {
      const i = el('input', { type: 'checkbox', checked: !!obj[d.k] });
      i.onchange = () => { obj[d.k] = i.checked; change(); };
      return el('label', { className: 'chk' }, i, d.label);
    }
    case 'select': {
      const opts = typeof d.opts === 'function' ? d.opts(root, ctx) : d.opts;
      const s = el('select');
      if (!opts.some(o => o[0] === (obj[d.k] ?? ''))) s.append(el('option', { value: '', textContent: '—' }));
      opts.forEach(([v, l]) => s.append(el('option', { value: v, textContent: l, selected: v === (obj[d.k] ?? '') })));
      if (obj[d.k] == null && !opts.some(o => o[0] === '')) s.value = opts[0] ? '' : '';
      s.onchange = () => {
        if (d.reset) { for (const k of Object.keys(obj)) if (!['id', 'type', 'chance'].includes(k)) delete obj[k]; }
        if (s.value === '') delete obj[d.k]; else obj[d.k] = s.value;
        change(); if (d.reset) rerender();
      };
      return el('label', {}, d.label, s);
    }
    case 'axes': {
      const v = (obj[d.k] = obj[d.k] || {});
      const box = el('div', {}, el('h3', { className: 'sub', textContent: d.label }));
      for (const [id, a, b] of AXES) {
        const out = el('span'), r = el('input', { type: 'range', min: -3, max: 3, step: 1, value: v[id] ?? 0 });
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
        det.append(el('summary', {}, el('span', { textContent: d.itemLabel ? d.itemLabel(it) : (it.type || '…') }), mv(-1), mv(1), rm));
        det.append(renderFields(d.fields(it), it, root, rerender, { ...ctx, [d.k]: arr }));
        if (state.open && state.open.has(det.dataset.k = `${d.k}:${it.id || i}`)) det.open = true;
        det.ontoggle = () => { state.open = state.open || new Set(); det.open ? state.open.add(det.dataset.k) : state.open.delete(det.dataset.k); };
        box.append(det);
      });
      if (!d.max || arr.length < d.max) box.append(el('button', {
        className: 'btn', textContent: '+ Ajouter', onclick: () => {
          const n = d.make ? d.make() : {};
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
  if (state.edit && state.edit.pending) return state.edit.pending.dataUrl;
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
  box.ondrop = e => { e.preventDefault(); box.classList.remove('over'); take(e.dataTransfer.files[0]); };
  box.append(prev, el('div', {}, el('div', { textContent: 'Glisse une image ici, ou' }),
    el('div', { className: 'row' }, el('button', { className: 'btn', textContent: 'Choisir un fichier', onclick: () => inp.click() }),
      el('button', { className: 'btn del', textContent: 'Retirer', onclick: () => { state.edit.pending = null; delete obj.image; paint(); } })), inp));
  paint();
  return el('div', {}, el('h3', { className: 'sub', textContent: d.label }), box);
}

// ───────────── Lecteur de dialogue ─────────────
function closePlayer() { $('#player').hidden = true; document.body.classList.remove('playing'); }
async function play(key) {
  const { obj } = state.edit, nodes = obj[key] || [], P = $('#player');
  if (!nodes.length) return toast('Ce dialogue est vide.', true);
  const url = await imgUrl(obj), name = obj.nom || 'Personnage';
  const byId = id => nodes.find(n => n.id === id);
  const pick = arr => { const t = arr.reduce((s, b) => s + (b.chance ?? 1), 0); let r = Math.random() * t; for (const b of arr) { r -= b.chance ?? 1; if (r <= 0) return b; } return arr[arr.length - 1]; };
  const show = (who, text, buttons, note) => {
    P.replaceChildren(el('div', { className: 'ph' }, portrait(url, 'sm'), el('b', { textContent: who }), el('button', { className: 'mini', textContent: '✕', onclick: closePlayer })),
      el('p', { className: 'say', textContent: text || '…' }), ...(note ? [el('small', { className: 'mut', textContent: note })] : []), el('div', { className: 'btns' }, buttons));
    P.hidden = false; document.body.classList.add('playing');
  };
  const end = () => show('', '— fin du dialogue —', [el('button', { className: 'btn', textContent: '↺ Rejouer', onclick: () => go(nodes[0], 0) })]);
  const go = (n, depth) => {
    if (!n || depth > 60) return end();
    if (n.type === 'hasard') { const b = (n.branches || []).length ? pick(n.branches) : null; return go(b && byId(b.vers), depth + 1); }
    const note = (n.effets || []).length ? 'Effets : ' + n.effets.map(effLabel).join(', ') : '';
    if (n.type === 'joueur') {
      return show('Toi', 'Que réponds-tu ?', (n.choix || []).map(c => el('button', { className: 'btn', textContent: c.label || '…', onclick: () => go(byId(c.vers), depth + 1) })));
    }
    const lines = [n.texte, ...(n.variantes || []).map(v => v.texte)].filter(x => x != null);
    const t = lines[Math.floor(Math.random() * lines.length)];
    const nx = byId(n.vers);
    show(name, t, [el('button', { className: 'btn pri', textContent: nx ? 'Suivant ›' : 'Fin', onclick: () => go(nx, depth + 1) })], note);
  };
  go(nodes[0], 0);
}

// ───────────── Vues ─────────────
function renderTabs() {
  const t = $('#tabs'); t.replaceChildren();
  [['personnages', 'Personnages'], ['quetes', 'Quêtes'], ['manques', 'Manques'], ['reglages', 'Réglages']].forEach(([k, l]) =>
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
  document.body.append(el('button', { className: 'fab', textContent: '+', onclick: () => open(kind, null) }));
}
function open(kind, id) {
  let obj = id ? JSON.parse(JSON.stringify(state.data[kind][id].obj)) : {};
  const d = localStorage.getItem(`draft:${kind}:${id || '_new'}`);
  if (d && confirm('Un brouillon non enregistré existe. Le reprendre ?')) obj = JSON.parse(d);
  state.edit = { kind, id, obj }; state.open = new Set(); render(); scrollTo(0, 0);
}
function renderEdit() {
  const { kind, id, obj } = state.edit, K = KINDS[kind], m = $('#main'), bar = $('#bar');
  const form = el('div');
  const paint = () => { const y = scrollY; form.replaceChildren(renderFields(K.fields, obj, obj, paint)); scrollTo(0, y); };
  m.append(el('h2', { textContent: id ? `${K.one} · ${id}` : `Nouveau ${K.one}` }));
  m.append(form);
  paint();
  const stat = id ? kind === 'personnages' ? usedBy(id) : '' : '';
  if (stat) m.append(el('p', { className: 'mut', textContent: stat }));
  bar.hidden = false;
  bar.append(
    el('button', { className: 'btn', textContent: 'Fermer', onclick: () => { if (confirm('Fermer ? (le brouillon est conservé)')) { state.edit = null; render(); } } }),
    ...(id ? [el('button', { className: 'btn del', textContent: 'Supprimer', onclick: () => remove(kind, id) })] : []),
    el('button', { className: 'btn pri', textContent: 'Enregistrer', onclick: () => save() }));
}
function usedBy(pid) {
  const qs = Object.values(state.data.quetes).filter(e => e.obj.donneur === pid).map(e => e.obj.titre || '(sans titre)');
  return qs.length ? 'Quêtes données : ' + qs.join(', ') : 'Aucune quête donnée.';
}
async function save() {
  const { kind, obj } = state.edit, K = KINDS[kind];
  let id = state.edit.id;
  if (!id) {
    id = slug(K.name(obj));
    if (!id) return toast('Donne d’abord un nom / titre.', true);
    const base = id; let n = 2; while (state.data[kind][id]) id = `${base}-${n++}`;
  }
  obj.id = id;
  try {
    const pend = state.edit.pending;
    if (pend) {
      const ip = `images/${id}.${pend.ext}`;
      await backend().putBin(ip, pend.dataUrl, `image : ${id}`);
      obj.image = ip; delete state.imgCache[ip]; state.edit.pending = null;
    }
  } catch (e) { return toast(e.message, true); }
  const path = `${kind}/${id}.json`, prev = state.data[kind][id];
  try {
    const sha = await backend().put(path, obj, prev && prev.sha, `${prev ? 'maj' : 'ajout'} ${K.one} : ${id}`);
    state.data[kind][id] = { obj: JSON.parse(JSON.stringify(obj)), sha };
    const cache = JSON.parse(localStorage.getItem('cache') || '{}'); cache[path] = state.data[kind][id]; localStorage.setItem('cache', JSON.stringify(cache));
    localStorage.removeItem(`draft:${kind}:${state.edit.id || '_new'}`);
    state.edit.id = id; draft(); localStorage.removeItem(`draft:${kind}:${id}`);
    toast('Enregistré ✔'); state.edit = null; render();
  } catch (e) { toast(e.message, true); }
}
async function remove(kind, id) {
  if (!confirm(`Supprimer définitivement « ${id} » ?`)) return;
  try {
    await backend().del(`${kind}/${id}.json`, state.data[kind][id].sha, `suppression ${KINDS[kind].one} : ${id}`);
    delete state.data[kind][id]; localStorage.removeItem(`draft:${kind}:${id}`); state.edit = null; toast('Supprimé'); render();
  } catch (e) { toast(e.message, true); }
}
function missing(fields, obj, path, out) {
  for (const f of fields) {
    if (f.show && !f.show(obj)) continue;
    if ((f.t === 'text' || f.t === 'area') && !f.opt && !obj[f.k]) out.push(path + f.label);
    if (f.t === 'list') (obj[f.k] || []).forEach((it, i) => missing(f.fields(it), it, `${path}${f.label} #${i + 1} › `, out));
  }
}
function renderMissing() {
  const m = $('#main'); let total = 0;
  m.append(el('p', { className: 'mut', textContent: 'Textes laissés vides, à écrire.' }));
  for (const [kind, K] of Object.entries(KINDS)) for (const [id, e] of Object.entries(state.data[kind])) {
    const out = []; missing(K.fields, e.obj, '', out); if (!out.length) continue; total += out.length;
    m.append(el('details', { className: 'item' }, el('summary', {}, el('span', { textContent: `${K.name(e.obj) || id} (${out.length})` })), el('ul', {}, out.map(x => el('li', { textContent: x }))),
      el('button', { className: 'btn', textContent: 'Ouvrir', onclick: () => { state.tab = kind; open(kind, id); } })));
  }
  if (!total) m.append(el('p', { className: 'ok', textContent: 'Rien ne manque.' }));
}
function renderSettings() {
  const c = store.cfg, m = $('#main');
  const f = (k, label, type = 'text', ph = '') => el('label', {}, label, el('input', { type, value: c[k] || '', placeholder: ph, autocomplete: 'off', oninput: e => (c[k] = e.target.value.trim()) }));
  m.append(
    el('p', { className: 'mut', textContent: 'Sans jeton, tout est stocké localement sur cet appareil (mode test). Avec jeton : un commit par enregistrement.' }),
    f('repo', 'Repo (propriétaire/nom)', 'text', 'toi/sharavan-content'), f('branch', 'Branche', 'text', 'main'),
    f('token', 'Jeton GitHub (fine-grained, ce repo seulement, Contents: lecture/écriture)', 'password'),
    el('div', { className: 'row' },
      el('button', { className: 'btn pri', textContent: 'Enregistrer et recharger', onclick: async () => { store.cfg = c; await loadAll(); toast('Réglages enregistrés'); } }),
      el('button', { className: 'btn', textContent: 'Vider le cache', onclick: () => { localStorage.removeItem('cache'); toast('Cache vidé'); } })));
}

// ───────────── Démarrage ─────────────
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => { });
(async () => { render(); await loadAll(); render(); })();
