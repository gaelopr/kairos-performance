import type { AppLanguage, WorkoutItem } from '../../types/domain.ts';
import {
  evaluateCrossLingualMatch,
  EXERCISE_SYNONYM_GROUPS,
  normalizeSearchText,
} from '../i18n/crossLingualSearch.ts';
import {
  getPhysicalSuiteTranslations,
  type WorkoutMotionCueKey,
} from '../i18n/bundles/physicalSuite.ts';

export type MuscleGroupKey =
  | 'Chest'
  | 'Back'
  | 'Shoulders'
  | 'Arms'
  | 'Legs'
  | 'Core'
  | 'Cardiovascular'
  | 'Mobility';

export const WORKOUT_MUSCLE_GROUPS: MuscleGroupKey[] = [
  'Chest',
  'Back',
  'Shoulders',
  'Arms',
  'Legs',
  'Core',
  'Cardiovascular',
  'Mobility',
];

export const MUSCLE_GROUP_LABELS: Record<MuscleGroupKey, Record<AppLanguage, string>> = {
  Chest: { es: 'Pecho', en: 'Chest', pt: 'Peito', fr: 'Pectoraux', de: 'Brust', it: 'Petto' },
  Back: { es: 'Espalda', en: 'Back', pt: 'Costas', fr: 'Dos', de: 'Rücken', it: 'Schiena' },
  Shoulders: { es: 'Hombros', en: 'Shoulders', pt: 'Ombros', fr: 'Épaules', de: 'Schultern', it: 'Spalle' },
  Arms: { es: 'Brazos', en: 'Arms', pt: 'Braços', fr: 'Bras', de: 'Arme', it: 'Braccia' },
  Legs: { es: 'Piernas', en: 'Legs', pt: 'Pernas', fr: 'Jambes', de: 'Beine', it: 'Gambe' },
  Core: { es: 'Core', en: 'Core', pt: 'Core', fr: 'Abdos', de: 'Rumpf', it: 'Core' },
  Cardiovascular: { es: 'Cardio', en: 'Cardio', pt: 'Cardio', fr: 'Cardio', de: 'Cardio', it: 'Cardio' },
  Mobility: { es: 'Movilidad', en: 'Mobility', pt: 'Mobilidade', fr: 'Mobilité', de: 'Mobilität', it: 'Mobilità' },
};

const EQUIPMENT_LABELS: Record<string, Record<AppLanguage, string>> = {
  Barbell: { es: 'Barra', en: 'Barbell', pt: 'Barra', fr: 'Barre', de: 'Langhantel', it: 'Bilanciere' },
  Dumbbell: { es: 'Mancuerna', en: 'Dumbbell', pt: 'Halter', fr: 'Haltères', de: 'Kurzhantel', it: 'Manubri' },
  Machine: { es: 'Máquina', en: 'Machine', pt: 'Máquina', fr: 'Machine', de: 'Maschine', it: 'Macchina' },
  Cable: { es: 'Polea', en: 'Cable', pt: 'Cabo', fr: 'Poulie', de: 'Kabelzug', it: 'Cavi' },
  Bodyweight: { es: 'Peso corporal', en: 'Bodyweight', pt: 'Peso corporal', fr: 'Poids du corps', de: 'Körpergewicht', it: 'Corpo libero' },
  Kettlebell: { es: 'Kettlebell', en: 'Kettlebell', pt: 'Kettlebell', fr: 'Kettlebell', de: 'Kettlebell', it: 'Kettlebell' },
  'Resistance Band': { es: 'Banda elástica', en: 'Resistance Band', pt: 'Faixa elástica', fr: 'Élastique', de: 'Widerstandsband', it: 'Elastico' },
  Cardio: { es: 'Cardio', en: 'Cardio', pt: 'Cardio', fr: 'Cardio', de: 'Cardio', it: 'Cardio' },
};

export function getLocalizedMuscleGroupLabel(muscleGroup: string, language: AppLanguage): string {
  const entry = MUSCLE_GROUP_LABELS[muscleGroup as MuscleGroupKey];
  return entry ? entry[language] || entry.en : muscleGroup;
}

export function getLocalizedEquipmentLabel(equipment: string, language: AppLanguage): string {
  if (!equipment) return '';
  const entry = EQUIPMENT_LABELS[equipment];
  return entry ? entry[language] || entry.en : equipment;
}

export type MuscleZoneId =
  | 'chest'
  | 'upper_back'
  | 'lats'
  | 'shoulders'
  | 'biceps'
  | 'triceps'
  | 'forearms'
  | 'core'
  | 'quads'
  | 'hamstrings'
  | 'glutes'
  | 'calves'
  | 'cardio';

export interface MuscleEngagement {
  primaryZones: MuscleZoneId[];
  secondaryZones: MuscleZoneId[];
}

