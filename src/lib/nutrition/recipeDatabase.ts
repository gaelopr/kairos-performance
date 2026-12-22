import type { AppLanguage } from '../../types/domain.ts';
import {
  evaluateCrossLingualMatch,
  FOOD_SYNONYM_GROUPS,
  normalizeSearchText,
} from '../i18n/crossLingualSearch.ts';
import { EXTRA_INTERNATIONAL_RECIPES } from './internationalRecipes.ts';

export type RecipeCategory =
  | 'breakfast'
  | 'lunch'
  | 'dinner'
  | 'snack'
  | 'smoothie'
  | 'salad'
  | 'high-protein';

export interface MultilingualRecipeIngredient {
  names: Record<AppLanguage, string>;
  amount: string;
}

export interface MultilingualRecipe {
  id: string;
  category: RecipeCategory;
  cuisine: string;
  country?: string;
  servings: number;
  prepMinutes: number;
  caloriesPerServing: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  fiberG: number;
  titles: Record<AppLanguage, string>;
  instructions: Record<AppLanguage, string>;
  ingredients: MultilingualRecipeIngredient[];
}

const BASE_MULTILINGUAL_RECIPES: MultilingualRecipe[] = [
  {
    id: 'recipe-pro-oats',
    category: 'breakfast',
    cuisine: 'Fitness',
    servings: 1,
    prepMinutes: 7,
    caloriesPerServing: 435,
    proteinG: 34,
    carbsG: 52,
    fatG: 9,
    fiberG: 8.5,
    titles: {
      es: 'Avena Proteica con Arándanos y Chía',
      en: 'High-Protein Blueberry Chia Oats',
      pt: 'Aveia Proteica com Mirtilos e Chia',
      fr: 'Porridge Protéiné Myrtilles & Chia',
      de: 'Protein-Porridge mit Heidelbeeren & Chia',
      it: 'Porridge Proteico Mirtilli e Chia',
    },
    instructions: {
      es: 'Cuece la avena en leche de almendras 4 min, retira del fuego, mezcla el scoop de proteína y corona con arándanos y chía.',
      en: 'Simmer oats in almond milk for 4 min, remove from heat, stir in whey protein, and top with blueberries and chia seeds.',
      pt: 'Cozinhe a aveia no leite de amêndoas por 4 min, misture o whey fora do fogo e finalize com mirtilos e chia.',
      fr: 'Faites cuire les flocons d’avoine 4 min dans le lait d’amande, incorporez la whey hors du feu et garnissez de myrtilles et chia.',
      de: 'Haferflocken 4 Min. in Mandelmilch kochen, vom Herd nehmen, Proteinpulver einrühren und mit Beeren & Chia toppen.',
      it: 'Cuoci l’avena nel latte di mandorla per 4 min, aggiungi le proteine fuori dal fuoco e guarnisci con mirtilli e chia.',
    },
    ingredients: [
      { names: { es: 'Avena en hojuelas', en: 'Rolled oats', pt: 'Aveia em flocos', fr: 'Flocons d’avoine', de: 'Haferflocken', it: 'Fiocchi d’avena' }, amount: '55g' },
      { names: { es: 'Proteína Whey', en: 'Whey protein', pt: 'Whey protein', fr: 'Protéine whey', de: 'Whey Protein', it: 'Proteine whey' }, amount: '30g' },
      { names: { es: 'Bebida de almendras', en: 'Almond milk', pt: 'Leite de amêndoas', fr: 'Lait d’amande', de: 'Mandelmilch', it: 'Bevanda di mandorle' }, amount: '220ml' },
      { names: { es: 'Arándanos frescos', en: 'Fresh blueberries', pt: 'Mirtilos', fr: 'Myrtilles', de: 'Heidelbeeren', it: 'Mirtilli' }, amount: '70g' },
      { names: { es: 'Semillas de chía', en: 'Chia seeds', pt: 'Sementes de chia', fr: 'Graines de chia', de: 'Chiasamen', it: 'Semi di chia' }, amount: '10g' },
    ],
  },
  {
    id: 'recipe-avocado-egg-toast',
    category: 'breakfast',
    cuisine: 'Mediterranean',
    servings: 1,
    prepMinutes: 8,
    caloriesPerServing: 425,
    proteinG: 21,
    carbsG: 34,
    fatG: 22,
    fiberG: 9,
    titles: {
      es: 'Tostadas Integrales con Aguacate y Huevos',
      en: 'Whole-Wheat Avocado & Egg Toast',
      pt: 'Torrada Integral com Abacate e Ovos',
      fr: 'Toast Complet Avocat & Œufs',
      de: 'Vollkorn-Avocado-Ei-Toast',
      it: 'Toast Integrale Avocado e Uova',
    },
    instructions: {
      es: 'Tuesta el pan integral, unta aguacate machacado con limón y sal, y coloca dos huevos revueltos o pochados encima.',
      en: 'Toast whole-wheat slices, mash avocado with lemon and sea salt, and top with two poached or scrambled eggs.',
      pt: 'Torre o pão integral, espalhe o abacate amassado com limão e finalize com dois ovos mexidos ou pochê.',
      fr: 'Grillez le pain complet, écrasez l’avocat avec du citron et déposez deux œufs pochés ou brouillés.',
      de: 'Vollkornbrot toasten, Avocado mit Zitrone zerdrücken und mit zwei pochierten oder gerührten Eiern belegen.',
      it: 'Tosta il pane integrale, spalma l’avocado schiacciato con limone e aggiungi due uova in camicia o strapazzate.',
    },
    ingredients: [
      { names: { es: 'Pan integral', en: 'Whole wheat bread', pt: 'Pão integral', fr: 'Pain complet', de: 'Vollkornbrot', it: 'Pane integrale' }, amount: '2 slices (60g)' },
      { names: { es: 'Aguacate', en: 'Avocado', pt: 'Abacate', fr: 'Avocat', de: 'Avocado', it: 'Avocado' }, amount: '75g (1/2)' },
      { names: { es: 'Huevos enteros', en: 'Whole eggs', pt: 'Ovos inteiros', fr: 'Œufs entiers', de: 'Eier', it: 'Uova' }, amount: '2 large' },
    ],
  },
  {
    id: 'recipe-chicken-quinoa-bowl',
    category: 'lunch',
    cuisine: 'Modern Fit',
    servings: 1,
    prepMinutes: 20,
    caloriesPerServing: 545,
    proteinG: 52,
    carbsG: 46,
    fatG: 16,
    fiberG: 8,
    titles: {
      es: 'Bowl de Pollo, Quinua, Aguacate y Espinacas',
      en: 'Grilled Chicken, Quinoa & Avocado Power Bowl',
      pt: 'Bowl de Frango, Quinoa, Abacate e Espinafre',
      fr: 'Bol Poulet Grillé, Quinoa & Avocat',
      de: 'Power-Bowl mit Hähnchen, Quinoa & Avocado',
      it: 'Power Bowl Pollo, Quinoa e Avocado',
    },
    instructions: {
      es: 'Asa la pechuga sazonada 6 min por lado. Sirve en un bowl sobre quinoa tibia, espinacas frescas y cubos de aguacate.',
      en: 'Grill seasoned chicken breast 6 min per side. Assemble over warm cooked quinoa, fresh spinach, and sliced avocado.',
      pt: 'Grelhe o frango temperado. Monte a tigela com quinoa cozida, espinafre fresco e fatias de abacate.',
      fr: 'Grillez le poulet assaisonné. Dressez sur du quinoa chaud avec des épinards frais et de l’avocat.',
      de: 'Gewürzte Hähnchenbrust grillen und mit warmer Quinoa, Babyspinat und Avocado anrichten.',
      it: 'Griglia il petto di pollo e servi sulla quinoa calda con spinaci freschi e avocado.',
    },
    ingredients: [
      { names: { es: 'Pechuga de pollo', en: 'Chicken breast', pt: 'Peito de frango', fr: 'Blanc de poulet', de: 'Hähnchenbrust', it: 'Petto di pollo' }, amount: '160g' },
      { names: { es: 'Quinua cocida', en: 'Cooked quinoa', pt: 'Quinoa cozida', fr: 'Quinoa cuit', de: 'Gekochte Quinoa', it: 'Quinoa cotta' }, amount: '160g' },
      { names: { es: 'Aguacate', en: 'Avocado', pt: 'Abacate', fr: 'Avocat', de: 'Avocado', it: 'Avocado' }, amount: '60g' },
      { names: { es: 'Espinacas', en: 'Spinach', pt: 'Espinafre', fr: 'Épinards', de: 'Spinat', it: 'Spinaci' }, amount: '60g' },
    ],
  },
  {
    id: 'recipe-salmon-sweet-potato',
    category: 'dinner',
    cuisine: 'Nordic Fit',
    servings: 1,
    prepMinutes: 25,
    caloriesPerServing: 520,
    proteinG: 38,
    carbsG: 42,
    fatG: 21,
    fiberG: 8,
    titles: {
      es: 'Salmón al Horno con Camote y Brócoli',
      en: 'Roasted Salmon, Sweet Potato & Broccoli',
      pt: 'Salmão Assado com Batata-Doce e Brócolis',
      fr: 'Saumon Rôti, Patate Douce & Brocoli',
      de: 'Lachs aus dem Ofen mit Süßkartoffel & Brokkoli',
      it: 'Salmone al Forno con Patata Dolce e Broccoli',
    },
    instructions: {
      es: 'Hornea el salmón y cubos de camote a 200°C durante 18 minutos. Acompaña con brócoli al vapor y unas gotas de limón.',
      en: 'Roast salmon fillet and diced sweet potato at 200°C for 18 min. Serve alongside steamed broccoli with fresh lemon.',
      pt: 'Asse o salmão e a batata-doce em cubos a 200°C por 18 min. Sirva com brócolis no vapor.',
      fr: 'Rôtissez le saumon et la patate douce à 200°C pendant 18 min. Servez avec du brocoli vapeur.',
      de: 'Lachs und Süßkartoffelwürfel 18 Min. bei 200°C backen, mit gedünstetem Brokkoli servieren.',
      it: 'Cuoci salmone e patata dolce in forno a 200°C per 18 min. Servi con broccoli al vapore.',
    },
    ingredients: [
      { names: { es: 'Salmón', en: 'Salmon fillet', pt: 'Salmão', fr: 'Saumon', de: 'Lachsfilet', it: 'Salmone' }, amount: '150g' },
      { names: { es: 'Camote / Batata dulce', en: 'Sweet potato', pt: 'Batata-doce', fr: 'Patate douce', de: 'Süßkartoffel', it: 'Patata dolce' }, amount: '170g' },
      { names: { es: 'Brócoli', en: 'Broccoli', pt: 'Brócolis', fr: 'Brocoli', de: 'Brokkoli', it: 'Broccoli' }, amount: '150g' },
    ],
  },
  {
    id: 'recipe-tacos-fit',
    category: 'lunch',
    cuisine: 'Mexican',
    servings: 1,
    prepMinutes: 15,
    caloriesPerServing: 470,
    proteinG: 41,
    carbsG: 48,
    fatG: 12,
    fiberG: 11,
    titles: {
      es: 'Tacos Fit de Pollo, Frijoles Negros y Pico de Gallo',
      en: 'Fit Chicken, Black Bean & Salsa Tacos',
      pt: 'Tacos Fit de Frango e Feijão Preto',
      fr: 'Tacos Légers Poulet & Haricots Noirs',
      de: 'Fit Hähnchen-Tacos mit Schwarzen Bohnen',
      it: 'Tacos Fit Pollo e Fagioli Neri',
    },
    instructions: {
      es: 'Calienta 3 tortillas de maíz. Rellena con tiras de pollo a la plancha, frijoles negros, tomate, cebolla y cilantro.',
      en: 'Warm 3 corn tortillas and fill with grilled chicken strips, black beans, fresh tomato salsa, and cilantro.',
      pt: 'Aqueça 3 tortilhas de milho e recheie com tiras de frango grelhado, feijão preto e vinagrete fresco.',
      fr: 'Chauffez 3 tortillas de maïs et garnissez de poulet grillé, haricots noirs, tomate et coriandre.',
      de: '3 Maistortillas erwärmen und mit Hähnchenstreifen, schwarzen Bohnen und Tomatensalsa füllen.',
      it: 'Scalda 3 tortillas di mais e farcisci con pollo grigliato, fagioli neri e salsa fresca.',
    },
    ingredients: [
      { names: { es: 'Tortillas de maíz', en: 'Corn tortillas', pt: 'Tortilhas de milho', fr: 'Tortillas de maïs', de: 'Maistortillas', it: 'Tortillas di mais' }, amount: '3 pcs (90g)' },
      { names: { es: 'Pechuga de pollo', en: 'Chicken breast', pt: 'Peito de frango', fr: 'Poulet', de: 'Hähnchenbrust', it: 'Pollo' }, amount: '120g' },
      { names: { es: 'Frijoles negros', en: 'Black beans', pt: 'Feijão preto', fr: 'Haricots noirs', de: 'Schwarze Bohnen', it: 'Fagioli neri' }, amount: '70g' },
      { names: { es: 'Aguacate', en: 'Avocado', pt: 'Abacate', fr: 'Avocat', de: 'Avocado', it: 'Avocado' }, amount: '40g' },
    ],
  },
  {
    id: 'recipe-green-smoothie',
    category: 'smoothie',
    cuisine: 'Wellness',
    servings: 1,
    prepMinutes: 4,
    caloriesPerServing: 295,
    proteinG: 29,
    carbsG: 34,
    fatG: 5,
    fiberG: 6,
    titles: {
      es: 'Batido Verde Proteico (Espinaca, Plátano y Whey)',
      en: 'Green Protein Recovery Smoothie',
      pt: 'Vitamina Verde Proteica Pós-Treino',
      fr: 'Smoothie Vert Protéiné Récupération',
      de: 'Grüner Protein-Recovery-Smoothie',
      it: 'Smoothie Verde Proteico Recupero',
    },
    instructions: {
      es: 'Licúa espinacas, medio plátano congelado, leche de almendras, whey protein y hielo durante 40 segundos.',
      en: 'Blend fresh spinach, banana, almond milk, whey isolate, and ice cubes for 40 seconds until smooth.',
      pt: 'Bata no liquidificador o espinafre, banana, leite de amêndoas, whey e gelo até ficar cremoso.',
      fr: 'Mixez épinards, banane, lait d’amande, whey et glaçons pendant 40 secondes.',
      de: 'Spinat, Banane, Mandelmilch, Whey Protein und Eiswürfel 40 Sekunden cremig mixen.',
      it: 'Frulla spinaci, banana, latte di mandorla, proteine whey e ghiaccio per 40 secondi.',
    },
    ingredients: [
      { names: { es: 'Proteína Whey', en: 'Whey protein', pt: 'Whey protein', fr: 'Whey', de: 'Whey Protein', it: 'Proteine whey' }, amount: '30g' },
      { names: { es: 'Plátano', en: 'Banana', pt: 'Banana', fr: 'Banane', de: 'Banane', it: 'Banana' }, amount: '100g' },
      { names: { es: 'Espinacas frescas', en: 'Fresh spinach', pt: 'Espinafre', fr: 'Épinards', de: 'Spinat', it: 'Spinaci' }, amount: '50g' },
      { names: { es: 'Bebida de almendras', en: 'Almond milk', pt: 'Leite de amêndoas', fr: 'Lait d’amande', de: 'Mandelmilch', it: 'Bevanda di mandorle' }, amount: '250ml' },
    ],
  },
  {
    id: 'recipe-greek-parfait',
    category: 'snack',
    cuisine: 'Mediterranean',
    servings: 1,
    prepMinutes: 5,
    caloriesPerServing: 290,
    proteinG: 22,
    carbsG: 24,
    fatG: 12,
    fiberG: 4.5,
    titles: {
      es: 'Parfait de Yogur Griego, Fresas y Almendras',
      en: 'Greek Yogurt Berry & Almond Parfait',
      pt: 'Parfait de Iogurte Grego, Morango e Amêndoas',
      fr: 'Parfait Yaourt Grec, Fraises & Amandes',
      de: 'Griechischer Joghurt mit Erdbeeren & Mandeln',
      it: 'Parfait Yogurt Greco, Fragole e Mandorle',
    },
    instructions: {
      es: 'Coloca el yogur griego en un vaso, añade fresas rebanadas, chía y almendras troceadas encima.',
      en: 'Layer plain Greek yogurt with sliced strawberries, chia seeds, and chopped raw almonds.',
      pt: 'Misture o iogurte grego com morangos picados, chia e amêndoas.',
      fr: 'Disposez le yaourt grec en couches avec des fraises, des graines de chia et des amandes.',
      de: 'Griechischen Joghurt mit Erdbeeren, Chiasamen und gehackten Mandeln schichten.',
      it: 'Alterna yogurt greco, fragole a fette, semi di chia e mandorle tritate.',
    },
    ingredients: [
      { names: { es: 'Yogur Griego 0%', en: 'Greek Yogurt 0%', pt: 'Iogurte Grego 0%', fr: 'Yaourt Grec 0%', de: 'Griechischer Joghurt 0%', it: 'Yogurt Greco 0%' }, amount: '170g' },
      { names: { es: 'Fresas', en: 'Strawberries', pt: 'Morangos', fr: 'Fraises', de: 'Erdbeeren', it: 'Fragole' }, amount: '100g' },
      { names: { es: 'Almendras', en: 'Almonds', pt: 'Amêndoas', fr: 'Amandes', de: 'Mandeln', it: 'Mandorle' }, amount: '20g' },
    ],
  },
  {
    id: 'recipe-tuna-med-salad',
    category: 'salad',
    cuisine: 'Mediterranean',
    servings: 1,
    prepMinutes: 10,
    caloriesPerServing: 410,
    proteinG: 37,
    carbsG: 26,
    fatG: 17,
    fiberG: 7.5,
    titles: {
      es: 'Ensalada Mediterránea de Atún y Garbanzos',
      en: 'Mediterranean Tuna & Chickpea Salad',
      pt: 'Salada Mediterrânea de Atum e Grão-de-Bico',
      fr: 'Salade Méditerranéenne Thon & Pois Chiches',
      de: 'Mediterraner Thunfisch-Kichererbsen-Salat',
      it: 'Insalata Mediterranea Tonno e Ceci',
    },
    instructions: {
      es: 'Mezcla atún escurrido, garbanzos cocidos, ensalada verde mixta y adereza con aceite de oliva y limón.',
      en: 'Toss drained tuna, cooked chickpeas, and mixed greens with extra virgin olive oil and lemon juice.',
      pt: 'Misture atum, grão-de-bico e folhas verdes; tempere com azeite e limão.',
      fr: 'Mélangez thon égoutté, pois chiches et salade verte avec huile d’olive et citron.',
      de: 'Thunfisch, Kichererbsen und grünen Salat mit Olivenöl und Zitrone vermengen.',
      it: 'Mescola tonno, ceci e insalata mista, condendo con olio extravergine e limone.',
    },
    ingredients: [
      { names: { es: 'Atún al natural', en: 'Tuna in water', pt: 'Atum em água', fr: 'Thon au naturel', de: 'Thunfisch', it: 'Tonno al naturale' }, amount: '120g' },
      { names: { es: 'Garbanzos cocidos', en: 'Cooked chickpeas', pt: 'Grão-de-bico', fr: 'Pois chiches', de: 'Kichererbsen', it: 'Ceci cotti' }, amount: '100g' },
      { names: { es: 'Ensalada mixta', en: 'Mixed greens', pt: 'Salada verde', fr: 'Salade verte', de: 'Grüner Salat', it: 'Insalata mista' }, amount: '150g' },
      { names: { es: 'Aceite de oliva', en: 'Olive oil', pt: 'Azeite de oliva', fr: 'Huile d’olive', de: 'Olivenöl', it: 'Olio d’oliva' }, amount: '1 tbsp' },
    ],
  },
  {
    id: 'recipe-steak-rice',
    category: 'high-protein',
    cuisine: 'Latin',
    servings: 1,
    prepMinutes: 18,
    caloriesPerServing: 560,
    proteinG: 48,
    carbsG: 54,
    fatG: 16,
    fiberG: 6,
    titles: {
      es: 'Carne Asada con Arroz, Frijoles y Aguacate',
      en: 'Steak, Rice, Black Beans & Avocado Plate',
      pt: 'Prato Feito Fit: Bife, Arroz, Feijão e Abacate',
      fr: 'Assiette Bœuf, Riz, Haricots Noirs & Avocat',
      de: 'Rindersteak-Teller mit Reis, Bohnen & Avocado',
      it: 'Piatto Manzo ai Ferri, Riso, Fagioli e Avocado',
    },
    instructions: {
      es: 'Cocina la carne magra a la plancha al término deseado. Sirve con arroz cocido, frijoles negros y aguacate.',
      en: 'Sear lean beef to preferred doneness and plate with rice, black beans, and fresh avocado slices.',
      pt: 'Grelhe o bife magro e sirva com arroz, feijão preto e fatias de abacate.',
      fr: 'Saisissez le bœuf maigre et servez avec riz, haricots noirs et avocat.',
      de: 'Mageres Rindersteak anbraten und mit Reis, schwarzen Bohnen und Avocado servieren.',
      it: 'Cuoci il manzo alla piastra e servi con riso, fagioli neri e avocado.',
    },
    ingredients: [
      { names: { es: 'Carne magra', en: 'Lean beef', pt: 'Carne bovina magra', fr: 'Bœuf maigre', de: 'Rindfleisch mager', it: 'Manzo magro' }, amount: '150g' },
      { names: { es: 'Arroz cocido', en: 'Cooked rice', pt: 'Arroz cozido', fr: 'Riz cuit', de: 'Gekochter Reis', it: 'Riso cotto' }, amount: '140g' },
      { names: { es: 'Frijoles negros', en: 'Black beans', pt: 'Feijão preto', fr: 'Haricots noirs', de: 'Schwarze Bohnen', it: 'Fagioli neri' }, amount: '80g' },
      { names: { es: 'Aguacate', en: 'Avocado', pt: 'Abacate', fr: 'Avocat', de: 'Avocado', it: 'Avocado' }, amount: '40g' },
    ],
  },
  {
    id: 'recipe-omelette-spinach',
    category: 'breakfast',
    cuisine: 'Classic',
    servings: 1,
    prepMinutes: 8,
    caloriesPerServing: 275,
    proteinG: 27,
    carbsG: 5,
    fatG: 16,
    fiberG: 2,
    titles: {
      es: 'Omelette de Claras, Huevo, Espinaca y Queso Fresco',
      en: 'Spinach, Egg White & Queso Fresco Omelette',
      pt: 'Omelete Proteica de Espinafre e Queijo Minas',
      fr: 'Omelette Protéinée Épinards & Fromage Frais',
      de: 'Spinat-Protein-Omelett mit Frischkäse',
      it: 'Omelette Proteica Spinaci e Formaggio Fresco',
    },
    instructions: {
      es: 'Saltea espinacas 1 min, vierte 1 huevo entero batido con 3 claras, añade queso fresco y dobla el omelette.',
      en: 'Sauté spinach briefly, pour in 1 whole egg + 3 egg whites beaten together, add cheese, and fold.',
      pt: 'Refogue o espinafre, adicione 1 ovo inteiro batido com 3 claras e recheie com queijo fresco.',
      fr: 'Faites revenir les épinards, versez 1 œuf + 3 blancs battus, ajoutez le fromage frais et pliez.',
      de: 'Spinat kurz andünsten, 1 Ei mit 3 Eiklar verquirlt darübergeben, Käse zufügen und falten.',
      it: 'Salta gli spinaci, versa 1 uovo intero + 3 albumi sbattuti, aggiungi formaggio fresco e piega.',
    },
    ingredients: [
      { names: { es: 'Huevo entero', en: 'Whole egg', pt: 'Ovo inteiro', fr: 'Œuf entier', de: 'Ei', it: 'Uovo' }, amount: '1 large' },
      { names: { es: 'Claras de huevo', en: 'Egg whites', pt: 'Claras de ovo', fr: 'Blancs d’œuf', de: 'Eiklar', it: 'Albumi' }, amount: '110g (3u)' },
      { names: { es: 'Espinacas', en: 'Spinach', pt: 'Espinafre', fr: 'Épinards', de: 'Spinat', it: 'Spinaci' }, amount: '60g' },
      { names: { es: 'Queso fresco', en: 'Queso fresco', pt: 'Queijo minas', fr: 'Fromage frais', de: 'Frischkäse', it: 'Formaggio fresco' }, amount: '30g' },
    ],
  },
  {
    id: 'recipe-tofu-stirfry',
    category: 'dinner',
    cuisine: 'Asian',
    servings: 1,
    prepMinutes: 16,
    caloriesPerServing: 430,
    proteinG: 26,
    carbsG: 54,
    fatG: 12,
    fiberG: 8,
    titles: {
      es: 'Salteado de Tofu, Brócoli, Pimientos y Arroz',
      en: 'Tofu, Broccoli & Pepper Rice Stir-Fry',
      pt: 'Salteado de Tofu, Brócolis e Arroz',
      fr: 'Sauté de Tofu, Brocoli & Poivrons au Riz',
      de: 'Tofu-Brokkoli-Gemüsepfanne mit Reis',
      it: 'Tofu Saltato con Broccoli, Peperoni e Riso',
    },
    instructions: {
      es: 'Dora cubos de tofu con aceite de oliva, agrega brócoli y pimientos salteados con salsa de soya y sirve con arroz.',
      en: 'Crisp cubed firm tofu in a wok, toss with broccoli, bell peppers, and light soy sauce; serve over rice.',
      pt: 'Doure os cubos de tofu, refogue com brócolis, pimentão e shoyu; sirva com arroz.',
      fr: 'Faites dorer le tofu, ajoutez brocoli, poivrons et sauce soja, puis servez avec du riz.',
      de: 'Tofuwürfel anbraten, Brokkoli und Paprika zugeben, mit Sojasauce abschmecken und mit Reis servieren.',
      it: 'Rosola il tofu a cubetti, unisci broccoli, peperoni e salsa di soia; servi con riso.',
    },
    ingredients: [
      { names: { es: 'Tofu firme', en: 'Firm tofu', pt: 'Tofu firme', fr: 'Tofu ferme', de: 'Fester Tofu', it: 'Tofu compatto' }, amount: '160g' },
      { names: { es: 'Arroz integral cocido', en: 'Cooked brown rice', pt: 'Arroz integral', fr: 'Riz complet', de: 'Vollkornreis', it: 'Riso integrale' }, amount: '150g' },
      { names: { es: 'Brócoli y pimientos', en: 'Broccoli & peppers', pt: 'Brócolis e pimentão', fr: 'Brocoli & poivrons', de: 'Brokkoli & Paprika', it: 'Broccoli e peperoni' }, amount: '160g' },
    ],
  },
  {
    id: 'recipe-lentil-pasta',
    category: 'lunch',
    cuisine: 'Italian',
    servings: 1,
    prepMinutes: 15,
    caloriesPerServing: 495,
    proteinG: 34,
    carbsG: 62,
    fatG: 11,
    fiberG: 12,
    titles: {
      es: 'Pasta Integral con Pollo, Espinaca y Tomate',
      en: 'Whole-Wheat Chicken & Spinach Pasta',
      pt: 'Macarrão Integral com Frango e Espinafre',
      fr: 'Pâtes Complètes Poulet & Épinards',
      de: 'Vollkornpasta mit Hähnchen & Spinat',
      it: 'Pasta Integrale Pollo, Spinaci e Pomodorini',
    },
    instructions: {
      es: 'Cocina la pasta integral. Mezcla en sartén con pechuga en cubos, espinacas, tomate triturado y aceite de oliva.',
      en: 'Boil whole-wheat pasta, toss in a skillet with diced chicken breast, spinach, tomato, and olive oil.',
      pt: 'Cozinhe o macarrão integral e misture com frango em cubos, espinafre e tomate com azeite.',
      fr: 'Cuisez les pâtes complètes et mélangez avec poulet grillé, épinards, tomate et huile d’olive.',
      de: 'Vollkornnudeln kochen und mit Hähnchen, Spinat, Tomaten und Olivenöl schwenken.',
      it: 'Cuoci la pasta integrale e saltala con pollo a dadini, spinaci, pomodoro e olio EVO.',
    },
    ingredients: [
      { names: { es: 'Pasta integral cocida', en: 'Cooked whole pasta', pt: 'Macarrão integral', fr: 'Pâtes complètes', de: 'Vollkornnudeln', it: 'Pasta integrale' }, amount: '180g' },
      { names: { es: 'Pechuga de pollo', en: 'Chicken breast', pt: 'Peito de frango', fr: 'Poulet', de: 'Hähnchenbrust', it: 'Petto di pollo' }, amount: '100g' },
      { names: { es: 'Espinacas y aceite de oliva', en: 'Spinach & olive oil', pt: 'Espinafre e azeite', fr: 'Épinards & huile d’olive', de: 'Spinat & Olivenöl', it: 'Spinaci e olio' }, amount: '80g' },
    ],
  },
];

