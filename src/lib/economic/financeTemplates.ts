import type { AppLanguage } from '../../types/domain.ts';

export type TemplateLang = AppLanguage;

export interface BudgetTemplateItem {
  category: string;
  pct: number;
  bucket: 'needs' | 'wants';
}

export interface BudgetFrameworkTemplate {
  id: string;
  names: Record<AppLanguage, string>;
  descriptions: Record<AppLanguage, string>;
  savingsTargetPct: number;
  allocations: BudgetTemplateItem[];
}

export const BUDGET_FRAMEWORK_TEMPLATES: BudgetFrameworkTemplate[] = [
  {
    id: '50-30-20',
    names: {
      en: '50 / 30 / 20 Balanced Standard',
      es: 'Estándar Equilibrado 50 / 30 / 20',
      pt: 'Padrão Equilibrado 50 / 30 / 20',
      fr: 'Standard Équilibré 50 / 30 / 20',
      de: 'Ausgewogener Standard 50 / 30 / 20',
      it: 'Standard Equilibrato 50 / 30 / 20',
    },
    descriptions: {
      en: '50% essentials, 30% lifestyle & growth, reserving 20% for savings & investing.',
      es: '50% esenciales, 30% estilo de vida y crecimiento, reservando 20% para ahorro e inversión.',
      pt: '50% essenciais, 30% estilo de vida e crescimento, reservando 20% para poupança e investimento.',
      fr: '50% essentiels, 30% style de vie et croissance, 20% réservés à l’épargne et l’investissement.',
      de: '50% Grundbedarf, 30% Lebensstil & Wachstum, 20% für Sparen & Investieren.',
      it: '50% essenziali, 30% stile di vita e crescita, riservando il 20% a risparmi e investimenti.',
    },
    savingsTargetPct: 20,
    allocations: [
      { category: 'Housing', pct: 30, bucket: 'needs' },
      { category: 'Food', pct: 12, bucket: 'needs' },
      { category: 'Transportation', pct: 8, bucket: 'needs' },
      { category: 'Health', pct: 8, bucket: 'wants' },
      { category: 'Education', pct: 8, bucket: 'wants' },
      { category: 'Entertainment', pct: 9, bucket: 'wants' },
      { category: 'Subscriptions', pct: 5, bucket: 'wants' },
    ],
  },
  {
    id: 'lean-fire',
    names: {
      en: 'High-Savings Wealth Builder (50%+ Save)',
      es: 'Constructor Acelerado (+50% Ahorro)',
      pt: 'Acumulador Acelerado (+50% Poupança)',
      fr: 'Bâtisseur Épargne Forte (+50%)',
      de: 'Hohe Sparquote (+50% Sparen)',
      it: 'Accumulo Accelerato (+50% Risparmio)',
    },
    descriptions: {
      en: 'Disciplined fixed-cost caps designed to maximize monthly free cashflow into investments.',
      es: 'Tope estricto en gastos fijos para maximizar el flujo libre mensual hacia inversiones.',
      pt: 'Teto rigoroso de custos fixos para maximizar o fluxo livre mensal para investimentos.',
      fr: 'Plafonds stricts de coûts fixes pour maximiser le flux investi chaque mois.',
      de: 'Strenge Fixkosten-Limits zur Maximierung des freien monatlichen Cashflows.',
      it: 'Tetti rigidi ai costi fissi per massimizzare il flusso libero mensile negli investimenti.',
    },
    savingsTargetPct: 50,
    allocations: [
      { category: 'Housing', pct: 22, bucket: 'needs' },
      { category: 'Food', pct: 10, bucket: 'needs' },
      { category: 'Transportation', pct: 5, bucket: 'needs' },
      { category: 'Health', pct: 5, bucket: 'wants' },
      { category: 'Education', pct: 4, bucket: 'wants' },
      { category: 'Entertainment', pct: 2, bucket: 'wants' },
      { category: 'Subscriptions', pct: 2, bucket: 'wants' },
    ],
  },
  {
    id: 'freelancer',
    names: {
      en: 'Variable / Freelancer Buffer (35% Reserve)',
      es: 'Colchón Freelance / Variable (35% Reserva)',
      pt: 'Reserva Freelance / Variável (35%)',
      fr: 'Réserve Indépendant / Variable (35%)',
      de: 'Freelancer-Puffer (35% Rücklage)',
      it: 'Riserva Freelance / Variabile (35%)',
    },
    descriptions: {
      en: 'Keeps core spending around 65% so 35% covers taxes, emergency buffer, and investing.',
      es: 'Mantiene gastos base en ~65% para destinar 35% a impuestos, fondo de emergencia e inversión.',
      pt: 'Mantém gastos base em ~65% para destinar 35% a impostos, reserva e investimento.',
      fr: 'Maintient les dépenses de base vers 65% pour garder 35% pour impôts, urgence et épargne.',
      de: 'Hält Kernausgaben bei ~65%, damit 35% Steuern, Puffer und Investments decken.',
      it: 'Mantiene le spese base al ~65% per destinare il 35% a tasse, emergenze e investimenti.',
    },
    savingsTargetPct: 35,
    allocations: [
      { category: 'Housing', pct: 28, bucket: 'needs' },
      { category: 'Food', pct: 12, bucket: 'needs' },
      { category: 'Transportation', pct: 7, bucket: 'needs' },
      { category: 'Health', pct: 6, bucket: 'wants' },
      { category: 'Education', pct: 6, bucket: 'wants' },
      { category: 'Subscriptions', pct: 4, bucket: 'wants' },
      { category: 'Entertainment', pct: 2, bucket: 'wants' },
    ],
  },
  {
    id: 'student-pro',
    names: {
      en: 'Student & Early Career Focus',
      es: 'Estudiante e Inicio Profesional',
      pt: 'Estudante e Início de Carreira',
      fr: 'Étudiant & Début de Carrière',
      de: 'Studium & Berufseinstieg',
      it: 'Studente & Inizio Carriera',
    },
    descriptions: {
      en: 'Prioritizes affordable essentials plus higher allocation toward skills and education.',
      es: 'Prioriza gastos esenciales moderados junto con mayor inversión en formación y carrera.',
      pt: 'Prioriza gastos essenciais moderados e maior investimento em formação e carreira.',
      fr: 'Priorise les essentiels accessibles et davantage d’investissement en formation.',
      de: 'Fokussiert günstige Grundkosten plus höheres Budget für Weiterbildung.',
      it: 'Priorità alle spese essenziali contenute con maggiore investimento in formazione.',
    },
    savingsTargetPct: 20,
    allocations: [
      { category: 'Housing', pct: 32, bucket: 'needs' },
      { category: 'Food', pct: 16, bucket: 'needs' },
      { category: 'Transportation', pct: 8, bucket: 'needs' },
      { category: 'Education', pct: 12, bucket: 'wants' },
      { category: 'Health', pct: 5, bucket: 'wants' },
      { category: 'Entertainment', pct: 4, bucket: 'wants' },
      { category: 'Subscriptions', pct: 3, bucket: 'wants' },
    ],
  },
];