const ANATOMICAL_MUSCLE_LABELS: Record<string, Record<AppLanguage, string>> = {
  'Pectoralis Major': { es: 'Pectoral mayor', en: 'Pectoralis Major', pt: 'Peitoral maior', fr: 'Grand pectoral', de: 'Großer Brustmuskel', it: 'Grande pettorale' },
  'Clavicular Pectoralis (Upper Chest)': { es: 'Pectoral superior', en: 'Upper Chest (Clavicular)', pt: 'Peitoral superior', fr: 'Pectoral supérieur', de: 'Obere Brust', it: 'Petto alto' },
  'Upper Chest': { es: 'Pectoral superior', en: 'Upper Chest', pt: 'Peitoral superior', fr: 'Haut des pectoraux', de: 'Obere Brust', it: 'Petto superiore' },
  'Upper Pectorals': { es: 'Pectoral superior', en: 'Upper Pectorals', pt: 'Peitoral superior', fr: 'Pectoral supérieur', de: 'Obere Brust', it: 'Pettorali superiori' },
  'Lower Pectorals': { es: 'Pectoral inferior', en: 'Lower Pectorals', pt: 'Peitoral inferior', fr: 'Bas des pectoraux', de: 'Untere Brust', it: 'Petto inferiore' },
  'Inner Chest': { es: 'Pectoral interno', en: 'Inner Chest', pt: 'Miolo do peitoral', fr: 'Pectoral interne', de: 'Innere Brust', it: 'Petto interno' },
  'Anterior Deltoids': { es: 'Deltoides anterior', en: 'Anterior Deltoids', pt: 'Deltoide anterior', fr: 'Deltoïde antérieur', de: 'Vorderer Delta', it: 'Deltoide anteriore' },
  'Anterior Deltoid': { es: 'Deltoides anterior', en: 'Anterior Deltoid', pt: 'Deltoide anterior', fr: 'Deltoïde antérieur', de: 'Vorderer Delta', it: 'Deltoide anteriore' },
  'Front Delts': { es: 'Deltoides frontal', en: 'Front Delts', pt: 'Deltoide anterior', fr: 'Deltoïde avant', de: 'Vordere Schulter', it: 'Deltoidi frontali' },
  'Anterior & Lateral Deltoids': { es: 'Deltoides anterior y lateral', en: 'Anterior & Lateral Deltoids', pt: 'Deltoide anterior e lateral', fr: 'Deltoïdes ant. et latéral', de: 'Vordere & seitliche Schulter', it: 'Deltoidi ant. e laterali' },
  'Lateral Deltoid': { es: 'Deltoides lateral', en: 'Lateral Deltoid', pt: 'Deltoide lateral', fr: 'Deltoïde latéral', de: 'Seitlicher Delta', it: 'Deltoide laterale' },
  'Posterior Deltoid': { es: 'Deltoides posterior', en: 'Posterior Deltoid', pt: 'Deltoide posterior', fr: 'Deltoïde postérieur', de: 'Hinterer Delta', it: 'Deltoide posteriore' },
  'Rear Delts': { es: 'Deltoides posterior', en: 'Rear Delts', pt: 'Deltoide posterior', fr: 'Arrière d’épaule', de: 'Hintere Schulter', it: 'Deltoidi posteriori' },
  'Rear Deltoids & External Rotators': { es: 'Deltoides posterior y rotadores', en: 'Rear Delts & Rotators', pt: 'Deltoide post. e rotadores', fr: 'Deltoïde post. et rotateurs', de: 'Hintere Schulter & Rotatoren', it: 'Deltoidi post. e rotatori' },
  Deltoids: { es: 'Deltoides', en: 'Deltoids', pt: 'Deltoides', fr: 'Deltoïdes', de: 'Schultermuskeln', it: 'Deltoidi' },
  Shoulders: { es: 'Hombros', en: 'Shoulders', pt: 'Ombros', fr: 'Épaules', de: 'Schultern', it: 'Spalle' },
  'Shoulder Rotators & Scapula': { es: 'Rotadores y escápula', en: 'Shoulder Rotators & Scapula', pt: 'Rotadores e escápula', fr: 'Rotateurs et omoplate', de: 'Rotatoren & Schulterblatt', it: 'Rotatori e scapola' },
  Supraspinatus: { es: 'Supraespinoso', en: 'Supraspinatus', pt: 'Supraespinhal', fr: 'Supra-épineux', de: 'Supraspinatus', it: 'Sovraspinato' },
  'Upper Traps': { es: 'Trapecio superior', en: 'Upper Traps', pt: 'Trapézio superior', fr: 'Trapèzes supérieurs', de: 'Oberer Trapez', it: 'Trapezio superiore' },
  'Mid Traps': { es: 'Trapecio medio', en: 'Mid Traps', pt: 'Trapézio médio', fr: 'Trapèzes moyens', de: 'Mittlerer Trapez', it: 'Trapezio medio' },
  Traps: { es: 'Trapecios', en: 'Traps', pt: 'Trapézios', fr: 'Trapèzes', de: 'Trapezmuskel', it: 'Trapezi' },
  'Latissimus Dorsi': { es: 'Dorsal ancho', en: 'Latissimus Dorsi', pt: 'Grande dorsal', fr: 'Grand dorsal', de: 'Latissimus', it: 'Gran dorsale' },
  Lats: { es: 'Dorsales', en: 'Lats', pt: 'Dorsais', fr: 'Dorsaux', de: 'Latissimus', it: 'Dorsali' },
  Rhomboids: { es: 'Romboides', en: 'Rhomboids', pt: 'Romboides', fr: 'Rhomboïdes', de: 'Rhomboiden', it: 'Romboidi' },
  'Teres Major': { es: 'Redondo mayor', en: 'Teres Major', pt: 'Redondo maior', fr: 'Grand rond', de: 'Teres major', it: 'Grande rotondo' },
  'Mid-Back / Rhomboids & Lats': { es: 'Espalda media y dorsales', en: 'Mid-Back & Lats', pt: 'Meio das costas e dorsal', fr: 'Milieu du dos et dorsaux', de: 'Mittlerer Rücken & Lat', it: 'Dorso medio e dorsali' },
  'Middle Trapezius & Lats': { es: 'Trapecio medio y dorsal', en: 'Mid Traps & Lats', pt: 'Trapézio médio e dorsal', fr: 'Trapèze moyen et dorsal', de: 'Mittlerer Trapez & Lat', it: 'Trapezio medio e dorsali' },
  'Upper Back & Lats': { es: 'Espalda alta y dorsal', en: 'Upper Back & Lats', pt: 'Costas altas e dorsal', fr: 'Haut du dos et dorsaux', de: 'Oberer Rücken & Lat', it: 'Dorso alto e dorsali' },
  'Mid-Back & Lats': { es: 'Espalda media y dorsal', en: 'Mid-Back & Lats', pt: 'Costas médias e dorsal', fr: 'Milieu du dos et dorsaux', de: 'Mittlerer Rücken & Lat', it: 'Dorso medio e dorsali' },
  'Upper Back': { es: 'Espalda alta', en: 'Upper Back', pt: 'Costas superiores', fr: 'Haut du dos', de: 'Oberer Rücken', it: 'Parte alta schiena' },
  Back: { es: 'Espalda', en: 'Back', pt: 'Costas', fr: 'Dos', de: 'Rücken', it: 'Schiena' },
  'Erector Spinae': { es: 'Erectores espinales', en: 'Erector Spinae', pt: 'Eretores da espinha', fr: 'Érecteurs du rachis', de: 'Rückenstrecker', it: 'Erettori spinali' },
  'Posterior Chain / Erector Spinae': { es: 'Cadena posterior y lumbares', en: 'Posterior Chain & Spinal Erectors', pt: 'Cadeia posterior e lombares', fr: 'Chaîne postérieure', de: 'Hintere Kette & Rückenstrecker', it: 'Catena posteriore e lombari' },
  'Biceps Brachii': { es: 'Bíceps braquial', en: 'Biceps Brachii', pt: 'Bíceps braquial', fr: 'Biceps brachial', de: 'Bizeps', it: 'Bicipite brachiale' },
  'Biceps Long Head': { es: 'Cabeza larga del bíceps', en: 'Biceps Long Head', pt: 'Cabeça longa do bíceps', fr: 'Chef long du biceps', de: 'Langer Bizepskopf', it: 'Capo lungo bicipite' },
  'Biceps Short Head': { es: 'Cabeza corta del bíceps', en: 'Biceps Short Head', pt: 'Cabeça curta do bíceps', fr: 'Chef court du biceps', de: 'Kurzer Bizepskopf', it: 'Capo corto bicipite' },
  Biceps: { es: 'Bíceps', en: 'Biceps', pt: 'Bíceps', fr: 'Biceps', de: 'Bizeps', it: 'Bicipiti' },
  Brachialis: { es: 'Braquial', en: 'Brachialis', pt: 'Braquial', fr: 'Brachial', de: 'Brachialis', it: 'Brachiale' },
  'Brachialis & Brachioradialis': { es: 'Braquial y braquiorradial', en: 'Brachialis & Forearm', pt: 'Braquial e antebraço', fr: 'Brachial et avant-bras', de: 'Brachialis & Unterarm', it: 'Brachiale e avambraccio' },
  Forearms: { es: 'Antebrazos', en: 'Forearms', pt: 'Antebraços', fr: 'Avant-bras', de: 'Unterarme', it: 'Avambracci' },
  'Triceps Brachii': { es: 'Tríceps braquial', en: 'Triceps Brachii', pt: 'Tríceps braquial', fr: 'Triceps brachial', de: 'Trizeps', it: 'Tricipite brachiale' },
  'Triceps Lateral & Medial Heads': { es: 'Tríceps (cabeza lateral y medial)', en: 'Triceps Lateral & Medial', pt: 'Tríceps lateral e medial', fr: 'Triceps latéral et médial', de: 'Seitlicher & medialer Trizeps', it: 'Tricipite laterale e mediale' },
  'Triceps Long Head': { es: 'Cabeza larga del tríceps', en: 'Triceps Long Head', pt: 'Cabeça longa do tríceps', fr: 'Chef long du triceps', de: 'Langer Trizepskopf', it: 'Capo lungo tricipite' },
  'Lateral Head': { es: 'Cabeza lateral', en: 'Lateral Head', pt: 'Cabeça lateral', fr: 'Chef latéral', de: 'Seitlicher Kopf', it: 'Capo laterale' },
  Triceps: { es: 'Tríceps', en: 'Triceps', pt: 'Tríceps', fr: 'Triceps', de: 'Trizeps', it: 'Tricipiti' },
  Anconeus: { es: 'Ancóneo', en: 'Anconeus', pt: 'Ancôneo', fr: 'Anconé', de: 'Anconeus', it: 'Anconeo' },
  'Quadriceps & Gluteus Maximus': { es: 'Cuádriceps y glúteo mayor', en: 'Quadriceps & Glutes', pt: 'Quadríceps e glúteo máximo', fr: 'Quadriceps et grand fessier', de: 'Quadrizeps & Gesäß', it: 'Quadricipiti e grande gluteo' },
  'Quadriceps & Glutes': { es: 'Cuádriceps y glúteos', en: 'Quadriceps & Glutes', pt: 'Quadríceps e glúteos', fr: 'Quadriceps et fessiers', de: 'Quadrizeps & Gesäß', it: 'Quadricipiti e glutei' },
  Quadriceps: { es: 'Cuádriceps', en: 'Quadriceps', pt: 'Quadríceps', fr: 'Quadriceps', de: 'Quadrizeps', it: 'Quadricipiti' },
  Quads: { es: 'Cuádriceps', en: 'Quads', pt: 'Quadríceps', fr: 'Quadriceps', de: 'Quadrizeps', it: 'Quadricipiti' },
  'Hamstrings & Glutes': { es: 'Isquiotibiales y glúteos', en: 'Hamstrings & Glutes', pt: 'Posteriores e glúteos', fr: 'Ischios et fessiers', de: 'Beinbeuger & Gesäß', it: 'Femorali e glutei' },
  Hamstrings: { es: 'Isquiotibiales', en: 'Hamstrings', pt: 'Posteriores de coxa', fr: 'Ischio-jambiers', de: 'Beinbeuger', it: 'Femorali' },
  'Gluteus Maximus': { es: 'Glúteo mayor', en: 'Gluteus Maximus', pt: 'Glúteo máximo', fr: 'Grand fessier', de: 'Großer Gesäßmuskel', it: 'Grande gluteo' },
  Glutes: { es: 'Glúteos', en: 'Glutes', pt: 'Glúteos', fr: 'Fessiers', de: 'Gesäß', it: 'Glutei' },
  Adductors: { es: 'Aductores', en: 'Adductors', pt: 'Adutores', fr: 'Adducteurs', de: 'Adduktoren', it: 'Adduttori' },
  'Hip Stabilizers': { es: 'Estabilizadores de cadera', en: 'Hip Stabilizers', pt: 'Estabilizadores do quadril', fr: 'Stabilisateurs de hanche', de: 'Hüftstabilisatoren', it: 'Stabilizzatori anca' },
  'Hip Flexors': { es: 'Flexores de cadera', en: 'Hip Flexors', pt: 'Flexores do quadril', fr: 'Fléchisseurs de hanche', de: 'Hüftbeuger', it: 'Flessori dell’anca' },
  'Gastrocnemius & Soleus': { es: 'Gemelos y sóleo', en: 'Calves (Gastroc & Soleus)', pt: 'Panturrilha e sóleo', fr: 'Mollets et soléaire', de: 'Waden & Schollenmuskel', it: 'Polpacci e soleo' },
  Gastrocnemius: { es: 'Gemelos', en: 'Gastrocnemius', pt: 'Gastrocnêmio', fr: 'Gastrocnémien', de: 'Zwillingswadenmuskel', it: 'Gastrocnemio' },
  Calves: { es: 'Gemelos', en: 'Calves', pt: 'Panturrilhas', fr: 'Mollets', de: 'Waden', it: 'Polpacci' },
  'Rectus Abdominis (Lower)': { es: 'Abdomen inferior', en: 'Lower Abs', pt: 'Abdômen inferior', fr: 'Bas des abdos', de: 'Unterer Bauch', it: 'Addome inferiore' },
  'Rectus Abdominis': { es: 'Recto abdominal', en: 'Rectus Abdominis', pt: 'Reto abdominal', fr: 'Grand droit', de: 'Gerader Bauchmuskel', it: 'Retto addominale' },
  'Transverse & Rectus Abdominis': { es: 'Core profundo y recto abdominal', en: 'Transverse & Rectus Abs', pt: 'Transverso e reto abdominal', fr: 'Transverse et grand droit', de: 'Tiefe Bauchmuskeln', it: 'Trasverso e retto addominale' },
  'Deep Core Stabilizers': { es: 'Estabilizadores del core', en: 'Deep Core Stabilizers', pt: 'Estabilizadores do core', fr: 'Gainage profond', de: 'Tiefe Rumpfmuskulatur', it: 'Core profondo' },
  'Internal & External Obliques': { es: 'Oblicuos internos y externos', en: 'Obliques', pt: 'Oblíquos', fr: 'Obliques', de: 'Schräge Bauchmuskeln', it: 'Obliqui' },
  Obliques: { es: 'Oblicuos', en: 'Obliques', pt: 'Oblíquos', fr: 'Obliques', de: 'Schräge Bauchmuskeln', it: 'Obliqui' },
  Core: { es: 'Core', en: 'Core', pt: 'Core', fr: 'Gainage', de: 'Rumpf', it: 'Core' },
  Serratus: { es: 'Serrato anterior', en: 'Serratus', pt: 'Serrátil', fr: 'Dentelé antérieur', de: 'Sägezahnmuskel', it: 'Dentato anteriore' },
  'Aerobic System / Lower Body': { es: 'Sistema aeróbico y piernas', en: 'Aerobic & Lower Body', pt: 'Sistema aeróbico e pernas', fr: 'Système aérobie et jambes', de: 'Ausdauer & Beine', it: 'Sistema aerobico e gambe' },
  'Aerobic Base / Glutes & Calves': { es: 'Resistencia, glúteos y gemelos', en: 'Aerobic, Glutes & Calves', pt: 'Aeróbico, glúteos e panturrilhas', fr: 'Endurance, fessiers et mollets', de: 'Ausdauer, Gesäß & Waden', it: 'Aerobica, glutei e polpacci' },
  'Cardiorespiratory & Quads': { es: 'Cardio y cuádriceps', en: 'Cardio & Quads', pt: 'Cardio e quadríceps', fr: 'Cardio et quadriceps', de: 'Cardio & Quadrizeps', it: 'Cardio e quadricipiti' },
  'Full-Body Conditioning': { es: 'Acondicionamiento completo', en: 'Full-Body Conditioning', pt: 'Condicionamento total', fr: 'Conditionnement complet', de: 'Ganzkörper-Ausdauer', it: 'Condizionamento totale' },
  'Cardio & Calves': { es: 'Cardio y gemelos', en: 'Cardio & Calves', pt: 'Cardio e panturrilhas', fr: 'Cardio et mollets', de: 'Cardio & Waden', it: 'Cardio e polpacci' },
  'Glutes, Hamstrings & Conditioning': { es: 'Glúteos, isquios y potencia', en: 'Glutes, Hamstrings & Power', pt: 'Glúteos, posteriores e potência', fr: 'Fessiers, ischios et puissance', de: 'Gesäß, Beinbeuger & Power', it: 'Glutei, femorali e potenza' },
  'Hip Capsule & Thoracic Spine': { es: 'Cadera y columna torácica', en: 'Hips & Thoracic Spine', pt: 'Quadril e coluna torácica', fr: 'Hanches et dos thoracique', de: 'Hüfte & BWS', it: 'Anche e colonna toracica' },
  'Ankles & Hip Flexors': { es: 'Tobillos y flexores de cadera', en: 'Ankles & Hip Flexors', pt: 'Tornozelos e quadril', fr: 'Chevilles et hanches', de: 'Sprunggelenke & Hüfte', it: 'Caviglie e flessori anca' },
};

