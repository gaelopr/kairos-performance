import type { AppLanguage } from '../../../types/domain.ts';

export type PlanComparisonRowId =
  | 'quick_log_coach'
  | 'goals'
  | 'habits_library'
  | 'meal_scan'
  | 'analytics'
  | 'insights'
  | 'gamification_boost';

export interface MonetizationLegalTranslations {
  ads: {
    ariaPlacement: string;
    sponsored: string;
    freeTierSupported: string;
    removeAdsPro: string;
    boostBannerTitle: string;
    boostBannerDesc: string;
    watchAdBtn: string;
    tryProBtn: string;
    dailyRewardsLeft: string;
    freeXpShort: string;
    xpEarnedLabel: string;
    rewardsLeftSublabel: string;
    claimError: string;
    modalAria: string;
    modalTag: string;
    modalTitle: string;
    close: string;
    unlockingIn: string;
    rewardReady: string;
    proAdFreeTitle: string;
    proAdFreeDesc: string;
    startTrialBtn: string;
    cancel: string;
    waitSeconds: string;
    claimXpBtn: string;
    interstitialAria: string;
    interstitialTag: string;
    interstitialTitle: string;
    skipInSeconds: string;
    continueBtn: string;
    aiScanModalTitle: string;
    claimAiScanBtn: string;
    aiScanUnlockedLabel: string;
    aiScanUnlockedSublabel: string;
    watchAdUnlockScanBtn: string;
    freeAiScansLeftBadge: string;
    freeAiScanReadyBanner: string;
  };
  billing: {
    noticeCanceled: string;
    welcomeTitle: string;
    expressVerifiedSub: string;
    noticeExpressActive: string;
    verifyStripeSubError: string;
    stripeGoalsSub: string;
    noticeStripeActive: string;
    verifyStripeSessionError: string;
    paypalVerifiedSub: string;
    noticePaypalActive: string;
    verifyPaypalError: string;
    trialActivatedLabel: string;
    trialActivatedSub: string;
    noticeTrialActive: string;
    trialStartError: string;
    nativeConfigError: string;
    noticeProActive: string;
    stripeCheckoutError: string;
    oneTapVerifiedSub: string;
    noticeProNowActive: string;
    stripeConfirmError: string;
    paypalStartError: string;
    noticePaypalCanceled: string;
    paypalCancelError: string;
    portalOpenError: string;
    noticeRestored: string;
    noticeNoActiveStore: string;
    restoreError: string;
    paypalConnecting: string;
    payWithPaypal: string;
    paypalSandboxHint: string;
    paypalLiveHint: string;
    paypalMissingSecretsHint: string;
    paddleVerifiedSub: string;
    noticePaddleActive: string;
    verifyPaddleError: string;
    paddleCheckoutError: string;
    paddleConnecting: string;
    payWithPaddle: string;
    paddleSandboxHint: string;
    paddleLiveHint: string;
    paddleMissingTokenHint: string;
    cardPaddleTab: string;
    promoEnabledPaddle: string;
    expressAcceptTermsFirst: string;
    expressValidateError: string;
    expressConfirmError: string;
    expressProcessError: string;
    expressOneTap: string;
    expressLoadError: string;
    expressOrCard: string;
    expressMissingPk: string;
    paywallReasons: {
      ai_coach: { title: string; subtitle: string };
      quick_log: { title: string; subtitle: string };
      ai_photo_scan: { title: string; subtitle: string };
      unlimited_goals: { title: string; subtitle: string };
      limits: { title: string; subtitle: string };
      analytics: { title: string; subtitle: string };
      pro_boost: { title: string; subtitle: string };
      general: { title: string; subtitle: string };
    };
    requireTermsToSubscribe: string;
    annualPlan: string;
    savePct: string;
    perYear: '/ año' | '/ year' | '/ ano' | '/ an' | '/ Jahr' | '/ anno' | string;
    annualSubnote: string;
    monthlyPlan: string;
    perMonth: string;
    monthlySubnote: string;
    appliedCreatorCode: string;
    promoEnabledStripe: string;
    setupNoticeTrialEligible: string;
    setupNoticeNativeMissing: string;
    setupNoticeTrialUsed: string;
    billingSummaryTitle: string;
    billingSummaryAnnual: string;
    billingSummaryAnnualWithTrial: string;
    billingSummaryMonthly: string;
    billingCancelHow: string;
    activatingTrial: string;
    startFreeTrial7d: string;
    connecting: string;
    continuePrice: string;
    webPaymentMethodAria: string;
    cardStripeTab: string;
    connectingStripe: string;
    payWithStripe: string;
    orTry7dNoCard: string;
    restorePurchases: string;
    securityFooterIos: string;
    securityFooterAndroid: string;
    securityFooterWeb: string;
    termsShort: string;
    privacyShort: string;
    planComparison: Record<
      PlanComparisonRowId,
      { label: string; freeValue: string; proValue: string }
    >;
  };
  emailVerification: {
    title: string;
    description: string;
    resendBtn: string;
    sendingBtn: string;
    refreshBtn: string;
    checkingBtn: string;
    sentSuccess: string;
    stillUnverified: string;
    sendError: string;
    verifiedSuccess: string;
  };
  sandboxGuide: {
    connectionTestError: string;
    liveMode: string;
    testMode: string;
    sandboxMode: string;
    unconfigured: string;
    rows: {
      paddle_api_label: string;
      paddle_api_hint: string;
      paddle_token_label: string;
      paddle_token_hint: string;
      paddle_wh_label: string;
      paddle_wh_hint: string;
      paddle_prices_label: string;
      paddle_prices_hint: string;
      stripe_sk_label: string;
      stripe_sk_hint: string;
      stripe_pk_label: string;
      stripe_pk_hint: string;
      stripe_wh_label: string;
      stripe_wh_hint: string;
      stripe_prices_label: string;
      stripe_prices_hint: string;
      pp_mode_label: string;
      pp_mode_hint: string;
      pp_client_label: string;
      pp_client_hint: string;
      pp_wh_label: string;
      pp_wh_hint: string;
      pp_plans_label: string;
      pp_plans_hint: string;
      rc_ios_label: string;
      rc_ios_hint: string;
      rc_android_label: string;
      rc_android_hint: string;
      rc_wh_label: string;
      rc_wh_hint: string;
      legal_urls_label: string;
      legal_urls_hint: string;
      launch_url_label: string;
      launch_url_hint: string;
      launch_legal_label: string;
      launch_legal_hint: string;
      adsense_client_label: string;
      adsense_client_hint: string;
      adsense_slots_label: string;
      adsense_slots_hint: string;
      admob_mobile_label: string;
      admob_mobile_hint: string;
    };
    copied: string;
    copyKey: string;
    ready: string;
    auto: string;
    pending: string;
    copyUrl: string;
    guideTitle: string;
    readyCountSuffix: string;
    hide: string;
    openGuide: string;
    secretsSafetyNote: string;
    providersTabAria: string;
    tabPaddle: string;
    tabStripe: string;
    tabMobile: string;
    tabAds: string;
    paddleStepsTitle: string;
    paddleSteps: [string, string, string, string];
    paddleWebhookUrlLabel: string;
    stripeStepsTitle: string;
    stripeSteps: [string, string, string, string];
    stripeWebhookUrlLabel: string;
    stripeDomainLabel: string;
    paypalStepsTitle: string;
    paypalSteps: [string, string, string, string];
    paypalWebhookUrlLabel: string;
    rcWebhookUrlLabel: string;
    launchReadinessTitle: string;
    adsSectionTitle: string;
    adsSectionBody: string;
    verifyTitle: string;
    verifySubtitle: string;
    testing: string;
    testConnectionsBtn: string;
    connectedStatus: string;
    authFailedStatus: string;
    notConfiguredStatus: string;
  };
  legal: {
    disclaimerAria: string;
    disclaimerText: string;
    consentPrefix: string;
    consentTerms: string;
    consentAnd: string;
    consentPrivacy: string;
    legalLinksAria: string;
    termsAndConditions: string;
    privacyPolicy: string;
    reportContentDmca: string;
    reportModalAria: string;
    reportModalTitle: string;
    reportAcceptTermsError: string;
    reportMinDetailsError: string;
    reportSubmitError: string;
    reportRecordedTitle: string;
    reportRecordedDesc: string;
    reportTypeLabel: string;
    reportTypeUgc: string;
    reportTypeDmca: string;
    reportTypeContact: string;
    reportRefLabel: string;
    reportRefPlaceholder: string;
    reportEmailLabel: string;
    reportDetailsLabel: string;
    reportDetailsPlaceholder: string;
    cancel: string;
    submitting: string;
    submitReport: string;
    close: string;
    backToApp: string;
    termsPageTitle: string;
    privacyPageTitle: string;
    operatorLabel: string;
    taxIdLabel: string;
    lastUpdatedLabel: string;
    termsSections: Array<{ heading: string; paragraphs: string[]; hasReportBtn?: boolean }>;
    privacySections: Array<{ heading: string; paragraphs?: string[]; bullets?: Array<{ lead: string; body: string }> }>;
  };
}

