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
};

/** Texte de l'aide d'une cle, dans la langue courante ; `undefined` si la cle n'a pas d'aide. */
export function aide(cle: string): string | undefined {
  const a = AIDES[cle];
  return a ? a[langueCourante() === 'en' ? 1 : 0] : undefined;
}

/** Toutes les cles qui ont une aide. */
export const CLES_AIDE: readonly string[] = Object.keys(AIDES);