export function getLocalizedMuscleTerm(term: string, language: AppLanguage): string {
  if (!term) return '';
  const direct = ANATOMICAL_MUSCLE_LABELS[term];
  if (direct) return direct[language] || direct.en;
  return getLocalizedMuscleGroupLabel(term, language);
}

function mapMuscleTextToZones(text: string): MuscleZoneId[] {
  const s = text.toLowerCase();
  const zones = new Set<MuscleZoneId>();
  if (/pectoral|chest/.test(s)) zones.add('chest');
  if (/latissimus|\blats?\b|teres/.test(s)) zones.add('lats');
  if (/trap|rhomboid|upper back|mid-back|erector|posterior chain|scapula/.test(s)) zones.add('upper_back');
  if (/\bback\b/.test(s) && !zones.has('lats') && !zones.has('upper_back')) zones.add('lats');
  if (/deltoid|delt|shoulder|rotator|supraspinatus/.test(s)) zones.add('shoulders');
  if (/bicep|brachial/.test(s)) zones.add('biceps');
  if (/tricep|anconeus/.test(s)) zones.add('triceps');
  if (/forearm|brachioradialis/.test(s)) zones.add('forearms');
  if (/abdominis|abs|oblique|core|serratus|transverse/.test(s)) zones.add('core');
  if (/quadricep|quad/.test(s)) zones.add('quads');
  if (/hamstring/.test(s)) zones.add('hamstrings');
  if (/glute|adductor|hip/.test(s)) zones.add('glutes');
  if (/gastrocnemius|soleus|calf|calves|ankle/.test(s)) zones.add('calves');
  if (/aerobic|cardio|conditioning|full-body/.test(s)) zones.add('cardio');
  return Array.from(zones);
}

function defaultZonesForGroup(muscleGroup: string, motionKey: ExerciseMotionKey): MuscleEngagement {
  switch (motionKey) {
    case 'bench-press':
    case 'incline-press':
    case 'pushup':
      return { primaryZones: ['chest'], secondaryZones: ['shoulders', 'triceps'] };
    case 'chest-fly':
      return { primaryZones: ['chest'], secondaryZones: ['shoulders'] };
    case 'dip':
      return { primaryZones: ['chest', 'triceps'], secondaryZones: ['shoulders'] };
    case 'pullup':
    case 'lat-pulldown':
      return { primaryZones: ['lats'], secondaryZones: ['biceps', 'upper_back'] };
    case 'barbell-row':
    case 'cable-row':
      return { primaryZones: ['upper_back', 'lats'], secondaryZones: ['biceps', 'shoulders'] };
    case 'deadlift':
      return { primaryZones: ['hamstrings', 'glutes'], secondaryZones: ['upper_back', 'core'] };
    case 'overhead-press':
      return { primaryZones: ['shoulders'], secondaryZones: ['triceps', 'core'] };
    case 'lateral-raise':
      return { primaryZones: ['shoulders'], secondaryZones: ['upper_back'] };
    case 'bicep-curl':
      return { primaryZones: ['biceps'], secondaryZones: ['forearms'] };
    case 'tricep-pushdown':
    case 'overhead-tricep':
      return { primaryZones: ['triceps'], secondaryZones: ['shoulders'] };
    case 'squat':
    case 'lunge':
    case 'leg-press':
      return { primaryZones: ['quads', 'glutes'], secondaryZones: ['hamstrings', 'core'] };
    case 'leg-extension':
      return { primaryZones: ['quads'], secondaryZones: [] };
    case 'leg-curl':
      return { primaryZones: ['hamstrings'], secondaryZones: ['calves'] };
    case 'calf-raise':
      return { primaryZones: ['calves'], secondaryZones: [] };
    case 'core-crunch':
    case 'plank':
      return { primaryZones: ['core'], secondaryZones: ['shoulders'] };
    case 'cardio-run':
    case 'cardio-cycle':
      return { primaryZones: ['cardio', 'quads'], secondaryZones: ['calves', 'glutes'] };
    case 'cardio-row':
      return { primaryZones: ['cardio', 'upper_back'], secondaryZones: ['quads', 'core'] };
    case 'mobility':
      return { primaryZones: ['glutes', 'upper_back'], secondaryZones: ['shoulders'] };
    default:
      break;
  }

  switch (muscleGroup) {
    case 'Chest':
      return { primaryZones: ['chest'], secondaryZones: ['triceps', 'shoulders'] };
    case 'Back':
      return { primaryZones: ['lats', 'upper_back'], secondaryZones: ['biceps'] };
    case 'Shoulders':
      return { primaryZones: ['shoulders'], secondaryZones: ['triceps'] };
    case 'Arms':
      return { primaryZones: ['biceps', 'triceps'], secondaryZones: ['forearms'] };
    case 'Legs':
      return { primaryZones: ['quads', 'glutes'], secondaryZones: ['hamstrings'] };
    case 'Core':
      return { primaryZones: ['core'], secondaryZones: [] };
    case 'Cardiovascular':
      return { primaryZones: ['cardio', 'quads'], secondaryZones: ['calves'] };
    default:
      return { primaryZones: ['core'], secondaryZones: [] };
  }
}

export type ExerciseMotionKey =
  | 'bench-press'
  | 'incline-press'
  | 'chest-fly'
  | 'pushup'
  | 'dip'
  | 'pullup'
  | 'lat-pulldown'
  | 'barbell-row'
  | 'cable-row'
  | 'deadlift'
  | 'overhead-press'
  | 'lateral-raise'
  | 'bicep-curl'
  | 'tricep-pushdown'
  | 'overhead-tricep'
  | 'squat'
  | 'lunge'
  | 'leg-press'
  | 'leg-extension'
  | 'leg-curl'
  | 'calf-raise'
  | 'core-crunch'
  | 'plank'
  | 'cardio-run'
  | 'cardio-cycle'
  | 'cardio-row'
  | 'mobility';

export interface PresetExercise {
  id: string;
  canonicalName: string;
  names: Record<AppLanguage, string>;
  muscleGroup: MuscleGroupKey;
  equipment: string;
  defaultRestSeconds: number;
  motionKey?: ExerciseMotionKey;
  primaryMuscle?: string;
  secondaryMuscles?: string[];
  aliases?: string[];
  cues?: { en: string[]; es: string[] };
}

export interface StarterRoutineTemplate {
  id: string;
  titles: Record<AppLanguage, string>;
  goal: Record<AppLanguage, string>;
  exercises: Array<{
    exerciseId: string;
    sets: number;
    targetReps: number;
    restSeconds: number;
  }>;
}