export interface QuickTransactionTemplate {
  id: string;
  type: 'income' | 'expense';
  category: string;
  defaultAmountCents: number;
  isRecurring: boolean;
  labels: Record<AppLanguage, string>;
  descriptions: Record<AppLanguage, string>;
}

export const QUICK_TRANSACTION_TEMPLATES: QuickTransactionTemplate[] = [
  {
    id: 'tx-salary',
    type: 'income',
    category: 'Salary',
    defaultAmountCents: 250000,
    isRecurring: true,
    labels: {
      en: 'Monthly Paycheck',
      es: 'Nómina / Salario',
      pt: 'Salário Mensal',
      fr: 'Salaire Mensuel',
      de: 'Monatsgehalt',
      it: 'Stipendio Mensile',
    },
    descriptions: {
      en: 'Monthly salary deposit',
      es: 'Depósito mensual de salario',
      pt: 'Depósito mensal de salário',
      fr: 'Versement mensuel du salaire',
      de: 'Monatliche Gehaltszahlung',
      it: 'Accredito stipendio mensile',
    },
  },
  {
    id: 'tx-freelance',
    type: 'income',
    category: 'Freelance',
    defaultAmountCents: 65000,
    isRecurring: false,
    labels: {
      en: 'Client / Freelance',
      es: 'Factura Freelance',
      pt: 'Fatura Freelance',
      fr: 'Prestation Freelance',
      de: 'Freelance-Honorar',
      it: 'Fattura Freelance',
    },
    descriptions: {
      en: 'Consulting / project payment',
      es: 'Pago por proyecto o asesoría',
      pt: 'Pagamento por projeto ou consultoria',
      fr: 'Paiement projet ou conseil',
      de: 'Projekt- oder Beratungshonorar',
      it: 'Pagamento progetto o consulenza',
    },
  },
  {
    id: 'tx-rent',
    type: 'expense',
    category: 'Housing',
    defaultAmountCents: 90000,
    isRecurring: true,
    labels: {
      en: 'Rent / Mortgage',
      es: 'Alquiler / Hipoteca',
      pt: 'Aluguel / Financiamento',
      fr: 'Loyer / Crédit',
      de: 'Miete / Hypothek',
      it: 'Affitto / Mutuo',
    },
    descriptions: {
      en: 'Monthly housing payment',
      es: 'Pago mensual de vivienda',
      pt: 'Pagamento mensal de moradia',
      fr: 'Paiement mensuel du logement',
      de: 'Monatliche Wohnkosten',
      it: 'Rata mensile abitazione',
    },
  },
  {
    id: 'tx-groceries',
    type: 'expense',
    category: 'Food',
    defaultAmountCents: 9500,
    isRecurring: false,
    labels: {
      en: 'Weekly Groceries',
      es: 'Supermercado',
      pt: 'Supermercado',
      fr: 'Courses Hebdo',
      de: 'Wocheneinkauf',
      it: 'Spesa Settimanale',
    },
    descriptions: {
      en: 'Weekly grocery run',
      es: 'Compra semanal de alimentos',
      pt: 'Compra semanal de alimentos',
      fr: 'Courses alimentaires hebdomadaires',
      de: 'Wöchentlicher Lebensmitteleinkauf',
      it: 'Spesa alimentare settimanale',
    },
  },
  {
    id: 'tx-transit',
    type: 'expense',
    category: 'Transportation',
    defaultAmountCents: 4500,
    isRecurring: false,
    labels: {
      en: 'Fuel / Transit',
      es: 'Transporte / Gasolina',
      pt: 'Transporte / Combustível',
      fr: 'Transport / Carburant',
      de: 'ÖPNV / Kraftstoff',
      it: 'Trasporti / Carburante',
    },
    descriptions: {
      en: 'Fuel or transit pass',
      es: 'Gasolina o abono de transporte',
      pt: 'Combustível ou passe mensal',
      fr: 'Carburant ou titre de transport',
      de: 'Kraftstoff oder Monatsticket',
      it: 'Carburante o abbonamento',
    },
  },
  {
    id: 'tx-health',
    type: 'expense',
    category: 'Health',
    defaultAmountCents: 4500,
    isRecurring: true,
    labels: {
      en: 'Gym & Health',
      es: 'Gimnasio y Salud',
      pt: 'Academia e Saúde',
      fr: 'Sport & Santé',
      de: 'Fitness & Gesundheit',
      it: 'Palestra & Salute',
    },
    descriptions: {
      en: 'Monthly gym / health plan',
      es: 'Cuota mensual de gimnasio / salud',
      pt: 'Mensalidade academia / saúde',
      fr: 'Abonnement sport / santé',
      de: 'Monatsbeitrag Fitness / Gesundheit',
      it: 'Abbonamento palestra / salute',
    },
  },
  {
    id: 'tx-subs',
    type: 'expense',
    category: 'Subscriptions',
    defaultAmountCents: 2500,
    isRecurring: true,
    labels: {
      en: 'Software & Subs',
      es: 'Suscripciones / Apps',
      pt: 'Assinaturas / Apps',
      fr: 'Abonnements / Apps',
      de: 'Abos & Software',
      it: 'Abbonamenti & App',
    },
    descriptions: {
      en: 'Monthly digital subscriptions',
      es: 'Suscripciones digitales mensuales',
      pt: 'Assinaturas digitais mensais',
      fr: 'Abonnements numériques mensuels',
      de: 'Monatliche digitale Abos',
      it: 'Abbonamenti digitali mensili',
    },
  },
  {
    id: 'tx-education',
    type: 'expense',
    category: 'Education',
    defaultAmountCents: 6000,
    isRecurring: false,
    labels: {
      en: 'Books & Courses',
      es: 'Libros y Cursos',
      pt: 'Livros e Cursos',
      fr: 'Livres & Formations',
      de: 'Bücher & Kurse',
      it: 'Libri & Corsi',
    },
    descriptions: {
      en: 'Skill training & reading',
      es: 'Formación y material de estudio',
      pt: 'Capacitação e material de estudo',
      fr: 'Formation et lecture',
      de: 'Weiterbildung & Fachliteratur',
      it: 'Formazione e materiale di studio',
    },
  },
];