const es: MonetizationLegalTranslations = {
  ads: {
    ariaPlacement: 'Espacio patrocinado para cuentas gratuitas',
    sponsored: 'Publicidad',
    freeTierSupported: 'Gratis con anuncios',
    removeAdsPro: 'Quitar anuncios · Pro',
    boostBannerTitle: 'Impulsa tu racha viendo un anuncio corto o pasa a Pro sin anuncios',
    boostBannerDesc: 'Con Kairos Pro eliminas la publicidad, obtienes +25% XP y escaneos IA ilimitados.',
    watchAdBtn: 'Ver anuncio (+{xp} XP · {remaining}/{limit})',
    tryProBtn: 'Probar Pro',
    dailyRewardsLeft: 'Recompensas disponibles hoy: {remaining}/{limit}',
    freeXpShort: '+{xp} XP gratis',
    xpEarnedLabel: '¡+{xp} XP ganados!',
    rewardsLeftSublabel: 'Quedan {remaining} recompensas hoy · Quita anuncios con Pro',
    claimError: 'No se pudo acreditar la recompensa.',
    modalAria: 'Pausa patrocinada por XP',
    modalTag: 'Publicidad · Impulso gratuito',
    modalTitle: 'Gana +{xp} XP de progreso',
    close: 'Cerrar',
    unlockingIn: 'Desbloqueando recompensa en {seconds}s',
    rewardReady: '¡Recompensa lista para reclamar!',
    proAdFreeTitle: 'Kairos Pro — Sin anuncios y +25% XP automático',
    proAdFreeDesc: 'Escanea platos con cámara IA ilimitada, metas sin tope y cero interrupciones publicitarias en todas tus pantallas.',
    startTrialBtn: 'Probar 7 días gratis',
    cancel: 'Cancelar',
    waitSeconds: 'Espera {seconds}s...',
    claimXpBtn: 'Reclamar +{xp} XP',
    interstitialAria: 'Pausa publicitaria breve',
    interstitialTag: 'Publicidad · Cuenta gratuita',
    interstitialTitle: 'Un respiro rápido antes de continuar',
    skipInSeconds: 'Continuar en {seconds}s',
    continueBtn: 'Continuar',
    aiScanModalTitle: 'Desbloquear 1 escaneo foto IA (+{xp} XP)',
    claimAiScanBtn: 'Desbloquear escaneo IA + {xp} XP',
    aiScanUnlockedLabel: '¡Escaneo foto IA desbloqueado!',
    aiScanUnlockedSublabel: '+{xp} XP añadidos · Te quedan {remaining} desbloqueos hoy',
    watchAdUnlockScanBtn: 'Ver anuncio: desbloquear 1 escaneo IA ({remaining}/{limit})',
    freeAiScansLeftBadge: '{count} gratis',
    freeAiScanReadyBanner: 'Tienes {available} escaneo foto IA desbloqueado hoy ({remaining} más por desbloquear con anuncio).',
  },
  billing: {
    noticeCanceled: 'Pago cancelado. Puedes activar Kairos Performance Pro cuando quieras.',
    welcomeTitle: '¡Bienvenido a Kairos Pro!',
    expressVerifiedSub: 'Pago Express confirmado · +25% XP activo',
    noticeExpressActive: 'Kairos Performance Pro activado con Express Checkout.',
    verifyStripeSubError: 'No se pudo verificar la suscripción de Stripe automáticamente.',
    stripeGoalsSub: 'Metas ilimitadas, IA visual y +25% XP activos',
    noticeStripeActive: 'Kairos Performance Pro activado correctamente con Stripe.',
    verifyStripeSessionError: 'No se pudo verificar la sesión de pago automáticamente.',
    paypalVerifiedSub: 'Suscripción PayPal verificada · +25% XP activo',
    noticePaypalActive: 'Kairos Performance Pro activado correctamente con PayPal.',
    verifyPaypalError: 'No se pudo verificar la suscripción de PayPal automáticamente.',
    trialActivatedLabel: 'Prueba Pro de 7 días activada',
    trialActivatedSub: 'Todas las herramientas Pro y +25% XP desbloqueados',
    noticeTrialActive: 'Tu prueba gratuita de 7 días de Kairos Performance Pro está activa.',
    trialStartError: 'No se pudo activar la prueba gratuita.',
    nativeConfigError: 'Configura las claves públicas de RevenueCat y productos en App Store Connect / Google Play para completar la compra nativa.',
    noticeProActive: 'Suscripción Kairos Performance Pro activada.',
    stripeCheckoutError: 'No se pudo iniciar el proceso de pago con Stripe.',
    oneTapVerifiedSub: 'Pago en 1 toque confirmado · +25% XP activo',
    noticeProNowActive: 'Kairos Performance Pro activado correctamente.',
    stripeConfirmError: 'No se pudo confirmar tu suscripción con Stripe.',
    paypalStartError: 'No se pudo iniciar la suscripción con PayPal.',
    noticePaypalCanceled: 'Tu suscripción de PayPal fue cancelada correctamente.',
    paypalCancelError: 'No se pudo cancelar la suscripción de PayPal.',
    portalOpenError: 'No se pudo abrir el portal de facturación.',
    noticeRestored: 'Compras restauradas correctamente.',
    noticeNoActiveStore: 'No se encontró una suscripción activa en esta tienda.',
    restoreError: 'Error al restaurar compras.',
    paypalConnecting: 'Conectando con PayPal...',
    payWithPaypal: '· Pagar con PayPal · {price}',
    paypalSandboxHint: 'Modo PayPal Sandbox activo · Suscripción segura en USD',
    paypalLiveHint: 'Cobro seguro vía PayPal · Cancela cuando quieras',
    paypalMissingSecretsHint: 'Requiere PAYPAL_CLIENT_ID y PAYPAL_CLIENT_SECRET en Secrets',
    paddleVerifiedSub: 'Suscripción Paddle verificada · +25% XP activo',
    noticePaddleActive: 'Kairos Performance Pro activado correctamente con Paddle.',
    verifyPaddleError: 'No se pudo verificar la suscripción de Paddle automáticamente.',
    paddleCheckoutError: 'No se pudo abrir el checkout seguro de Paddle.',
    paddleConnecting: 'Abriendo pago seguro...',
    payWithPaddle: 'Suscribirse con Tarjeta / Pay · {price}',
    paddleSandboxHint: 'Modo Paddle Sandbox activo · Impuestos y factura gestionados por Paddle (MoR)',
    paddleLiveHint: 'Cobro seguro por Paddle (Merchant of Record) · Tarjeta, Apple Pay y Google Pay',
    paddleMissingTokenHint: 'Agrega PADDLE_API_KEY y VITE_PADDLE_CLIENT_TOKEN en Secrets para activar el checkout en overlay.',
    cardPaddleTab: 'Tarjeta · Apple/Google Pay',
    promoEnabledPaddle: 'Descuento / cupón habilitado en Paddle',
    expressAcceptTermsFirst: 'Acepta los Términos y Condiciones y la Política de Privacidad antes de continuar.',
    expressValidateError: 'No se pudo validar tu billetera digital.',
    expressConfirmError: 'No se pudo completar el pago rápido.',
    expressProcessError: 'Error al procesar pago con billetera digital.',
    expressOneTap: 'Pago rápido en 1 toque',
    expressLoadError: 'No se pudo cargar Express Checkout.',
    expressOrCard: 'o paga con tarjeta en Stripe',
    expressMissingPk: 'Agrega VITE_STRIPE_PUBLISHABLE_KEY (pk_test_...) en Secrets para mostrar Apple Pay y Google Pay en 1 toque directamente aquí.',
    paywallReasons: {
      ai_coach: {
        title: 'Desbloquea el Registro Rápido y Coach IA',
        subtitle: 'Registra comidas, gastos, entrenos y tareas con lenguaje natural y recibe análisis inteligente al instante.',
      },
      quick_log: {
        title: 'Desbloquea el Registro Rápido en 2 Toques',
        subtitle: 'El plan gratuito incluye registro manual en cada sección. Pasa a Pro para registrar comidas, gastos y entrenos al instante desde cualquier vista.',
      },
      ai_photo_scan: {
        title: 'Desbloquea el Escaneo de Comidas con IA',
        subtitle: 'Toma una foto a tu plato para estimar calorías y macros automáticamente en segundos.',
      },
      unlimited_goals: {
        title: 'Metas Activas Ilimitadas por Pilar',
        subtitle: 'El plan gratuito incluye 1 meta activa por pilar. Pasa a Pro para planificar múltiples objetivos en paralelo.',
      },
      limits: {
        title: 'Amplía tus Hábitos, Alimentos y Recetas',
        subtitle: 'Alcanzaste el límite del plan gratuito (5 hábitos, 5 alimentos y 3 recetas personalizadas). Pasa a Pro para crear sin límites.',
      },
      analytics: {
        title: 'Simulador IF, Escenarios y Analítica Pro',
        subtitle: 'Desbloquea proyecciones de independencia financiera, comparación de 3 escenarios y métricas de runway.',
      },
      pro_boost: {
        title: 'Multiplicador +25% XP y Escudos Extra',
        subtitle: 'Sube de nivel 25% más rápido en todos tus registros y amplía tu reserva semanal hasta 5 escudos congeladores.',
      },
      general: {
        title: 'Actualiza a Kairos Performance Pro',
        subtitle: 'Un solo plan económico para Web, App Store y Google Play con sincronización instantánea.',
      },
    },
    requireTermsToSubscribe: 'Debes aceptar los Términos y Condiciones y la Política de Privacidad antes de suscribirte.',
    annualPlan: 'Plan Anual',
    savePct: 'Ahorra {pct}%',
    perYear: '/ año',
    annualSubnote: '{price}/mes · 7 días gratis',
    monthlyPlan: 'Plan Mensual',
    perMonth: '/ mes',
    monthlySubnote: 'Facturación mensual · Cancela cuando quieras',
    appliedCreatorCode: 'Código de creador aplicado:',
    promoEnabledStripe: 'Cupón habilitado en checkout',
    setupNoticeTrialEligible: 'Activa tus 7 días gratis ahora sin tarjeta. Para habilitar cobros web configura Paddle (PADDLE_API_KEY + VITE_PADDLE_CLIENT_TOKEN) o PayPal en Ajustes -> Guía.',
    setupNoticeNativeMissing: 'Faltan las claves públicas de RevenueCat para iOS/Android. Al configurarlas se abrirá la hoja de pago nativa.',
    setupNoticeTrialUsed: 'Ya usaste tu prueba gratuita de 7 días. Configura Paddle o PayPal en Ajustes -> Guía para suscribirte en USD.',
    billingSummaryTitle: 'Resumen de cobro y cancelación',
    billingSummaryAnnual: 'Suscripción recurrente de {price} USD cada año. Impuestos locales calculados en checkout. Se renueva automáticamente salvo cancelación.',
    billingSummaryAnnualWithTrial: 'Suscripción recurrente de {price} USD cada año tras {days} días gratis. Se renueva automáticamente salvo cancelación previa.',
    billingSummaryMonthly: 'Suscripción recurrente de {price} USD cada mes. Se renueva automáticamente cada ciclo mensual salvo cancelación previa.',
    billingCancelHow: 'Cómo cancelar: desde Ajustes > Suscripción (portal de Paddle o PayPal) o en la configuración de Apple App Store / Google Play en cualquier momento sin penalización.',
    activatingTrial: 'Activando prueba...',
    startFreeTrial7d: 'Comenzar prueba gratis de 7 días',
    connecting: 'Conectando...',
    continuePrice: 'Continuar · {price}',
    webPaymentMethodAria: 'Método de pago web',
    cardStripeTab: 'Tarjeta / Stripe',
    connectingStripe: 'Conectando con Stripe...',
    payWithStripe: 'Pagar con Stripe · {price}',
    orTry7dNoCard: 'O probar 7 días gratis sin tarjeta',
    restorePurchases: 'Restaurar compras',
    securityFooterIos: 'Cobro seguro vía Apple App Store · Se renueva automáticamente',
    securityFooterAndroid: 'Cobro seguro vía Google Play · Cancela en cualquier momento',
    securityFooterWeb: 'Paddle (Merchant of Record: Tarjeta, Apple Pay, Google Pay) o PayPal · USD · Cancela cuando quieras',
    termsShort: 'Términos',
    privacyShort: 'Privacidad',
    planComparison: {
      quick_log_coach: {
        label: 'Registro Rápido y Coach IA',
        freeValue: 'Registro rápido 2-toques y repetir',
        proValue: 'Coach IA multi-pilar por lenguaje',
      },
      goals: {
        label: 'Metas activas por pilar',
        freeValue: '1 por pilar',
        proValue: 'Ilimitadas',
      },
      habits_library: {
        label: 'Hábitos, alimentos y recetas propios',
        freeValue: '5 hábs · 5 alim. · 3 rec.',
        proValue: 'Ilimitados',
      },
      meal_scan: {
        label: 'Escaneo de comidas con foto IA',
        freeValue: 'Código + 2 fotos/día con anuncio',
        proValue: 'Fotos con IA ilimitadas',
      },
      analytics: {
        label: 'Simulador IF y análisis de escenarios',
        freeValue: 'Calculadora base',
        proValue: 'Simulador IF + 3 escenarios',
      },
      insights: {
        label: 'Analítica ejecutiva y ritmo integral',
        freeValue: 'Resumen estándar',
        proValue: 'Runway, adherencia e insights Pro',
      },
      gamification_boost: {
        label: 'Multiplicador XP y escudos de racha',
        freeValue: '1x XP · hasta 3 escudos',
        proValue: '+25% XP · hasta 5 escudos',
      },
    },
  },
  emailVerification: {
    title: 'Verifica tu correo electrónico para activar esta función',
    description: 'Por seguridad y prevención de fraude, confirma el enlace enviado a tu correo antes de gestionar pagos, afiliados o agregar amigos.',
    resendBtn: 'Reenviar correo',
    sendingBtn: 'Enviando...',
    refreshBtn: 'Ya verifiqué · Actualizar',
    checkingBtn: 'Verificando...',
    sentSuccess: 'Enlace de verificación enviado. Revisa tu bandeja de entrada o spam.',
    stillUnverified: 'Tu correo aún figura sin verificar. Abre el enlace del correo e inténtalo de nuevo.',
    sendError: 'No se pudo enviar el correo de verificación en este momento.',
    verifiedSuccess: '¡Correo verificado correctamente!',
  },
  sandboxGuide: {
    connectionTestError: 'No se pudo probar la conexión con el servidor.',
    liveMode: 'Producción (Live)',
    testMode: 'Modo Pruebas (Test)',
    sandboxMode: 'Sandbox',
    unconfigured: 'Sin configurar',
    rows: {
      paddle_api_label: 'Clave API de Paddle Billing (Server Secret)',
      paddle_api_hint: 'Paddle Dashboard -> Developer Tools -> Authentication -> API Keys',
      paddle_token_label: 'Token de Cliente Paddle.js (Overlay Checkout)',
      paddle_token_hint: 'Client-side token (test_... o live_...) para abrir el checkout embebido',
      paddle_wh_label: 'Secreto Webhook de Paddle (pdl_ntfset_...)',
      paddle_wh_hint: 'Se genera al registrar /api/webhooks/paddle en Notifications -> Destinations',
      paddle_prices_label: 'Price IDs Paddle Mensual ($15) y Anual ($79.99) [Opcional]',
      paddle_prices_hint: 'Se crean automáticamente como producto SaaS si solo configuras PADDLE_API_KEY',
      stripe_sk_label: 'Clave secreta de Stripe (sk_test_...)',
      stripe_sk_hint: 'Stripe Dashboard -> Developers -> API keys (Test mode ON)',
      stripe_pk_label: 'Clave pública Stripe para Apple Pay / Google Pay (pk_test_...)',
      stripe_pk_hint: 'Habilita pago en 1 toque con Apple Pay, Google Pay y Link en móviles',
      stripe_wh_label: 'Secreto de firma Webhook Stripe (whsec_...)',
      stripe_wh_hint: 'Se obtiene al registrar tu URL /api/webhooks/stripe en Stripe Webhooks',
      stripe_prices_label: 'Price IDs Mensual ($15) y Anual ($79.99) [Opcional]',
      stripe_prices_hint: 'Se crean automáticamente en Stripe si solo agregas STRIPE_SECRET_KEY',
      pp_mode_label: 'Modo de entorno PayPal (sandbox o live)',
      pp_mode_hint: 'Usa sandbox para pruebas y cambia a live al publicar',
      pp_client_label: 'PayPal Sandbox Client ID & Secret',
      pp_client_hint: 'PayPal Developer -> Apps & Credentials -> Sandbox -> Create App',
      pp_wh_label: 'ID del Webhook de PayPal',
      pp_wh_hint: 'Se genera al añadir /api/webhooks/paypal en tu App de PayPal',
      pp_plans_label: 'Plan IDs PayPal Mensual y Anual [Opcional]',
      pp_plans_hint: 'Kairos crea producto y planes en tu catálogo Sandbox automáticamente',
      rc_ios_label: 'Clave pública RevenueCat iOS (App Store)',
      rc_ios_hint: 'Conectada al Bundle ID studio.kairos.app',
      rc_android_label: 'Clave pública RevenueCat Android (Google Play)',
      rc_android_hint: 'Cuenta de servicio Play Console en RevenueCat',
      rc_wh_label: 'Token Webhook + Secret REST API RevenueCat',
      rc_wh_hint: 'Sincroniza renovaciones y Apple Sandbox / Play Test',
      legal_urls_label: 'Enlaces públicos de Términos y Privacidad',
      legal_urls_hint: 'Obligatorios para aprobación en App Store',
      launch_url_label: 'URL pública de producción (PUBLIC_APP_URL)',
      launch_url_hint: 'Define tu dominio HTTPS real para enlaces de pago, OpenGraph y sitemap',
      launch_legal_label: 'Entidad legal y contacto fiscal (VITE_LEGAL_ENTITY_NAME / TAX_ID / EMAIL)',
      launch_legal_hint: 'Requerido antes del lanzamiento web para facturas y cumplimiento MoR',
      adsense_client_label: 'ID de editor Google AdSense (ca-pub-...)',
      adsense_client_hint: 'Habilita banners web reales para usuarios del plan gratuito',
      adsense_slots_label: 'Slots de anuncio AdSense (Banner y Nativo)',
      adsense_slots_hint: 'Se muestran en Panel y Nutrición; desaparecen al instante con Kairos Pro',
      admob_mobile_label: 'IDs de AdMob móvil (Android / iOS y Recompensado) [Opcional]',
      admob_mobile_hint: 'Usado al empaquetar las apps móviles nativas iOS / Android con Capacitor',
    },
    copied: 'Copiado',
    copyKey: 'Copiar clave',
    ready: 'Listo',
    auto: 'Auto',
    pending: 'Pendiente',
    copyUrl: 'Copiar URL',
    guideTitle: 'Guía de pagos y lanzamiento web (Paddle MoR, PayPal y Tiendas)',
    readyCountSuffix: 'listos',
    hide: 'Ocultar',
    openGuide: 'Abrir guía',
    secretsSafetyNote: 'Las claves secretas nunca se escriben ni se guardan en el navegador. Agrégalas únicamente en el panel Secrets de AI Studio o en el .env del servidor; usa las pestañas de abajo y el botón de prueba para validar que todo funciona.',
    providersTabAria: 'Proveedores de pago y anuncios',
    tabPaddle: 'Paddle (MoR Web)',
    tabStripe: 'Stripe (Opcional)',
    tabMobile: 'Móvil (Tiendas)',
    tabAds: 'Anuncios (Free)',
    paddleStepsTitle: 'Pasos para configurar Paddle Billing (Merchant of Record)',
    paddleSteps: [
      'Crea una cuenta en sandbox-vendors.paddle.com (para pruebas) o vendors.paddle.com (producción) y genera una API Key en Developer Tools -> Authentication.',
      'Crea un Client-side Token (VITE_PADDLE_CLIENT_TOKEN) y agrega PADDLE_ENVIRONMENT=sandbox (o live) y PADDLE_API_KEY en AI Studio Secrets. Kairos creará producto y precios SaaS automáticamente si no indicas Price IDs.',
      'En Developer Tools -> Notifications -> New Destination pega la URL del Webhook de abajo, selecciona subscription.* y transaction.* / adjustment.*, y guarda el Secret en PADDLE_WEBHOOK_SECRET.',
      'Activa tu dominio en Checkout -> Request Domain Approval (o localhost/staging en Sandbox) para habilitar Apple Pay, Google Pay y cálculo automático de impuestos globales.',
    ],
    paddleWebhookUrlLabel: 'URL del Webhook de Paddle',
    stripeStepsTitle: 'Pasos para configurar Stripe en Modo Pruebas',
    stripeSteps: [
      'Entra a dashboard.stripe.com, activa "Test mode" arriba a la derecha y ve a Developers -> API keys para copiar tu Secret key (sk_test_...).',
      'Pega STRIPE_SECRET_KEY y VITE_STRIPE_PUBLISHABLE_KEY (pk_test_...) en AI Studio Secrets. Kairos creará precios y registrará tu dominio HTTPS automáticamente para Apple Pay, Google Pay y Link en 1 toque.',
      'En Developers -> Webhooks -> Add endpoint pega la URL de abajo, selecciona checkout.session.completed, customer.subscription.* e invoice.paid / invoice.payment_failed, y guarda el Signing secret (whsec_...) en STRIPE_WEBHOOK_SECRET.',
      'Para Apple Pay en producción con dominio propio: en Stripe -> Settings -> Payment method domains verifica el dominio abajo (o pega el archivo de verificación en STRIPE_APPLE_PAY_DOMAIN_FILE).',
    ],
    stripeWebhookUrlLabel: 'URL del Webhook de Stripe',
    stripeDomainLabel: 'Dominio HTTPS para Apple Pay / Google Pay',
    paypalStepsTitle: 'Pasos para configurar PayPal Sandbox',
    paypalSteps: [
      'Ve a developer.paypal.com/dashboard -> Apps & Credentials, selecciona la pestaña Sandbox y haz clic en Create App (tipo Merchant) para obtener Client ID y Secret.',
      'En AI Studio Secrets agrega PAYPAL_MODE=sandbox, PAYPAL_CLIENT_ID y PAYPAL_CLIENT_SECRET. Los planes Mensual ($15) y Anual ($79.99 · 7 días gratis) se crean automáticamente en Sandbox.',
      'Dentro de tu App Sandbox en PayPal haz clic en Add Webhook, pega la URL de abajo y marca BILLING.SUBSCRIPTION.ACTIVATED, BILLING.SUBSCRIPTION.UPDATED, BILLING.SUBSCRIPTION.CANCELLED, BILLING.SUBSCRIPTION.EXPIRED, BILLING.SUBSCRIPTION.SUSPENDED y PAYMENT.SALE.COMPLETED. Copia el Webhook ID en PAYPAL_WEBHOOK_ID.',
      'Para probar el botón PayPal usa una cuenta compradora Sandbox (Personal) de Testing Tools -> Sandbox Accounts en developer.paypal.com.',
    ],
    paypalWebhookUrlLabel: 'URL del Webhook de PayPal',
    rcWebhookUrlLabel: 'URL del Webhook de RevenueCat',
    launchReadinessTitle: 'Preparación de Dominio y Cumplimiento Web',
    adsSectionTitle: 'Monetización con anuncios para cuentas gratuitas',
    adsSectionBody: 'Los anuncios aparecen únicamente para usuarios gratuitos (planTier !== "pro"). Mientras no agregues un ID de AdSense, Kairos muestra tarjetas patrocinadas con recompensa de +15 XP (máx. 3/día) y botón de actualización sin anuncios.',
    verifyTitle: 'Probar conexión en el servidor (Paddle, PayPal y Stripe)',
    verifySubtitle: 'Verifica en tiempo real si el servidor detecta tus credenciales de Paddle, PayPal y Stripe y si responden correctamente.',
    testing: 'Probando...',
    testConnectionsBtn: 'Probar conexiones de pago',
    connectedStatus: 'Conectado',
    authFailedStatus: 'Error de clave',
    notConfiguredStatus: 'Sin configurar',
  },
  legal: {
    disclaimerAria: 'Aviso informativo de salud y finanzas',
    disclaimerText: 'Esta herramienta es solo informativa y no sustituye el consejo profesional certificado.',
    consentPrefix: 'He leído y acepto los',
    consentTerms: 'Términos y Condiciones',
    consentAnd: 'y la',
    consentPrivacy: 'Política de Privacidad',
    legalLinksAria: 'Enlaces legales',
    termsAndConditions: 'Términos y Condiciones',
    privacyPolicy: 'Política de Privacidad',
    reportContentDmca: 'Reportar contenido / DMCA',
    reportModalAria: 'Reportar contenido o DMCA',
    reportModalTitle: 'Reportar contenido / DMCA / Contacto',
    reportAcceptTermsError: 'Debes aceptar los Términos y Condiciones y la Política de Privacidad para enviar el formulario.',
    reportMinDetailsError: 'Describe el motivo del reporte o consulta con al menos 10 caracteres.',
    reportSubmitError: 'No se pudo enviar el reporte en este momento.',
    reportRecordedTitle: 'Solicitud registrada correctamente',
    reportRecordedDesc: 'Referencia #{id}. Nuestro equipo revisará el contenido reportado o solicitud DMCA conforme a los Términos y Condiciones.',
    reportTypeLabel: 'Tipo de reporte o solicitud',
    reportTypeUgc: 'Reportar contenido de usuario (UGC)',
    reportTypeDmca: 'Reclamo de propiedad intelectual / DMCA',
    reportTypeContact: 'Contacto general / Derechos de privacidad',
    reportRefLabel: 'Elemento o referencia (opcional)',
    reportRefPlaceholder: 'Ej. Receta personalizada, usuario o URL',
    reportEmailLabel: 'Correo de contacto',
    reportDetailsLabel: 'Detalles de la notificación',
    reportDetailsPlaceholder: 'Explica el contenido reportado, base del reclamo DMCA o consulta...',
    cancel: 'Cancelar',
    submitting: 'Enviando...',
    submitReport: 'Enviar reporte',
    close: 'Cerrar',
    backToApp: 'Volver a la aplicación',
    termsPageTitle: 'Términos y Condiciones de Uso',
    privacyPageTitle: 'Política de Privacidad y Protección de Datos',
    operatorLabel: 'Titular:',
    taxIdLabel: 'Identificación fiscal:',
    lastUpdatedLabel: 'Última actualización:',
    termsSections: [
      {
        heading: '1. Identificación del Titular y Aceptación',
        paragraphs: [
          'El presente documento regula el acceso y uso de {appName}, operado por {entityName}, con identificación fiscal {taxId}, domicilio en {physicalAddress} y correo de contacto {contactEmail}. Al crear una cuenta, marcar la casilla de aceptación o utilizar la plataforma, el usuario acepta quedar vinculado por estos Términos y Condiciones.',
        ],
      },
      {
        heading: '2. Uso Aceptable de la Plataforma',
        paragraphs: [
          'El usuario se compromete a utilizar {appName} exclusivamente para fines personales o internos lícitos. Queda estrictamente prohibido: (a) realizar ingeniería inversa, scraping automatizado o eludir controles de autenticación; (b) cargar contenido ilegal, difamatorio, fraudulento o que infrinja derechos de terceros; (c) manipular sistemas de referidos, comisiones de afiliados o cuotas técnicas.',
        ],
      },
      {
        heading: '3. Descargo Informativo de Salud y Finanzas',
        paragraphs: [
          'Esta herramienta es solo informativa y no sustituye el consejo profesional certificado. Las métricas nutricionales, presupuestos calóricos, entrenamientos, simuladores de ahorro, cálculos de libertad financiera y registros de bienestar tienen carácter estrictamente educativo y de autoseguimiento. No constituyen diagnóstico médico, prescripción clínica ni asesoría financiera o fiscal regulada. Consulta siempre con un médico, nutricionista o asesor financiero certificado antes de tomar decisiones relevantes.',
        ],
      },
      {
        heading: '4. Descargo de Responsabilidad sobre Resultados Generados por IA',
        paragraphs: [
          'Algunas funciones opcionales (como el análisis fotográfico de comidas, estimación de macronutrientes o asistentes conversacionales) utilizan modelos de inteligencia artificial. Los resultados generados por IA son aproximaciones probabilísticas que pueden contener errores, omisiones o desviaciones respecto al peso, ingredientes reales, alérgenos o valores nutricionales exactos. El usuario es responsable de revisar y validar cualquier dato generado por IA antes de registrarlo o actuar sobre él.',
        ],
      },
      {
        heading: '5. Contenido Generado por Usuarios (UGC) y Política DMCA',
        paragraphs: [
          'Los alimentos personalizados, recetas, fotografías, notas o nombres de usuario ingresados por el usuario constituyen Contenido Generado por el Usuario (UGC). El usuario declara poseer los derechos necesarios sobre dicho material y asume plena y exclusiva responsabilidad legal, civil o penal derivada del contenido que sube o comparte, liberando e indemnizando a {entityName} frente a reclamaciones de terceros.',
          'Respetamos los derechos de propiedad intelectual y atendemos solicitudes válidas de retirada (DMCA / infracción de derechos de autor). Si detectas contenido inapropiado o protegido sin autorización, puedes reportarlo de inmediato aquí:',
        ],
        hasReportBtn: true,
      },
      {
        heading: '6. Propiedad Intelectual',
        paragraphs: [
          'El código fuente, diseño visual, arquitectura de datos, ilustraciones originales y marcas asociadas a {appName} pertenecen a {entityName} o se utilizan bajo licencias libres de regalías y comerciales válidas. No se concede licencia alguna más allá del uso personal conforme a estos Términos.',
        ],
      },
      {
        heading: '7. Suscripciones, Facturación, Cancelaciones y Reembolsos',
        paragraphs: [
          '{appName} ofrece una versión gratuita con anuncios y planes Pro de pago transparente: {monthlyPrice} USD/mes (facturación mensual recurrente) o {annualPrice} USD/año (facturación anual recurrente, con {trialDays} días de prueba gratuita cuando aplique a nuevas suscripciones elegibles). Antes de confirmar cualquier pago, se muestra el importe exacto y la frecuencia de cobro.',
          'Merchant of Record y facturación web: los pagos web procesados mediante Paddle.com Market Ltd ("Paddle") operan bajo el modelo Merchant of Record. Paddle actúa como revendedor autorizado, calcula y recauda automáticamente los impuestos o IVA locales aplicables, emite facturas fiscales y gestiona el soporte de cobro junto con los términos de comprador de Paddle. También puede habilitarse PayPal o tiendas móviles (Apple App Store / Google Play).',
          'Cómo cancelar: puedes cancelar la renovación automática en cualquier momento sin penalización desde Ajustes > Suscripción (portal de Paddle o PayPal) o directamente desde la gestión de suscripciones de Apple App Store / Google Play. La cancelación detiene futuros cobros y mantiene acceso Pro hasta finalizar el ciclo ya abonado.',
          'Reembolsos: para compras web procesadas por Paddle o PayPal dentro de los primeros 7 días sin uso intensivo o por cargos duplicados verificables, puedes solicitar reembolso escribiendo a {contactEmail} o mediante el recibo de Paddle; las compras realizadas en Apple App Store o Google Play se rigen por las políticas de cada tienda.',
        ],
      },
      {
        heading: '8. Limitación de Responsabilidad',
        paragraphs: [
          'En la máxima medida permitida por la ley aplicable, la plataforma se proporciona «tal cual» y «según disponibilidad». {entityName} no será responsable por daños indirectos, pérdida de beneficios, pérdida de datos causada por el usuario o decisiones de salud o inversión adoptadas a partir de los registros de la app. La responsabilidad total acumulada, si existiera, se limitará al importe efectivamente pagado por el usuario durante los últimos doce (12) meses.',
        ],
      },
      {
        heading: '9. Resolución de Disputas y Jurisdicción',
        paragraphs: [
          'Ante cualquier controversia, las partes procurarán primero una solución amistosa escribiendo a {contactEmail} durante un plazo de treinta (30) días calendario. De no alcanzarse acuerdo, estos Términos se regirán por las leyes de {jurisdictionCountry} y serán competentes los tribunales ordinarios de dicha jurisdicción, salvo normas imperativas de protección al consumidor aplicables al domicilio del usuario.',
        ],
      },
    ],
    privacySections: [
      {
        heading: '1. Responsable del Tratamiento',
        paragraphs: [
          'El responsable del tratamiento de los datos personales recogidos a través de {appName} es {entityName} (Identificación fiscal: {taxId}), ubicado en {physicalAddress}. Contacto directo de privacidad: {contactEmail}.',
        ],
      },
      {
        heading: '2. Datos que Recopilamos y Base Legal',
        bullets: [
          {
            lead: 'Datos de cuenta e identificación:',
            body: 'nombre, correo electrónico e identificador técnico de Firebase Authentication, tratados para ejecutar el contrato de servicio.',
          },
          {
            lead: 'Datos de seguimiento personal (salud, nutrición y finanzas):',
            body: 'alimentos, entrenamientos, hábitos, registros de sueño, diario reflexivo, ingresos, gastos y metas cargados voluntariamente bajo consentimiento explícito.',
          },
          {
            lead: 'Pagos y afiliados:',
            body: 'referencias de suscripción de Paddle (Merchant of Record), PayPal, Stripe o tiendas móviles (sin almacenar números completos de tarjeta en nuestros servidores) y método de pago declarado por afiliados para liquidar comisiones.',
          },
          {
            lead: 'Publicidad en versión gratuita:',
            body: 'Google AdSense en espacios patrocinados para usuarios sin suscripción Pro.',
          },
        ],
      },
      {
        heading: '3. Cumplimiento GDPR, CCPA y Ley 81 de 2019 (Panamá)',
        paragraphs: [
          'Tratamos tus datos bajo principios de licitud, lealtad, finalidad, proporcionalidad, veracidad, seguridad y confidencialidad conforme al Reglamento General de Protección de Datos (GDPR), la California Consumer Privacy Act (CCPA/CPRA) y la Ley 81 de 26 de marzo de 2019 sobre Protección de Datos Personales de la República de Panamá (derechos ARCO). No vendemos tus datos personales a terceros.',
        ],
      },
      {
        heading: '4. Seguridad de la Información y Encargados',
        paragraphs: [
          'Todas las comunicaciones viajan cifradas (HTTPS/TLS), los tokens se verifican en el servidor y las tablas de base de datos aplican aislamiento estricto por usuario autenticado. Utilizamos infraestructura de autenticación (Firebase), base de datos administrada, procesamiento de pagos (Paddle como Merchant of Record, PayPal y tiendas móviles) y procesamiento puntual de imágenes/texto mediante IA solo cuando el usuario solicita dichas funciones.',
        ],
      },
      {
        heading: '5. Tus Derechos y Derecho al Olvido (Eliminación Total)',
        paragraphs: [
          'Puedes ejercer tus derechos de acceso, rectificación, cancelación, oposición y portabilidad (exportando tus registros en JSON/CSV desde Ajustes o escribiendo a {contactEmail}).',
          'Adicionalmente, la plataforma dispone del botón directo "Eliminar mi cuenta y todos mis datos" en Ajustes > Datos, Exportación y Respaldo, el cual borra de manera permanente tu perfil, historial físico, mental y financiero, registros asociados y datos locales.',
        ],
      },
    ],
  },
};