export const PRESET_EXERCISES: PresetExercise[] = [
  // Chest (10)
  {
    id: 'chest-press',
    canonicalName: 'Chest Press',
    names: {
      es: 'Press de Pecho',
      en: 'Chest Press',
      pt: 'Supino na Máquina',
      fr: 'Presse Pectoraux',
      de: 'Brustpresse Maschine',
      it: 'Chest Press Macchina',
    },
    muscleGroup: 'Chest',
    equipment: 'Machine',
    defaultRestSeconds: 120,
    motionKey: 'bench-press',
    primaryMuscle: 'Pectoralis Major',
    secondaryMuscles: ['Anterior Deltoids', 'Triceps'],
    aliases: ['machine chest press', 'press pecho', 'maquina pecho', 'pectoral press'],
    cues: {
      en: ['Adjust seat so handles align with mid-chest', 'Keep shoulders packed back against pad', 'Press smoothly without locking elbows'],
      es: ['Ajusta el asiento para alinear los agarres al pecho medio', 'Mantén los hombros atrás pegados al respaldo', 'Empuja controlado sin bloquear los codos'],
    },
  },
  {
    id: 'bench-press',
    canonicalName: 'Barbell Bench Press',
    names: {
      es: 'Press de Banca con Barra',
      en: 'Barbell Bench Press',
      pt: 'Supino Reto com Barra',
      fr: 'Développé Couché Barre',
      de: 'Langhantel-Bankdrücken',
      it: 'Panca Piana Bilanciere',
    },
    muscleGroup: 'Chest',
    equipment: 'Barbell',
    defaultRestSeconds: 150,
    motionKey: 'bench-press',
    primaryMuscle: 'Pectoralis Major',
    secondaryMuscles: ['Anterior Deltoids', 'Triceps'],
    cues: {
      en: ['Retract shoulder blades into the bench', 'Lower bar under control to mid-chest', 'Drive feet into the floor on press'],
      es: ['Retrae las escápulas contra el banco', 'Baja la barra controlada hacia el pecho medio', 'Empuja con los pies firmes en el suelo'],
    },
  },
  {
    id: 'db-bench-press',
    canonicalName: 'Flat Dumbbell Bench Press',
    names: {
      es: 'Press de Banca con Mancuernas',
      en: 'Flat Dumbbell Bench Press',
      pt: 'Supino Reto com Halteres',
      fr: 'Développé Couché Haltères',
      de: 'Kurzhantel-Bankdrücken',
      it: 'Panca Piana con Manubri',
    },
    muscleGroup: 'Chest',
    equipment: 'Dumbbell',
    defaultRestSeconds: 120,
    motionKey: 'bench-press',
    primaryMuscle: 'Pectoralis Major',
    secondaryMuscles: ['Triceps', 'Front Delts'],
  },
  {
    id: 'incline-barbell-press',
    canonicalName: 'Incline Barbell Bench Press',
    names: {
      es: 'Press Inclinado con Barra',
      en: 'Incline Barbell Bench Press',
      pt: 'Supino Inclinado com Barra',
      fr: 'Développé Incliné Barre',
      de: 'Schrägbankdrücken Langhantel',
      it: 'Panca Inclinata Bilanciere',
    },
    muscleGroup: 'Chest',
    equipment: 'Barbell',
    defaultRestSeconds: 150,
    motionKey: 'incline-press',
    primaryMuscle: 'Clavicular Pectoralis (Upper Chest)',
    secondaryMuscles: ['Anterior Deltoids', 'Triceps'],
  },
  {
    id: 'incline-db-press',
    canonicalName: 'Incline Dumbbell Press',
    names: {
      es: 'Press Inclinado con Mancuernas',
      en: 'Incline Dumbbell Press',
      pt: 'Supino Inclinado com Halteres',
      fr: 'Développé Incliné Haltères',
      de: 'Schrägbankdrücken Kurzhanteln',
      it: 'Spinte Panca Inclinata Manubri',
    },
    muscleGroup: 'Chest',
    equipment: 'Dumbbell',
    defaultRestSeconds: 120,
    motionKey: 'incline-press',
    primaryMuscle: 'Upper Chest',
    secondaryMuscles: ['Anterior Deltoids', 'Triceps'],
    cues: {
      en: ['Set bench to 30° incline', 'Keep elbows tucked ~45° from torso', 'Press in a slight arc without clanging bells'],
      es: ['Ajusta el banco a 30° de inclinación', 'Mantén los codos a ~45° del torso', 'Empuja en arco controlado hasta arriba'],
    },
  },
  {
    id: 'cable-fly',
    canonicalName: 'Cable Chest Fly',
    names: {
      es: 'Aperturas en Polea',
      en: 'Cable Chest Fly',
      pt: 'Crucifixo na Polia',
      fr: 'Écarté Poulie Vis-à-vis',
      de: 'Kabelzug-Fliegende',
      it: 'Croci ai Cavi',
    },
    muscleGroup: 'Chest',
    equipment: 'Cable',
    defaultRestSeconds: 90,
    motionKey: 'chest-fly',
    primaryMuscle: 'Pectoralis Major',
    secondaryMuscles: ['Anterior Deltoids'],
  },
  {
    id: 'db-fly',
    canonicalName: 'Dumbbell Chest Fly',
    names: {
      es: 'Aperturas con Mancuernas',
      en: 'Dumbbell Chest Fly',
      pt: 'Crucifixo com Halteres',
      fr: 'Écarté Couché Haltères',
      de: 'Kurzhantel-Fliegende',
      it: 'Croci con Manubri',
    },
    muscleGroup: 'Chest',
    equipment: 'Dumbbell',
    defaultRestSeconds: 90,
    motionKey: 'chest-fly',
    primaryMuscle: 'Pectoralis Major',
    secondaryMuscles: ['Anterior Deltoids'],
  },
  {
    id: 'chest-dips',
    canonicalName: 'Weighted Dips',
    names: {
      es: 'Fondos en Paralelas',
      en: 'Weighted Dips',
      pt: 'Mergulho nas Paralelas',
      fr: 'Dips Lestés',
      de: 'Dips',
      it: 'Dip alle Parallele',
    },
    muscleGroup: 'Chest',
    equipment: 'Bodyweight',
    defaultRestSeconds: 120,
    motionKey: 'dip',
    primaryMuscle: 'Lower Pectorals',
    secondaryMuscles: ['Triceps', 'Front Delts'],
  },
  {
    id: 'push-up',
    canonicalName: 'Push-Up',
    names: {
      es: 'Flexiones',
      en: 'Push-Up',
      pt: 'Flexão de Braço',
      fr: 'Pompes',
      de: 'Liegestütze',
      it: 'Piegamenti',
    },
    muscleGroup: 'Chest',
    equipment: 'Bodyweight',
    defaultRestSeconds: 60,
    motionKey: 'pushup',
    primaryMuscle: 'Pectoralis Major',
    secondaryMuscles: ['Triceps', 'Core'],
  },
  {
    id: 'pec-deck',
    canonicalName: 'Pec Deck Machine',
    names: {
      es: 'Pec Deck (Máquina)',
      en: 'Pec Deck Machine',
      pt: 'Voador (Peck Deck)',
      fr: 'Pec Deck Machine',
      de: 'Butterfly-Maschine',
      it: 'Pec Deck Machine',
    },
    muscleGroup: 'Chest',
    equipment: 'Machine',
    defaultRestSeconds: 90,
    motionKey: 'chest-fly',
    primaryMuscle: 'Pectoralis Major',
    secondaryMuscles: ['Anterior Deltoids'],
  },

  // Back (10)
  {
    id: 'pull-up',
    canonicalName: 'Pull-Up',
    names: {
      es: 'Dominadas',
      en: 'Pull-Up',
      pt: 'Barra Fixa',
      fr: 'Tractions',
      de: 'Klimmzüge',
      it: 'Trazioni alla Sbarra',
    },
    muscleGroup: 'Back',
    equipment: 'Bodyweight',
    defaultRestSeconds: 120,
    motionKey: 'pullup',
    primaryMuscle: 'Latissimus Dorsi',
    secondaryMuscles: ['Biceps', 'Rhomboids'],
    cues: {
      en: ['Initiate by depressing shoulder blades', 'Pull elbows toward your hips', 'Control the full eccentric hang'],
      es: ['Inicia deprimiendo los hombros hacia abajo', 'Lleva los codos hacia la cadera', 'Controla la bajada hasta extender brazos'],
    },
  },
  {
    id: 'chin-up',
    canonicalName: 'Weighted Chin-Up',
    names: {
      es: 'Dominadas Supinas (Chin-Up)',
      en: 'Weighted Chin-Up',
      pt: 'Barra Fixa Supinada',
      fr: 'Tractions Supination',
      de: 'Klimmzüge im Untergriff',
      it: 'Trazioni Presa Supina',
    },
    muscleGroup: 'Back',
    equipment: 'Bodyweight',
    defaultRestSeconds: 120,
    motionKey: 'pullup',
    primaryMuscle: 'Latissimus Dorsi',
    secondaryMuscles: ['Biceps', 'Brachialis'],
  },
  {
    id: 'lat-pulldown',
    canonicalName: 'Lat Pulldown',
    names: {
      es: 'Jalón al Pecho',
      en: 'Lat Pulldown',
      pt: 'Puxada Frontal',
      fr: 'Tirage Vertical',
      de: 'Latzug',
      it: 'Lat Machine',
    },
    muscleGroup: 'Back',
    equipment: 'Cable',
    defaultRestSeconds: 90,
    motionKey: 'lat-pulldown',
    primaryMuscle: 'Latissimus Dorsi',
    secondaryMuscles: ['Teres Major', 'Biceps'],
  },
  {
    id: 'barbell-row',
    canonicalName: 'Barbell Bent-Over Row',
    names: {
      es: 'Remo con Barra',
      en: 'Barbell Bent-Over Row',
      pt: 'Remada Curvada com Barra',
      fr: 'Rowing Barre',
      de: 'Langhantelrudern',
      it: 'Rematore con Bilanciere',
    },
    muscleGroup: 'Back',
    equipment: 'Barbell',
    defaultRestSeconds: 120,
    motionKey: 'barbell-row',
    primaryMuscle: 'Mid-Back / Rhomboids & Lats',
    secondaryMuscles: ['Erector Spinae', 'Rear Delts', 'Biceps'],
  },
  {
    id: 't-bar-row',
    canonicalName: 'T-Bar Row',
    names: {
      es: 'Remo en Barra T',
      en: 'T-Bar Row',
      pt: 'Remada Cavalinho (Barra T)',
      fr: 'Rowing Barre en T',
      de: 'T-Bar-Rudern',
      it: 'Rematore T-Bar',
    },
    muscleGroup: 'Back',
    equipment: 'Barbell',
    defaultRestSeconds: 120,
    motionKey: 'barbell-row',
    primaryMuscle: 'Middle Trapezius & Lats',
    secondaryMuscles: ['Rhomboids', 'Biceps'],
  },
  {
    id: 'chest-supported-row',
    canonicalName: 'Chest-Supported Machine Row',
    names: {
      es: 'Remo en Máquina con Apoyo',
      en: 'Chest-Supported Machine Row',
      pt: 'Remada Máquina Apoiada',
      fr: 'Rowing Machine Appui Poitrine',
      de: 'Brustgestütztes Rudern',
      it: 'Pulley Machine Con Appoggio',
    },
    muscleGroup: 'Back',
    equipment: 'Machine',
    defaultRestSeconds: 90,
    motionKey: 'cable-row',
    primaryMuscle: 'Upper Back & Lats',
    secondaryMuscles: ['Rear Delts', 'Biceps'],
  },
  {
    id: 'seated-cable-row',
    canonicalName: 'Seated Cable Row',
    names: {
      es: 'Remo Sentado en Polea',
      en: 'Seated Cable Row',
      pt: 'Remada Baixa na Polia',
      fr: 'Rowing Assis Poulie',
      de: 'Sitzendes Kabelrudern',
      it: 'Pulley Basso',
    },
    muscleGroup: 'Back',
    equipment: 'Cable',
    defaultRestSeconds: 90,
    motionKey: 'cable-row',
    primaryMuscle: 'Mid-Back & Lats',
    secondaryMuscles: ['Rhomboids', 'Biceps'],
  },
  {
    id: 'single-arm-db-row',
    canonicalName: 'Single-Arm Dumbbell Row',
    names: {
      es: 'Remo Unilateral con Mancuerna',
      en: 'Single-Arm Dumbbell Row',
      pt: 'Remada Unilateral (Serrote)',
      fr: 'Rowing Haltère Unilatéral',
      de: 'Einarmiges Kurzhantelrudern',
      it: 'Rematore Manubrio Singolo',
    },
    muscleGroup: 'Back',
    equipment: 'Dumbbell',
    defaultRestSeconds: 90,
    motionKey: 'barbell-row',
    primaryMuscle: 'Latissimus Dorsi',
    secondaryMuscles: ['Rhomboids', 'Rear Delts'],
  },
  {
    id: 'deadlift',
    canonicalName: 'Conventional Deadlift',
    names: {
      es: 'Peso Muerto Convencional',
      en: 'Conventional Deadlift',
      pt: 'Levantamento Terra',
      fr: 'Soulevé de Terre',
      de: 'Kreuzheben',
      it: 'Stacco da Terra',
    },
    muscleGroup: 'Back',
    equipment: 'Barbell',
    defaultRestSeconds: 180,
    motionKey: 'deadlift',
    primaryMuscle: 'Posterior Chain / Erector Spinae',
    secondaryMuscles: ['Glutes', 'Hamstrings', 'Traps'],
    cues: {
      en: ['Brace core hard before pulling slack out of bar', 'Keep bar dragging close to shins and thighs', 'Lock hips through without hyperextending lower back'],
      es: ['Activa el core antes de tensar la barra', 'Mantén la barra pegada a espinillas y muslos', 'Extiende cadera firme sin hiperextender lumbar'],
    },
  },
  {
    id: 'face-pull',
    canonicalName: 'Cable Face Pull',
    names: {
      es: 'Face Pull en Polea',
      en: 'Cable Face Pull',
      pt: 'Face Pull na Polia',
      fr: 'Face Pull Poulie',
      de: 'Face Pulls',
      it: 'Face Pull ai Cavi',
    },
    muscleGroup: 'Back',
    equipment: 'Cable',
    defaultRestSeconds: 60,
    motionKey: 'cable-row',
    primaryMuscle: 'Rear Deltoids & External Rotators',
    secondaryMuscles: ['Mid Traps', 'Rhomboids'],
  },

  // Shoulders (7)
  {
    id: 'overhead-press',
    canonicalName: 'Barbell Overhead Press',
    names: {
      es: 'Press Militar con Barra',
      en: 'Barbell Overhead Press',
      pt: 'Desenvolvimento Militar',
      fr: 'Développé Militaire Barre',
      de: 'Schulterdrücken Langhantel',
      it: 'Military Press Bilanciere',
    },
    muscleGroup: 'Shoulders',
    equipment: 'Barbell',
    defaultRestSeconds: 120,
    motionKey: 'overhead-press',
    primaryMuscle: 'Anterior & Lateral Deltoids',
    secondaryMuscles: ['Triceps', 'Upper Traps', 'Core'],
  },
  {
    id: 'db-shoulder-press',
    canonicalName: 'Seated Dumbbell Shoulder Press',
    names: {
      es: 'Press de Hombros con Mancuernas',
      en: 'Seated Dumbbell Shoulder Press',
      pt: 'Desenvolvimento com Halteres',
      fr: 'Développé Épaules Haltères',
      de: 'Kurzhantel-Schulterdrücken',
      it: 'Lento Avanti Manubri',
    },
    muscleGroup: 'Shoulders',
    equipment: 'Dumbbell',
    defaultRestSeconds: 120,
    motionKey: 'overhead-press',
    primaryMuscle: 'Deltoids',
    secondaryMuscles: ['Triceps'],
  },
  {
    id: 'arnold-press',
    canonicalName: 'Arnold Dumbbell Press',
    names: {
      es: 'Press Arnold con Mancuernas',
      en: 'Arnold Dumbbell Press',
      pt: 'Desenvolvimento Arnold',
      fr: 'Développé Arnold',
      de: 'Arnold Press',
      it: 'Arnold Press Manubri',
    },
    muscleGroup: 'Shoulders',
    equipment: 'Dumbbell',
    defaultRestSeconds: 90,
    motionKey: 'overhead-press',
    primaryMuscle: 'Anterior & Lateral Deltoids',
    secondaryMuscles: ['Triceps'],
  },
  {
    id: 'lateral-raise',
    canonicalName: 'Dumbbell Lateral Raise',
    names: {
      es: 'Elevaciones Laterales',
      en: 'Dumbbell Lateral Raise',
      pt: 'Elevação Lateral',
      fr: 'Élévations Latérales',
      de: 'Seitheben',
      it: 'Alzate Laterali',
    },
    muscleGroup: 'Shoulders',
    equipment: 'Dumbbell',
    defaultRestSeconds: 60,
    motionKey: 'lateral-raise',
    primaryMuscle: 'Lateral Deltoid',
    secondaryMuscles: ['Supraspinatus', 'Upper Traps'],
    cues: {
      en: ['Lead with elbows slightly forward in scapular plane', 'Stop at shoulder height with soft elbow bend', 'Lower slowly without swinging torso'],
      es: ['Guía el movimiento con los codos en el plano escapular', 'Sube hasta la altura del hombro con control', 'Baja lento sin balancear el torso'],
    },
  },
  {
    id: 'cable-lateral-raise',
    canonicalName: 'Cable Lateral Raise',
    names: {
      es: 'Elevación Lateral en Polea',
      en: 'Cable Lateral Raise',
      pt: 'Elevação Lateral na Polia',
      fr: 'Élévation Latérale Poulie',
      de: 'Kabel-Seitheben',
      it: 'Alzate Laterali ai Cavi',
    },
    muscleGroup: 'Shoulders',
    equipment: 'Cable',
    defaultRestSeconds: 60,
    motionKey: 'lateral-raise',
    primaryMuscle: 'Lateral Deltoid',
    secondaryMuscles: ['Upper Traps'],
  },
  {
    id: 'db-front-raise',
    canonicalName: 'Dumbbell Front Raise',
    names: {
      es: 'Elevaciones Frontales',
      en: 'Dumbbell Front Raise',
      pt: 'Elevação Frontal',
      fr: 'Élévations Frontales',
      de: 'Frontheben',
      it: 'Alzate Frontali',
    },
    muscleGroup: 'Shoulders',
    equipment: 'Dumbbell',
    defaultRestSeconds: 60,
    motionKey: 'lateral-raise',
    primaryMuscle: 'Anterior Deltoid',
    secondaryMuscles: ['Upper Pectorals'],
  },
  {
    id: 'rear-delt-fly',
    canonicalName: 'Rear Delt Reverse Fly',
    names: {
      es: 'Pájaros (Deltoide Posterior)',
      en: 'Rear Delt Reverse Fly',
      pt: 'Crucifixo Invertido',
      fr: 'Oiseau Banc / Poulie',
      de: 'Vorgebeugtes Seitheben',
      it: 'Alzate Posteriori',
    },
    muscleGroup: 'Shoulders',
    equipment: 'Dumbbell',
    defaultRestSeconds: 60,
    motionKey: 'lateral-raise',
    primaryMuscle: 'Posterior Deltoid',
    secondaryMuscles: ['Rhomboids', 'Mid Traps'],
  },

  // Arms (9)
  {
    id: 'barbell-curl',
    canonicalName: 'Barbell / EZ-Bar Curl',
    names: {
      es: 'Curl de Bíceps con Barra',
      en: 'Barbell / EZ-Bar Curl',
      pt: 'Rosca Direta com Barra',
      fr: 'Curl Barre',
      de: 'Langhantel-Bizepscurl',
      it: 'Curl Bilanciere',
    },
    muscleGroup: 'Arms',
    equipment: 'Barbell',
    defaultRestSeconds: 90,
    motionKey: 'bicep-curl',
    primaryMuscle: 'Biceps Brachii',
    secondaryMuscles: ['Brachialis', 'Forearms'],
  },
  {
    id: 'incline-db-curl',
    canonicalName: 'Incline Dumbbell Curl',
    names: {
      es: 'Curl Inclinado con Mancuernas',
      en: 'Incline Dumbbell Curl',
      pt: 'Rosca Inclinada com Halteres',
      fr: 'Curl Incliné Haltères',
      de: 'Schrägbank-Bizepscurl',
      it: 'Curl su Panca Inclinata',
    },
    muscleGroup: 'Arms',
    equipment: 'Dumbbell',
    defaultRestSeconds: 75,
    motionKey: 'bicep-curl',
    primaryMuscle: 'Biceps Long Head',
    secondaryMuscles: ['Brachialis'],
  },
  {
    id: 'hammer-curl',
    canonicalName: 'Hammer Curl',
    names: {
      es: 'Curl Martillo',
      en: 'Hammer Curl',
      pt: 'Rosca Martelo',
      fr: 'Curl Marteau',
      de: 'Hammer-Curls',
      it: 'Hammer Curl',
    },
    muscleGroup: 'Arms',
    equipment: 'Dumbbell',
    defaultRestSeconds: 75,
    motionKey: 'bicep-curl',
    primaryMuscle: 'Brachialis & Brachioradialis',
    secondaryMuscles: ['Biceps Brachii'],
  },
  {
    id: 'preacher-curl',
    canonicalName: 'Preacher Curl',
    names: {
      es: 'Curl en Banco Scott (Predicador)',
      en: 'Preacher Curl',
      pt: 'Rosca Scott',
      fr: 'Curl Pupitre',
      de: 'Scott-Curls',
      it: 'Curl alla Panca Scott',
    },
    muscleGroup: 'Arms',
    equipment: 'Barbell',
    defaultRestSeconds: 75,
    motionKey: 'bicep-curl',
    primaryMuscle: 'Biceps Short Head',
    secondaryMuscles: ['Brachialis'],
  },
  {
    id: 'cable-bicep-curl',
    canonicalName: 'Cable Bicep Curl',
    names: {
      es: 'Curl de Bíceps en Polea',
      en: 'Cable Bicep Curl',
      pt: 'Rosca Direta na Polia',
      fr: 'Curl Poulie Basse',
      de: 'Kabel-Bizepscurl',
      it: 'Curl ai Cavi',
    },
    muscleGroup: 'Arms',
    equipment: 'Cable',
    defaultRestSeconds: 75,
    motionKey: 'bicep-curl',
    primaryMuscle: 'Biceps Brachii',
    secondaryMuscles: ['Forearms'],
  },
  {
    id: 'tricep-pushdown',
    canonicalName: 'Cable Tricep Pushdown',
    names: {
      es: 'Extensión de Tríceps en Polea',
      en: 'Cable Tricep Pushdown',
      pt: 'Tríceps Pulley',
      fr: 'Extension Triceps Poulie',
      de: 'Trizepsdrücken am Kabel',
      it: 'Pushdown Tricipiti',
    },
    muscleGroup: 'Arms',
    equipment: 'Cable',
    defaultRestSeconds: 75,
    motionKey: 'tricep-pushdown',
    primaryMuscle: 'Triceps Lateral & Medial Heads',
    secondaryMuscles: ['Anconeus'],
  },
  {
    id: 'overhead-tricep-ext',
    canonicalName: 'Overhead Cable Tricep Extension',
    names: {
      es: 'Extensión de Tríceps sobre Cabeza',
      en: 'Overhead Cable Tricep Extension',
      pt: 'Tríceps Francês na Polia',
      fr: 'Extension Triceps Nuque',
      de: 'Überkopf-Trizepsdrücken',
      it: 'French Press ai Cavi',
    },
    muscleGroup: 'Arms',
    equipment: 'Cable',
    defaultRestSeconds: 75,
    motionKey: 'overhead-tricep',
    primaryMuscle: 'Triceps Long Head',
    secondaryMuscles: ['Lateral Head'],
  },
  {
    id: 'skullcrusher',
    canonicalName: 'EZ-Bar Skullcrusher',
    names: {
      es: 'Press Francés con Barra Z',
      en: 'EZ-Bar Skullcrusher',
      pt: 'Tríceps Testa',
      fr: 'Barre au Front',
      de: 'Stirndrücken',
      it: 'French Press Bilanciere',
    },
    muscleGroup: 'Arms',
    equipment: 'Barbell',
    defaultRestSeconds: 90,
    motionKey: 'overhead-tricep',
    primaryMuscle: 'Triceps Brachii',
    secondaryMuscles: ['Anconeus'],
  },
  {
    id: 'close-grip-bench',
    canonicalName: 'Close-Grip Bench Press',
    names: {
      es: 'Press de Banca Agarre Cerrado',
      en: 'Close-Grip Bench Press',
      pt: 'Supino Fechado',
      fr: 'Développé Couché Prise Serrée',
      de: 'Enges Bankdrücken',
      it: 'Panca Presa Stretta',
    },
    muscleGroup: 'Arms',
    equipment: 'Barbell',
    defaultRestSeconds: 120,
    motionKey: 'bench-press',
    primaryMuscle: 'Triceps Brachii',
    secondaryMuscles: ['Inner Chest', 'Anterior Delts'],
  },

  // Legs (12)
  {
    id: 'barbell-squat',
    canonicalName: 'Barbell Back Squat',
    names: {
      es: 'Sentadilla Libre con Barra',
      en: 'Barbell Back Squat',
      pt: 'Agachamento Livre',
      fr: 'Squat Barre',
      de: 'Kniebeugen',
      it: 'Squat con Bilanciere',
    },
    muscleGroup: 'Legs',
    equipment: 'Barbell',
    defaultRestSeconds: 180,
    motionKey: 'squat',
    primaryMuscle: 'Quadriceps & Gluteus Maximus',
    secondaryMuscles: ['Adductors', 'Hamstrings', 'Core'],
    cues: {
      en: ['Brace 360° before descending', 'Track knees over toes at parallel or below', 'Drive evenly through mid-foot on ascent'],
      es: ['Activa el abdomen 360° antes de bajar', 'Alinea rodillas con punteras hasta romper paralelo', 'Empuja firme desde todo el pie al subir'],
    },
  },
  {
    id: 'front-squat',
    canonicalName: 'Barbell Front Squat',
    names: {
      es: 'Sentadilla Frontal con Barra',
      en: 'Barbell Front Squat',
      pt: 'Agachamento Frontal',
      fr: 'Front Squat',
      de: 'Frontkniebeugen',
      it: 'Front Squat Bilanciere',
    },
    muscleGroup: 'Legs',
    equipment: 'Barbell',
    defaultRestSeconds: 150,
    motionKey: 'squat',
    primaryMuscle: 'Quadriceps',
    secondaryMuscles: ['Glutes', 'Upper Back', 'Core'],
  },
  {
    id: 'goblet-squat',
    canonicalName: 'Goblet Squat',
    names: {
      es: 'Sentadilla Goblet',
      en: 'Goblet Squat',
      pt: 'Agachamento Goblet',
      fr: 'Goblet Squat',
      de: 'Goblet Squat',
      it: 'Goblet Squat',
    },
    muscleGroup: 'Legs',
    equipment: 'Dumbbell',
    defaultRestSeconds: 90,
    motionKey: 'squat',
    primaryMuscle: 'Quadriceps & Glutes',
    secondaryMuscles: ['Core', 'Upper Back'],
  },
  {
    id: 'hack-squat',
    canonicalName: 'Hack Squat Machine',
    names: {
      es: 'Sentadilla Hack en Máquina',
      en: 'Hack Squat Machine',
      pt: 'Agachamento Hack',
      fr: 'Hack Squat Machine',
      de: 'Hackenschmidt-Kniebeuge',
      it: 'Hack Squat',
    },
    muscleGroup: 'Legs',
    equipment: 'Machine',
    defaultRestSeconds: 120,
    motionKey: 'squat',
    primaryMuscle: 'Quadriceps',
    secondaryMuscles: ['Glutes'],
  },
  {
    id: 'romanian-deadlift',
    canonicalName: 'Romanian Deadlift (RDL)',
    names: {
      es: 'Peso Muerto Rumano',
      en: 'Romanian Deadlift (RDL)',
      pt: 'Stiff / Levantamento Romeno',
      fr: 'Soulevé de Terre Roumain',
      de: 'Rumänisches Kreuzheben',
      it: 'Stacco Rumeno',
    },
    muscleGroup: 'Legs',
    equipment: 'Barbell',
    defaultRestSeconds: 150,
    motionKey: 'deadlift',
    primaryMuscle: 'Hamstrings & Glutes',
    secondaryMuscles: ['Erector Spinae'],
  },
  {
    id: 'leg-press',
    canonicalName: 'Leg Press 45°',
    names: {
      es: 'Prensa de Piernas 45°',
      en: 'Leg Press 45°',
      pt: 'Leg Press 45°',
      fr: 'Presse à Cuisses',
      de: 'Beinpresse',
      it: 'Leg Press 45°',
    },
    muscleGroup: 'Legs',
    equipment: 'Machine',
    defaultRestSeconds: 120,
    motionKey: 'leg-press',
    primaryMuscle: 'Quadriceps & Glutes',
    secondaryMuscles: ['Hamstrings'],
  },
  {
    id: 'bulgarian-split-squat',
    canonicalName: 'Bulgarian Split Squat',
    names: {
      es: 'Sentadilla Búlgara',
      en: 'Bulgarian Split Squat',
      pt: 'Agachamento Búlgaro',
      fr: 'Squat Bulgare',
      de: 'Bulgarische Kniebeugen',
      it: 'Bulgarian Split Squat',
    },
    muscleGroup: 'Legs',
    equipment: 'Dumbbell',
    defaultRestSeconds: 120,
    motionKey: 'lunge',
    primaryMuscle: 'Quadriceps & Glutes',
    secondaryMuscles: ['Hip Stabilizers'],
  },
  {
    id: 'walking-lunges',
    canonicalName: 'Dumbbell Walking Lunges',
    names: {
      es: 'Zancadas con Mancuernas',
      en: 'Dumbbell Walking Lunges',
      pt: 'Passada / Afundo com Halteres',
      fr: 'Fentes Marchées Haltères',
      de: 'Ausfallschritte Kurzhanteln',
      it: 'Affondi con Manubri',
    },
    muscleGroup: 'Legs',
    equipment: 'Dumbbell',
    defaultRestSeconds: 90,
    motionKey: 'lunge',
    primaryMuscle: 'Quadriceps & Glutes',
    secondaryMuscles: ['Hamstrings', 'Core'],
  },
  {
    id: 'leg-extension',
    canonicalName: 'Leg Extension',
    names: {
      es: 'Extensión de Cuádriceps',
      en: 'Leg Extension',
      pt: 'Cadeira Extensora',
      fr: 'Leg Extension',
      de: 'Beinstrecker',
      it: 'Leg Extension',
    },
    muscleGroup: 'Legs',
    equipment: 'Machine',
    defaultRestSeconds: 75,
    motionKey: 'leg-extension',
    primaryMuscle: 'Quadriceps',
    secondaryMuscles: [],
  },
  {
    id: 'seated-leg-curl',
    canonicalName: 'Seated / Lying Leg Curl',
    names: {
      es: 'Curl Femoral',
      en: 'Seated / Lying Leg Curl',
      pt: 'Cadeira / Mesa Flexora',
      fr: 'Leg Curl',
      de: 'Beinbeuger',
      it: 'Leg Curl',
    },
    muscleGroup: 'Legs',
    equipment: 'Machine',
    defaultRestSeconds: 75,
    motionKey: 'leg-curl',
    primaryMuscle: 'Hamstrings',
    secondaryMuscles: ['Gastrocnemius'],
  },
  {
    id: 'hip-thrust',
    canonicalName: 'Barbell Hip Thrust',
    names: {
      es: 'Hip Thrust con Barra',
      en: 'Barbell Hip Thrust',
      pt: 'Elevação Pélvica com Barra',
      fr: 'Hip Thrust Barre',
      de: 'Hip Thrusts',
      it: 'Hip Thrust Bilanciere',
    },
    muscleGroup: 'Legs',
    equipment: 'Barbell',
    defaultRestSeconds: 120,
    motionKey: 'leg-press',
    primaryMuscle: 'Gluteus Maximus',
    secondaryMuscles: ['Hamstrings'],
  },
  {
    id: 'standing-calf-raise',
    canonicalName: 'Standing Calf Raise',
    names: {
      es: 'Elevación de Gemelos de Pie',
      en: 'Standing Calf Raise',
      pt: 'Panturrilha em Pé',
      fr: 'Mollets Debout',
      de: 'Wadenheben stehend',
      it: 'Calf Raise in Piedi',
    },
    muscleGroup: 'Legs',
    equipment: 'Machine',
    defaultRestSeconds: 60,
    motionKey: 'calf-raise',
    primaryMuscle: 'Gastrocnemius & Soleus',
    secondaryMuscles: [],
  },

  // Core (6)
  {
    id: 'hanging-leg-raise',
    canonicalName: 'Hanging Leg Raise',
    names: {
      es: 'Elevaciones de Piernas Colgado',
      en: 'Hanging Leg Raise',
      pt: 'Elevação de Pernas na Barra',
      fr: 'Relevé de Jambes Suspendu',
      de: 'Hängendes Beinheben',
      it: 'Leg Raise alla Sbarra',
    },
    muscleGroup: 'Core',
    equipment: 'Bodyweight',
    defaultRestSeconds: 60,
    motionKey: 'core-crunch',
    primaryMuscle: 'Rectus Abdominis (Lower)',
    secondaryMuscles: ['Hip Flexors', 'Obliques'],
  },
  {
    id: 'cable-crunch',
    canonicalName: 'Cable Crunch',
    names: {
      es: 'Crunch Abdominal en Polea',
      en: 'Cable Crunch',
      pt: 'Abdominal na Polia',
      fr: 'Crunch à la Poulie',
      de: 'Kabel-Crunches',
      it: 'Crunch ai Cavi',
    },
    muscleGroup: 'Core',
    equipment: 'Cable',
    defaultRestSeconds: 60,
    motionKey: 'core-crunch',
    primaryMuscle: 'Rectus Abdominis',
    secondaryMuscles: ['Obliques'],
  },
  {
    id: 'ab-wheel',
    canonicalName: 'Ab Wheel Rollout',
    names: {
      es: 'Rueda Abdominal',
      en: 'Ab Wheel Rollout',
      pt: 'Roda Abdominal',
      fr: 'Roue Abdominale',
      de: 'Ab-Roller',
      it: 'Ab Wheel',
    },
    muscleGroup: 'Core',
    equipment: 'Other',
    defaultRestSeconds: 60,
    motionKey: 'plank',
    primaryMuscle: 'Transverse & Rectus Abdominis',
    secondaryMuscles: ['Lats', 'Serratus'],
  },
  {
    id: 'plank',
    canonicalName: 'Weighted / Isometric Plank',
    names: {
      es: 'Plancha Isométrica',
      en: 'Weighted / Isometric Plank',
      pt: 'Prancha Isométrica',
      fr: 'Gainage Planche',
      de: 'Unterarmstütz (Plank)',
      it: 'Plank Isometrico',
    },
    muscleGroup: 'Core',
    equipment: 'Bodyweight',
    defaultRestSeconds: 60,
    motionKey: 'plank',
    primaryMuscle: 'Deep Core Stabilizers',
    secondaryMuscles: ['Obliques', 'Glutes'],
  },
  {
    id: 'russian-twist',
    canonicalName: 'Weighted Russian Twist',
    names: {
      es: 'Giros Rusos con Disco',
      en: 'Weighted Russian Twist',
      pt: 'Rotação Russa (Abdominal)',
      fr: 'Russian Twist Lesté',
      de: 'Russian Twist',
      it: 'Russian Twist',
    },
    muscleGroup: 'Core',
    equipment: 'Other',
    defaultRestSeconds: 60,
    motionKey: 'core-crunch',
    primaryMuscle: 'Internal & External Obliques',
    secondaryMuscles: ['Rectus Abdominis'],
  },
  {
    id: 'decline-crunch',
    canonicalName: 'Decline Bench Crunch',
    names: {
      es: 'Crunch en Banco Declinado',
      en: 'Decline Bench Crunch',
      pt: 'Abdominal Declinado',
      fr: 'Crunch Décliné',
      de: 'Negativ-Crunches',
      it: 'Crunch Panca Declinata',
    },
    muscleGroup: 'Core',
    equipment: 'Bodyweight',
    defaultRestSeconds: 60,
    motionKey: 'core-crunch',
    primaryMuscle: 'Rectus Abdominis',
    secondaryMuscles: ['Hip Flexors'],
  },

  // Cardiovascular (6) & Mobility (3)
  {
    id: 'zone2-run',
    canonicalName: 'Zone 2 Treadmill / Outdoor Run',
    names: {
      es: 'Carrera Zona 2 (Cinta / Exterior)',
      en: 'Zone 2 Treadmill / Outdoor Run',
      pt: 'Corrida Zona 2',
      fr: 'Course Zone 2',
      de: 'Zone-2-Lauf',
      it: 'Corsa Zona 2',
    },
    muscleGroup: 'Cardiovascular',
    equipment: 'Cardio',
    defaultRestSeconds: 60,
    motionKey: 'cardio-run',
    primaryMuscle: 'Aerobic System / Lower Body',
    secondaryMuscles: ['Calves', 'Core'],
  },
  {
    id: 'incline-walk',
    canonicalName: 'Incline Treadmill Walk',
    names: {
      es: 'Caminata Inclinada',
      en: 'Incline Treadmill Walk',
      pt: 'Caminhada Inclinada',
      fr: 'Marche Inclinée',
      de: 'Steigungsgehen',
      it: 'Camminata in Salita',
    },
    muscleGroup: 'Cardiovascular',
    equipment: 'Cardio',
    defaultRestSeconds: 60,
    motionKey: 'cardio-run',
    primaryMuscle: 'Aerobic Base / Glutes & Calves',
    secondaryMuscles: ['Hamstrings'],
  },
  {
    id: 'cycling-intervals',
    canonicalName: 'Stationary Bike / HIIT',
    names: {
      es: 'Bicicleta Estática / Intervalos',
      en: 'Stationary Bike / HIIT',
      pt: 'Bicicleta Ergométrica',
      fr: 'Vélo Stationnaire',
      de: 'Ergometer / HIIT',
      it: 'Cyclette / HIIT',
    },
    muscleGroup: 'Cardiovascular',
    equipment: 'Cardio',
    defaultRestSeconds: 60,
    motionKey: 'cardio-cycle',
    primaryMuscle: 'Cardiorespiratory & Quads',
    secondaryMuscles: ['Calves'],
  },
  {
    id: 'rowing-erg',
    canonicalName: 'Rowing Machine (Erg)',
    names: {
      es: 'Remo Ergómetro',
      en: 'Rowing Machine (Erg)',
      pt: 'Remo Indoor',
      fr: 'Rameur',
      de: 'Rudergerät',
      it: 'Vogatore',
    },
    muscleGroup: 'Cardiovascular',
    equipment: 'Cardio',
    defaultRestSeconds: 60,
    motionKey: 'cardio-row',
    primaryMuscle: 'Full-Body Conditioning',
    secondaryMuscles: ['Back', 'Quads', 'Core'],
  },
  {
    id: 'jump-rope',
    canonicalName: 'Jump Rope Conditioning',
    names: {
      es: 'Salto a la Cuerda',
      en: 'Jump Rope Conditioning',
      pt: 'Pular Corda',
      fr: 'Corde à Sauter',
      de: 'Seilspringen',
      it: 'Salto con la Corda',
    },
    muscleGroup: 'Cardiovascular',
    equipment: 'Cardio',
    defaultRestSeconds: 45,
    motionKey: 'cardio-run',
    primaryMuscle: 'Cardio & Calves',
    secondaryMuscles: ['Shoulders', 'Forearms'],
  },
  {
    id: 'kettlebell-swing',
    canonicalName: 'Kettlebell Swing',
    names: {
      es: 'Swing con Kettlebell',
      en: 'Kettlebell Swing',
      pt: 'Kettlebell Swing',
      fr: 'Kettlebell Swing',
      de: 'Kettlebell Swing',
      it: 'Kettlebell Swing',
    },
    muscleGroup: 'Cardiovascular',
    equipment: 'Kettlebell',
    defaultRestSeconds: 60,
    motionKey: 'deadlift',
    primaryMuscle: 'Glutes, Hamstrings & Conditioning',
    secondaryMuscles: ['Core', 'Shoulders'],
  },
  {
    id: 'hip-thoracic-mobility',
    canonicalName: 'Hip & Thoracic Mobility Flow',
    names: {
      es: 'Movilidad de Cadera y Torácica',
      en: 'Hip & Thoracic Mobility Flow',
      pt: 'Mobilidade de Quadril e Torácica',
      fr: 'Mobilité Hanches & Thoracique',
      de: 'Hüft- & BWS-Mobilität',
      it: 'Mobilità Anche e Toracica',
    },
    muscleGroup: 'Mobility',
    equipment: 'Bodyweight',
    defaultRestSeconds: 45,
    motionKey: 'mobility',
    primaryMuscle: 'Hip Capsule & Thoracic Spine',
    secondaryMuscles: ['Adductors'],
  },
  {
    id: 'shoulder-dislocations',
    canonicalName: 'Band Shoulder Mobility',
    names: {
      es: 'Movilidad de Hombros con Banda',
      en: 'Band Shoulder Mobility',
      pt: 'Mobilidade de Ombros com Elástico',
      fr: 'Mobilité Épaules Élastique',
      de: 'Schultermobilität mit Band',
      it: 'Mobilità Spalle Elastico',
    },
    muscleGroup: 'Mobility',
    equipment: 'Resistance Band',
    defaultRestSeconds: 45,
    motionKey: 'mobility',
    primaryMuscle: 'Shoulder Rotators & Scapula',
    secondaryMuscles: ['Upper Traps'],
  },
  {
    id: 'ankle-knee-prep',
    canonicalName: 'Ankle Dorsiflexion & Squat Prep',
    names: {
      es: 'Movilidad de Tobillo y Cadera',
      en: 'Ankle Dorsiflexion & Squat Prep',
      pt: 'Mobilidade de Tornozelo',
      fr: 'Mobilité Cheville & Squat',
      de: 'Sprunggelenk-Mobilität',
      it: 'Mobilità Caviglia e Anca',
    },
    muscleGroup: 'Mobility',
    equipment: 'Bodyweight',
    defaultRestSeconds: 45,
    motionKey: 'mobility',
    primaryMuscle: 'Ankles & Hip Flexors',
    secondaryMuscles: ['Calves'],
  },
];