export interface SavingsGoalTemplate {
  id: string;
  names: Record<AppLanguage, string>;
  category: Record<AppLanguage, string>;
  targetAmountCents: number;
  monthlyContributionCents: number;
  monthsAhead: number;
  notes: Record<AppLanguage, string>;
}

export const SAVINGS_GOAL_TEMPLATES: SavingsGoalTemplate[] = [
  {
    id: 'sg-emergency',
    names: {
      en: '6-Month Emergency Fund',
      es: 'Fondo de Emergencia (6 Meses)',
      pt: 'Reserva de Emergência (6 Meses)',
      fr: 'Fonds d’Urgence (6 Mois)',
      de: 'Notgroschen (6 Monate)',
      it: 'Fondo Emergenza (6 Mesi)',
    },
    category: {
      en: 'Emergency Fund',
      es: 'Fondo de Emergencia',
      pt: 'Reserva de Emergência',
      fr: 'Fonds d’Urgence',
      de: 'Notgroschen',
      it: 'Fondo Emergenza',
    },
    targetAmountCents: 900000,
    monthlyContributionCents: 50000,
    monthsAhead: 18,
    notes: {
      en: 'Core liquid safety buffer',
      es: 'Colchón líquido de seguridad financiera',
      pt: 'Reserva líquida de segurança financeira',
      fr: 'Matelas de sécurité liquide',
      de: 'Liquide Sicherheitsreserve',
      it: 'Riserva liquida di sicurezza',
    },
  },
  {
    id: 'sg-house',
    names: {
      en: 'Property Down Payment',
      es: 'Enganche / Entrada Vivienda',
      pt: 'Entrada de Imóvel',
      fr: 'Apport Immobilier',
      de: 'Eigenkapital Immobilie',
      it: 'Anticipo Casa',
    },
    category: {
      en: 'Real Estate',
      es: 'Vivienda',
      pt: 'Imóvel',
      fr: 'Immobilier',
      de: 'Immobilien',
      it: 'Immobiliare',
    },
    targetAmountCents: 2400000,
    monthlyContributionCents: 65000,
    monthsAhead: 36,
    notes: {
      en: '3-year housing reserve',
      es: 'Reserva a 3 años para vivienda',
      pt: 'Reserva de 3 anos para moradia',
      fr: 'Réserve logement sur 3 ans',
      de: '3-Jahres-Rücklage für Wohnen',
      it: 'Riserva casa a 3 anni',
    },
  },
  {
    id: 'sg-tax-edu',
    names: {
      en: 'Tax & Education Cushion',
      es: 'Reserva Fiscal y Educación',
      pt: 'Reserva Fiscal e Estudos',
      fr: 'Réserve Impôts & Formation',
      de: 'Steuer- & Bildungsrücklage',
      it: 'Riserva Tasse & Formazione',
    },
    category: {
      en: 'Reserve',
      es: 'Reserva Anual',
      pt: 'Reserva Anual',
      fr: 'Réserve Annuelle',
      de: 'Jahresrücklage',
      it: 'Riserva Annuale',
    },
    targetAmountCents: 360000,
    monthlyContributionCents: 30000,
    monthsAhead: 12,
    notes: {
      en: 'Smooths annual obligations',
      es: 'Cubre impuestos y certificaciones anuales',
      pt: 'Cobre impostos e certificações anuais',
      fr: 'Lisse les échéances annuelles',
      de: 'Glättet jährliche Verpflichtungen',
      it: 'Copre scadenze fiscali e formazione',
    },
  },
  {
    id: 'sg-travel',
    names: {
      en: 'Annual Travel & Recharge',
      es: 'Fondo de Viaje Anual',
      pt: 'Fundo de Viagem Anual',
      fr: 'Budget Voyage Annuel',
      de: 'Jährliches Reisebudget',
      it: 'Fondo Viaggi Annuale',
    },
    category: {
      en: 'Lifestyle',
      es: 'Estilo de Vida',
      pt: 'Estilo de Vida',
      fr: 'Style de Vie',
      de: 'Lebensstil',
      it: 'Stile di Vita',
    },
    targetAmountCents: 240000,
    monthlyContributionCents: 24000,
    monthsAhead: 10,
    notes: {
      en: 'Guilt-free funded travel',
      es: 'Viajes planificados sin deuda',
      pt: 'Viagens planejadas sem dívidas',
      fr: 'Voyages financés à l’avance',
      de: 'Schuldenfrei geplante Reisen',
      it: 'Viaggi pianificati senza debiti',
    },
  },
];

