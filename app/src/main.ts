/**
 * Cablage de l'interface des combinaisons d'actions.
 *
 * Ce module ne calcule RIEN : il tient la saisie, appelle le noyau, et confie
 * a `modele`, `vue` et `export` — tous purs — la lecture de la saisie et la
 * mise en forme. L'ecran et la note appellent les memes fonctions de `vue`.
 */

import { avertissementAnnexeLu, brancherFeuilles, definirLangue, echapper, langueDuDocument, lireAnnexe, noteDeCalculHtml, telechargerNotePdf, notationHtml, optionsAnnexe, ouvrirOuTelecharger, telecharger, type AnnexeNationale, type BarreFeuilles, type Json } from 'aedificium-ui';
import {
  CATEGORIES,
  actionsClimatiques,
  combinerEffets,
  en1990Recommande,
  enveloppes,
  genererCombinaisons,
  type Categorie,
  type Options,
  type ProfilCombinaisons,
} from '../../src/index';
import { champsCoefficientsHtml, coefficientsEnChaines } from './annexe';
import { identifiantLibre, lireModele, nomsDesEffets, relire, saisieParDefaut, serialiser, type LigneAction, type Nature, type Saisie } from './modele';
import { messageDErreur, rendreResultats, tableauActions, tableauEnveloppes, tableauGamma, type Resultat } from './vue';
import { combinaisonsEnCsv, combinaisonsEnXlsx } from './export';
import { noteDuCalcul } from './note';
import { phrase, textes } from './textes';
import './style.css';
import { brancherAides, brancherColonnes, langueCourante } from 'aedificium-ui';
import { aide, attributAide } from './aides';

// La langue d'abord : tout rendu la lit (`index.html` ou `en/index.html`).
definirLangue(langueDuDocument(document));

/** Profil et annexe du dernier calcul valide : ce que lisent l'ecran, le classeur et la note. */
let profilCourant: ProfilCombinaisons = en1990Recommande();
let annexeCourante: AnnexeNationale = 'recommande';
const CLE_STOCKAGE = 'combinaisons-actions/saisie';
const CLE_CARTOUCHE = 'combinaisons-actions:cartouche';

function exige<T extends Element>(selecteur: string): T {
  const e = document.querySelector<T>(selecteur);
  if (e === null) throw new Error(`Élément absent de la page : ${selecteur}`);
  return e;
}

const formulaire = exige<HTMLFormElement>('#formulaire');

// Infobulles d'aide des champs (aedificium-ui) : survol du libelle, focus au clavier, toucher.
// Delegation sur la racine : les listes regenerees gardent leur aide.
brancherAides(formulaire, aide);
const zones = {
  editeur: exige<HTMLElement>('[data-role="editeur"]'),
  erreur: exige<HTMLElement>('[data-role="erreur"]'),
  actions: exige<HTMLElement>('[data-role="actions"]'),
  gamma: exige<HTMLElement>('[data-role="gamma"]'),
  resultats: exige<HTMLElement>('[data-role="resultats"]'),
  enveloppes: exige<HTMLElement>('[data-role="enveloppes"]'),
  sectionEnveloppes: exige<HTMLElement>('[data-role="section-enveloppes"]'),
};
const champEffets = exige<HTMLInputElement>('[data-champ="nomsEffets"]');
const categorieNeige = exige<HTMLSelectElement>('[data-role="categorie-neige"]');
const sectionSorties = exige<HTMLElement>('#sorties');
const champProjet = exige<HTMLInputElement>('[data-role="projet"]');
const champElement = exige<HTMLInputElement>('[data-role="element"]');
const bandeauAnnexe = exige<HTMLElement>('[data-role="bandeau-annexe"]');

let saisie: Saisie = charger() ?? saisieParDefaut();

/**
 * Feuilles de calcul d'un projet de la suite. Dans un projet, chaque saisie
 * va dans la feuille courante, pas dans la memoire « hors projet » de l'app.
 */
let barre: BarreFeuilles | null = null;
let dernier: Resultat | null = null;

// --- Stockage local ---------------------------------------------------------------