export const STARTER_ROUTINES: StarterRoutineTemplate[] = [
  {
    id: 'push-hypertrophy',
    titles: {
      es: 'Push (Pecho, Hombro, Tríceps)',
      en: 'Push Day (Chest, Shoulders, Triceps)',
      pt: 'Push (Peito, Ombro, Tríceps)',
      fr: 'Push (Pectoraux, Épaules, Triceps)',
      de: 'Push (Brust, Schulter, Trizeps)',
      it: 'Push (Petto, Spalle, Tricipiti)',
    },
    goal: {
      es: 'Hipertrofia Empuje',
      en: 'Push Hypertrophy',
      pt: 'Hipertrofia Push',
      fr: 'Hypertrophie Poussée',
      de: 'Push Hypertrophie',
      it: 'Ipertrofia Spinta',
    },
    exercises: [
      { exerciseId: 'bench-press', sets: 3, targetReps: 8, restSeconds: 150 },
      { exerciseId: 'incline-db-press', sets: 3, targetReps: 10, restSeconds: 120 },
      { exerciseId: 'overhead-press', sets: 3, targetReps: 8, restSeconds: 120 },
      { exerciseId: 'lateral-raise', sets: 3, targetReps: 15, restSeconds: 60 },
      { exerciseId: 'tricep-pushdown', sets: 3, targetReps: 12, restSeconds: 75 },
    ],
  },
  {
    id: 'pull-hypertrophy',
    titles: {
      es: 'Pull (Espalda, Bíceps, Deltoide Post.)',
      en: 'Pull Day (Back, Biceps, Rear Delts)',
      pt: 'Pull (Costas, Bíceps)',
      fr: 'Pull (Dos, Biceps)',
      de: 'Pull (Rücken, Bizeps)',
      it: 'Pull (Dorso, Bicipiti)',
    },
    goal: {
      es: 'Fuerza y Densidad de Espalda',
      en: 'Back & Pull Strength',
      pt: 'Força de Costas',
      fr: 'Force du Dos',
      de: 'Rücken-Kraft',
      it: 'Forza Schiena',
    },
    exercises: [
      { exerciseId: 'pull-up', sets: 3, targetReps: 8, restSeconds: 120 },
      { exerciseId: 'barbell-row', sets: 3, targetReps: 8, restSeconds: 120 },
      { exerciseId: 'lat-pulldown', sets: 3, targetReps: 10, restSeconds: 90 },
      { exerciseId: 'face-pull', sets: 3, targetReps: 15, restSeconds: 60 },
      { exerciseId: 'barbell-curl', sets: 3, targetReps: 10, restSeconds: 90 },
    ],
  },
  {
    id: 'legs-strength',
    titles: {
      es: 'Leg Day (Cuádriceps, Femoral, Gemelos)',
      en: 'Leg Day (Quads, Hamstrings, Calves)',
      pt: 'Treino de Pernas',
      fr: 'Jambes (Quadriceps & Ischios)',
      de: 'Beintraining',
      it: 'Gambe Completo',
    },
    goal: {
      es: 'Fuerza Tren Inferior',
      en: 'Lower Body Strength',
      pt: 'Força Membros Inferiores',
      fr: 'Force Bas du Corps',
      de: 'Unterkörper-Kraft',
      it: 'Forza Gambe',
    },
    exercises: [
      { exerciseId: 'barbell-squat', sets: 3, targetReps: 6, restSeconds: 180 },
      { exerciseId: 'romanian-deadlift', sets: 3, targetReps: 8, restSeconds: 150 },
      { exerciseId: 'leg-press', sets: 3, targetReps: 12, restSeconds: 120 },
      { exerciseId: 'seated-leg-curl', sets: 3, targetReps: 12, restSeconds: 75 },
      { exerciseId: 'standing-calf-raise', sets: 3, targetReps: 15, restSeconds: 60 },
    ],
  },
  {
    id: 'full-body',
    titles: {
      es: 'Full Body 3× (Cuerpo Completo)',
      en: 'Full Body Strength 3×',
      pt: 'Corpo Inteiro 3×',
      fr: 'Full Body 3×',
      de: 'Ganzkörper 3×',
      it: 'Full Body 3×',
    },
    goal: {
      es: 'Fuerza Base y Consistencia',
      en: 'Compound Strength',
      pt: 'Força Geral',
      fr: 'Force Globale',
      de: 'Grundkraft',
      it: 'Forza Generale',
    },
    exercises: [
      { exerciseId: 'barbell-squat', sets: 3, targetReps: 8, restSeconds: 150 },
      { exerciseId: 'bench-press', sets: 3, targetReps: 8, restSeconds: 150 },
      { exerciseId: 'seated-cable-row', sets: 3, targetReps: 10, restSeconds: 90 },
      { exerciseId: 'db-shoulder-press', sets: 3, targetReps: 10, restSeconds: 90 },
      { exerciseId: 'cable-crunch', sets: 3, targetReps: 15, restSeconds: 60 },
    ],
  },
];