const en: MonetizationLegalTranslations = {
  ads: {
    ariaPlacement: 'Sponsored placement for free tier',
    sponsored: 'Sponsored',
    freeTierSupported: 'Ad-supported Free Tier',
    removeAdsPro: 'Remove ads · Pro',
    boostBannerTitle: 'Boost your XP with a quick sponsor break or go ad-free with Pro',
    boostBannerDesc: 'Kairos Pro removes all ads, unlocks +25% XP boost, and enables unlimited AI meal scans.',
    watchAdBtn: 'Watch Ad (+{xp} XP · {remaining}/{limit})',
    tryProBtn: 'Go Ad-Free',
    dailyRewardsLeft: 'Daily sponsor XP available: {remaining}/{limit}',
    freeXpShort: 'Free +{xp} XP',
    xpEarnedLabel: '+{xp} XP Earned!',
    rewardsLeftSublabel: '{remaining} sponsor boosts left today · Go ad-free with Pro',
    claimError: 'Could not claim sponsor reward.',
    modalAria: 'Sponsored XP Break',
    modalTag: 'Sponsored · Free Boost',
    modalTitle: 'Earn +{xp} Bonus XP',
    close: 'Close',
    unlockingIn: 'Unlocking reward in {seconds}s',
    rewardReady: 'Reward ready to claim!',
    proAdFreeTitle: 'Kairos Pro — 100% Ad-Free & Automatic +25% XP',
    proAdFreeDesc: 'Unlock unlimited AI photo food scans, unlimited goals, extra streak shields, and zero ads across every screen.',
    startTrialBtn: 'Start 7-day free trial',
    cancel: 'Cancel',
    waitSeconds: 'Wait {seconds}s...',
    claimXpBtn: 'Claim +{xp} XP',
    interstitialAria: 'Brief sponsored break',
    interstitialTag: 'Sponsored · Free Tier',
    interstitialTitle: 'Quick break before you continue',
    skipInSeconds: 'Continue in {seconds}s',
    continueBtn: 'Continue',
    aiScanModalTitle: 'Unlock 1 AI photo meal scan (+{xp} XP)',
    claimAiScanBtn: 'Unlock AI Scan + {xp} XP',
    aiScanUnlockedLabel: 'AI Photo Scan Unlocked!',
    aiScanUnlockedSublabel: '+{xp} XP added · {remaining} unlocks left today',
    watchAdUnlockScanBtn: 'Watch Ad: Unlock 1 AI Photo Scan ({remaining}/{limit})',
    freeAiScansLeftBadge: '{count} free',
    freeAiScanReadyBanner: 'You have {available} free AI photo scan ready today ({remaining} more unlockable via ad).',
  },
  billing: {
    noticeCanceled: 'Checkout canceled. You can upgrade to Kairos Performance Pro anytime.',
    welcomeTitle: 'Welcome to Kairos Pro!',
    expressVerifiedSub: 'Express payment verified · +25% XP active',
    noticeExpressActive: 'Kairos Performance Pro is now active via Express Checkout.',
    verifyStripeSubError: 'Could not verify your Stripe subscription automatically.',
    stripeGoalsSub: 'Unlimited goals, AI scan, and +25% XP active',
    noticeStripeActive: 'Kairos Performance Pro is now active via Stripe.',
    verifyStripeSessionError: 'Could not verify the checkout session automatically.',
    paypalVerifiedSub: 'PayPal subscription verified · +25% XP active',
    noticePaypalActive: 'Kairos Performance Pro is now active via PayPal.',
    verifyPaypalError: 'Could not verify your PayPal subscription automatically.',
    trialActivatedLabel: '7-Day Pro Trial Activated',
    trialActivatedSub: 'All Pro tools & +25% XP unlocked',
    noticeTrialActive: 'Your 7-day Kairos Performance Pro free trial is now active.',
    trialStartError: 'Unable to start the free trial.',
    nativeConfigError: 'Configure RevenueCat store keys and App Store / Google Play products to complete native in-app purchases.',
    noticeProActive: 'Kairos Performance Pro subscription activated.',
    stripeCheckoutError: 'Unable to start Stripe checkout.',
    oneTapVerifiedSub: 'One-tap payment verified · +25% XP active',
    noticeProNowActive: 'Kairos Performance Pro is now active.',
    stripeConfirmError: 'Unable to confirm your Stripe subscription.',
    paypalStartError: 'Unable to start PayPal checkout.',
    noticePaypalCanceled: 'Your PayPal subscription has been canceled.',
    paypalCancelError: 'Unable to cancel PayPal subscription.',
    portalOpenError: 'Unable to open billing portal.',
    noticeRestored: 'Purchases restored successfully.',
    noticeNoActiveStore: 'No active store subscription was found for this account.',
    restoreError: 'Failed to restore store purchases.',
    paypalConnecting: 'Connecting to PayPal...',
    payWithPaypal: '· Pay with PayPal · {price}',
    paypalSandboxHint: 'PayPal Sandbox mode active · Secure USD subscription',
    paypalLiveHint: 'Secured via PayPal · Cancel anytime',
    paypalMissingSecretsHint: 'Requires PAYPAL_CLIENT_ID and PAYPAL_CLIENT_SECRET in Secrets',
    paddleVerifiedSub: 'Paddle subscription verified · +25% XP active',
    noticePaddleActive: 'Kairos Performance Pro is now active via Paddle.',
    verifyPaddleError: 'Could not verify your Paddle subscription automatically.',
    paddleCheckoutError: 'Unable to open secure Paddle checkout.',
    paddleConnecting: 'Opening secure checkout...',
    payWithPaddle: 'Subscribe with Card / Pay · {price}',
    paddleSandboxHint: 'Paddle Sandbox mode active · Taxes & invoices handled by Paddle (MoR)',
    paddleLiveHint: 'Secured by Paddle (Merchant of Record) · Card, Apple Pay & Google Pay',
    paddleMissingTokenHint: 'Add PADDLE_API_KEY and VITE_PADDLE_CLIENT_TOKEN in Secrets to enable overlay checkout.',
    cardPaddleTab: 'Card · Apple/Google Pay',
    promoEnabledPaddle: 'Promo discount enabled via Paddle',
    expressAcceptTermsFirst: 'Please accept the Terms and Conditions and Privacy Policy first.',
    expressValidateError: 'Unable to validate your digital wallet.',
    expressConfirmError: 'Express payment confirmation failed.',
    expressProcessError: 'Failed to process express wallet checkout.',
    expressOneTap: 'One-tap express checkout',
    expressLoadError: 'Unable to load Express Checkout.',
    expressOrCard: 'or subscribe with card via Stripe',
    expressMissingPk: 'Add VITE_STRIPE_PUBLISHABLE_KEY (pk_test_...) in Secrets to enable one-tap Apple Pay & Google Pay directly inside this modal.',
    paywallReasons: {
      ai_coach: {
        title: 'Unlock Quick Log & AI Coach',
        subtitle: 'Log meals, expenses, workouts, and tasks in natural language with instant AI readiness coaching.',
      },
      quick_log: {
        title: 'Unlock 2-Tap Quick Log',
        subtitle: 'The free plan includes standard logging in each pillar. Upgrade to Pro for instant 2-tap quick logging from anywhere.',
      },
      ai_photo_scan: {
        title: 'Unlock AI Meal Photo Scanning',
        subtitle: 'Snap any plate to log estimated calories, protein, carbs, and fats in seconds.',
      },
      unlimited_goals: {
        title: 'Unlimited Active Goals Across Pillars',
        subtitle: 'Free includes 1 active goal per pillar. Upgrade to Pro to run multiple active goals in parallel.',
      },
      limits: {
        title: 'Unlock Unlimited Habits, Foods & Recipes',
        subtitle: 'You reached the free plan limit (5 habits, 5 custom foods, and 3 custom recipes). Upgrade to Pro for unlimited creation.',
      },
      analytics: {
        title: 'FI Simulator, Scenarios & Pro Analytics',
        subtitle: 'Unlock Financial Independence projections, 3-scenario stress tests, and executive runway metrics.',
      },
      pro_boost: {
        title: '+25% XP Boost & Pro Streak Shields',
        subtitle: 'Level up 25% faster across every log and expand your weekly streak reserve up to 5 freeze shields.',
      },
      general: {
        title: 'Upgrade to Kairos Performance Pro',
        subtitle: 'One affordable membership across Web, Apple App Store, and Google Play.',
      },
    },
    requireTermsToSubscribe: 'You must accept the Terms and Conditions and Privacy Policy before subscribing.',
    annualPlan: 'Annual Plan',
    savePct: 'Save {pct}%',
    perYear: '/ year',
    annualSubnote: '{price}/mo · 7-day free trial',
    monthlyPlan: 'Monthly Plan',
    perMonth: '/ month',
    monthlySubnote: 'Billed monthly · Cancel anytime',
    appliedCreatorCode: 'Applied creator code:',
    promoEnabledStripe: 'Promo code enabled at checkout',
    setupNoticeTrialEligible: 'Start your 7-day free trial now with no card required. To enable web checkout, add Paddle (PADDLE_API_KEY + VITE_PADDLE_CLIENT_TOKEN) or PayPal credentials in Settings -> Setup Guide.',
    setupNoticeNativeMissing: 'RevenueCat public keys for iOS/Android are not configured yet. Once added, native StoreKit / Google Play checkout opens here.',
    setupNoticeTrialUsed: 'Your 7-day free trial has been used. Configure Paddle or PayPal credentials in Settings -> Setup Guide to complete USD checkout.',
    billingSummaryTitle: 'Billing & Cancellation Summary',
    billingSummaryAnnual: 'Recurring subscription of {price} USD billed annually. Applicable local taxes calculated at checkout. Auto-renews until canceled.',
    billingSummaryAnnualWithTrial: 'Recurring subscription of {price} USD billed annually after a {days}-day free trial. Auto-renews until canceled.',
    billingSummaryMonthly: 'Recurring subscription of {price} USD billed monthly. Auto-renews each month until canceled.',
    billingCancelHow: 'How to cancel: anytime without penalty from Settings > Subscription (Paddle or PayPal portal) or Apple App Store / Google Play settings.',
    activatingTrial: 'Activating trial...',
    startFreeTrial7d: 'Start 7-day free trial',
    connecting: 'Connecting...',
    continuePrice: 'Continue · {price}',
    webPaymentMethodAria: 'Web payment method',
    cardStripeTab: 'Card / Stripe',
    connectingStripe: 'Connecting to Stripe...',
    payWithStripe: 'Subscribe with Stripe · {price}',
    orTry7dNoCard: 'Or try 7 days free with no card',
    restorePurchases: 'Restore Purchases',
    securityFooterIos: 'Secured via Apple App Store · Auto-renewing subscription',
    securityFooterAndroid: 'Secured via Google Play · Cancel anytime',
    securityFooterWeb: 'Paddle (Merchant of Record: Card, Apple Pay, Google Pay) or PayPal · USD · Cancel anytime',
    termsShort: 'Terms',
    privacyShort: 'Privacy',
    planComparison: {
      quick_log_coach: {
        label: 'Quick Log & AI Coach',
        freeValue: '2-tap Quick Log & 1-tap Repeat',
        proValue: 'AI Multi-Pillar Check-In Coach',
      },
      goals: {
        label: 'Active goals across pillars',
        freeValue: '1 per pillar',
        proValue: 'Unlimited',
      },
      habits_library: {
        label: 'Custom habits, foods & recipes',
        freeValue: '5 habits · 5 foods · 3 recipes',
        proValue: 'Unlimited',
      },
      meal_scan: {
        label: 'AI meal photo scan',
        freeValue: 'Barcode + 2 ad-unlocked photos/day',
        proValue: 'Unlimited AI photo scans',
      },
      analytics: {
        label: 'FI simulator & scenario analytics',
        freeValue: 'Base compound calculator',
        proValue: 'FI Simulator & 3 scenarios',
      },
      insights: {
        label: 'Executive runway & macro pace insights',
        freeValue: 'Standard summary',
        proValue: 'Runway, adherence & Pro insights',
      },
      gamification_boost: {
        label: 'XP multiplier & streak shields',
        freeValue: '1x XP · up to 3 extra shields',
        proValue: '+25% XP boost · 5 extra shields',
      },
    },
  },
  emailVerification: {
    title: 'Verify your email address to unlock this feature',
    description: 'For account security and fraud prevention, please confirm the verification link sent to your email before managing billing, affiliates, or social friends.',
    resendBtn: 'Resend email',
    sendingBtn: 'Sending...',
    refreshBtn: "I've verified · Refresh",
    checkingBtn: 'Checking...',
    sentSuccess: 'Verification email sent. Check your inbox or spam folder.',
    stillUnverified: 'Your email is still unverified. Click the link in your email and try again.',
    sendError: 'Unable to send the verification email right now.',
    verifiedSuccess: 'Email verified successfully!',
  },
  sandboxGuide: {
    connectionTestError: 'Unable to test server billing connections.',
    liveMode: 'Live Mode',
    testMode: 'Sandbox / Test Mode',
    sandboxMode: 'Sandbox',
    unconfigured: 'Not configured',
    rows: {
      paddle_api_label: 'Paddle Billing API Key (Server Secret)',
      paddle_api_hint: 'Paddle Dashboard -> Developer Tools -> Authentication -> API Keys',
      paddle_token_label: 'Paddle.js Client-Side Token (Overlay Checkout)',
      paddle_token_hint: 'Client token (test_... or live_...) to open overlay checkout inside the app',
      paddle_wh_label: 'Paddle Webhook Secret (pdl_ntfset_...)',
      paddle_wh_hint: 'Generated when adding /api/webhooks/paddle in Notifications -> Destinations',
      paddle_prices_label: 'Paddle Monthly ($15) & Annual ($79.99) Price IDs [Optional]',
      paddle_prices_hint: 'Auto-created as a SaaS product & recurring prices when PADDLE_API_KEY is set',
      stripe_sk_label: 'Stripe Secret Key (sk_test_...)',
      stripe_sk_hint: 'Stripe Dashboard -> Developers -> API keys (Test mode ON)',
      stripe_pk_label: 'Stripe Publishable Key for Apple Pay / Google Pay (pk_test_...)',
      stripe_pk_hint: 'Enables 1-tap Apple Pay, Google Pay, and Link inside the paywall',
      stripe_wh_label: 'Stripe Webhook Signing Secret (whsec_...)',
      stripe_wh_hint: 'Generated when adding your /api/webhooks/stripe endpoint in Stripe',
      stripe_prices_label: 'Monthly ($15) & Annual ($79.99) Price IDs [Optional]',
      stripe_prices_hint: 'Auto-created automatically via lookup_key when STRIPE_SECRET_KEY is set',
      pp_mode_label: 'PayPal Environment Mode (sandbox or live)',
      pp_mode_hint: 'Use sandbox for testing; switch to live when launching production',
      pp_client_label: 'PayPal Sandbox Client ID & Secret',
      pp_client_hint: 'PayPal Developer -> Apps & Credentials -> Sandbox -> Create App',
      pp_wh_label: 'PayPal Webhook ID',
      pp_wh_hint: 'Generated after registering /api/webhooks/paypal on your PayPal App',
      pp_plans_label: 'PayPal Monthly & Annual Plan IDs [Optional]',
      pp_plans_hint: 'Kairos auto-provisions the product and plans in your Sandbox catalog',
      rc_ios_label: 'RevenueCat Public iOS SDK Key',
      rc_ios_hint: 'Linked to bundle studio.kairos.app',
      rc_android_label: 'RevenueCat Public Android SDK Key',
      rc_android_hint: 'Linked to Play Console service account',
      rc_wh_label: 'RevenueCat Webhook Auth & REST Secret',
      rc_wh_hint: 'Verifies Apple Sandbox & Play renewals',
      legal_urls_label: 'Public Terms & Privacy URLs',
      legal_urls_hint: 'Required by App Store Review',
      launch_url_label: 'Production Public URL (PUBLIC_APP_URL)',
      launch_url_hint: 'Sets your canonical HTTPS domain for checkout redirects, OpenGraph & sitemap',
      launch_legal_label: 'Legal Entity & Tax Contact (VITE_LEGAL_ENTITY_NAME / TAX_ID / EMAIL)',
      launch_legal_hint: 'Required before public web launch for invoices and MoR compliance',
      adsense_client_label: 'Google AdSense Publisher Client ID (ca-pub-...)',
      adsense_client_hint: 'Enables live web ad units exclusively for non-Pro accounts',
      adsense_slots_label: 'AdSense Ad Unit Slot IDs (Banner & Native)',
      adsense_slots_hint: 'Shown on Dashboard & Nutrition; hidden automatically for Pro members',
      admob_mobile_label: 'Mobile AdMob IDs (Android / iOS Banner & Rewarded) [Optional]',
      admob_mobile_hint: 'Used when packaging native iOS & Android builds with Capacitor',
    },
    copied: 'Copied',
    copyKey: 'Copy key',
    ready: 'Ready',
    auto: 'Auto',
    pending: 'Pending',
    copyUrl: 'Copy URL',
    guideTitle: 'Web Launch & Payment Setup Guide (Paddle MoR, PayPal & Stores)',
    readyCountSuffix: 'ready',
    hide: 'Hide',
    openGuide: 'Open guide',
    secretsSafetyNote: 'Secret keys are never entered or stored in the browser. Add them only in the AI Studio Secrets panel (or server .env); follow the tabs below and run the connection test to verify live readiness.',
    providersTabAria: 'Billing and ad providers',
    tabPaddle: 'Paddle (Web MoR)',
    tabStripe: 'Stripe (Optional)',
    tabMobile: 'Mobile Stores',
    tabAds: 'Ads (Free Tier)',
    paddleStepsTitle: 'Steps to set up Paddle Billing (Merchant of Record)',
    paddleSteps: [
      'Sign in to sandbox-vendors.paddle.com (for testing) or vendors.paddle.com (production) and generate an API Key under Developer Tools -> Authentication.',
      'Create a Client-Side Token (VITE_PADDLE_CLIENT_TOKEN) and set PADDLE_ENVIRONMENT=sandbox (or live) plus PADDLE_API_KEY in AI Studio Secrets. Kairos auto-provisions your SaaS product & prices if Price IDs are omitted.',
      'In Developer Tools -> Notifications -> New Destination paste the Webhook URL below, subscribe to subscription.*, transaction.*, and adjustment.* events, and save the signing secret as PADDLE_WEBHOOK_SECRET.',
      'Approve your domain under Checkout -> Request Domain Approval (or Sandbox domains) to enable Apple Pay, Google Pay, and global VAT/tax calculation.',
    ],
    paddleWebhookUrlLabel: 'Paddle Webhook Endpoint URL',
    stripeStepsTitle: 'Steps to set up Stripe Test Mode',
    stripeSteps: [
      'Open dashboard.stripe.com, toggle "Test mode" ON at top-right, and copy your Secret key (sk_test_...) under Developers -> API keys.',
      'Add STRIPE_SECRET_KEY and VITE_STRIPE_PUBLISHABLE_KEY (pk_test_...) in AI Studio Secrets. Kairos auto-provisions prices and registers your HTTPS domain for 1-tap Apple Pay, Google Pay & Link.',
      'In Developers -> Webhooks -> Add endpoint paste the URL below, subscribe to checkout.session.completed, customer.subscription.*, invoice.paid, and invoice.payment_failed, then save the signing secret (whsec_...) as STRIPE_WEBHOOK_SECRET.',
      'For Apple Pay in Live mode on a custom domain: verify your domain in Stripe -> Settings -> Payment method domains (or set STRIPE_APPLE_PAY_DOMAIN_FILE if Stripe requests domain hosting).',
    ],
    stripeWebhookUrlLabel: 'Stripe Webhook Endpoint URL',
    stripeDomainLabel: 'HTTPS Domain for Apple Pay / Google Pay',
    paypalStepsTitle: 'Steps to set up PayPal Sandbox',
    paypalSteps: [
      'Open developer.paypal.com/dashboard -> Apps & Credentials, select the Sandbox tab, and click Create App (Merchant) to get your Client ID & Secret.',
      'In AI Studio Secrets set PAYPAL_MODE=sandbox, PAYPAL_CLIENT_ID, and PAYPAL_CLIENT_SECRET. Monthly ($15) and Annual ($79.99 · 7-day trial) plans are auto-created in Sandbox.',
      'Inside your PayPal Sandbox App click Add Webhook, paste the URL below, select BILLING.SUBSCRIPTION.ACTIVATED, BILLING.SUBSCRIPTION.UPDATED, BILLING.SUBSCRIPTION.CANCELLED, BILLING.SUBSCRIPTION.EXPIRED, BILLING.SUBSCRIPTION.SUSPENDED, and PAYMENT.SALE.COMPLETED, then save the Webhook ID as PAYPAL_WEBHOOK_ID.',
      'Test checkout using a Sandbox Personal (Buyer) account from Testing Tools -> Sandbox Accounts on developer.paypal.com.',
    ],
    paypalWebhookUrlLabel: 'PayPal Webhook Endpoint URL',
    rcWebhookUrlLabel: 'RevenueCat Webhook Endpoint URL',
    launchReadinessTitle: 'Domain & Legal Launch Readiness',
    adsSectionTitle: 'Non-Premium Ad Monetization (Google AdSense & AdMob)',
    adsSectionBody: 'Ads render strictly for free accounts (planTier !== "pro"). Until you add your Google AdSense publisher ID, Kairos renders clean sponsored breaks (+15 XP reward, max 3/day) with a direct Remove-Ads Pro CTA.',
    verifyTitle: 'Verify Server Payment Connections',
    verifySubtitle: 'Runs a safe server handshake against Paddle, PayPal OAuth, and Stripe to confirm your credentials work.',
    testing: 'Testing...',
    testConnectionsBtn: 'Test Payment Connections',
    connectedStatus: 'Connected',
    authFailedStatus: 'Auth failed',
    notConfiguredStatus: 'Not configured',
  },
  legal: {
    disclaimerAria: 'Health and financial informational disclaimer',
    disclaimerText: 'This tool is for informational purposes only and does not replace certified professional advice.',
    consentPrefix: 'I have read and accept the',
    consentTerms: 'Terms and Conditions',
    consentAnd: 'and the',
    consentPrivacy: 'Privacy Policy',
    legalLinksAria: 'Legal links',
    termsAndConditions: 'Terms & Conditions',
    privacyPolicy: 'Privacy Policy',
    reportContentDmca: 'Report content / DMCA',
    reportModalAria: 'Report Content or DMCA',
    reportModalTitle: 'Report Content / DMCA / Contact',
    reportAcceptTermsError: 'You must accept the Terms and Conditions and Privacy Policy before submitting.',
    reportMinDetailsError: 'Please describe the report or inquiry with at least 10 characters.',
    reportSubmitError: 'Unable to submit the report right now.',
    reportRecordedTitle: 'Report recorded successfully',
    reportRecordedDesc: 'Reference #{id}. Our team will review the reported item or DMCA notice in accordance with our Terms.',
    reportTypeLabel: 'Report or inquiry type',
    reportTypeUgc: 'Report user-generated content (UGC)',
    reportTypeDmca: 'Copyright / DMCA Takedown Notice',
    reportTypeContact: 'General Contact / Privacy Rights',
    reportRefLabel: 'Item or reference (optional)',
    reportRefPlaceholder: 'e.g. Custom recipe, username, or route',
    reportEmailLabel: 'Contact email',
    reportDetailsLabel: 'Details',
    reportDetailsPlaceholder: 'Describe the reported item, copyright ownership basis, or inquiry...',
    cancel: 'Cancel',
    submitting: 'Submitting...',
    submitReport: 'Submit report',
    close: 'Close',
    backToApp: 'Back to application',
    termsPageTitle: 'Terms and Conditions',
    privacyPageTitle: 'Privacy Policy',
    operatorLabel: 'Operator:',
    taxIdLabel: 'Tax ID:',
    lastUpdatedLabel: 'Last updated:',
    termsSections: [
      {
        heading: '1. Operator Identification and Acceptance',
        paragraphs: [
          'This agreement governs access to and use of {appName}, operated by {entityName}, tax ID {taxId}, located at {physicalAddress}, contact email {contactEmail}. By creating an account, checking the acceptance box, or using the platform, you agree to be bound by these Terms and Conditions.',
        ],
      },
      {
        heading: '2. Acceptable Use',
        paragraphs: [
          'You agree to use {appName} solely for lawful personal purposes. You may not: (a) reverse engineer, scrape, or bypass authentication controls; (b) upload unlawful, defamatory, fraudulent, or infringing content; or (c) abuse referral, affiliate commission, or rate-limit systems.',
        ],
      },
      {
        heading: '3. Health & Financial Informational Disclaimer',
        paragraphs: [
          'This tool is for informational purposes only and does not replace certified professional advice. Nutrition targets, calorie budgets, workouts, savings simulations, FI calculators, and wellness logs are strictly educational and self-tracking aids. Always consult a licensed physician, dietitian, or financial advisor before making health or investment decisions.',
        ],
      },
      {
        heading: '4. AI-Generated Output Disclaimer',
        paragraphs: [
          'Optional AI features (such as meal photo scanning, macro estimation, or coaching) use probabilistic models whose output may contain inaccuracies regarding weights, ingredients, allergens, or nutrition values. You are responsible for reviewing AI outputs before logging or acting on them.',
        ],
      },
      {
        heading: '5. User-Generated Content (UGC) & DMCA Policy',
        paragraphs: [
          'Custom foods, recipes, photos, notes, and usernames you create constitute User-Generated Content (UGC). You represent that you own or hold rights to such material and assume sole legal responsibility for content you upload or share, indemnifying {entityName} against third-party claims.',
          'We respect intellectual property rights and honor valid DMCA takedown requests. If you encounter infringing or inappropriate content, report it here:',
        ],
        hasReportBtn: true,
      },
      {
        heading: '6. Intellectual Property',
        paragraphs: [
          'Source code, design, data architecture, and trademarks associated with {appName} belong to {entityName} or are used under valid commercial licenses. No license is granted beyond personal use under these Terms.',
        ],
      },
      {
        heading: '7. Subscriptions, Billing, Cancellation & Refunds',
        paragraphs: [
          '{appName} offers an ad-supported Free tier and transparent Pro plans: {monthlyPrice} USD/month (recurring monthly) or {annualPrice} USD/year (recurring annual, with a {trialDays}-day free trial for eligible new subscriptions). Exact pricing and billing frequency are shown before purchase confirmation.',
          'Merchant of Record & Web Billing: Web checkouts processed via Paddle.com Market Ltd ("Paddle") operate under a Merchant of Record model. Paddle acts as our authorized reseller, automatically calculates and remits applicable sales tax or VAT, issues tax invoices, and handles checkout support subject to Paddle buyer terms. PayPal and mobile app stores (Apple App Store / Google Play) may also be offered.',
          'How to cancel: cancel auto-renewal anytime without penalty from Settings > Subscription (Paddle or PayPal portal) or via Apple App Store / Google Play subscription management. Access remains active until the end of the paid billing cycle.',
          'Refunds: web purchases processed through Paddle or PayPal within 7 days without heavy usage or verifiable duplicate charges may be requested via {contactEmail} or your Paddle order receipt; Apple App Store and Google Play purchases follow each store’s refund policies.',
        ],
      },
      {
        heading: '8. Limitation of Liability',
        paragraphs: [
          'To the maximum extent permitted by law, the platform is provided "as is" and "as available". {entityName} is not liable for indirect damages, lost profits, or decisions based on logs. Aggregate liability is capped at amounts paid by the user over the preceding twelve (12) months.',
        ],
      },
      {
        heading: '9. Dispute Resolution & Jurisdiction',
        paragraphs: [
          'Parties will seek friendly resolution by emailing {contactEmail} for 30 calendar days. Failing agreement, these Terms are governed by the laws of {jurisdictionCountry} and its courts, subject to mandatory consumer protection laws in your jurisdiction.',
        ],
      },
    ],
    privacySections: [
      {
        heading: '1. Data Controller',
        paragraphs: [
          'The data controller responsible for personal data processed via {appName} is {entityName} (Tax ID: {taxId}), located at {physicalAddress}. Privacy contact: {contactEmail}.',
        ],
      },
      {
        heading: '2. Data Collected & Legal Basis',
        bullets: [
          {
            lead: 'Account & identity data:',
            body: 'name, email address, and Firebase Authentication UID processed to perform the service contract.',
          },
          {
            lead: 'Personal tracking logs (health, nutrition & finance):',
            body: 'foods, workouts, habits, sleep logs, journal reflections, income, expenses, and goals entered voluntarily under explicit consent.',
          },
          {
            lead: 'Payments & affiliates:',
            body: 'Paddle (Merchant of Record), PayPal, Stripe, or app store subscription references (full card numbers are never stored on our servers) and affiliate payout preferences.',
          },
          {
            lead: 'Free-tier advertising:',
            body: 'Google AdSense sponsored placements shown only to non-Pro accounts.',
          },
        ],
      },
      {
        heading: '3. GDPR, CCPA & Law 81 of 2019 (Panama) Compliance',
        paragraphs: [
          'We process personal data under principles of lawfulness, fairness, purpose limitation, proportionality, accuracy, security, and confidentiality in compliance with GDPR, CCPA/CPRA, and Panama Law 81 of March 26, 2019 (ARCO rights). We never sell your personal data to third parties.',
        ],
      },
      {
        heading: '4. Security & Processors',
        paragraphs: [
          'All traffic uses HTTPS/TLS encryption, tokens are verified server-side, and database records enforce strict per-user isolation. We rely on Firebase Authentication, managed Postgres storage, Paddle (Merchant of Record) / PayPal payment processing, and on-demand AI processing only when invoked by you.',
        ],
      },
      {
        heading: '5. Your Rights & Right to Erasure',
        paragraphs: [
          'You may exercise access, rectification, erasure, objection, and portability rights by exporting your JSON/CSV records in Settings or writing to {contactEmail}.',
          'You can also permanently delete your entire profile, physical, mental, and financial history, and local caches immediately via "Delete my account and all my data" in Settings > Data Export, Backup & Cleanup.',
        ],
      },
    ],
  },
};