function charger(): Saisie | null {
  try {
    const t = window.localStorage.getItem(CLE_STOCKAGE);
    return t === null ? null : relire(t);
  } catch {
    return null;
  }
}

function memoriser(): void {
  try {
    window.localStorage.setItem(CLE_STOCKAGE, serialiser(saisie));
  } catch {
    // Stockage indisponible (navigation privee) : la page fonctionne sans.
  }
}

/** Cartouche de la note : champs absents ou illisibles valent chaine vide. */
function lireCartouche(): { projet: string; element: string } {
  try {
    const t = window.localStorage.getItem(CLE_CARTOUCHE);
    const o = t === null ? null : (JSON.parse(t) as Record<string, unknown> | null);
    return {
      projet: typeof o?.projet === 'string' ? o.projet : '',
      element: typeof o?.element === 'string' ? o.element : '',
    };
  } catch {
    return { projet: '', element: '' };
  }
}

// --- Editeur ----------------------------------------------------------------------

function optionsCategorie(choisie: Categorie): string {
  return CATEGORIES.map((c) => `<option value="${c}"${c === choisie ? ' selected' : ''}>${notationHtml(textes().categories[c])}</option>`).join('');
}

function ligneEditeur(l: LigneAction, i: number, noms: string[]): string {
  const t = textes();
  const champ = (nom: string, valeur: string, classe = '') =>
    `<input type="text" class="${classe}" data-ligne="${i}" data-champ="${nom}" value="${echapper(valeur)}" aria-label="${echapper(t.aria.champ(nom, i + 1))}" />`;
  const nature = (['permanente', 'variable', 'accidentelle'] as const)
    .map((n) => `<option value="${n}"${n === l.nature ? ' selected' : ''}>${t.natures[n]}</option>`)
    .join('');
  const detail =
    l.nature === 'variable'
      ? `<select data-ligne="${i}" data-champ="categorie" aria-label="${echapper(t.aria.categorie(i + 1))}">${optionsCategorie(l.categorie)}</select>`
      : l.nature === 'permanente'
        ? `<label class="case"><input type="checkbox" data-ligne="${i}" data-champ="peutEtreFavorable"${l.peutEtreFavorable ? ' checked' : ''} /><span>${t.peutEtreFavorable}</span></label>`
        : '';
  const groupe = l.nature === 'variable' ? champ('groupe', l.groupe) : '';
  const effets = noms.map((_, k) => `<td>${champ(`effet-${k}`, l.effets[k] ?? '', 'effet')}</td>`).join('');
  return (
    `<tr><td>${champ('id', l.id, 'id')}</td><td>${champ('nom', l.nom)}</td>` +
    `<td><select data-ligne="${i}" data-champ="nature" data-structure="1" aria-label="${echapper(t.aria.nature(i + 1))}">${nature}</select></td>` +
    `<td>${detail}</td><td>${groupe}</td>${effets}` +
    `<td><button type="button" class="retirer" data-action="retirer" data-ligne="${i}" aria-label="${echapper(t.aria.retirer(i + 1))}">×</button></td></tr>`
  );
}

function rendreEditeur(): void {
  const noms = nomsDesEffets(saisie);
  const e = textes().entetes;
  zones.editeur.innerHTML =
    `<table class="actions"><thead><tr><th${attributAide('actions/id')}>${e.id}</th><th${attributAide('actions/nom')}>${e.nom}</th><th${attributAide('actions/nature')}>${e.nature}</th><th${attributAide('actions/categorie')}>${e.categorie}</th><th${attributAide('actions/groupe')}>${e.groupe}</th>` +
    noms.map((n) => `<th${attributAide('actions/effet')}>${notationHtml(n)}</th>`).join('') +
    '<th></th></tr></thead><tbody>' +
    saisie.actions.map((l, i) => ligneEditeur(l, i, noms)).join('') +
    '</tbody></table>';
}

/** Champs de l'annexe : options du choix et tableau des coefficients (valeurs posees par `ecrireAnnexe`). */
function rendreCoefficients(): void {
  exige<HTMLSelectElement>('[data-champ="annexe"]').innerHTML = optionsAnnexe(saisie.annexe);
  exige<HTMLElement>('[data-role="coefficients"]').innerHTML = champsCoefficientsHtml();
}