export function getPresetExerciseName(ex: PresetExercise, lang: AppLanguage): string {
  return ex.names[lang] || ex.names.en;
}

export function findPresetExerciseById(id: string): PresetExercise | undefined {
  return PRESET_EXERCISES.find((e) => e.id === id);
}

export function findPresetExerciseByName(name: string): PresetExercise | undefined {
  const target = normalizeSearchText(name);
  if (!target) return undefined;
  return PRESET_EXERCISES.find(
    (p) =>
      p.id === target ||
      normalizeSearchText(p.canonicalName) === target ||
      Object.values(p.names).some((n) => normalizeSearchText(n) === target) ||
      (p.aliases ?? []).some((a) => normalizeSearchText(a) === target)
  );
}

export interface CrossLingualExerciseMatch {
  exercise: PresetExercise;
  localizedName: string;
  matchedSourceTerm?: string;
  score: number;
}

export function searchPresetExercisesCrossLingual(
  query: string,
  muscleFilter: string,
  language: AppLanguage
): CrossLingualExerciseMatch[] {
  const results: CrossLingualExerciseMatch[] = [];
  for (const ex of PRESET_EXERCISES) {
    if (muscleFilter !== 'all' && ex.muscleGroup !== muscleFilter) continue;
    const localizedName = getPresetExerciseName(ex, language);
    const res = evaluateCrossLingualMatch(
      query,
      {
        id: ex.id,
        localizedName,
        canonicalName: ex.canonicalName,
        allNames: [...Object.values(ex.names), ...(ex.aliases ?? [])],
        extraTerms: [ex.equipment, ex.muscleGroup, ex.primaryMuscle || ''],
      },
      EXERCISE_SYNONYM_GROUPS
    );
    if (res.matched) {
      results.push({
        exercise: ex,
        localizedName,
        matchedSourceTerm: res.matchedSourceTerm,
        score: res.score,
      });
    }
  }
  if (query.trim()) {
    results.sort((a, b) => b.score - a.score);
  }
  return results;
}

