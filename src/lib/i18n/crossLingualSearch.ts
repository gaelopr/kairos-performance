export function normalizeSearchText(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[-_/]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export interface CrossLingualSynonymGroup {
  terms: string[];
  preferredIds?: string[];
}

export const EXERCISE_SYNONYM_GROUPS: CrossLingualSynonymGroup[] = [
  {
    terms: [
      'chest press',
      'press de pecho',
      'press pecho',
      'machine chest press',
      'maquina pecho',
      'bench press',
      'press banca',
      'press de banca',
      'pecho',
      'supino',
      'developpe couche',
      'bankdrucken',
      'panca piana',
      'pec press',
    ],
    preferredIds: ['chest-press', 'bench-press', 'db-bench-press', 'incline-barbell-press', 'incline-db-press'],
  },
  {
    terms: [
      'incline press',
      'incline chest press',
      'press inclinado',
      'pecho superior',
      'supino inclinado',
      'developpe incline',
      'schragbankdrucken',
    ],
    preferredIds: ['incline-barbell-press', 'incline-db-press'],
  },
  {
    terms: [
      'chest fly',
      'cable fly',
      'pec deck',
      'aperturas',
      'aperturas de pecho',
      'crucifixo',
      'mariposa',
      'butterfly',
      'croci',
    ],
    preferredIds: ['cable-fly', 'db-fly', 'pec-deck'],
  },
  {
    terms: ['push up', 'pushup', 'push ups', 'flexiones', 'lagartijas', 'planchas pecho', 'pompes', 'liegestutze'],
    preferredIds: ['push-up'],
  },
  {
    terms: ['dip', 'dips', 'fondos', 'fondos en paralelas', 'mergulho'],
    preferredIds: ['chest-dips'],
  },
  {
    terms: ['pull up', 'pullup', 'chin up', 'dominadas', 'barra fija', 'tractions', 'klimmzuge'],
    preferredIds: ['pull-up'],
  },
  {
    terms: ['lat pulldown', 'pulldown', 'jalon al pecho', 'jalon', 'polea al pecho', 'puxada', 'latziehen'],
    preferredIds: ['lat-pulldown'],
  },
  {
    terms: [
      'row',
      'barbell row',
      'cable row',
      'seated row',
      'remo',
      'remo con barra',
      'remo en polea',
      'remo con mancuerna',
      'remada',
      'rudern',
    ],
    preferredIds: ['barbell-row', 'seated-cable-row', 'db-row'],
  },
  {
    terms: ['deadlift', 'peso muerto', 'romanian deadlift', 'rdl', 'peso muerto rumano', 'levantamento terra', 'kreuzheben'],
    preferredIds: ['deadlift', 'romanian-deadlift'],
  },
  {
    terms: [
      'shoulder press',
      'overhead press',
      'military press',
      'ohp',
      'press militar',
      'press de hombros',
      'press hombro',
      'arnold press',
      'desenvolvimento',
      'schulterdrucken',
    ],
    preferredIds: ['ohp', 'db-shoulder-press', 'arnold-press'],
  },
  {
    terms: ['lateral raise', 'side raise', 'elevaciones laterales', 'vuelos laterales', 'seitheben', 'elevacao lateral'],
    preferredIds: ['lateral-raise'],
  },
  {
    terms: ['face pull', 'rear delt', 'deltoide posterior', 'jalon a la cara'],
    preferredIds: ['face-pull'],
  },
  {
    terms: [
      'bicep curl',
      'biceps curl',
      'curl',
      'curl de biceps',
      'curl biceps',
      'curl martillo',
      'hammer curl',
      'rosca',
    ],
    preferredIds: ['barbell-curl', 'db-curl', 'hammer-curl', 'preacher-curl'],
  },
  {
    terms: [
      'tricep',
      'triceps',
      'tricep pushdown',
      'triceps pushdown',
      'extension de triceps',
      'jalon de triceps',
      'press frances',
      'skullcrusher',
      'copa triceps',
    ],
    preferredIds: ['tricep-pushdown', 'overhead-tricep', 'skullcrusher'],
  },
  {
    terms: ['squat', 'squats', 'sentadilla', 'sentadillas', 'agachamento', 'kniebeugen', 'goblet squat', 'bulgarian'],
    preferredIds: ['barbell-squat', 'goblet-squat', 'bulgarian-split-squat'],
  },
  {
    terms: ['leg press', 'prensa', 'prensa de piernas', 'prensa piernas', 'beinpresse'],
    preferredIds: ['leg-press'],
  },
  {
    terms: ['leg extension', 'quad extension', 'extension de cuadriceps', 'cuadriceps', 'extensora'],
    preferredIds: ['leg-extension'],
  },
  {
    terms: ['leg curl', 'hamstring curl', 'curl femoral', 'femoral', 'isquios', 'flexora'],
    preferredIds: ['leg-curl'],
  },
  {
    terms: ['lunge', 'lunges', 'zancada', 'zancadas', 'desplantes', 'afundo', 'ausfallschritte'],
    preferredIds: ['walking-lunge', 'bulgarian-split-squat'],
  },
  {
    terms: ['calf raise', 'calves', 'gemelos', 'pantorrilla', 'pantorrillas', 'elevacion de talones', 'panturrilha'],
    preferredIds: ['calf-raise'],
  },
  {
    terms: ['abs', 'core', 'plank', 'crunch', 'plancha', 'abdominales', 'leg raise', 'elevacion de piernas'],
    preferredIds: ['plank', 'cable-crunch', 'hanging-leg-raise'],
  },
  {
    terms: ['run', 'running', 'treadmill', 'correr', 'cinta', 'trote', 'carrera'],
    preferredIds: ['treadmill-run'],
  },
  {
    terms: ['bike', 'cycling', 'bici', 'bicicleta', 'spinning', 'stationary bike'],
    preferredIds: ['cycling-zone2'],
  },
];

export const FOOD_SYNONYM_GROUPS: CrossLingualSynonymGroup[] = [
  { terms: ['chicken breast', 'chicken', 'pollo', 'pechuga', 'pechuga de pollo', 'frango', 'poulet', 'huhn', 'pollo a la plancha'], preferredIds: ['chicken-breast'] },
  { terms: ['chicken thigh', 'muslo de pollo', 'contramuslo', 'coxa de frango'], preferredIds: ['chicken-thigh'] },
  { terms: ['salmon', 'salmao', 'lachs', 'salmone'], preferredIds: ['salmon-150'] },
  { terms: ['tuna', 'atun', 'atum', 'thon', 'thunfisch', 'tonno'], preferredIds: ['tuna-can'] },
  { terms: ['egg', 'eggs', 'huevo', 'huevos', 'ovo', 'ovos', 'oeuf', 'eier', 'uova'], preferredIds: ['eggs-2'] },
  { terms: ['egg white', 'egg whites', 'clara', 'claras', 'claras de huevo'], preferredIds: ['egg-whites'] },
  { terms: ['beef', 'steak', 'carne', 'res', 'bife', 'filete', 'carne molida', 'rindfleisch'], preferredIds: ['lean-beef'] },
  { terms: ['pork', 'pork tenderloin', 'cerdo', 'lomo de cerdo', 'porco'], preferredIds: ['pork-tenderloin'] },
  { terms: ['shrimp', 'prawns', 'camaron', 'camarones', 'gambas'], preferredIds: ['shrimp'] },
  { terms: ['tofu', 'soy', 'soja'] },
  { terms: ['whey', 'protein shake', 'protein powder', 'proteina', 'batido de proteina'], preferredIds: ['whey-scoop'] },
  { terms: ['greek yogurt', 'yogurt', 'yogur', 'yogur griego', 'iogurte'], preferredIds: ['greek-yogurt'] },
  { terms: ['cottage cheese', 'requeson', 'queso cottage'] },
  { terms: ['cheese', 'queso', 'cheddar', 'mozzarella', 'queijo', 'fromage'] },
  { terms: ['milk', 'leche', 'leite', 'lait', 'milch', 'latte'], preferredIds: ['milk-250'] },
  { terms: ['rice', 'white rice', 'brown rice', 'arroz', 'arroz blanco', 'arroz integral'], preferredIds: ['white-rice', 'brown-rice'] },
  { terms: ['oats', 'oatmeal', 'avena', 'copos de avena', 'aveia', 'haferflocken'], preferredIds: ['oats-50'] },
  { terms: ['sweet potato', 'camote', 'boniato', 'batata', 'batata doce'], preferredIds: ['sweet-potato'] },
  { terms: ['potato', 'potatoes', 'papa', 'papas', 'patata', 'patatas'], preferredIds: ['potato-200'] },
  { terms: ['bread', 'whole wheat bread', 'toast', 'pan', 'pan integral', 'tostada', 'pao'], preferredIds: ['whole-wheat-bread'] },
  { terms: ['pasta', 'spaghetti', 'macaroni', 'fideos', 'espagueti'], preferredIds: ['pasta-cooked'] },
  { terms: ['quinoa', 'quinua'], preferredIds: ['quinoa-cooked'] },
  { terms: ['tortilla', 'corn tortilla', 'tortilla de maiz', 'arepa', 'taco'], preferredIds: ['corn-tortillas'] },
  { terms: ['avocado', 'aguacate', 'palta', 'abacate'], preferredIds: ['avocado-half'] },
  { terms: ['olive oil', 'aceite', 'aceite de oliva', 'azeite'], preferredIds: ['olive-oil-14'] },
  { terms: ['almonds', 'almendra', 'almendras', 'amendoas', 'mandeln'], preferredIds: ['almonds-30'] },
  { terms: ['peanut butter', 'crema de cacahuate', 'mantequilla de mani', 'mantequilla de cacahuete', 'pasta de amendoim'], preferredIds: ['peanut-butter'] },
  { terms: ['banana', 'platano', 'banano', 'cambur'], preferredIds: ['banana-1'] },
  { terms: ['apple', 'manzana', 'maca', 'pomme', 'apfel', 'mela'], preferredIds: ['apple-1'] },
  { terms: ['blueberries', 'berries', 'arandanos', 'moras', 'fresas', 'strawberries'], preferredIds: ['blueberries-100', 'strawberries-150'] },
  { terms: ['orange', 'naranja', 'laranja'], preferredIds: ['orange-1'] },
  { terms: ['broccoli', 'brocoli'], preferredIds: ['broccoli-150'] },
  { terms: ['spinach', 'espinaca', 'espinacas', 'espinafre'], preferredIds: ['spinach-100'] },
  { terms: ['tomato', 'tomatoes', 'tomate', 'jitomate'], preferredIds: ['tomato-150'] },
  { terms: ['beans', 'black beans', 'frijoles', 'porotos', 'alubias', 'feijao'], preferredIds: ['black-beans'] },
  { terms: ['lentils', 'lentejas', 'lentilhas'], preferredIds: ['lentils-150'] },
  { terms: ['chickpeas', 'garbanzos', 'grao de bico', 'hummus'], preferredIds: ['chickpeas-150', 'hummus-60'] },
  { terms: ['coffee', 'cafe', 'espresso', 'american coffee', 'latte', 'cafe con leche'], preferredIds: ['black-coffee', 'fitia-cafe-con-leche'] },
  { terms: ['green tea', 'te verde', 'matcha', 'cha verde'], preferredIds: ['matcha-green-tea'] },
  { terms: ['turkey', 'pavo', 'peru', 'dinde', 'puten', 'tacchino', 'jamon de pavo'], preferredIds: ['turkey-breast', 'fitia-pavo-molido', 'fitia-jamon-pavo'] },
  { terms: ['corn', 'sweet corn', 'maiz', 'elote', 'choclo', 'milho', 'mazorca'], preferredIds: ['fitia-elote-maiz'] },
  { terms: ['pear', 'pera', 'poire', 'birne'], preferredIds: ['fitia-pera'] },
  { terms: ['grapes', 'uvas', 'uva', 'raisins', 'pasas'], preferredIds: ['fitia-uvas-rojas', 'fitia-pasas-uva'] },
  { terms: ['peach', 'durazno', 'melocoton', 'pessego', 'peche', 'pesca'], preferredIds: ['fitia-durazno'] },
  { terms: ['watermelon', 'sandia', 'patilla', 'melancia', 'anguria'], preferredIds: ['watermelon', 'fitia-sandia-cubos'] },
  { terms: ['pineapple', 'pina', 'anana', 'abacaxi'], preferredIds: ['pineapple', 'fitia-pina-natural'] },
  { terms: ['guava', 'guayaba', 'goiaba'], preferredIds: ['fitia-guayaba'] },
  { terms: ['cauliflower', 'coliflor', 'couve flor', 'chou fleur'], preferredIds: ['fitia-coliflor'] },
  { terms: ['cucumber', 'pepino', 'concombre', 'gurke', 'cetriolo'], preferredIds: ['fitia-pepino'] },
  { terms: ['mushroom', 'mushrooms', 'champinones', 'hongos', 'setas', 'funghi'], preferredIds: ['mushrooms-sauteed', 'fitia-champinones-plancha'] },
  { terms: ['honey', 'miel', 'mel', 'miele', 'honig'], preferredIds: ['fitia-miel-abeja'] },
  { terms: ['sandwich', 'sanduche', 'emparedado', 'bocadillo', 'panino'], preferredIds: ['fitia-sandwich-pavo-queso'] },
  { terms: ['smoothie', 'licuado', 'batido', 'vitamina', 'jugo verde'], preferredIds: ['fitia-licuado-proteina-platano', 'fitia-jugo-verde', 'fitia-batido-fresa-yogur'] },
  { terms: ['enchiladas', 'enchiladas verdes'], preferredIds: ['fitia-enchiladas-verdes'] },
  { terms: ['chilaquiles', 'chilaquiles rojos', 'chilaquiles verdes'], preferredIds: ['chilaquiles-verdes-pollo', 'fitia-chilaquiles-rojos-huevo'] },
  { terms: ['pancakes', 'hotcakes', 'panquecas', 'waffles'], preferredIds: ['pancakes-avena-platano', 'fitia-waffle-avena'] },
  { terms: ['pizza', 'margherita', 'pizza margarita'], preferredIds: ['fitia-pizza-proteica-artesanal'] },
];

export interface CrossLingualCandidate {
  id: string;
  localizedName: string;
  canonicalName?: string;
  allNames: string[];
  extraTerms?: string[];
}

export interface CrossLingualMatchResult {
  matched: boolean;
  score: number;
  matchedSourceTerm?: string;
}

export function evaluateCrossLingualMatch(
  rawQuery: string,
  candidate: CrossLingualCandidate,
  synonymGroups: CrossLingualSynonymGroup[]
): CrossLingualMatchResult {
  const normQuery = normalizeSearchText(rawQuery);
  if (!normQuery) {
    return { matched: true, score: 1 };
  }

  const normLocalized = normalizeSearchText(candidate.localizedName);
  const normAllNames = candidate.allNames.map((n) => normalizeSearchText(n)).filter(Boolean);
  const normExtras = (candidate.extraTerms ?? []).map((t) => normalizeSearchText(t)).filter(Boolean);
  const haystackCombined = [normLocalized, ...normAllNames, ...normExtras].join(' ');

  // 1. Direct normalized exact match
  if (normLocalized === normQuery) {
    return { matched: true, score: 100 };
  }
  const exactOtherName = candidate.allNames.find((n) => normalizeSearchText(n) === normQuery);
  if (exactOtherName) {
    return {
      matched: true,
      score: 96,
      matchedSourceTerm: exactOtherName,
    };
  }

  // 2. Prefix / substring match on localized or foreign names
  if (normLocalized.startsWith(normQuery)) {
    return { matched: true, score: 92 };
  }
  if (normLocalized.includes(normQuery)) {
    return { matched: true, score: 86 };
  }

  const foreignMatch = candidate.allNames.find((n) => normalizeSearchText(n).includes(normQuery));
  if (foreignMatch) {
    return {
      matched: true,
      score: 82,
      matchedSourceTerm: foreignMatch,
    };
  }

  if (normExtras.some((ext) => ext.includes(normQuery))) {
    return { matched: true, score: 74 };
  }

  // 3. Token-level cross-lingual match (all query words appear across any name/extra)
  const queryTokens = normQuery.split(' ').filter((tok) => tok.length >= 2);
  if (queryTokens.length > 0 && queryTokens.every((tok) => haystackCombined.includes(tok))) {
    const foreignHint = candidate.allNames.find((n) => {
      const nn = normalizeSearchText(n);
      return queryTokens.some((tok) => nn.includes(tok));
    });
    return {
      matched: true,
      score: 70,
      matchedSourceTerm:
        foreignHint && normalizeSearchText(foreignHint) !== normLocalized ? foreignHint : undefined,
    };
  }

  // 4. Synonym / idiom expansion across languages (e.g. "chest press" -> "Press de Pecho" / "Press de Banca")
  let bestSynScore = 0;
  let bestMatchedTerm: string | undefined;

  for (const group of synonymGroups) {
    const normTerms = group.terms.map((t) => normalizeSearchText(t));
    const queryHitTerm = normTerms.find(
      (t) =>
        t === normQuery ||
        t.includes(normQuery) ||
        normQuery.includes(t) ||
        (queryTokens.length >= 2 && queryTokens.every((tok) => t.includes(tok)))
    );
    if (!queryHitTerm) continue;

    if (group.preferredIds?.includes(candidate.id)) {
      const rankBonus = Math.max(0, 5 - group.preferredIds.indexOf(candidate.id));
      const score = 78 + rankBonus;
      if (score > bestSynScore) {
        bestSynScore = score;
        bestMatchedTerm = rawQuery.trim();
      }
      continue;
    }

    const candidateHitsGroup = normTerms.some((t) => haystackCombined.includes(t));
    if (candidateHitsGroup && 65 > bestSynScore) {
      bestSynScore = 65;
      bestMatchedTerm = rawQuery.trim();
    }
  }

  if (bestSynScore > 0) {
    return {
      matched: true,
      score: bestSynScore,
      matchedSourceTerm: bestMatchedTerm,
    };
  }

  return { matched: false, score: 0 };
}