const BASE_RECIPE_COUNTRIES: Record<string, string> = {
  'recipe-pro-oats': 'Internacional / Fit',
  'recipe-avocado-egg-toast': 'Mediterráneo',
  'recipe-chicken-quinoa-bowl': 'Internacional / Fit',
  'recipe-salmon-sweet-potato': 'Nórdico / Fit',
  'recipe-tacos-fit': 'México',
  'recipe-green-smoothie': 'Internacional / Fit',
  'recipe-greek-parfait': 'Grecia / Mediterráneo',
  'recipe-tuna-med-salad': 'Mediterráneo',
  'recipe-steak-rice': 'Latinoamérica',
  'recipe-omelette-spinach': 'Francia / Clásico',
  'recipe-tofu-stirfry': 'Asia / Fit',
  'recipe-lentil-pasta': 'Italia',
};

export const MULTILINGUAL_RECIPES: MultilingualRecipe[] = [
  ...BASE_MULTILINGUAL_RECIPES.map((r) => ({
    ...r,
    country: r.country ?? BASE_RECIPE_COUNTRIES[r.id] ?? r.cuisine,
  })),
  ...EXTRA_INTERNATIONAL_RECIPES,
];

export function getAvailableRecipeCountries(): string[] {
  const set = new Set<string>();
  for (const r of MULTILINGUAL_RECIPES) {
    if (r.country) set.add(r.country);
  }
  return Array.from(set).sort((a, b) => a.localeCompare(b));
}