export interface PortfolioTemplateHolding {
  assetName: string;
  ticker: string;
  assetType: 'ETF' | 'Index Fund' | 'Stock' | 'Bond' | 'Cash' | 'Other';
  weightPct: number;
  referencePriceCents: number;
}

export interface PortfolioStarterTemplate {
  id: string;
  names: Record<AppLanguage, string>;
  descriptions: Record<AppLanguage, string>;
  holdings: PortfolioTemplateHolding[];
}

export const PORTFOLIO_STARTER_TEMPLATES: PortfolioStarterTemplate[] = [
  {
    id: 'bogle-3-fund',
    names: {
      en: '3-Fund Global Index Core (60/25/15)',
      es: 'Cartera Indexada 3 Fondos (60/25/15)',
      pt: 'Carteira Indexada 3 Fundos (60/25/15)',
      fr: 'Portefeuille Indiciel 3 Fonds (60/25/15)',
      de: '3-Fonds-Weltportfolio (60/25/15)',
      it: 'Portafoglio Indicizzato 3 Fondi (60/25/15)',
    },
    descriptions: {
      en: 'Classic low-fee diversification across US Equity (VTI), International (VXUS), and Bonds (BND).',
      es: 'Diversificación clásica de bajas comisiones en EE.UU. (VTI), Internacional (VXUS) y Bonos (BND).',
      pt: 'Diversificação clássica de baixas taxas em EUA (VTI), Internacional (VXUS) e Títulos (BND).',
      fr: 'Diversification à frais réduits entre Actions US (VTI), International (VXUS) et Obligations (BND).',
      de: 'Klassische günstige Streuung über US-Aktien (VTI), Welt ex-US (VXUS) und Anleihen (BND).',
      it: 'Diversificazione classica a bassi costi su Azioni USA (VTI), Internazionali (VXUS) e Obbligazioni (BND).',
    },
    holdings: [
      { assetName: 'Vanguard Total Stock Market ETF', ticker: 'VTI', assetType: 'ETF', weightPct: 60, referencePriceCents: 28000 },
      { assetName: 'Vanguard Total International Stock ETF', ticker: 'VXUS', assetType: 'ETF', weightPct: 25, referencePriceCents: 6400 },
      { assetName: 'Vanguard Total Bond Market ETF', ticker: 'BND', assetType: 'Bond', weightPct: 15, referencePriceCents: 7300 },
    ],
  },
  {
    id: 'sp500-tbill',
    names: {
      en: 'S&P 500 + Treasury Cash Barbell (75/25)',
      es: 'S&P 500 + Liquidez del Tesoro (75/25)',
      pt: 'S&P 500 + Reserva Tesouro (75/25)',
      fr: 'S&P 500 + Trésorerie État (75/25)',
      de: 'S&P 500 + Staatsanleihen-Cash (75/25)',
      it: 'S&P 500 + Liquidità Tesoro (75/25)',
    },
    descriptions: {
      en: 'Long-term US large-cap growth paired with a liquid short-term Treasury cash reserve.',
      es: 'Crecimiento de gran capitalización combinado con reserva líquida de bonos a corto plazo.',
      pt: 'Crescimento de grande capitalização combinado com reserva líquida de curto prazo.',
      fr: 'Croissance grandes capitalisations US combinée avec réserve obligataire court terme.',
      de: 'US-Large-Cap-Wachstum kombiniert mit liquider Kurzlaufzeit-Reserve.',
      it: 'Crescita large-cap USA abbinata a riserva liquida in titoli a breve termine.',
    },
    holdings: [
      { assetName: 'Vanguard S&P 500 ETF', ticker: 'VOO', assetType: 'ETF', weightPct: 75, referencePriceCents: 52000 },
      { assetName: 'iShares 0-3 Month Treasury Bond ETF', ticker: 'SGOV', assetType: 'Bond', weightPct: 25, referencePriceCents: 10050 },
    ],
  },
  {
    id: 'dividend-quality',
    names: {
      en: 'Dividend & Quality Growth Mix (50/30/20)',
      es: 'Mix Dividendo y Crecimiento (50/30/20)',
      pt: 'Mix Dividendos e Crescimento (50/30/20)',
      fr: 'Mix Dividende & Croissance (50/30/20)',
      de: 'Dividenden & Qualitätswachstum (50/30/20)',
      it: 'Mix Dividendi e Crescita (50/30/20)',
    },
    descriptions: {
      en: 'Cash-generating dividend equities balanced with Nasdaq growth and fixed income.',
      es: 'Acciones de dividendo estable equilibradas con crecimiento tecnológico y renta fija.',
      pt: 'Ações de dividendos estáveis equilibradas com crescimento tecnológico e renda fixa.',
      fr: 'Actions à dividendes équilibrées avec croissance technologique et taux fixes.',
      de: 'Dividendenaktien ausbalanciert mit Technologiewachstum und Anleihen.',
      it: 'Azioni da dividendo bilanciate con crescita tecnologica e reddito fisso.',
    },
    holdings: [
      { assetName: 'Schwab US Dividend Equity ETF', ticker: 'SCHD', assetType: 'ETF', weightPct: 50, referencePriceCents: 2900 },
      { assetName: 'Invesco NASDAQ 100 ETF', ticker: 'QQQM', assetType: 'ETF', weightPct: 30, referencePriceCents: 20500 },
      { assetName: 'Vanguard Total Bond Market ETF', ticker: 'BND', assetType: 'Bond', weightPct: 20, referencePriceCents: 7300 },
    ],
  },
];