const pt: MonetizationLegalTranslations = {
  ads: {
    ariaPlacement: 'Espaço patrocinado para contas gratuitas',
    sponsored: 'Patrocinado',
    freeTierSupported: 'Plano gratuito com anúncios',
    removeAdsPro: 'Remover anúncios · Pro',
    boostBannerTitle: 'Ganhe XP extra com uma pausa patrocinada ou assine o Pro sem anúncios',
    boostBannerDesc: 'O Kairos Pro remove todos os anúncios, desbloqueia +25% XP e escaneamentos por IA ilimitados.',
    watchAdBtn: 'Ver anúncio (+{xp} XP · {remaining}/{limit})',
    tryProBtn: 'Ir para o Pro',
    dailyRewardsLeft: 'Recompensas disponíveis hoje: {remaining}/{limit}',
    freeXpShort: '+{xp} XP grátis',
    xpEarnedLabel: '+{xp} XP ganhos!',
    rewardsLeftSublabel: 'Restam {remaining} recompensas hoje · Remova anúncios com o Pro',
    claimError: 'Não foi possível resgatar a recompensa.',
    modalAria: 'Pausa patrocinada por XP',
    modalTag: 'Patrocinado · Impulso gratuito',
    modalTitle: 'Ganhe +{xp} XP de progresso',
    close: 'Fechar',
    unlockingIn: 'Liberando recompensa em {seconds}s',
    rewardReady: 'Recompensa pronta para resgatar!',
    proAdFreeTitle: 'Kairos Pro — 100% sem anúncios e +25% XP automático',
    proAdFreeDesc: 'Desbloqueie escaneamento de refeições por foto IA ilimitado, metas sem limite e zero anúncios em todas as telas.',
    startTrialBtn: 'Testar 7 dias grátis',
    cancel: 'Cancelar',
    waitSeconds: 'Aguarde {seconds}s...',
    claimXpBtn: 'Resgatar +{xp} XP',
    interstitialAria: 'Pausa patrocinada breve',
    interstitialTag: 'Patrocinado · Plano gratuito',
    interstitialTitle: 'Uma pausa rápida antes de continuar',
    skipInSeconds: 'Continuar em {seconds}s',
    continueBtn: 'Continuar',
    aiScanModalTitle: 'Desbloquear 1 escaneamento IA por foto (+{xp} XP)',
    claimAiScanBtn: 'Liberar Scan IA + {xp} XP',
    aiScanUnlockedLabel: 'Escaneamento IA liberado!',
    aiScanUnlockedSublabel: '+{xp} XP extras · Restam {remaining} liberações hoje',
    watchAdUnlockScanBtn: 'Ver anúncio: liberar 1 scan IA ({remaining}/{limit})',
    freeAiScansLeftBadge: '{count} grátis',
    freeAiScanReadyBanner: 'Você tem {available} scan IA por foto liberado hoje ({remaining} restante via anúncio).',
  },
  billing: {
    noticeCanceled: 'Pagamento cancelado. Você pode ativar o Kairos Performance Pro quando quiser.',
    welcomeTitle: 'Bem-vindo ao Kairos Pro!',
    expressVerifiedSub: 'Pagamento Express confirmado · +25% XP ativo',
    noticeExpressActive: 'Kairos Performance Pro ativado via Express Checkout.',
    verifyStripeSubError: 'Não foi possível verificar a assinatura Stripe automaticamente.',
    stripeGoalsSub: 'Metas ilimitadas, IA visual e +25% XP ativos',
    noticeStripeActive: 'Kairos Performance Pro ativado com sucesso via Stripe.',
    verifyStripeSessionError: 'Não foi possível verificar a sessão de pagamento automaticamente.',
    paypalVerifiedSub: 'Assinatura PayPal verificada · +25% XP ativo',
    noticePaypalActive: 'Kairos Performance Pro ativado com sucesso via PayPal.',
    verifyPaypalError: 'Não foi possível verificar sua assinatura PayPal automaticamente.',
    trialActivatedLabel: 'Teste Pro de 7 dias ativado',
    trialActivatedSub: 'Todas as ferramentas Pro e +25% XP liberados',
    noticeTrialActive: 'Seu teste gratuito de 7 dias do Kairos Performance Pro está ativo.',
    trialStartError: 'Não foi possível iniciar o teste gratuito.',
    nativeConfigError: 'Configure as chaves públicas do RevenueCat e produtos na App Store Connect / Google Play para compras nativas.',
    noticeProActive: 'Assinatura Kairos Performance Pro ativada.',
    stripeCheckoutError: 'Não foi possível iniciar o checkout com Stripe.',
    oneTapVerifiedSub: 'Pagamento em 1 toque confirmado · +25% XP ativo',
    noticeProNowActive: 'Kairos Performance Pro está ativo.',
    stripeConfirmError: 'Não foi possível confirmar sua assinatura Stripe.',
    paypalStartError: 'Não foi possível iniciar o pagamento com PayPal.',
    noticePaypalCanceled: 'Sua assinatura PayPal foi cancelada.',
    paypalCancelError: 'Não foi possível cancelar a assinatura PayPal.',
    portalOpenError: 'Não foi possível abrir o portal de cobrança.',
    noticeRestored: 'Compras restauradas com sucesso.',
    noticeNoActiveStore: 'Nenhuma assinatura ativa encontrada nesta loja.',
    restoreError: 'Erro ao restaurar compras.',
    paypalConnecting: 'Conectando ao PayPal...',
    payWithPaypal: '· Pagar com PayPal · {price}',
    paypalSandboxHint: 'Modo PayPal Sandbox ativo · Assinatura segura em USD',
    paypalLiveHint: 'Cobrança segura via PayPal · Cancele quando quiser',
    paypalMissingSecretsHint: 'Requer PAYPAL_CLIENT_ID e PAYPAL_CLIENT_SECRET em Secrets',
    paddleVerifiedSub: 'Assinatura Paddle verificada · +25% XP ativo',
    noticePaddleActive: 'Kairos Performance Pro ativado com sucesso via Paddle.',
    verifyPaddleError: 'Não foi possível verificar sua assinatura Paddle automaticamente.',
    paddleCheckoutError: 'Não foi possível abrir o checkout seguro da Paddle.',
    paddleConnecting: 'Abrindo pagamento seguro...',
    payWithPaddle: 'Assinar com Cartão / Pay · {price}',
    paddleSandboxHint: 'Modo Paddle Sandbox ativo · Impostos e notas gerenciados pela Paddle (MoR)',
    paddleLiveHint: 'Processado com segurança pela Paddle (Merchant of Record) · Cartão, Apple Pay e Google Pay',
    paddleMissingTokenHint: 'Adicione PADDLE_API_KEY e VITE_PADDLE_CLIENT_TOKEN em Secrets para ativar o checkout integrado.',
    cardPaddleTab: 'Cartão · Apple/Google Pay',
    promoEnabledPaddle: 'Cupom promocional habilitado via Paddle',
    expressAcceptTermsFirst: 'Aceite os Termos e Condições e a Política de Privacidade primeiro.',
    expressValidateError: 'Não foi possível validar sua carteira digital.',
    expressConfirmError: 'Falha ao confirmar o pagamento rápido.',
    expressProcessError: 'Erro ao processar pagamento com carteira digital.',
    expressOneTap: 'Pagamento rápido em 1 toque',
    expressLoadError: 'Não foi possível carregar o Express Checkout.',
    expressOrCard: 'ou pague com cartão via Stripe',
    expressMissingPk: 'Adicione VITE_STRIPE_PUBLISHABLE_KEY (pk_test_...) em Secrets para habilitar Apple Pay e Google Pay em 1 toque aqui.',
    paywallReasons: {
      ai_coach: {
        title: 'Desbloqueie Registro Rápido e Coach IA',
        subtitle: 'Registre refeições, gastos, treinos e tarefas em linguagem natural com análise inteligente imediata.',
      },
      quick_log: {
        title: 'Desbloqueie o Registro Rápido em 2 Toques',
        subtitle: 'O plano gratuito inclui registro manual. Passe para o Pro para registrar instantaneamente de qualquer tela.',
      },
      ai_photo_scan: {
        title: 'Desbloqueie Escaneamento de Refeições com IA',
        subtitle: 'Tire uma foto do prato para estimar calorias e macros automaticamente em segundos.',
      },
      unlimited_goals: {
        title: 'Metas Ativas Ilimitadas por Pilar',
        subtitle: 'O plano gratuito inclui 1 meta ativa por pilar. Passe para o Pro para acompanhar várias metas em paralelo.',
      },
      limits: {
        title: 'Hábitos, Alimentos e Receitas Ilimitados',
        subtitle: 'Você atingiu o limite gratuito (5 hábitos, 5 alimentos e 3 receitas). Assine o Pro para criar sem limites.',
      },
      analytics: {
        title: 'Simulador IF, Cenários e Análise Pro',
        subtitle: 'Desbloqueie projeções de independência financeira, 3 cenários e métricas avançadas.',
      },
      pro_boost: {
        title: 'Multiplicador +25% XP e Escudos Extras',
        subtitle: 'Suba de nível 25% mais rápido e amplie sua reserva semanal para até 5 escudos de ofensiva.',
      },
      general: {
        title: 'Atualize para o Kairos Performance Pro',
        subtitle: 'Uma assinatura unificada para Web, Apple App Store e Google Play.',
      },
    },
    requireTermsToSubscribe: 'Aceite os Termos e Condições e a Política de Privacidade antes de assinar.',
    annualPlan: 'Plano Anual',
    savePct: 'Economize {pct}%',
    perYear: '/ ano',
    annualSubnote: '{price}/mês · 7 dias grátis',
    monthlyPlan: 'Plano Mensal',
    perMonth: '/ mês',
    monthlySubnote: 'Cobrança mensal · Cancele quando quiser',
    appliedCreatorCode: 'Código de criador aplicado:',
    promoEnabledStripe: 'Cupom habilitado no checkout',
    setupNoticeTrialEligible: 'Inicie seus 7 dias grátis agora sem cartão. Para habilitar pagamentos web, adicione Paddle (PADDLE_API_KEY + VITE_PADDLE_CLIENT_TOKEN) ou PayPal em Ajustes -> Guia.',
    setupNoticeNativeMissing: 'Chaves públicas do RevenueCat para iOS/Android não configuradas. Ao configurar, o checkout nativo abrirá aqui.',
    setupNoticeTrialUsed: 'Seu teste gratuito de 7 dias já foi usado. Configure Paddle ou PayPal em Ajustes -> Guia para pagar em USD.',
    billingSummaryTitle: 'Resumo de cobrança e cancelamento',
    billingSummaryAnnual: 'Assinatura recorrente de {price} USD por ano. Impostos locais calculados no checkout. Renovação automática até o cancelamento.',
    billingSummaryAnnualWithTrial: 'Assinatura recorrente de {price} USD por ano após {days} dias grátis. Renovação automática até o cancelamento.',
    billingSummaryMonthly: 'Assinatura recorrente de {price} USD por mês. Renovação automática mensal até o cancelamento.',
    billingCancelHow: 'Como cancelar: sem multa a qualquer momento em Ajustes > Assinatura (portal Paddle/PayPal) ou nas configurações da Apple App Store / Google Play.',
    activatingTrial: 'Ativando teste...',
    startFreeTrial7d: 'Iniciar teste grátis de 7 dias',
    connecting: 'Conectando...',
    continuePrice: 'Continuar · {price}',
    webPaymentMethodAria: 'Método de pagamento web',
    cardStripeTab: 'Cartão / Stripe',
    connectingStripe: 'Conectando ao Stripe...',
    payWithStripe: 'Assinar com Stripe · {price}',
    orTry7dNoCard: 'Ou testar 7 dias grátis sem cartão',
    restorePurchases: 'Restaurar compras',
    securityFooterIos: 'Cobrança segura via Apple App Store · Renovação automática',
    securityFooterAndroid: 'Cobrança segura via Google Play · Cancele quando quiser',
    securityFooterWeb: 'Paddle (Merchant of Record: Cartão, Apple Pay, Google Pay) ou PayPal · USD · Cancele quando quiser',
    termsShort: 'Termos',
    privacyShort: 'Privacidade',
    planComparison: {
      quick_log_coach: {
        label: 'Registro Rápido e Coach IA',
        freeValue: 'Registro rápido 2-toques e repetir',
        proValue: 'Coach IA multi-pilar por linguagem',
      },
      goals: {
        label: 'Metas ativas por pilar',
        freeValue: '1 por pilar',
        proValue: 'Ilimitadas',
      },
      habits_library: {
        label: 'Hábitos, alimentos e receitas próprios',
        freeValue: '5 hábs · 5 alim. · 3 rec.',
        proValue: 'Ilimitados',
      },
      meal_scan: {
        label: 'Escaneamento de refeições por foto IA',
        freeValue: 'Código + 2 fotos/dia com anúncio',
        proValue: 'Fotos por IA ilimitadas',
      },
      analytics: {
        label: 'Simulador IF e análise de cenários',
        freeValue: 'Calculadora base',
        proValue: 'Simulador IF + 3 cenários',
      },
      insights: {
        label: 'Análise executiva e ritmo integral',
        freeValue: 'Resumo padrão',
        proValue: 'Runway, aderência e insights Pro',
      },
      gamification_boost: {
        label: 'Multiplicador XP e escudos de ofensiva',
        freeValue: '1x XP · até 3 escudos',
        proValue: '+25% XP · até 5 escudos',
      },
    },
  },
  emailVerification: {
    title: 'Verifique seu e-mail para liberar este recurso',
    description: 'Para proteção da conta e prevenção de fraudes, confirme o link enviado ao seu e-mail antes de gerenciar pagamentos, afiliados ou amigos.',
    resendBtn: 'Reenviar e-mail',
    sendingBtn: 'Enviando...',
    refreshBtn: 'Já verifiquei · Atualizar',
    checkingBtn: 'Verificando...',
    sentSuccess: 'E-mail de verificação enviado. Confira sua caixa de entrada ou spam.',
    stillUnverified: 'Seu e-mail ainda consta como não verificado. Abra o link enviado e tente novamente.',
    sendError: 'Não foi possível enviar o e-mail de verificação agora.',
    verifiedSuccess: 'E-mail verificado com sucesso!',
  },
  sandboxGuide: {
    ...en.sandboxGuide,
    copied: 'Copiado',
    copyKey: 'Copiar chave',
    ready: 'Pronto',
    auto: 'Auto',
    pending: 'Pendente',
    copyUrl: 'Copiar URL',
    guideTitle: 'Guia de lançamento e pagamentos (Paddle MoR, PayPal e Lojas)',
    readyCountSuffix: 'prontos',
    hide: 'Ocultar',
    openGuide: 'Abrir guia',
    tabPaddle: 'Paddle (Web MoR)',
    tabStripe: 'Stripe (Opcional)',
    tabMobile: 'Mobile (Lojas)',
    tabAds: 'Anúncios (Free)',
    launchReadinessTitle: 'Domínio e Conformidade Legal Web',
    testing: 'Testando...',
    testConnectionsBtn: 'Testar conexões de pagamento',
    connectedStatus: 'Conectado',
    authFailedStatus: 'Erro de chave',
    notConfiguredStatus: 'Não configurado',
  },
  legal: {
    disclaimerAria: 'Aviso informativo de saúde e finanças',
    disclaimerText: 'Esta ferramenta é apenas informativa e não substitui orientação profissional certificada.',
    consentPrefix: 'Li e aceito os',
    consentTerms: 'Termos e Condições',
    consentAnd: 'e a',
    consentPrivacy: 'Política de Privacidade',
    legalLinksAria: 'Links legais',
    termsAndConditions: 'Termos e Condições',
    privacyPolicy: 'Política de Privacidade',
    reportContentDmca: 'Denunciar conteúdo / DMCA',
    reportModalAria: 'Denunciar conteúdo ou DMCA',
    reportModalTitle: 'Denunciar conteúdo / DMCA / Contato',
    reportAcceptTermsError: 'Aceite os Termos e Condições e a Política de Privacidade antes de enviar.',
    reportMinDetailsError: 'Descreva o motivo com pelo menos 10 caracteres.',
    reportSubmitError: 'Não foi possível enviar a solicitação agora.',
    reportRecordedTitle: 'Solicitação registrada',
    reportRecordedDesc: 'Referência #{id}. Nossa equipe analisará o item reportado conforme os Termos.',
    reportTypeLabel: 'Tipo de solicitação',
    reportTypeUgc: 'Denunciar conteúdo de usuário (UGC)',
    reportTypeDmca: 'Aviso de direitos autorais / DMCA',
    reportTypeContact: 'Contato geral / Direitos de privacidade',
    reportRefLabel: 'Item ou referência (opcional)',
    reportRefPlaceholder: 'Ex.: Receita, usuário ou rota',
    reportEmailLabel: 'E-mail de contato',
    reportDetailsLabel: 'Detalhes',
    reportDetailsPlaceholder: 'Descreva o conteúdo reportado ou sua solicitação...',
    cancel: 'Cancelar',
    submitting: 'Enviando...',
    submitReport: 'Enviar',
    close: 'Fechar',
    backToApp: 'Voltar ao aplicativo',
    termsPageTitle: 'Termos e Condições de Uso',
    privacyPageTitle: 'Política de Privacidade',
    operatorLabel: 'Responsável:',
    taxIdLabel: 'Registro fiscal:',
    lastUpdatedLabel: 'Última atualização:',
    termsSections: [
      ...en.legal.termsSections.slice(0, 6),
      {
        heading: '7. Assinaturas, Cobrança, Cancelamento e Reembolsos',
        paragraphs: [
          'O {appName} oferece plano gratuito com anúncios e planos Pro transparentes: {monthlyPrice} USD/mês (recorrência mensal) ou {annualPrice} USD/ano (recorrência anual, com {trialDays} dias grátis para novas assinaturas elegíveis).',
          'Merchant of Record (MoR): pagamentos processados pela Paddle.com Market Ltd ("Paddle") operam sob o modelo Merchant of Record, com cálculo automático de impostos locais, emissão de faturas fiscais e suporte de cobrança sob os termos de comprador da Paddle. PayPal e lojas móveis também podem estar disponíveis.',
          'Cancelamento e reembolsos: cancele a qualquer momento em Ajustes > Assinatura (portal Paddle/PayPal) ou nas configurações da Apple App Store / Google Play. Compras web dentro de 7 dias sem uso intensivo ou cobranças duplicadas podem ser reembolsadas via {contactEmail} ou pelo recibo da Paddle.',
        ],
      },
      ...en.legal.termsSections.slice(7),
    ],
    privacySections: en.legal.privacySections,
  },
};