export function resolveLocalizedExerciseMatch(
  rawName: string,
  language: AppLanguage
): { preset: PresetExercise; localizedName: string } | null {
  const exact = findPresetExerciseByName(rawName);
  if (exact) {
    return { preset: exact, localizedName: getPresetExerciseName(exact, language) };
  }
  const matches = searchPresetExercisesCrossLingual(rawName, 'all', language);
  const top = matches[0];
  if (top && top.score >= 75) {
    return { preset: top.exercise, localizedName: top.localizedName };
  }
  return null;
}

export interface ResolvedExerciseDesign {
  motionKey: ExerciseMotionKey;
  primaryMuscle: string;
  secondaryMuscles: string[];
  engagement: MuscleEngagement;
  cues: string[];
}

export function resolveExerciseDesignInfo(
  exerciseName: string,
  muscleGroup: string,
  equipment: string,
  language: AppLanguage
): ResolvedExerciseDesign {
  const preset = findPresetExerciseByName(exerciseName);

  if (preset && preset.motionKey) {
    const presetCues =
      language === 'es' || language === 'en' ? preset.cues?.[language] : undefined;
    const rawPrimary = preset.primaryMuscle || preset.muscleGroup;
    const rawSecondary = preset.secondaryMuscles ?? [];
    const primaryZones = mapMuscleTextToZones(rawPrimary);
    const secondaryZones = rawSecondary
      .flatMap((m) => mapMuscleTextToZones(m))
      .filter((z) => !primaryZones.includes(z));
    const fallback = defaultZonesForGroup(preset.muscleGroup, preset.motionKey);

    return {
      motionKey: preset.motionKey,
      primaryMuscle: getLocalizedMuscleTerm(rawPrimary, language),
      secondaryMuscles: rawSecondary.map((m) => getLocalizedMuscleTerm(m, language)),
      engagement: {
        primaryZones: primaryZones.length > 0 ? primaryZones : fallback.primaryZones,
        secondaryZones:
          secondaryZones.length > 0 ? Array.from(new Set(secondaryZones)) : fallback.secondaryZones,
      },
      cues: presetCues ?? defaultCuesForMotion(preset.motionKey, language),
    };
  }

  const lower = exerciseName.toLowerCase();
  let motionKey: ExerciseMotionKey = 'bench-press';

  if (/fly|apertur|crucifix|croci|pec deck/.test(lower)) motionKey = 'chest-fly';
  else if (/inclin|schräg/.test(lower)) motionKey = 'incline-press';
  else if (/push-up|pushup|flexion|pompes|piegamenti/.test(lower)) motionKey = 'pushup';
  else if (/dip|fondos|mergulho/.test(lower)) motionKey = 'dip';
  else if (/pull-up|pullup|chin|dominad|traction|klimmzug|barra fixa/.test(lower)) motionKey = 'pullup';
  else if (/pulldown|jalón|puxada|lat machine|tirage/.test(lower)) motionKey = 'lat-pulldown';
  else if (/deadlift|peso muerto|stacco|kreuzheben|terra|rdl|swing/.test(lower)) motionKey = 'deadlift';
  else if (/cable row|pulley|remo sentado|remada baixa|chest-supported/.test(lower)) motionKey = 'cable-row';
  else if (/row|remo|remada|rudern|rematore/.test(lower)) motionKey = 'barbell-row';
  else if (/lateral|front raise|rear delt|elevaci|pájaros|seitheben|alzate/.test(lower)) motionKey = 'lateral-raise';
  else if (/overhead press|military|shoulder|militar|arnold|desenvolvimento|schulter/.test(lower)) motionKey = 'overhead-press';
  else if (/curl|rosca/.test(lower)) motionKey = 'bicep-curl';
  else if (/pushdown|pulley/.test(lower)) motionKey = 'tricep-pushdown';
  else if (/tricep|skullcrusher|francés|stirn/.test(lower)) motionKey = 'overhead-tricep';
  else if (/calf|gemelo|panturrilha|mollet|waden/.test(lower)) motionKey = 'calf-raise';
  else if (/extension|extensora|beinstrecker/.test(lower)) motionKey = 'leg-extension';
  else if (/leg curl|femoral|flexora|beinbeuger/.test(lower)) motionKey = 'leg-curl';
  else if (/leg press|prensa|hip thrust|elevação pélvica/.test(lower)) motionKey = 'leg-press';
  else if (/lunge|split|búlgar|zancada|affondi|passada/.test(lower)) motionKey = 'lunge';
  else if (/squat|sentadilla|agachamento|kniebeuge/.test(lower)) motionKey = 'squat';
  else if (/plank|plancha|ab wheel|rueda|gainage/.test(lower)) motionKey = 'plank';
  else if (/crunch|leg raise|twist|abdominal|oblique/.test(lower)) motionKey = 'core-crunch';
  else if (/bike|cycl|biciclet|ergometer|vélo/.test(lower)) motionKey = 'cardio-cycle';
  else if (/erg|rameur|vogatore|rudergerät/.test(lower)) motionKey = 'cardio-row';
  else if (/run|walk|carrera|caminata|corrida|jump/.test(lower)) motionKey = 'cardio-run';
  else if (muscleGroup === 'Chest') motionKey = 'bench-press';
  else if (muscleGroup === 'Back') motionKey = equipment === 'Cable' ? 'cable-row' : 'barbell-row';
  else if (muscleGroup === 'Shoulders') motionKey = 'overhead-press';
  else if (muscleGroup === 'Arms') motionKey = 'bicep-curl';
  else if (muscleGroup === 'Legs') motionKey = 'squat';
  else if (muscleGroup === 'Core') motionKey = 'core-crunch';
  else if (muscleGroup === 'Cardiovascular') motionKey = 'cardio-run';
  else if (muscleGroup === 'Mobility') motionKey = 'mobility';

  const engagement = defaultZonesForGroup(muscleGroup, motionKey);

  return {
    motionKey,
    primaryMuscle: getLocalizedMuscleGroupLabel(muscleGroup, language),
    secondaryMuscles: [],
    engagement,
    cues: defaultCuesForMotion(motionKey, language),
  };
}

