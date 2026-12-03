/**
 * Textes des infobulles d'aide des champs (aedificium-ui, `brancherAides`). PUR.
 *
 * Cle : le `data-champ` (ou `data-role`, ou `data-option`) d'un champ de la page. Texte [francais, anglais],
 * lu au rendu dans la langue courante. Une clause n'est citee que si elle est sure.
 */

import { langueCourante } from 'aedificium-ui';

const AIDES: Record<string, [string, string]> = {
  // --- Effets ---
  nomsEffets: ['Noms des effets à combiner (N, M, V…), séparés par « ; ». Chaque action reçoit une valeur par effet. Facultatif.', 'Names of the effects to combine (N, M, V…), separated by “;”. Each action gets one value per effect. Optional.'],
  // --- Options ---
  formule: ['Expression des combinaisons fondamentales : (6.10) seule, ou (6.10a) et (6.10b). Dans le second cas, ξ réduit les actions permanentes défavorables.', 'Expression for fundamental combinations: (6.10) alone, or (6.10a) and (6.10b). In the second case, ξ reduces the unfavourable permanent actions.'],
  equ: ['Vérifie la perte d’équilibre statique (EQU), avec le jeu A de coefficients de l’annexe. Ne couvre pas la résistance des matériaux.', 'Checks loss of static equilibrium (EQU), with set A of the annex coefficients. Does not cover material strength.'],
  geoC: ['Jeu C de coefficients pour le calcul géotechnique (GEO), approches 1 et 3 de l’Eurocode 7.', 'Set C of coefficients for geotechnical design (GEO), approaches 1 and 3 of Eurocode 7.'],
  accidentelle: ['Combinaisons accidentelles (6.11b) : une action accidentelle, une action variable en dominante, les autres avec ψ2.', 'Accidental combinations (6.11b): one accidental action, one leading variable action, the others with ψ2.'],
  psiAccidentelle: ['Coefficient de l’action variable en dominante dans les combinaisons accidentelles : ψ1 (fréquent) ou ψ2 (quasi permanent).', 'Coefficient of the leading variable action in accidental combinations: ψ1 (frequent) or ψ2 (quasi-permanent).'],
  els: ['Ajoute les combinaisons de service (ELS) : caractéristiques, fréquentes et quasi permanentes, pour la fissuration et les déformations.', 'Adds the serviceability combinations (SLS): characteristic, frequent and quasi-permanent, for cracking and deformations.'],
  variablesFavorables: ['Une action variable peut soulager l’effet étudié. Cochée, l’outil ajoute aussi le cas où chacune est absente.', 'A variable action can relieve the effect studied. When checked, the tool also adds the case where each one is absent.'],
  // --- Annexe et neige ---
  annexe: ['Annexe nationale choisie : elle préremplit les coefficients ψ, γ et ξ. Chacun reste modifiable, et une valeur changée est signalée dans la note.', 'National annex chosen. It presets the coefficients ψ, γ and ξ; each one stays editable, and a changed value is flagged in the note.'],
  'categorie-neige': ['Altitude du site, qui choisit le cas de neige importé : 1000 m ou moins, ou au-delà.', 'Site altitude, which selects the snow case to import: 1000 m or below, or above.'],
  // --- Liste des actions (en-têtes du tableau) ---
  'actions/id': ['Identifiant unique de l’action : G pour une permanente, Q pour une variable, A pour une accidentelle, suivi d’un numéro. Il désigne l’action dans les combinaisons.', 'Unique identifier of the action: G for a permanent, Q for a variable, A for an accidental action, followed by a number. It names the action in the combinations.'],
  'actions/nom': ['Libellé de l’action, pour la reconnaître dans les tableaux de résultats.', 'Label of the action, to recognise it in the result tables.'],
  'actions/nature': ['Permanente, variable ou accidentelle. Une variable reçoit une catégorie et un groupe ; une permanente peut être marquée « peut être favorable ».', 'Permanent, variable or accidental. A variable action gets a category and a group; a permanent action may be marked “may be favourable”.'],
  'actions/categorie': ['Catégorie de l’action variable : elle fixe ses coefficients ψ<sub>0</sub>, ψ<sub>1</sub> et ψ<sub>2</sub> dans l’annexe choisie.', 'Category of the variable action: it sets its coefficients ψ<sub>0</sub>, ψ<sub>1</sub> and ψ<sub>2</sub> in the chosen annex.'],
  'actions/groupe': ['Groupe d’exclusion, pour une action variable : deux actions d’un même groupe ne sont jamais simultanées. Laisser vide si l’action n’en a pas.', 'Exclusion group, for a variable action: two actions of the same group are never simultaneous. Leave empty if the action has none.'],
  'actions/effet': ['Valeur caractéristique, pour cette action, de l’effet nommé en tête de colonne. Vide : aucune valeur. Les valeurs sont combinées par superposition linéaire.', 'Characteristic value, for this action, of the effect named in the column header. Empty: no value. The values are combined by linear superposition.'],
  // --- Coefficients de l’annexe (en-têtes et champ de ξ) ---
  'coef/psi0': ['Coefficient ψ<sub>0</sub> : valeur de combinaison de l’action variable, pour les combinaisons fondamentales (ELU). Une ligne par catégorie.', 'Coefficient ψ<sub>0</sub>: combination value of the variable action, for the fundamental combinations (ULS). One row per category.'],
  'coef/psi1': ['Coefficient ψ<sub>1</sub> : valeur fréquente, pour les combinaisons ELS fréquentes, et pour l’action en dominante en accidentelle si l’option ψ<sub>1</sub> est choisie.', 'Coefficient ψ<sub>1</sub>: frequent value, for the frequent SLS combinations, and for the leading action in accidental combinations if the ψ<sub>1</sub> option is chosen.'],
  'coef/psi2': ['Coefficient ψ<sub>2</sub> : valeur quasi permanente, pour les combinaisons ELS quasi permanentes, et pour les autres actions variables des combinaisons accidentelles.', 'Coefficient ψ<sub>2</sub>: quasi-permanent value, for the quasi-permanent SLS combinations, and for the other variable actions of the accidental combinations.'],
  'coef/gSup': ['Coefficient γ<sub>G,sup</sub> : pour une action permanente défavorable, dans le jeu de la ligne (A, B ou C).', 'Coefficient γ<sub>G,sup</sub>: for an unfavourable permanent action, in the set of the row (A, B or C).'],
  'coef/gInf': ['Coefficient γ<sub>G,inf</sub> : pour une action permanente favorable, dans le jeu de la ligne (A, B ou C).', 'Coefficient γ<sub>G,inf</sub>: for a favourable permanent action, in the set of the row (A, B or C).'],
  'coef/gQ': ['Coefficient γ<sub>Q</sub> : pour une action variable défavorable, dans le jeu de la ligne (A, B ou C).', 'Coefficient γ<sub>Q</sub>: for an unfavourable variable action, in the set of the row (A, B or C).'],
  'coef/xi': ['Coefficient ξ : réduit les actions permanentes défavorables dans l’expression (6.10b). Sans effet avec (6.10) seule.', 'Coefficient ξ: reduces the unfavourable permanent actions in expression (6.10b). No effect with (6.10) alone.'],
};

/** Texte de l'aide d'une cle, dans la langue courante ; `undefined` si la cle n'a pas d'aide. */
export function aide(cle: string): string | undefined {
  const a = AIDES[cle];
  return a ? a[langueCourante() === 'en' ? 1 : 0] : undefined;
}

/** Toutes les cles qui ont une aide. */
export const CLES_AIDE: readonly string[] = Object.keys(AIDES);

/** Attribut `data-aide` d'une balise generee (vide si la cle n'a pas d'aide). */
export const attributAide = (cle: string): string => (AIDES[cle] ? ` data-aide="${cle}"` : '');