const fr: MonetizationLegalTranslations = {
  ads: {
    ariaPlacement: 'Emplacement sponsorisé pour l’offre gratuite',
    sponsored: 'Sponsorisé',
    freeTierSupported: 'Offre gratuite avec publicités',
    removeAdsPro: 'Supprimer les pubs · Pro',
    boostBannerTitle: 'Gagnez des XP avec une courte pause sponsorisée ou passez à Pro sans pub',
    boostBannerDesc: 'Kairos Pro supprime toutes les publicités, active +25% XP et les scans photo IA illimités.',
    watchAdBtn: 'Voir la pub (+{xp} XP · {remaining}/{limit})',
    tryProBtn: 'Passer à Pro',
    dailyRewardsLeft: 'Récompenses sponsorisées restantes : {remaining}/{limit}',
    freeXpShort: '+{xp} XP offerts',
    xpEarnedLabel: '+{xp} XP gagnés !',
    rewardsLeftSublabel: '{remaining} bonus restants aujourd’hui · Passez à Pro sans pub',
    claimError: 'Impossible de réclamer la récompense.',
    modalAria: 'Pause sponsorisée XP',
    modalTag: 'Sponsorisé · Bonus gratuit',
    modalTitle: 'Gagnez +{xp} XP bonus',
    close: 'Fermer',
    unlockingIn: 'Déblocage dans {seconds}s',
    rewardReady: 'Récompense prête à réclamer !',
    proAdFreeTitle: 'Kairos Pro — 100% sans pub & +25% XP automatique',
    proAdFreeDesc: 'Débloquez les scans repas IA illimités, les objectifs sans limite et zéro publicité partout.',
    startTrialBtn: 'Essai gratuit 7 jours',
    cancel: 'Annuler',
    waitSeconds: 'Patientez {seconds}s...',
    claimXpBtn: 'Réclamer +{xp} XP',
    interstitialAria: 'Courte pause sponsorisée',
    interstitialTag: 'Sponsorisé · Offre gratuite',
    interstitialTitle: 'Courte pause avant de continuer',
    skipInSeconds: 'Continuer dans {seconds}s',
    continueBtn: 'Continuer',
    aiScanModalTitle: 'Débloquer 1 scan photo IA (+{xp} XP)',
    claimAiScanBtn: 'Débloquer Scan IA + {xp} XP',
    aiScanUnlockedLabel: 'Scan photo IA débloqué !',
    aiScanUnlockedSublabel: '+{xp} XP ajoutés · {remaining} restants aujourd’hui',
    watchAdUnlockScanBtn: 'Voir pub : débloquer 1 scan IA ({remaining}/{limit})',
    freeAiScansLeftBadge: '{count} offert',
    freeAiScanReadyBanner: 'Vous avez {available} scan photo IA prêt aujourd’hui ({remaining} autre déblocable via pub).',
  },
  billing: {
    noticeCanceled: 'Paiement annulé. Vous pouvez passer à Kairos Performance Pro à tout moment.',
    welcomeTitle: 'Bienvenue dans Kairos Pro !',
    expressVerifiedSub: 'Paiement Express confirmé · +25% XP actif',
    noticeExpressActive: 'Kairos Performance Pro activé via Express Checkout.',
    verifyStripeSubError: 'Impossible de vérifier automatiquement votre abonnement Stripe.',
    stripeGoalsSub: 'Objectifs illimités, scan IA et +25% XP actifs',
    noticeStripeActive: 'Kairos Performance Pro activé via Stripe.',
    verifyStripeSessionError: 'Impossible de vérifier automatiquement la session de paiement.',
    paypalVerifiedSub: 'Abonnement PayPal vérifié · +25% XP actif',
    noticePaypalActive: 'Kairos Performance Pro activé via PayPal.',
    verifyPaypalError: 'Impossible de vérifier automatiquement votre abonnement PayPal.',
    trialActivatedLabel: 'Essai Pro 7 jours activé',
    trialActivatedSub: 'Tous les outils Pro et +25% XP débloqués',
    noticeTrialActive: 'Votre essai gratuit de 7 jours de Kairos Performance Pro est actif.',
    trialStartError: 'Impossible de démarrer l’essai gratuit.',
    nativeConfigError: 'Configurez les clés RevenueCat et les produits App Store / Google Play pour les achats intégrés.',
    noticeProActive: 'Abonnement Kairos Performance Pro activé.',
    stripeCheckoutError: 'Impossible de démarrer le paiement Stripe.',
    oneTapVerifiedSub: 'Paiement en 1 touche vérifié · +25% XP actif',
    noticeProNowActive: 'Kairos Performance Pro est maintenant actif.',
    stripeConfirmError: 'Impossible de confirmer votre abonnement Stripe.',
    paypalStartError: 'Impossible de démarrer le paiement PayPal.',
    noticePaypalCanceled: 'Votre abonnement PayPal a été annulé.',
    paypalCancelError: 'Impossible d’annuler l’abonnement PayPal.',
    portalOpenError: 'Impossible d’ouvrir le portail de facturation.',
    noticeRestored: 'Achats restaurés avec succès.',
    noticeNoActiveStore: 'Aucun abonnement actif trouvé pour ce compte.',
    restoreError: 'Échec de la restauration des achats.',
    paypalConnecting: 'Connexion à PayPal...',
    payWithPaypal: '· Payer avec PayPal · {price}',
    paypalSandboxHint: 'Mode PayPal Sandbox actif · Abonnement sécurisé en USD',
    paypalLiveHint: 'Sécurisé via PayPal · Annulable à tout moment',
    paypalMissingSecretsHint: 'Requiert PAYPAL_CLIENT_ID et PAYPAL_CLIENT_SECRET dans Secrets',
    paddleVerifiedSub: 'Abonnement Paddle vérifié · +25% XP actif',
    noticePaddleActive: 'Kairos Performance Pro activé via Paddle.',
    verifyPaddleError: 'Impossible de vérifier automatiquement votre abonnement Paddle.',
    paddleCheckoutError: 'Impossible d’ouvrir le paiement sécurisé Paddle.',
    paddleConnecting: 'Ouverture du paiement sécurisé...',
    payWithPaddle: 'S’abonner par Carte / Pay · {price}',
    paddleSandboxHint: 'Mode Paddle Sandbox actif · Taxes et factures gérées par Paddle (MoR)',
    paddleLiveHint: 'Sécurisé par Paddle (Merchant of Record) · Carte, Apple Pay et Google Pay',
    paddleMissingTokenHint: 'Ajoutez PADDLE_API_KEY et VITE_PADDLE_CLIENT_TOKEN dans Secrets pour activer le paiement intégré.',
    cardPaddleTab: 'Carte · Apple/Google Pay',
    promoEnabledPaddle: 'Code promo activé sur Paddle',
    expressAcceptTermsFirst: 'Veuillez accepter les Conditions d’utilisation et la Politique de confidentialité.',
    expressValidateError: 'Impossible de valider votre portefeuille numérique.',
    expressConfirmError: 'Échec de confirmation du paiement express.',
    expressProcessError: 'Erreur lors du traitement du paiement express.',
    expressOneTap: 'Paiement express en 1 touche',
    expressLoadError: 'Impossible de charger Express Checkout.',
    expressOrCard: 'ou payer par carte via Stripe',
    expressMissingPk: 'Ajoutez VITE_STRIPE_PUBLISHABLE_KEY (pk_test_...) dans Secrets pour activer Apple Pay et Google Pay en 1 touche.',
    paywallReasons: {
      ai_coach: {
        title: 'Débloquez la Saisie Rapide & Coach IA',
        subtitle: 'Enregistrez repas, dépenses et séances en langage naturel avec un coaching IA instantané.',
      },
      quick_log: {
        title: 'Débloquez la Saisie Rapide en 2 touches',
        subtitle: 'Le plan gratuit inclut la saisie standard. Passez à Pro pour enregistrer instantanément depuis n’importe quel écran.',
      },
      ai_photo_scan: {
        title: 'Débloquez le Scan Photo IA des Repas',
        subtitle: 'Prenez votre assiette en photo pour estimer calories et macros en quelques secondes.',
      },
      unlimited_goals: {
        title: 'Objectifs Actifs Illimités par Pilier',
        subtitle: 'Le plan gratuit inclut 1 objectif par pilier. Passez à Pro pour suivre plusieurs objectifs en parallèle.',
      },
      limits: {
        title: 'Habitudes, Aliments & Recettes Illimités',
        subtitle: 'Limite gratuite atteinte (5 habitudes, 5 aliments, 3 recettes). Passez à Pro sans limite.',
      },
      analytics: {
        title: 'Simulateur IF, Scénarios & Analytics Pro',
        subtitle: 'Débloquez les projections d’indépendance financière, 3 scénarios et l’analyse avancée.',
      },
      pro_boost: {
        title: 'Bonus +25% XP & Boucliers Supplémentaires',
        subtitle: 'Progressez 25% plus vite et étendez votre réserve à 5 boucliers de série par semaine.',
      },
      general: {
        title: 'Passez à Kairos Performance Pro',
        subtitle: 'Un seul abonnement pour le Web, l’App Store et Google Play.',
      },
    },
    requireTermsToSubscribe: 'Acceptez les Conditions d’utilisation et la Politique de confidentialité avant de vous abonner.',
    annualPlan: 'Offre Annuelle',
    savePct: '-{pct}%',
    perYear: '/ an',
    annualSubnote: '{price}/mois · 7 jours offerts',
    monthlyPlan: 'Offre Mensuelle',
    perMonth: '/ mois',
    monthlySubnote: 'Facturation mensuelle · Sans engagement',
    appliedCreatorCode: 'Code créateur appliqué :',
    promoEnabledStripe: 'Code promo activé au paiement',
    setupNoticeTrialEligible: 'Démarrez votre essai gratuit de 7 jours sans carte. Pour activer le paiement web, ajoutez Paddle (PADDLE_API_KEY + VITE_PADDLE_CLIENT_TOKEN) ou PayPal dans Réglages -> Guide.',
    setupNoticeNativeMissing: 'Clés publiques RevenueCat iOS/Android non configurées.',
    setupNoticeTrialUsed: 'Votre essai gratuit de 7 jours a déjà été utilisé. Configurez Paddle ou PayPal dans Réglages -> Guide.',
    billingSummaryTitle: 'Résumé de facturation et annulation',
    billingSummaryAnnual: 'Abonnement récurrent de {price} USD/an. Taxes locales calculées au paiement. Renouvellement automatique sauf annulation.',
    billingSummaryAnnualWithTrial: 'Abonnement récurrent de {price} USD/an après {days} jours d’essai gratuit. Renouvellement automatique sauf annulation.',
    billingSummaryMonthly: 'Abonnement récurrent de {price} USD/mois. Renouvellement automatique mensuel sauf annulation.',
    billingCancelHow: 'Annulation sans frais à tout moment depuis Réglages > Abonnement (portail Paddle/PayPal) ou les paramètres Apple App Store / Google Play.',
    activatingTrial: 'Activation de l’essai...',
    startFreeTrial7d: 'Démarrer l’essai gratuit de 7 jours',
    connecting: 'Connexion...',
    continuePrice: 'Continuer · {price}',
    webPaymentMethodAria: 'Méthode de paiement web',
    cardStripeTab: 'Carte / Stripe',
    connectingStripe: 'Connexion à Stripe...',
    payWithStripe: 'S’abonner avec Stripe · {price}',
    orTry7dNoCard: 'Ou essayer 7 jours gratuits sans carte',
    restorePurchases: 'Restaurer les achats',
    securityFooterIos: 'Sécurisé via Apple App Store · Renouvellement automatique',
    securityFooterAndroid: 'Sécurisé via Google Play · Annulable à tout moment',
    securityFooterWeb: 'Paddle (Merchant of Record : Carte, Apple Pay, Google Pay) ou PayPal · USD · Sans engagement',
    termsShort: 'Conditions',
    privacyShort: 'Confidentialité',
    planComparison: {
      quick_log_coach: {
        label: 'Saisie Rapide & Coach IA',
        freeValue: 'Saisie rapide 2-touches & répétition',
        proValue: 'Coach IA multi-piliers',
      },
      goals: {
        label: 'Objectifs actifs par pilier',
        freeValue: '1 par pilier',
        proValue: 'Illimités',
      },
      habits_library: {
        label: 'Habitudes, aliments et recettes',
        freeValue: '5 hab. · 5 alim. · 3 rec.',
        proValue: 'Illimités',
      },
      meal_scan: {
        label: 'Scan photo IA des repas',
        freeValue: 'Code-barres + 2 photos/j via pub',
        proValue: 'Scans photo IA illimités',
      },
      analytics: {
        label: 'Simulateur IF & scénarios',
        freeValue: 'Calculatrice de base',
        proValue: 'Simulateur IF + 3 scénarios',
      },
      insights: {
        label: 'Analyses avancées & autonomie',
        freeValue: 'Résumé standard',
        proValue: 'Runway, adhérence & Pro',
      },
      gamification_boost: {
        label: 'Multiplicateur XP & boucliers',
        freeValue: '1x XP · jusqu’à 3 boucliers',
        proValue: '+25% XP · 5 boucliers',
      },
    },
  },
  emailVerification: {
    title: 'Vérifiez votre adresse e-mail pour activer cette fonction',
    description: 'Pour la sécurité du compte et la prévention de la fraude, confirmez le lien envoyé par e-mail avant de gérer les paiements, l’affiliation ou vos amis.',
    resendBtn: 'Renvoyer l’e-mail',
    sendingBtn: 'Envoi...',
    refreshBtn: 'C’est fait · Actualiser',
    checkingBtn: 'Vérification...',
    sentSuccess: 'E-mail de vérification envoyé. Vérifiez votre boîte de réception ou vos spams.',
    stillUnverified: 'Votre e-mail n’est pas encore vérifié. Ouvrez le lien reçu puis réessayez.',
    sendError: 'Impossible d’envoyer l’e-mail de vérification pour le moment.',
    verifiedSuccess: 'Adresse e-mail vérifiée !',
  },
  sandboxGuide: {
    ...en.sandboxGuide,
    copied: 'Copié',
    copyKey: 'Copier clé',
    ready: 'Prêt',
    auto: 'Auto',
    pending: 'En attente',
    copyUrl: 'Copier URL',
    guideTitle: 'Guide de lancement et paiements (Paddle MoR, PayPal & Stores)',
    readyCountSuffix: 'prêts',
    hide: 'Masquer',
    openGuide: 'Ouvrir le guide',
    tabPaddle: 'Paddle (Web MoR)',
    tabStripe: 'Stripe (Optionnel)',
    tabMobile: 'Mobile (Stores)',
    tabAds: 'Publicités (Gratuit)',
    launchReadinessTitle: 'Domaine & Conformité Web',
    testing: 'Test en cours...',
    testConnectionsBtn: 'Tester les connexions de paiement',
    connectedStatus: 'Connecté',
    authFailedStatus: 'Erreur clé',
    notConfiguredStatus: 'Non configuré',
  },
  legal: {
    disclaimerAria: 'Avertissement santé et finance',
    disclaimerText: 'Cet outil est purement informatif et ne remplace pas l’avis d’un professionnel certifié.',
    consentPrefix: 'J’ai lu et j’accepte les',
    consentTerms: 'Conditions Générales',
    consentAnd: 'et la',
    consentPrivacy: 'Politique de Confidentialité',
    legalLinksAria: 'Liens légaux',
    termsAndConditions: 'Conditions Générales',
    privacyPolicy: 'Politique de Confidentialité',
    reportContentDmca: 'Signaler un contenu / DMCA',
    reportModalAria: 'Signaler un contenu ou DMCA',
    reportModalTitle: 'Signaler un contenu / DMCA / Contact',
    reportAcceptTermsError: 'Veuillez accepter les Conditions et la Politique de confidentialité.',
    reportMinDetailsError: 'Veuillez décrire le motif avec au moins 10 caractères.',
    reportSubmitError: 'Impossible d’envoyer le signalement pour le moment.',
    reportRecordedTitle: 'Signalement enregistré',
    reportRecordedDesc: 'Référence #{id}. Notre équipe examinera votre demande conformément aux Conditions.',
    reportTypeLabel: 'Type de signalement',
    reportTypeUgc: 'Signaler un contenu utilisateur (UGC)',
    reportTypeDmca: 'Réclamation droits d’auteur / DMCA',
    reportTypeContact: 'Contact général / Confidentialité',
    reportRefLabel: 'Élément ou référence (optionnel)',
    reportRefPlaceholder: 'Ex. Recette, utilisateur ou URL',
    reportEmailLabel: 'E-mail de contact',
    reportDetailsLabel: 'Détails',
    reportDetailsPlaceholder: 'Décrivez l’élément signalé ou votre demande...',
    cancel: 'Annuler',
    submitting: 'Envoi...',
    submitReport: 'Envoyer',
    close: 'Fermer',
    backToApp: 'Retour à l’application',
    termsPageTitle: 'Conditions Générales d’Utilisation',
    privacyPageTitle: 'Politique de Confidentialité',
    operatorLabel: 'Éditeur :',
    taxIdLabel: 'ID fiscal :',
    lastUpdatedLabel: 'Dernière mise à jour :',
    termsSections: [
      ...en.legal.termsSections.slice(0, 6),
      {
        heading: '7. Abonnements, Facturation, Annulation et Remboursements',
        paragraphs: [
          '{appName} propose une offre gratuite avec publicité et des formules Pro transparentes : {monthlyPrice} USD/mois ou {annualPrice} USD/an (avec {trialDays} jours d’essai gratuit pour les nouveaux abonnés éligibles).',
          'Merchant of Record (MoR) : les paiements traités via Paddle.com Market Ltd ("Paddle") fonctionnent selon le modèle Merchant of Record. Paddle agit comme revendeur agréé, calcule et collecte la TVA ou taxes locales applicables et délivre les factures fiscales.',
          'Annulation et remboursements : résiliez à tout moment sans frais depuis Réglages > Abonnement (portail Paddle/PayPal) ou via Apple App Store / Google Play. Les demandes de remboursement sous 7 jours sans usage intensif ou pour double facturation peuvent être adressées à {contactEmail} ou via votre reçu Paddle.',
        ],
      },
      ...en.legal.termsSections.slice(7),
    ],
    privacySections: en.legal.privacySections,
  },
};

