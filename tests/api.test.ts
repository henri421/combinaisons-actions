import { describe, it, expect } from 'vitest';
import * as api from '../src/index';

/**
 * Entree publique du moteur d'actions, importe par les autres outils de la suite
 * (`"combinaisons-actions": "github:henri421/combinaisons-actions#vX"`). Retirer un nom casse
 * un outil qui l'importe ; en ajouter un se fait en l'ajoutant aussi ici.
 */
const NOMS = [
  'CATEGORIES', 'FAMILLES', 'LIBELLES_CATEGORIES', 'LIBELLES_FAMILLES', 'NOMBRE_MAXIMAL', 'OPTIONS_PAR_DEFAUT',
  'actionsClimatiques', 'combinerEffets', 'en1990Recommande', 'enveloppes', 'formuleLisible',
  'genererCombinaisons', 'verifierProfil',
];

describe('entree publique de combinaisons-actions', () => {
  it('exporte exactement les noms attendus', () => {
    expect(Object.keys(api).sort()).toEqual([...NOMS].sort());
  });

  it("combine des effets donnes par action, comme le fera un outil qui recoit des charges d'une autre feuille", () => {
    // Reaction d'appui recue d'une poutre : G = 100 kN, Q (bureaux) = 40 kN.
    const actions: api.Action[] = [
      { id: 'G', nom: 'permanentes', nature: 'permanente', peutEtreFavorable: false },
      { id: 'Q', nom: 'bureaux', nature: 'variable', categorie: 'B' },
    ];
    const options = { ...api.OPTIONS_PAR_DEFAUT, equ: false, els: false };
    const combis = api.genererCombinaisons(actions, options, api.en1990Recommande());
    const valeurs = api.combinerEffets(combis, { G: [100], Q: [40] }, 1);
    const env = api.enveloppes(valeurs, 1).find((e) => e.famille === 'ELU-STR')!;
    // 1,35 x 100 + 1,5 x 40 = 195 kN.
    expect(env.max[0]?.valeur).toBeCloseTo(195, 9);
  });
});