/** Annexe et coefficients : le choix d'annexe et chaque coefficient reprennent la saisie. */
function ecrireAnnexe(): void {
  exige<HTMLSelectElement>('[data-champ="annexe"]').value = saisie.annexe;
  for (const e of formulaire.querySelectorAll<HTMLInputElement>('[data-coef]')) e.value = saisie.coefficients[e.dataset.coef ?? ''] ?? '';
}

/** Bandeau de l'annexe luxembourgeoise : visible tant que ses valeurs ne sont pas lues. */
function montrerBandeau(): void {
  const texte = saisie.annexe === 'lu' ? avertissementAnnexeLu() : '';
  bandeauAnnexe.textContent = texte;
  bandeauAnnexe.hidden = texte === '';
}

function ecrireOptions(): void {
  champEffets.value = saisie.nomsEffets;
  ecrireAnnexe();
  for (const e of formulaire.querySelectorAll<HTMLInputElement | HTMLSelectElement>('[data-option]')) {
    const cle = e.dataset.option as keyof Options;
    const v = saisie.options[cle];
    if (e instanceof HTMLInputElement && e.type === 'checkbox') e.checked = v === true;
    else e.value = String(v);
  }
}

// --- Calcul -----------------------------------------------------------------------

function montrerErreur(message: string | null): void {
  zones.erreur.hidden = message === null;
  zones.erreur.textContent = message ?? '';
}

/**
 * Recalcule et repeint. Une saisie illisible laisse en place le dernier
 * resultat valide, sous une erreur bien visible.
 */
function recalculer(): void {
  if (barre?.dansUnProjet()) barre.signaler();
  else memoriser();
  montrerBandeau();
  const lecture = lireModele(saisie);
  if (!lecture.ok) return montrerErreur(lecture.message);
  try {
    const combinaisons = genererCombinaisons(lecture.actions, lecture.options, lecture.profil);
    const valeurs = combinerEffets(combinaisons, lecture.effets, lecture.nomsEffets.length);
    dernier = { actions: lecture.actions, nomsEffets: lecture.nomsEffets, effets: lecture.effets, valeurs, enveloppes: enveloppes(valeurs, lecture.nomsEffets.length) };
  } catch (e) {
    return montrerErreur(messageDErreur(e));
  }
  profilCourant = lecture.profil;
  annexeCourante = lecture.annexe;
  montrerErreur(null);
  zones.actions.innerHTML = tableauActions(dernier.actions, profilCourant);
  zones.gamma.innerHTML = tableauGamma(profilCourant);
  zones.resultats.innerHTML = rendreResultats(dernier);
  const env = tableauEnveloppes(dernier);
  zones.sectionEnveloppes.hidden = env === '';
  zones.enveloppes.innerHTML = env;
}

// --- Evenements -------------------------------------------------------------------

formulaire.addEventListener('input', (evenement) => {
  const cible = evenement.target;
  if (!(cible instanceof HTMLInputElement || cible instanceof HTMLSelectElement)) return;

  if (cible.dataset.option !== undefined) {
    const cle = cible.dataset.option as keyof Options;
    const valeur = cible instanceof HTMLInputElement && cible.type === 'checkbox' ? cible.checked : cible.value;
    saisie.options = { ...saisie.options, [cle]: valeur } as Options;
    return recalculer();
  }

  // Annexe : chaque coefficient reprend la valeur de la nouvelle annexe, puis reste modifiable.
  if (cible.dataset.champ === 'annexe' && cible instanceof HTMLSelectElement) {
    saisie.annexe = lireAnnexe(cible.value);
    saisie.coefficients = coefficientsEnChaines(saisie.annexe);
    ecrireAnnexe();
    return recalculer();
  }
  if (cible.dataset.coef !== undefined) {
    saisie.coefficients = { ...saisie.coefficients, [cible.dataset.coef]: cible.value };
    return recalculer();
  }

  if (cible.dataset.champ === 'nomsEffets') {
    saisie.nomsEffets = cible.value;
    // La structure de l'editeur (une colonne par effet) change : on la
    // reconstruit, en gardant le focus dans ce champ, qui est hors du tableau.
    rendreEditeur();
    return recalculer();
  }

  const i = Number(cible.dataset.ligne);
  const ligne = saisie.actions[i];
  const champ = cible.dataset.champ;
  if (ligne === undefined || champ === undefined) return;

  if (champ === 'peutEtreFavorable' && cible instanceof HTMLInputElement) ligne.peutEtreFavorable = cible.checked;
  else if (champ === 'nature') ligne.nature = cible.value as Nature;
  else if (champ === 'categorie') ligne.categorie = cible.value as Categorie;
  else if (champ.startsWith('effet-')) ligne.effets[Number(champ.slice(6))] = cible.value;
  else if (champ === 'id' || champ === 'nom' || champ === 'groupe') ligne[champ] = cible.value;

  // Changer la nature change les colonnes de la ligne : on reconstruit.
  if (cible.dataset.structure === '1') rendreEditeur();
  recalculer();
});