const de: MonetizationLegalTranslations = {
  ads: {
    ariaPlacement: 'Gesponserter Bereich für kostenlose Konten',
    sponsored: 'Gesponsert',
    freeTierSupported: 'Kostenlos mit Werbung',
    removeAdsPro: 'Werbung entfernen · Pro',
    boostBannerTitle: 'Verdiene XP mit einer kurzen Werbepause oder wechsle werbefrei zu Pro',
    boostBannerDesc: 'Kairos Pro entfernt alle Anzeigen, schaltet +25% XP und unbegrenzte KI-Mahlzeit-Scans frei.',
    watchAdBtn: 'Anzeige ansehen (+{xp} XP · {remaining}/{limit})',
    tryProBtn: 'Pro testen',
    dailyRewardsLeft: 'Heute verfügbar: {remaining}/{limit}',
    freeXpShort: 'Gratis +{xp} XP',
    xpEarnedLabel: '+{xp} XP erhalten!',
    rewardsLeftSublabel: 'Heute noch {remaining} Belohnungen · Werbefrei mit Pro',
    claimError: 'Belohnung konnte nicht eingelöst werden.',
    modalAria: 'Gesponserte XP-Pause',
    modalTag: 'Gesponsert · Gratis-Boost',
    modalTitle: '+{xp} Bonus-XP verdienen',
    close: 'Schließen',
    unlockingIn: 'Belohnung frei in {seconds}s',
    rewardReady: 'Belohnung bereit!',
    proAdFreeTitle: 'Kairos Pro — 100% werbefrei & automatisch +25% XP',
    proAdFreeDesc: 'Unbegrenzte KI-Foto-Scans, unbegrenzte Ziele und keinerlei Werbung auf allen Bildschirmen.',
    startTrialBtn: '7 Tage kostenlos testen',
    cancel: 'Abbrechen',
    waitSeconds: 'Bitte {seconds}s warten...',
    claimXpBtn: '+{xp} XP einlösen',
    interstitialAria: 'Kurze Werbepause',
    interstitialTag: 'Gesponsert · Gratis-Konto',
    interstitialTitle: 'Kurze Pause vor dem Fortfahren',
    skipInSeconds: 'Weiter in {seconds}s',
    continueBtn: 'Weiter',
    aiScanModalTitle: '1 KI-Foto-Scan freischalten (+{xp} XP)',
    claimAiScanBtn: 'KI-Scan + {xp} XP einlösen',
    aiScanUnlockedLabel: 'KI-Foto-Scan freigeschaltet!',
    aiScanUnlockedSublabel: '+{xp} XP gutgeschrieben · Heute noch {remaining} frei',
    watchAdUnlockScanBtn: 'Anzeige ansehen: 1 KI-Scan freischalten ({remaining}/{limit})',
    freeAiScansLeftBadge: '{count} frei',
    freeAiScanReadyBanner: 'Du hast heute {available} KI-Foto-Scan bereit ({remaining} weitere per Anzeige möglich).',
  },
  billing: {
    noticeCanceled: 'Checkout abgebrochen. Du kannst Kairos Performance Pro jederzeit aktivieren.',
    welcomeTitle: 'Willkommen bei Kairos Pro!',
    expressVerifiedSub: 'Express-Zahlung bestätigt · +25% XP aktiv',
    noticeExpressActive: 'Kairos Performance Pro über Express Checkout aktiviert.',
    verifyStripeSubError: 'Stripe-Abo konnte nicht automatisch verifiziert werden.',
    stripeGoalsSub: 'Unbegrenzte Ziele, KI-Scan & +25% XP aktiv',
    noticeStripeActive: 'Kairos Performance Pro über Stripe aktiviert.',
    verifyStripeSessionError: 'Checkout-Sitzung konnte nicht automatisch überprüft werden.',
    paypalVerifiedSub: 'PayPal-Abo verifiziert · +25% XP aktiv',
    noticePaypalActive: 'Kairos Performance Pro über PayPal aktiviert.',
    verifyPaypalError: 'PayPal-Abo konnte nicht automatisch verifiziert werden.',
    trialActivatedLabel: '7-Tage-Pro-Test aktiviert',
    trialActivatedSub: 'Alle Pro-Funktionen & +25% XP freigeschaltet',
    noticeTrialActive: 'Dein 7-tägiger kostenloser Test von Kairos Performance Pro ist aktiv.',
    trialStartError: 'Kostenloser Test konnte nicht gestartet werden.',
    nativeConfigError: 'Konfiguriere RevenueCat-Schlüssel und App Store / Google Play Produkte für In-App-Käufe.',
    noticeProActive: 'Kairos Performance Pro Abo aktiviert.',
    stripeCheckoutError: 'Stripe-Checkout konnte nicht gestartet werden.',
    oneTapVerifiedSub: '1-Klick-Zahlung bestätigt · +25% XP aktiv',
    noticeProNowActive: 'Kairos Performance Pro ist jetzt aktiv.',
    stripeConfirmError: 'Stripe-Abo konnte nicht bestätigt werden.',
    paypalStartError: 'PayPal-Checkout konnte nicht gestartet werden.',
    noticePaypalCanceled: 'Dein PayPal-Abo wurde gekündigt.',
    paypalCancelError: 'PayPal-Abo konnte nicht gekündigt werden.',
    portalOpenError: 'Abrechnungsportal konnte nicht geöffnet werden.',
    noticeRestored: 'Käufe erfolgreich wiederhergestellt.',
    noticeNoActiveStore: 'Kein aktives Store-Abo für dieses Konto gefunden.',
    restoreError: 'Käufe konnten nicht wiederhergestellt werden.',
    paypalConnecting: 'Verbinde mit PayPal...',
    payWithPaypal: '· Mit PayPal zahlen · {price}',
    paypalSandboxHint: 'PayPal Sandbox aktiv · Sicheres USD-Abo',
    paypalLiveHint: 'Gesichert über PayPal · Jederzeit kündbar',
    paypalMissingSecretsHint: 'Erfordert PAYPAL_CLIENT_ID und PAYPAL_CLIENT_SECRET in Secrets',
    paddleVerifiedSub: 'Paddle-Abo bestätigt · +25% XP aktiv',
    noticePaddleActive: 'Kairos Performance Pro über Paddle aktiviert.',
    verifyPaddleError: 'Paddle-Abo konnte nicht automatisch verifiziert werden.',
    paddleCheckoutError: 'Sicherer Paddle-Checkout konnte nicht geöffnet werden.',
    paddleConnecting: 'Sichere Kasse wird geöffnet...',
    payWithPaddle: 'Mit Karte / Pay abonnieren · {price}',
    paddleSandboxHint: 'Paddle Sandbox aktiv · Steuern & Rechnungen über Paddle (MoR)',
    paddleLiveHint: 'Abgewickelt durch Paddle (Merchant of Record) · Karte, Apple Pay & Google Pay',
    paddleMissingTokenHint: 'Füge PADDLE_API_KEY und VITE_PADDLE_CLIENT_TOKEN in Secrets hinzu, um den Overlay-Checkout zu aktivieren.',
    cardPaddleTab: 'Karte · Apple/Google Pay',
    promoEnabledPaddle: 'Gutscheincode über Paddle aktiviert',
    expressAcceptTermsFirst: 'Bitte akzeptiere zuerst die AGB und Datenschutzerklärung.',
    expressValidateError: 'Digitale Wallet konnte nicht validiert werden.',
    expressConfirmError: 'Express-Zahlungsbestätigung fehlgeschlagen.',
    expressProcessError: 'Fehler bei der Express-Wallet-Zahlung.',
    expressOneTap: '1-Klick-Express-Checkout',
    expressLoadError: 'Express Checkout konnte nicht geladen werden.',
    expressOrCard: 'oder mit Karte über Stripe abonnieren',
    expressMissingPk: 'Füge VITE_STRIPE_PUBLISHABLE_KEY (pk_test_...) in Secrets hinzu für Apple Pay & Google Pay.',
    paywallReasons: {
      ai_coach: {
        title: 'Schnelleingabe & KI-Coach freischalten',
        subtitle: 'Erfasse Mahlzeiten, Ausgaben und Trainings in natürlicher Sprache mit sofortigem KI-Feedback.',
      },
      quick_log: {
        title: '2-Tipp-Schnellerfassung freischalten',
        subtitle: 'Wechsle zu Pro für sofortige 2-Tipp-Erfassung von jedem Bildschirm aus.',
      },
      ai_photo_scan: {
        title: 'KI-Mahlzeit-Fotoscanner freischalten',
        subtitle: 'Fotografiere deinen Teller und schätze Kalorien und Makros in Sekunden.',
      },
      unlimited_goals: {
        title: 'Unbegrenzte aktive Ziele je Bereich',
        subtitle: 'Im kostenlosen Tarif gilt 1 Ziel je Bereich. Pro erlaubt unbegrenzte parallele Ziele.',
      },
      limits: {
        title: 'Unbegrenzte Gewohnheiten, Lebensmittel & Rezepte',
        subtitle: 'Gratis-Limit erreicht (5 Gewohnheiten, 5 Lebensmittel, 3 Rezepte). Upgrade für unbegrenzte Erstellung.',
      },
      analytics: {
        title: 'FI-Simulator, Szenarien & Pro-Analysen',
        subtitle: 'Schalte Prognosen zur finanziellen Unabhängigkeit und 3-Szenario-Analysen frei.',
      },
      pro_boost: {
        title: '+25% XP-Boost & Pro-Serien-Schutzschilde',
        subtitle: 'Steige 25% schneller auf und nutze bis zu 5 Schutzschilde pro Woche.',
      },
      general: {
        title: 'Upgrade auf Kairos Performance Pro',
        subtitle: 'Ein Abo für Web, Apple App Store und Google Play.',
      },
    },
    requireTermsToSubscribe: 'Bitte akzeptiere vor dem Abonnieren die AGB und Datenschutzerklärung.',
    annualPlan: 'Jahresabo',
    savePct: '{pct}% sparen',
    perYear: '/ Jahr',
    annualSubnote: '{price}/Monat · 7 Tage gratis',
    monthlyPlan: 'Monatsabo',
    perMonth: '/ Monat',
    monthlySubnote: 'Monatliche Abrechnung · Jederzeit kündbar',
    appliedCreatorCode: 'Creator-Code aktiv:',
    promoEnabledStripe: 'Gutscheincode beim Checkout aktiviert',
    setupNoticeTrialEligible: 'Starte deine 7-tägige Testphase ohne Karte. Für Web-Zahlungen hinterlege Paddle (PADDLE_API_KEY + VITE_PADDLE_CLIENT_TOKEN) oder PayPal unter Einstellungen -> Anleitung.',
    setupNoticeNativeMissing: 'RevenueCat-Schlüssel für iOS/Android noch nicht konfiguriert.',
    setupNoticeTrialUsed: 'Deine kostenlose 7-Tage-Testphase wurde genutzt. Hinterlege Paddle- oder PayPal-Daten unter Einstellungen -> Anleitung.',
    billingSummaryTitle: 'Abrechnungs- und Kündigungsübersicht',
    billingSummaryAnnual: 'Wiederkehrendes Abo über {price} USD jährlich. Lokale Steuern werden im Checkout berechnet. Verlängert sich automatisch bis zur Kündigung.',
    billingSummaryAnnualWithTrial: 'Wiederkehrendes Abo über {price} USD jährlich nach {days}-tägiger Gratis-Testphase. Verlängert sich automatisch.',
    billingSummaryMonthly: 'Wiederkehrendes Abo über {price} USD monatlich. Verlängert sich monatlich bis zur Kündigung.',
    billingCancelHow: 'Kündigung: jederzeit unter Einstellungen > Abonnement (Paddle/PayPal-Portal) oder in den Einstellungen von Apple App Store / Google Play.',
    activatingTrial: 'Test wird aktiviert...',
    startFreeTrial7d: '7 Tage kostenlos testen',
    connecting: 'Verbinde...',
    continuePrice: 'Weiter · {price}',
    webPaymentMethodAria: 'Web-Zahlungsmethode',
    cardStripeTab: 'Karte / Stripe',
    connectingStripe: 'Verbinde mit Stripe...',
    payWithStripe: 'Mit Stripe abonnieren · {price}',
    orTry7dNoCard: 'Oder 7 Tage gratis ohne Karte testen',
    restorePurchases: 'Käufe wiederherstellen',
    securityFooterIos: 'Gesichert über Apple App Store · Automatische Verlängerung',
    securityFooterAndroid: 'Gesichert über Google Play · Jederzeit kündbar',
    securityFooterWeb: 'Paddle (Merchant of Record: Karte, Apple Pay, Google Pay) oder PayPal · USD · Jederzeit kündbar',
    termsShort: 'AGB',
    privacyShort: 'Datenschutz',
    planComparison: {
      quick_log_coach: {
        label: 'Schnellerfassung & KI-Coach',
        freeValue: '2-Tipp-Schnellerfassung & Wiederholen',
        proValue: 'KI-Multi-Bereich-Coach',
      },
      goals: {
        label: 'Aktive Ziele je Bereich',
        freeValue: '1 je Bereich',
        proValue: 'Unbegrenzt',
      },
      habits_library: {
        label: 'Eigene Gewohnheiten, Foods & Rezepte',
        freeValue: '5 Gew. · 5 Foods · 3 Rez.',
        proValue: 'Unbegrenzt',
      },
      meal_scan: {
        label: 'KI-Mahlzeit-Fotoscanner',
        freeValue: 'Barcode + 2 Fotos/Tag per Anzeige',
        proValue: 'Unbegrenzte KI-Fotoscans',
      },
      analytics: {
        label: 'FI-Simulator & Szenarioanalyse',
        freeValue: 'Basis-Zinsrechner',
        proValue: 'FI-Simulator + 3 Szenarien',
      },
      insights: {
        label: 'Runway- & Tempo-Analysen',
        freeValue: 'Standard-Übersicht',
        proValue: 'Runway, Adhärenz & Pro-Insights',
      },
      gamification_boost: {
        label: 'XP-Multiplikator & Schutzschilde',
        freeValue: '1x XP · bis 3 Schilde',
        proValue: '+25% XP · 5 Schutzschilde',
      },
    },
  },
  emailVerification: {
    title: 'Bitte bestätige deine E-Mail-Adresse, um diese Funktion freizuschalten',
    description: 'Zum Kontoschutz und zur Betrugsprävention bestätige bitte den Link in deiner E-Mail, bevor du Zahlungen, Partnerprogramm oder Freunde verwaltest.',
    resendBtn: 'E-Mail erneut senden',
    sendingBtn: 'Sende...',
    refreshBtn: 'Bestätigt · Aktualisieren',
    checkingBtn: 'Prüfe...',
    sentSuccess: 'Bestätigungs-E-Mail gesendet. Prüfe Posteingang und Spam-Ordner.',
    stillUnverified: 'Deine E-Mail ist noch nicht bestätigt. Öffne den Bestätigungslink und versuche es erneut.',
    sendError: 'Bestätigungs-E-Mail konnte aktuell nicht gesendet werden.',
    verifiedSuccess: 'E-Mail erfolgreich bestätigt!',
  },
  sandboxGuide: {
    ...en.sandboxGuide,
    copied: 'Kopiert',
    copyKey: 'Key kopieren',
    ready: 'Bereit',
    auto: 'Auto',
    pending: 'Ausstehend',
    copyUrl: 'URL kopieren',
    guideTitle: 'Web-Launch & Zahlungs-Anleitung (Paddle MoR, PayPal & Stores)',
    readyCountSuffix: 'bereit',
    hide: 'Ausblenden',
    openGuide: 'Anleitung öffnen',
    tabPaddle: 'Paddle (Web MoR)',
    tabStripe: 'Stripe (Optional)',
    tabMobile: 'Mobil (Stores)',
    tabAds: 'Anzeigen (Free)',
    launchReadinessTitle: 'Domain & Rechtliche Startbereitschaft',
    testing: 'Teste...',
    testConnectionsBtn: 'Zahlungsverbindungen testen',
    connectedStatus: 'Verbunden',
    authFailedStatus: 'Key-Fehler',
    notConfiguredStatus: 'Nicht konfiguriert',
  },
  legal: {
    disclaimerAria: 'Gesundheits- und Finanzhinweis',
    disclaimerText: 'Dieses Tool dient nur Informationszwecken und ersetzt keine zertifizierte Fachberatung.',
    consentPrefix: 'Ich habe die',
    consentTerms: 'AGB',
    consentAnd: 'und die',
    consentPrivacy: 'Datenschutzerklärung',
    legalLinksAria: 'Rechtliche Hinweise',
    termsAndConditions: 'Nutzungsbedingungen',
    privacyPolicy: 'Datenschutzerklärung',
    reportContentDmca: 'Inhalt melden / DMCA',
    reportModalAria: 'Inhalt oder DMCA melden',
    reportModalTitle: 'Inhalt melden / DMCA / Kontakt',
    reportAcceptTermsError: 'Bitte akzeptiere vor dem Absenden die AGB und Datenschutzerklärung.',
    reportMinDetailsError: 'Bitte beschreibe dein Anliegen mit mindestens 10 Zeichen.',
    reportSubmitError: 'Meldung konnte aktuell nicht gesendet werden.',
    reportRecordedTitle: 'Meldung erfasst',
    reportRecordedDesc: 'Referenz #{id}. Unser Team prüft den gemeldeten Inhalt gemäß unseren Bedingungen.',
    reportTypeLabel: 'Art der Meldung',
    reportTypeUgc: 'Nutzerinhalt (UGC) melden',
    reportTypeDmca: 'Urheberrecht / DMCA-Meldung',
    reportTypeContact: 'Allgemeiner Kontakt / Datenschutz',
    reportRefLabel: 'Element oder Referenz (optional)',
    reportRefPlaceholder: 'z. B. Rezept, Nutzername oder URL',
    reportEmailLabel: 'Kontakt-E-Mail',
    reportDetailsLabel: 'Details',
    reportDetailsPlaceholder: 'Beschreibe den gemeldeten Inhalt oder dein Anliegen...',
    cancel: 'Abbrechen',
    submitting: 'Sende...',
    submitReport: 'Meldung senden',
    close: 'Schließen',
    backToApp: 'Zurück zur App',
    termsPageTitle: 'Nutzungsbedingungen',
    privacyPageTitle: 'Datenschutzerklärung',
    operatorLabel: 'Betreiber:',
    taxIdLabel: 'Steuer-ID:',
    lastUpdatedLabel: 'Stand:',
    termsSections: [
      ...en.legal.termsSections.slice(0, 6),
      {
        heading: '7. Abonnements, Abrechnung, Kündigung & Erstattungen',
        paragraphs: [
          '{appName} bietet einen kostenlosen Tarif mit Werbung sowie transparente Pro-Tarife: {monthlyPrice} USD/Monat oder {annualPrice} USD/Jahr (inkl. {trialDays}-tägiger Testphase für berechtigte Neuabos).',
          'Merchant of Record (MoR): Web-Zahlungen über Paddle.com Market Ltd („Paddle“) erfolgen im Merchant-of-Record-Modell. Paddle übernimmt Steuer-/MwSt.-Berechnung, Rechnungsstellung und Zahlungsabwicklung gemäß den Käuferbedingungen von Paddle.',
          'Kündigung & Erstattungen: jederzeit kündbar unter Einstellungen > Abonnement (Paddle/PayPal-Portal) oder über Apple App Store / Google Play. Erstattungen innerhalb von 7 Tagen ohne intensive Nutzung oder bei Doppelabbuchungen können über {contactEmail} oder den Paddle-Beleg angefragt werden.',
        ],
      },
      ...en.legal.termsSections.slice(7),
    ],
    privacySections: en.legal.privacySections,
  },
};