function defaultCuesForMotion(motion: ExerciseMotionKey, lang: AppLanguage): string[] {
  const cuesBundle = getPhysicalSuiteTranslations(lang).workoutCues;
  if (motion in cuesBundle.byMotion) {
    return [...cuesBundle.byMotion[motion as WorkoutMotionCueKey]];
  }
  return [...cuesBundle.fallback];
}

/** Epley formula for estimated 1-Rep Max */
export function estimate1RM(weight: number, reps: number): number {
  if (weight <= 0 || reps <= 0) return 0;
  if (reps === 1) return Math.round(weight * 10) / 10;
  return Math.round(weight * (1 + reps / 30) * 10) / 10;
}

export interface ExerciseHistoricalStats {
  previousSetsByNumber: Record<number, { weightKg: number; reps: number; performedOn: string }>;
  lastPerformedOn: string | null;
  bestWeightKg: number;
  bestEst1RM: number;
  bestSetVolume: number;
}

/**
 * Inspects logged workout history (newest-first) for a given exercise name (case-insensitive)
 * to recover the previous session's set-by-set weight/reps AND all-time PR benchmarks.
 */
export function getExerciseHistoryStats(workouts: WorkoutItem[], exerciseName: string): ExerciseHistoricalStats {
  const target = exerciseName.trim().toLowerCase();
  const previousSetsByNumber: Record<number, { weightKg: number; reps: number; performedOn: string }> = {};
  let lastPerformedOn: string | null = null;
  let bestWeightKg = 0;
  let bestEst1RM = 0;
  let bestSetVolume = 0;

  if (!target) {
    return { previousSetsByNumber, lastPerformedOn, bestWeightKg, bestEst1RM, bestSetVolume };
  }

  const sorted = [...workouts].sort((a, b) => b.performedOn.localeCompare(a.performedOn) || b.id - a.id);

  for (const w of sorted) {
    const matchingSets = (w.sets ?? []).filter((s) => s.exerciseName.trim().toLowerCase() === target);
    if (matchingSets.length === 0) continue;

    if (!lastPerformedOn) {
      lastPerformedOn = w.performedOn;
      for (const s of matchingSets) {
        previousSetsByNumber[s.setNumber] = {
          weightKg: s.weightKg,
          reps: s.reps,
          performedOn: w.performedOn,
        };
      }
    }

    for (const s of matchingSets) {
      if ((s.setType ?? 'normal') === 'warmup') continue;
      if (s.weightKg > bestWeightKg) bestWeightKg = s.weightKg;
      const e1rm = estimate1RM(s.weightKg, s.reps);
      if (e1rm > bestEst1RM) bestEst1RM = e1rm;
      const vol = s.weightKg * s.reps;
      if (vol > bestSetVolume) bestSetVolume = vol;
    }
  }

  return {
    previousSetsByNumber,
    lastPerformedOn,
    bestWeightKg,
    bestEst1RM,
    bestSetVolume,
  };
}