// `change` couvre les listes deroulantes et cases que certains navigateurs ne
// signalent pas par `input`.
formulaire.addEventListener('change', (evenement) => {
  const cible = evenement.target;
  if (cible instanceof HTMLSelectElement || (cible instanceof HTMLInputElement && cible.type === 'checkbox')) {
    cible.dispatchEvent(new Event('input', { bubbles: true }));
  }
});

// Le cartouche vit hors du formulaire de saisie : le modifier ne relance pas le calcul.
sectionSorties.addEventListener('input', () => {
  try {
    window.localStorage.setItem(CLE_CARTOUCHE, JSON.stringify({ projet: champProjet.value, element: champElement.value }));
  } catch {
    // Stockage indisponible : la note lit directement les champs.
  }
});

function ajouter(nature: Nature): void {
  saisie.actions.push({
    id: identifiantLibre(saisie, nature),
    nom: '',
    nature,
    categorie: 'A',
    groupe: '',
    peutEtreFavorable: false,
    effets: [],
  });
  rendreEditeur();
  recalculer();
}

/** Telechargement d'octets (le classeur) : `telecharger` d'aedificium-ui ne prend que du texte. */
function telechargerOctets(nom: string, octets: Uint8Array, type: string): void {
  // Copie dans un ArrayBuffer propre : le type BlobPart refuse un tampon
  // potentiellement partage (SharedArrayBuffer).
  const tampon = octets.buffer.slice(octets.byteOffset, octets.byteOffset + octets.byteLength) as ArrayBuffer;
  const url = URL.createObjectURL(new Blob([tampon], { type }));
  const lien = document.createElement('a');
  lien.href = url;
  lien.download = nom;
  document.body.appendChild(lien);
  lien.click();
  lien.remove();
  URL.revokeObjectURL(url);
}