const it: MonetizationLegalTranslations = {
  ads: {
    ariaPlacement: 'Spazio sponsorizzato per account gratuiti',
    sponsored: 'Sponsorizzato',
    freeTierSupported: 'Piano gratuito con annunci',
    removeAdsPro: 'Rimuovi annunci · Pro',
    boostBannerTitle: 'Ottieni XP con una breve pausa sponsorizzata o passa a Pro senza pubblicità',
    boostBannerDesc: 'Kairos Pro rimuove ogni annuncio, attiva +25% XP e scansioni foto IA illimitate.',
    watchAdBtn: 'Guarda annuncio (+{xp} XP · {remaining}/{limit})',
    tryProBtn: 'Passa a Pro',
    dailyRewardsLeft: 'Premi sponsor disponibili oggi: {remaining}/{limit}',
    freeXpShort: '+{xp} XP gratis',
    xpEarnedLabel: '+{xp} XP guadagnati!',
    rewardsLeftSublabel: 'Ancora {remaining} premi oggi · Rimuovi annunci con Pro',
    claimError: 'Impossibile riscattare il premio.',
    modalAria: 'Pausa sponsorizzata per XP',
    modalTag: 'Sponsorizzato · Bonus gratuito',
    modalTitle: 'Guadagna +{xp} XP bonus',
    close: 'Chiudi',
    unlockingIn: 'Sblocco premio tra {seconds}s',
    rewardReady: 'Premio pronto!',
    proAdFreeTitle: 'Kairos Pro — 100% senza pubblicità & +25% XP automatico',
    proAdFreeDesc: 'Sblocca scansioni pasto IA illimitate, obiettivi senza limiti e zero annunci in ogni schermata.',
    startTrialBtn: 'Prova 7 giorni gratis',
    cancel: 'Annulla',
    waitSeconds: 'Attendi {seconds}s...',
    claimXpBtn: 'Riscatta +{xp} XP',
    interstitialAria: 'Breve pausa sponsorizzata',
    interstitialTag: 'Sponsorizzato · Piano gratuito',
    interstitialTitle: 'Breve pausa prima di continuare',
    skipInSeconds: 'Continua tra {seconds}s',
    continueBtn: 'Continua',
    aiScanModalTitle: 'Sblocca 1 scansione foto IA (+{xp} XP)',
    claimAiScanBtn: 'Sblocca Scan IA + {xp} XP',
    aiScanUnlockedLabel: 'Scansione foto IA sbloccata!',
    aiScanUnlockedSublabel: '+{xp} XP aggiunti · {remaining} rimasti oggi',
    watchAdUnlockScanBtn: 'Guarda annuncio: sblocca 1 scan IA ({remaining}/{limit})',
    freeAiScansLeftBadge: '{count} gratis',
    freeAiScanReadyBanner: 'Hai {available} scansione foto IA disponibile oggi ({remaining} altra sbloccabile con annuncio).',
  },
  billing: {
    noticeCanceled: 'Pagamento annullato. Puoi passare a Kairos Performance Pro quando vuoi.',
    welcomeTitle: 'Benvenuto in Kairos Pro!',
    expressVerifiedSub: 'Pagamento Express verificato · +25% XP attivo',
    noticeExpressActive: 'Kairos Performance Pro attivo tramite Express Checkout.',
    verifyStripeSubError: 'Impossibile verificare automaticamente l’abbonamento Stripe.',
    stripeGoalsSub: 'Obiettivi illimitati, scan IA e +25% XP attivi',
    noticeStripeActive: 'Kairos Performance Pro attivato tramite Stripe.',
    verifyStripeSessionError: 'Impossibile verificare automaticamente la sessione di pagamento.',
    paypalVerifiedSub: 'Abbonamento PayPal verificato · +25% XP attivo',
    noticePaypalActive: 'Kairos Performance Pro attivato tramite PayPal.',
    verifyPaypalError: 'Impossibile verificare automaticamente l’abbonamento PayPal.',
    trialActivatedLabel: 'Prova Pro 7 giorni attivata',
    trialActivatedSub: 'Tutti gli strumenti Pro e +25% XP sbloccati',
    noticeTrialActive: 'La tua prova gratuita di 7 giorni di Kairos Performance Pro è attiva.',
    trialStartError: 'Impossibile avviare la prova gratuita.',
    nativeConfigError: 'Configura le chiavi RevenueCat e i prodotti App Store / Google Play per acquisti in-app.',
    noticeProActive: 'Abbonamento Kairos Performance Pro attivato.',
    stripeCheckoutError: 'Impossibile avviare il checkout Stripe.',
    oneTapVerifiedSub: 'Pagamento 1-tap confermato · +25% XP attivo',
    noticeProNowActive: 'Kairos Performance Pro è attivo.',
    stripeConfirmError: 'Impossibile confermare l’abbonamento Stripe.',
    paypalStartError: 'Impossibile avviare il checkout PayPal.',
    noticePaypalCanceled: 'Il tuo abbonamento PayPal è stato annullato.',
    paypalCancelError: 'Impossibile annullare l’abbonamento PayPal.',
    portalOpenError: 'Impossibile aprire il portale di fatturazione.',
    noticeRestored: 'Acquisti ripristinati correttamente.',
    noticeNoActiveStore: 'Nessun abbonamento attivo trovato per questo account.',
    restoreError: 'Errore nel ripristino degli acquisti.',
    paypalConnecting: 'Connessione a PayPal...',
    payWithPaypal: '· Paga con PayPal · {price}',
    paypalSandboxHint: 'PayPal Sandbox attivo · Abbonamento sicuro in USD',
    paypalLiveHint: 'Sicuro via PayPal · Annulla quando vuoi',
    paypalMissingSecretsHint: 'Richiede PAYPAL_CLIENT_ID e PAYPAL_CLIENT_SECRET in Secrets',
    paddleVerifiedSub: 'Abbonamento Paddle verificato · +25% XP attivo',
    noticePaddleActive: 'Kairos Performance Pro attivato tramite Paddle.',
    verifyPaddleError: 'Impossibile verificare automaticamente l’abbonamento Paddle.',
    paddleCheckoutError: 'Impossibile aprire il checkout sicuro Paddle.',
    paddleConnecting: 'Apertura pagamento sicuro...',
    payWithPaddle: 'Abbonati con Carta / Pay · {price}',
    paddleSandboxHint: 'Paddle Sandbox attivo · Tasse e fatture gestite da Paddle (MoR)',
    paddleLiveHint: 'Gestito da Paddle (Merchant of Record) · Carta, Apple Pay e Google Pay',
    paddleMissingTokenHint: 'Aggiungi PADDLE_API_KEY e VITE_PADDLE_CLIENT_TOKEN in Secrets per attivare il checkout integrato.',
    cardPaddleTab: 'Carta · Apple/Google Pay',
    promoEnabledPaddle: 'Codice promozionale abilitato su Paddle',
    expressAcceptTermsFirst: 'Accetta prima i Termini e Condizioni e l’Informativa sulla Privacy.',
    expressValidateError: 'Impossibile validare il portafoglio digitale.',
    expressConfirmError: 'Conferma pagamento express non riuscita.',
    expressProcessError: 'Errore nel pagamento con portafoglio digitale.',
    expressOneTap: 'Checkout express in 1 tocco',
    expressLoadError: 'Impossibile caricare Express Checkout.',
    expressOrCard: 'o paga con carta tramite Stripe',
    expressMissingPk: 'Aggiungi VITE_STRIPE_PUBLISHABLE_KEY (pk_test_...) in Secrets per Apple Pay & Google Pay 1-tap.',
    paywallReasons: {
      ai_coach: {
        title: 'Sblocca Registro Rapido & Coach IA',
        subtitle: 'Registra pasti, spese e allenamenti in linguaggio naturale con analisi IA istantanea.',
      },
      quick_log: {
        title: 'Sblocca il Registro Rapido in 2 Taps',
        subtitle: 'Passa a Pro per registrare pasti, spese e allenamenti all’istante da qualsiasi schermata.',
      },
      ai_photo_scan: {
        title: 'Sblocca Scansione Pasti con Foto IA',
        subtitle: 'Scatta una foto al piatto per stimare calorie e macro automaticamente in pochi secondi.',
      },
      unlimited_goals: {
        title: 'Obiettivi Attivi Illimitati per Pilastro',
        subtitle: 'Il piano gratuito include 1 obiettivo per pilastro. Passa a Pro per obiettivi multipli in parallelo.',
      },
      limits: {
        title: 'Sblocca Abitudini, Alimenti & Ricette Illimitati',
        subtitle: 'Hai raggiunto il limite gratuito (5 abitudini, 5 alimenti, 3 ricette). Passa a Pro senza limiti.',
      },
      analytics: {
        title: 'Simulatore FI, Scenari & Analytics Pro',
        subtitle: 'Sblocca proiezioni di indipendenza finanziaria, 3 scenari e metriche avanzate.',
      },
      pro_boost: {
        title: 'Moltiplicatore +25% XP & Scudi Extra',
        subtitle: 'Sali di livello 25% più velocemente ed estendi la riserva fino a 5 scudi settimanali.',
      },
      general: {
        title: 'Passa a Kairos Performance Pro',
        subtitle: 'Un unico abbonamento conveniente per Web, App Store e Google Play.',
      },
    },
    requireTermsToSubscribe: 'Accetta i Termini e Condizioni e la Privacy Policy prima di abbonarti.',
    annualPlan: 'Piano Annuale',
    savePct: 'Risparmia {pct}%',
    perYear: '/ anno',
    annualSubnote: '{price}/mese · 7 giorni gratis',
    monthlyPlan: 'Piano Mensile',
    perMonth: '/ mese',
    monthlySubnote: 'Fatturazione mensile · Annulla quando vuoi',
    appliedCreatorCode: 'Codice creator applicato:',
    promoEnabledStripe: 'Codice promozionale abilitato al checkout',
    setupNoticeTrialEligible: 'Avvia la prova gratuita di 7 giorni senza carta. Per abilitare i pagamenti web aggiungi Paddle (PADDLE_API_KEY + VITE_PADDLE_CLIENT_TOKEN) o PayPal in Impostazioni -> Guida.',
    setupNoticeNativeMissing: 'Chiavi pubbliche RevenueCat per iOS/Android non ancora configurate.',
    setupNoticeTrialUsed: 'Prova gratuita di 7 giorni già usata. Configura Paddle o PayPal in Impostazioni -> Guida.',
    billingSummaryTitle: 'Riepilogo addebito e cancellazione',
    billingSummaryAnnual: 'Abbonamento ricorrente di {price} USD all’anno. Imposte locali calcolate al checkout. Rinnovo automatico salvo disdetta.',
    billingSummaryAnnualWithTrial: 'Abbonamento ricorrente di {price} USD all’anno dopo {days} giorni gratis. Rinnovo automatico salvo disdetta.',
    billingSummaryMonthly: 'Abbonamento ricorrente di {price} USD al mese. Rinnovo automatico mensile salvo disdetta.',
    billingCancelHow: 'Come annullare: in qualsiasi momento senza penali da Impostazioni > Abbonamento (portale Paddle/PayPal) o Apple App Store / Google Play.',
    activatingTrial: 'Attivazione prova...',
    startFreeTrial7d: 'Inizia prova gratuita 7 giorni',
    connecting: 'Connessione...',
    continuePrice: 'Continua · {price}',
    webPaymentMethodAria: 'Metodo di pagamento web',
    cardStripeTab: 'Carta / Stripe',
    connectingStripe: 'Connessione a Stripe...',
    payWithStripe: 'Abbonati con Stripe · {price}',
    orTry7dNoCard: 'Oppure prova 7 giorni gratis senza carta',
    restorePurchases: 'Ripristina acquisti',
    securityFooterIos: 'Sicuro via Apple App Store · Rinnovo automatico',
    securityFooterAndroid: 'Sicuro via Google Play · Annulla quando vuoi',
    securityFooterWeb: 'Paddle (Merchant of Record: Carta, Apple Pay, Google Pay) o PayPal · USD · Annulla quando vuoi',
    termsShort: 'Termini',
    privacyShort: 'Privacy',
    planComparison: {
      quick_log_coach: {
        label: 'Registro Rapido & Coach IA',
        freeValue: 'Registro rapido 2-tap & ripeti',
        proValue: 'Coach IA multi-pilastro',
      },
      goals: {
        label: 'Obiettivi attivi per pilastro',
        freeValue: '1 per pilastro',
        proValue: 'Illimitati',
      },
      habits_library: {
        label: 'Abitudini, alimenti e ricette',
        freeValue: '5 abit. · 5 alim. · 3 ric.',
        proValue: 'Illimitati',
      },
      meal_scan: {
        label: 'Scansione pasti con foto IA',
        freeValue: 'Barcode + 2 foto/g con annuncio',
        proValue: 'Foto IA illimitate',
      },
      analytics: {
        label: 'Simulatore FI e scenari',
        freeValue: 'Calcolatrice base',
        proValue: 'Simulatore FI + 3 scenari',
      },
      insights: {
        label: 'Metriche runway & analisi Pro',
        freeValue: 'Riepilogo standard',
        proValue: 'Runway, aderenza & Pro',
      },
      gamification_boost: {
        label: 'Moltiplicatore XP & scudi',
        freeValue: '1x XP · fino a 3 scudi',
        proValue: '+25% XP · fino a 5 scudi',
      },
    },
  },
  emailVerification: {
    title: 'Verifica la tua email per sbloccare questa funzione',
    description: 'Per la sicurezza dell’account e la prevenzione frodi, conferma il link inviato alla tua email prima di gestire pagamenti, affiliazione o amici.',
    resendBtn: 'Invia di nuovo',
    sendingBtn: 'Invio...',
    refreshBtn: 'Ho verificato · Aggiorna',
    checkingBtn: 'Verifica...',
    sentSuccess: 'Email di verifica inviata. Controlla posta in arrivo o spam.',
    stillUnverified: 'La tua email risulta ancora non verificata. Apri il link ricevuto e riprova.',
    sendError: 'Impossibile inviare l’email di verifica in questo momento.',
    verifiedSuccess: 'Email verificata con successo!',
  },
  sandboxGuide: {
    ...en.sandboxGuide,
    copied: 'Copiato',
    copyKey: 'Copia chiave',
    ready: 'Pronto',
    auto: 'Auto',
    pending: 'In attesa',
    copyUrl: 'Copia URL',
    guideTitle: 'Guida al lancio web e pagamenti (Paddle MoR, PayPal & Store)',
    readyCountSuffix: 'pronti',
    hide: 'Nascondi',
    openGuide: 'Apri guida',
    tabPaddle: 'Paddle (Web MoR)',
    tabStripe: 'Stripe (Opzionale)',
    tabMobile: 'Mobile (Store)',
    tabAds: 'Annunci (Free)',
    launchReadinessTitle: 'Dominio e Conformità Legale Web',
    testing: 'Test in corso...',
    testConnectionsBtn: 'Testa connessioni di pagamento',
    connectedStatus: 'Connesso',
    authFailedStatus: 'Errore chiave',
    notConfiguredStatus: 'Non configurato',
  },
  legal: {
    disclaimerAria: 'Avviso informativo su salute e finanza',
    disclaimerText: 'Questo strumento ha scopo puramente informativo e non sostituisce il parere di un professionista certificato.',
    consentPrefix: 'Ho letto e accetto i',
    consentTerms: 'Termini e Condizioni',
    consentAnd: 'e la',
    consentPrivacy: 'Informativa sulla Privacy',
    legalLinksAria: 'Link legali',
    termsAndConditions: 'Termini e Condizioni',
    privacyPolicy: 'Informativa sulla Privacy',
    reportContentDmca: 'Segnala contenuto / DMCA',
    reportModalAria: 'Segnala contenuto o DMCA',
    reportModalTitle: 'Segnala contenuto / DMCA / Contatto',
    reportAcceptTermsError: 'Devi accettare Termini e Condizioni e Informativa sulla Privacy per inviare.',
    reportMinDetailsError: 'Descrivi il motivo con almeno 10 caratteri.',
    reportSubmitError: 'Impossibile inviare la segnalazione al momento.',
    reportRecordedTitle: 'Segnalazione registrata',
    reportRecordedDesc: 'Riferimento #{id}. Il nostro team esaminerà il contenuto segnalato secondo i Termini.',
    reportTypeLabel: 'Tipo di segnalazione',
    reportTypeUgc: 'Segnala contenuto utente (UGC)',
    reportTypeDmca: 'Violazione copyright / DMCA',
    reportTypeContact: 'Contatto generale / Privacy',
    reportRefLabel: 'Elemento o riferimento (opzionale)',
    reportRefPlaceholder: 'Es. Ricetta, nome utente o URL',
    reportEmailLabel: 'Email di contatto',
    reportDetailsLabel: 'Dettagli',
    reportDetailsPlaceholder: 'Descrivi il contenuto segnalato o la tua richiesta...',
    cancel: 'Annulla',
    submitting: 'Invio...',
    submitReport: 'Invia segnalazione',
    close: 'Chiudi',
    backToApp: 'Torna all’app',
    termsPageTitle: 'Termini e Condizioni d’Uso',
    privacyPageTitle: 'Informativa sulla Privacy',
    operatorLabel: 'Titolare:',
    taxIdLabel: 'ID fiscale:',
    lastUpdatedLabel: 'Ultimo aggiornamento:',
    termsSections: [
      ...en.legal.termsSections.slice(0, 6),
      {
        heading: '7. Abbonamenti, Fatturazione, Disdetta e Rimborsi',
        paragraphs: [
          '{appName} offre un piano gratuito con annunci e piani Pro trasparenti: {monthlyPrice} USD/mese o {annualPrice} USD/anno (con {trialDays} giorni di prova gratuita per nuovi abbonamenti idonei).',
          'Merchant of Record (MoR): i pagamenti web tramite Paddle.com Market Ltd ("Paddle") operano con modello Merchant of Record. Paddle agisce come rivenditore autorizzato, calcola automaticamente IVA o imposte locali ed emette fatture fiscali.',
          'Disdetta e rimborsi: annulla in qualsiasi momento da Impostazioni > Abbonamento (portale Paddle/PayPal) o da Apple App Store / Google Play. I rimborsi entro 7 giorni senza uso intensivo o per addebiti duplicati possono essere richiesti via {contactEmail} o dalla ricevuta Paddle.',
        ],
      },
      ...en.legal.termsSections.slice(7),
    ],
    privacySections: en.legal.privacySections,
  },
};

export const MONETIZATION_LEGAL_BUNDLES: Record<AppLanguage, MonetizationLegalTranslations> = {
  es,
  en,
  pt,
  fr,
  de,
  it,
};

export function getMonetizationLegalTranslations(
  language: AppLanguage | string = 'es'
): MonetizationLegalTranslations {
  if (language in MONETIZATION_LEGAL_BUNDLES) {
    return MONETIZATION_LEGAL_BUNDLES[language as AppLanguage];
  }
  return MONETIZATION_LEGAL_BUNDLES.en;
}