export interface NetWorthTemplateItem {
  itemType: 'asset' | 'liability';
  names: Record<AppLanguage, string>;
  category: string;
  defaultAmountCents: number;
}

export const NET_WORTH_STARTER_ITEMS: NetWorthTemplateItem[] = [
  {
    itemType: 'asset',
    names: {
      en: 'Primary Checking Account',
      es: 'Cuenta Corriente Principal',
      pt: 'Conta Corrente Principal',
      fr: 'Compte Courant Principal',
      de: 'Haupt-Girokonto',
      it: 'Conto Corrente Principale',
    },
    category: 'Cash & Checking',
    defaultAmountCents: 250000,
  },
  {
    itemType: 'asset',
    names: {
      en: 'High-Yield Savings Reserve',
      es: 'Cuenta de Ahorro Remunerada',
      pt: 'Reserva de Poupança Remunerada',
      fr: 'Livret Épargne Rémunéré',
      de: 'Tagesgeld-Reserve',
      it: 'Conto Deposito Remunerato',
    },
    category: 'High-Yield Savings',
    defaultAmountCents: 800000,
  },
  {
    itemType: 'liability',
    names: {
      en: 'Credit Card Statement',
      es: 'Saldo Tarjeta de Crédito',
      pt: 'Fatura Cartão de Crédito',
      fr: 'Solde Carte de Crédit',
      de: 'Kreditkarten-Saldo',
      it: 'Saldo Carta di Credito',
    },
    category: 'Credit Card',
    defaultAmountCents: 45000,
  },
  {
    itemType: 'liability',
    names: {
      en: 'Auto / Student Loan',
      es: 'Préstamo Auto / Estudios',
      pt: 'Empréstimo Auto / Estudos',
      fr: 'Prêt Auto / Étudiant',
      de: 'Auto- / Studienkredit',
      it: 'Prestito Auto / Studio',
    },
    category: 'Installment Loan',
    defaultAmountCents: 650000,
  },
];

export function pickTemplateLang(lang: AppLanguage): AppLanguage {
  return lang;
}