export function getLocalizedRecipeTitle(recipe: MultilingualRecipe, lang: AppLanguage): string {
  return recipe.titles[lang] || recipe.titles.en || recipe.titles.es;
}

export function getLocalizedRecipeInstructions(recipe: MultilingualRecipe, lang: AppLanguage): string {
  return recipe.instructions[lang] || recipe.instructions.en || recipe.instructions.es;
}

export function searchMultilingualRecipes(
  query: string,
  category: RecipeCategory | 'all' = 'all',
  country = 'all',
  language: AppLanguage = 'en'
): MultilingualRecipe[] {
  const q = normalizeSearchText(query);
  const scored: Array<{ recipe: MultilingualRecipe; score: number }> = [];

  for (const r of MULTILINGUAL_RECIPES) {
    if (category !== 'all' && r.category !== category) continue;
    if (country !== 'all' && (r.country || r.cuisine) !== country) continue;

    if (!q) {
      scored.push({ recipe: r, score: 1 });
      continue;
    }

    const localizedTitle = getLocalizedRecipeTitle(r, language);
    const ingredientNames = r.ingredients.flatMap((ing) => Object.values(ing.names));
    const res = evaluateCrossLingualMatch(
      query,
      {
        id: r.id,
        localizedName: localizedTitle,
        allNames: Object.values(r.titles),
        extraTerms: [...ingredientNames, r.cuisine, r.country || '', r.category],
      },
      FOOD_SYNONYM_GROUPS
    );

    if (res.matched) {
      scored.push({ recipe: r, score: res.score });
    }
  }

  if (q) {
    scored.sort((a, b) => b.score - a.score);
  }
  return scored.map((s) => s.recipe);
}