document.addEventListener('click', (evenement) => {
  const cible = evenement.target;
  if (!(cible instanceof HTMLElement)) return;
  const action = cible.dataset.action;
  if (action === undefined) return;

  if (action === 'ajouter-permanente') return ajouter('permanente');
  if (action === 'ajouter-variable') return ajouter('variable');
  if (action === 'ajouter-accidentelle') return ajouter('accidentelle');
  if (action === 'retirer') {
    saisie.actions.splice(Number(cible.dataset.ligne), 1);
    rendreEditeur();
    return recalculer();
  }
  if (action === 'enregistrer') {
    return telecharger('combinaisons-actions.json', serialiser(saisie), 'application/json;charset=utf-8');
  }
  if (action === 'reinitialiser') {
    saisie = saisieParDefaut();
    ecrireOptions();
    rendreEditeur();
    return recalculer();
  }

  if (!action.startsWith('exporter-')) return;
  if (dernier === null) return montrerErreur(textes().messages.rienAExporter);
  const date = new Date().toISOString().slice(0, 10);
  if (action === 'exporter-csv') {
    telecharger('combinaisons.csv', combinaisonsEnCsv(dernier), 'text/csv;charset=utf-8');
  } else if (action === 'exporter-xlsx') {
    telechargerOctets('combinaisons.xlsx', combinaisonsEnXlsx(dernier, profilCourant), 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  } else if (action === 'exporter-note' || action === 'exporter-note-pdf') {
    const cartouche = { projet: champProjet.value, element: champElement.value, date };
    const noteCalc = noteDuCalcul(profilCourant, dernier, saisie.options, cartouche, annexeCourante);
    // PDF construit au clic ; en cas d'echec, la note HTML prend le relais.
    if (action === 'exporter-note-pdf') void telechargerNotePdf('combinaisons-note.pdf', noteCalc, '').catch(() => ouvrirOuTelecharger('combinaisons-note.html', noteDeCalculHtml(noteCalc)));
    else ouvrirOuTelecharger('combinaisons-note.html', noteDeCalculHtml(noteCalc));
  }
});

async function lireFichier(entree: HTMLInputElement): Promise<string | null> {
  const f = entree.files?.[0];
  entree.value = '';
  return f === undefined ? null : f.text();
}

exige<HTMLInputElement>('[data-role="ouvrir"]').addEventListener('change', async (e) => {
  const texte = await lireFichier(e.target as HTMLInputElement);
  if (texte === null) return;
  try {
    saisie = relire(texte);
  } catch (err) {
    return montrerErreur(messageDErreur(err));
  }
  ecrireOptions();
  rendreEditeur();
  recalculer();
});

exige<HTMLInputElement>('[data-role="importer"]').addEventListener('change', async (e) => {
  const texte = await lireFichier(e.target as HTMLInputElement);
  if (texte === null) return;
  try {
    const r = actionsClimatiques(texte, categorieNeige.value === 'neige-haute' ? 'neige-haute' : 'neige');
    // Les actions importees remplacent la neige et le vent deja saisis.
    saisie.actions = saisie.actions.filter((a) => !(a.nature === 'variable' && (a.categorie === 'vent' || a.categorie === 'neige' || a.categorie === 'neige-haute')));
    for (const a of r.actions) {
      saisie.actions.push({ id: a.id, nom: phrase(a.nom), nature: 'variable', categorie: a.categorie, groupe: a.groupe ?? '', peutEtreFavorable: false, effets: [] });
    }
    rendreEditeur();
    recalculer();
    if (r.ignores.length > 0) montrerErreur(r.ignores.map(phrase).join(' '));
  } catch (err) {
    montrerErreur(messageDErreur(err));
  }
});

const cartouche = lireCartouche();
champProjet.value = cartouche.projet;
champElement.value = cartouche.element;

barre = brancherFeuilles({
  app: 'combinaisons-actions',
  nomApp: exige<HTMLElement>('header h1').textContent ?? 'combinaisons-actions',
  conteneur: exige<HTMLElement>('[data-role="feuilles"]'),
  lire: () => JSON.parse(serialiser(saisie)) as Json,
  charger: (d) => {
    saisie = d === null ? saisieParDefaut() : relire(JSON.stringify(d));
    ecrireOptions();
    rendreEditeur();
    recalculer();
  },
});

rendreCoefficients();
ecrireOptions();
rendreEditeur();
recalculer();

/**
 * Colonnes redimensionnables (aedificium-ui) : la saisie et les resultats se partagent la largeur au
 * gre de l'utilisateur, largeurs gardees dans ce navigateur, double-clic pour revenir
 * aux largeurs par defaut. Seulement au-dessus de 60rem ; en dessous, la feuille de
 * style empile les colonnes et rien n'est applique.
 */
const grille = document.querySelector('main');
if (grille instanceof HTMLElement) {
  brancherColonnes(grille, {
    cle: 'combinaisons-actions',
    minimums: [320, 400],
    actifSi: '(min-width: 60.01rem)',
    libelle:
      langueCourante() === 'en'
        ? 'Drag to resize the columns; double-click: default widths'
        : 'Tirer pour redimensionner les colonnes ; double-clic : largeurs par défaut',
  });
}

// Hors navigateur (tests), pas de service worker.
if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
  void import('./pwa').then((m) => m.enregistrerServiceWorker());
}
