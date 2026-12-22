import type { AppLanguage } from '../../types/domain.ts';

export interface MobileDownloadCopy {
  downloadAppBtn: string;
  androidBtn: string;
  iphoneBtn: string;
  androidSub: string;
  iphoneSub: string;
  installedBadge: string;
  modalTitle: string;
  modalSubtitle: string;
  appMeta: string;
  androidTab: string;
  iphoneTab: string;
  installNowAndroid: string;
  installing: string;
  installedSuccess: string;
  androidStepsTitle: string;
  androidSteps: [string, string, string];
  androidOptimizedTitle: string;
  androidOptimizedItems: [string, string, string];
  iphoneOpenSafariWarn: string;
  iphoneStepsTitle: string;
  iphoneSteps: [string, string, string];
  iphoneOptimizedTitle: string;
  iphoneOptimizedItems: [string, string, string];
  copyLinkBtn: string;
  copiedLinkBtn: string;
  shareToPhoneBtn: string;
  closeBtn: string;
  openInSafariHint: string;
  scanQrTitle: string;
  scanQrDesc: string;
  showQrBtn: string;
  hideQrBtn: string;
  interactiveHint: string;
  safariShareLabel: string;
  safariAddHomeLabel: string;
  safariAddConfirmLabel: string;
  chromeBrowserLabel: string;
  chromeMenuLabel: string;
  chromeInstallLabel: string;
  privatePreviewQrTitle: string;
  privatePreviewQrDesc: string;
  publicUrlPlaceholder: string;
  applyPublicUrlBtn: string;
  resetPublicUrlBtn: string;
  invalidPublicUrlMsg: string;
  showPreviewQrBtn: string;
  hidePreviewQrBtn: string;
  qrTargetLabel: string;
  sharedAuthHint: string;
}

const DOWNLOAD_COPY: Record<AppLanguage, MobileDownloadCopy> = {
  es: {
    downloadAppBtn: 'Descargar App',
    androidBtn: 'Descargar para Android',
    iphoneBtn: 'Descargar para iPhone',
    androidSub: 'Instalación directa PWA + accesos rápidos',
    iphoneSub: 'Optimizada para Safari, Dynamic Island y Offline',
    installedBadge: 'App instalada en este dispositivo',
    modalTitle: 'Kairos Performance',
    modalSubtitle: 'Instálala en segundos sin tienda ni descargas pesadas.',
    appMeta: 'studio.kairos.app · Offline · 0 MB',
    androidTab: 'Android',
    iphoneTab: 'iPhone (iOS)',
    installNowAndroid: 'Instalar ahora en Android',
    installing: 'Abriendo instalador...',
    installedSuccess: 'Instalada correctamente en este equipo.',
    androidStepsTitle: 'Cómo instalar en Android (Chrome / Edge / Samsung)',
    androidSteps: [
      'Abre esta página en Google Chrome (si estás en otra app, copia el enlace).',
      'Toca el menú ⋮ en la esquina superior derecha.',
      'Selecciona «Instalar aplicación» o «Añadir a pantalla de inicio».',
    ],
    androidOptimizedTitle: 'Optimizada para Android',
    androidOptimizedItems: [
      'Ícono adaptativo en pantalla de inicio con accesos directos al mantener pulsado (Hoy, Entreno, Finanzas).',
      'Carga sin conexión mediante Service Worker y respuesta táctil inmediata (44–48 px).',
      'Modo pantalla completa sin barras de navegación ni consumo extra de batería.',
    ],
    iphoneOpenSafariWarn: 'En iPhone debes abrir este enlace en Safari para ver la opción «Añadir a pantalla de inicio».',
    iphoneStepsTitle: 'Cómo instalar en iPhone / iPad (Safari)',
    iphoneSteps: [
      'Toca el botón Compartir (cuadro con flecha hacia arriba) en la barra inferior de Safari.',
      'Desliza hacia abajo y elige «Añadir a pantalla de inicio».',
      'Confirma tocando «Añadir» arriba a la derecha.',
    ],
    iphoneOptimizedTitle: 'Optimizada para iPhone',
    iphoneOptimizedItems: [
      'Adaptada a Dynamic Island, notch y barra inferior con márgenes seguros (safe-area).',
      'Campos de 16 px sin zoom automático accidental y gestos fluidos a 60 fps.',
      'Ícono nativo de alta definición y funcionamiento offline con caché local.',
    ],
    copyLinkBtn: 'Copiar enlace',
    copiedLinkBtn: 'Enlace copiado',
    shareToPhoneBtn: 'Enviar al móvil',
    closeBtn: 'Cerrar',
    openInSafariHint: 'Copia el enlace y ábrelo en Safari',
    scanQrTitle: 'Escanea con tu cámara',
    scanQrDesc: 'Apunta la cámara de tu iPhone o Android para abrir e instalar al instante.',
    showQrBtn: 'Código QR',
    hideQrBtn: 'Ocultar QR',
    interactiveHint: 'Toca un paso para ver exactamente dónde pulsar',
    safariShareLabel: 'Compartir',
    safariAddHomeLabel: 'Añadir a pantalla de inicio',
    safariAddConfirmLabel: 'Añadir',
    chromeBrowserLabel: 'Abrir en Chrome',
    chromeMenuLabel: 'Menú ⋮',
    chromeInstallLabel: 'Instalar aplicación',
    privatePreviewQrTitle: 'Vista previa privada: el QR requiere publicar',
    privatePreviewQrDesc:
      'Este enlace de desarrollo (ais-dev) solo funciona en tu sesión de AI Studio; al escanearlo desde otro móvil dirá «No tienes permiso». Publica o comparte la app primero, o pega tu enlace público aquí.',
    publicUrlPlaceholder: 'https://tu-app-publica.run.app',
    applyPublicUrlBtn: 'Usar URL',
    resetPublicUrlBtn: 'Quitar',
    invalidPublicUrlMsg: 'Usa una URL pública válida (https://...) que no sea ais-dev ni localhost.',
    showPreviewQrBtn: 'Ver QR de vista previa',
    hidePreviewQrBtn: 'Ocultar QR',
    qrTargetLabel: 'Destino del QR:',
    sharedAuthHint: 'Si tu enlace compartido restringe acceso, inicia sesión con la cuenta autorizada.',
  },
  en: {
    downloadAppBtn: 'Download App',
    androidBtn: 'Download for Android',
    iphoneBtn: 'Download for iPhone',
    androidSub: 'Direct install + launcher shortcuts',
    iphoneSub: 'Tuned for Safari, Dynamic Island & offline',
    installedBadge: 'App installed on this device',
    modalTitle: 'Kairos Performance',
    modalSubtitle: 'Device-tuned install for Android and iPhone with offline support.',
    appMeta: 'studio.kairos.app · Offline · 0 MB',
    androidTab: 'Android',
    iphoneTab: 'iPhone (iOS)',
    installNowAndroid: 'Install Now on Android',
    installing: 'Opening installer...',
    installedSuccess: 'Installed cleanly on this device.',
    androidStepsTitle: 'Install on Android (Chrome / Edge / Samsung)',
    androidSteps: [
      'Open this link in Google Chrome (copy the URL if viewing inside another app).',
      'Tap the ⋮ menu button in the top-right corner.',
      'Tap "Install app" or "Add to Home screen".',
    ],
    androidOptimizedTitle: 'Optimized for Android',
    androidOptimizedItems: [
      'Adaptive home-screen icon with long-press shortcuts (Today, Workout, Finances).',
      'Offline-ready Service Worker cache and zero-delay 44–48px touch targets.',
      'Standalone full-screen launch without browser chrome.',
    ],
    iphoneOpenSafariWarn: 'On iPhone, open this link in Safari to see "Add to Home Screen".',
    iphoneStepsTitle: 'Install on iPhone / iPad (Safari)',
    iphoneSteps: [
      'Tap the Share button (square with upward arrow) in Safari’s bottom toolbar.',
      'Scroll down and tap "Add to Home Screen".',
      'Tap "Add" in the top-right corner to finish.',
    ],
    iphoneOptimizedTitle: 'Optimized for iPhone',
    iphoneOptimizedItems: [
      'Safe-area layout tuned for Dynamic Island, notch, and Home Indicator.',
      '16px tap inputs prevent unwanted auto-zoom with 60 fps momentum scrolling.',
      'Retina 180px Apple Touch icon and offline Service Worker persistence.',
    ],
    copyLinkBtn: 'Copy link',
    copiedLinkBtn: 'Link copied',
    shareToPhoneBtn: 'Send to phone',
    closeBtn: 'Close',
    openInSafariHint: 'Copy link and open in Safari',
    scanQrTitle: 'Scan with phone camera',
    scanQrDesc: 'Point your iPhone or Android camera to open and install immediately.',
    showQrBtn: 'QR Code',
    hideQrBtn: 'Hide QR',
    interactiveHint: 'Tap a step to preview the exact button',
    safariShareLabel: 'Share',
    safariAddHomeLabel: 'Add to Home Screen',
    safariAddConfirmLabel: 'Add',
    chromeBrowserLabel: 'Open in Chrome',
    chromeMenuLabel: 'Menu ⋮',
    chromeInstallLabel: 'Install app',
    privatePreviewQrTitle: 'Private preview: publish to scan from any phone',
    privatePreviewQrDesc:
      'This AI Studio dev preview link (ais-dev) is locked to your current desktop session, so phones show "No permission". Publish or share the app first, or paste your public URL below.',
    publicUrlPlaceholder: 'https://your-public-app.run.app',
    applyPublicUrlBtn: 'Apply',
    resetPublicUrlBtn: 'Reset',
    invalidPublicUrlMsg: 'Enter a valid public https:// URL (not ais-dev or localhost).',
    showPreviewQrBtn: 'Show preview QR anyway',
    hidePreviewQrBtn: 'Hide QR',
    qrTargetLabel: 'QR link:',
    sharedAuthHint: 'If your shared link restricts access, sign in with an authorized Google account.',
  },
  pt: {
    downloadAppBtn: 'Baixar App',
    androidBtn: 'Baixar para Android',
    iphoneBtn: 'Baixar para iPhone',
    androidSub: 'Instalação direta + atalhos',
    iphoneSub: 'Otimizado para Safari, Dynamic Island e offline',
    installedBadge: 'App instalado neste dispositivo',
    modalTitle: 'Kairos Performance',
    modalSubtitle: 'Otimizado para Android e iPhone com suporte offline.',
    appMeta: 'studio.kairos.app · Offline · 0 MB',
    androidTab: 'Android',
    iphoneTab: 'iPhone (iOS)',
    installNowAndroid: 'Instalar no Android',
    installing: 'Abrindo instalador...',
    installedSuccess: 'Instalado neste dispositivo.',
    androidStepsTitle: 'Como instalar no Android (Chrome / Edge)',
    androidSteps: [
      'Abra este link no Google Chrome.',
      'Toque no menu ⋮ no canto superior direito.',
      'Selecione "Instalar aplicativo" ou "Adicionar à tela inicial".',
    ],
    androidOptimizedTitle: 'Otimizado para Android',
    androidOptimizedItems: [
      'Ícone adaptativo com atalhos rápidos ao segurar (Hoje, Treino, Finanças).',
      'Cache offline com Service Worker e botões de toque amplos (44–48 px).',
      'Tela cheia sem barras do navegador.',
    ],
    iphoneOpenSafariWarn: 'No iPhone, abra este link no Safari para adicionar à Tela de Início.',
    iphoneStepsTitle: 'Como instalar no iPhone / iPad (Safari)',
    iphoneSteps: [
      'Toque no botão Compartilhar (quadrado com seta) na barra inferior do Safari.',
      'Role e toque em "Adicionar à Tela de Início".',
      'Toque em "Adicionar" no canto superior direito.',
    ],
    iphoneOptimizedTitle: 'Otimizado para iPhone',
    iphoneOptimizedItems: [
      'Margens seguras para Dynamic Island, notch e barra inferior do iOS.',
      'Campos de 16 px sem zoom acidental e rolagem fluida de 60 fps.',
      'Ícone Retina e modo offline integrado.',
    ],
    copyLinkBtn: 'Copiar link',
    copiedLinkBtn: 'Link copiado',
    shareToPhoneBtn: 'Enviar ao celular',
    closeBtn: 'Fechar',
    openInSafariHint: 'Copie o link e abra no Safari',
    scanQrTitle: 'Escaneie com a câmera',
    scanQrDesc: 'Aponte a câmera do celular para abrir e instalar na hora.',
    showQrBtn: 'Código QR',
    hideQrBtn: 'Ocultar QR',
    interactiveHint: 'Toque em um passo para ver onde pressionar',
    safariShareLabel: 'Compartilhar',
    safariAddHomeLabel: 'Adicionar à Tela de Início',
    safariAddConfirmLabel: 'Adicionar',
    chromeBrowserLabel: 'Abrir no Chrome',
    chromeMenuLabel: 'Menu ⋮',
    chromeInstallLabel: 'Instalar aplicativo',
    privatePreviewQrTitle: 'Prévia privada: publique para usar o QR',
    privatePreviewQrDesc:
      'Este link de desenvolvimento (ais-dev) é exclusivo da sua sessão do AI Studio e exibe "Sem permissão" no celular. Publique o app primeiro ou cole sua URL pública abaixo.',
    publicUrlPlaceholder: 'https://seu-app-publico.run.app',
    applyPublicUrlBtn: 'Aplicar',
    resetPublicUrlBtn: 'Limpar',
    invalidPublicUrlMsg: 'Informe uma URL pública válida (https://...) sem ais-dev nem localhost.',
    showPreviewQrBtn: 'Mostrar QR de prévia',
    hidePreviewQrBtn: 'Ocultar QR',
    qrTargetLabel: 'Link do QR:',
    sharedAuthHint: 'Se o link compartilhado restringir acesso, entre com a conta autorizada.',
  },
  fr: {
    downloadAppBtn: 'Télécharger l’app',
    androidBtn: 'Télécharger pour Android',
    iphoneBtn: 'Télécharger pour iPhone',
    androidSub: 'Installation directe + raccourcis',
    iphoneSub: 'Optimisé Safari, Dynamic Island et hors-ligne',
    installedBadge: 'Application installée sur cet appareil',
    modalTitle: 'Kairos Performance',
    modalSubtitle: 'Optimisé pour Android et iPhone avec fonctionnement hors-ligne.',
    appMeta: 'studio.kairos.app · Hors-ligne · 0 Mo',
    androidTab: 'Android',
    iphoneTab: 'iPhone (iOS)',
    installNowAndroid: 'Installer sur Android',
    installing: 'Ouverture...',
    installedSuccess: 'Installée sur cet appareil.',
    androidStepsTitle: 'Installation sur Android (Chrome / Edge)',
    androidSteps: [
      'Ouvrez ce lien dans Google Chrome.',
      'Appuyez sur le menu ⋮ en haut à droite.',
      'Choisissez « Installer l’application » ou « Ajouter à l’écran d’accueil ».',
    ],
    androidOptimizedTitle: 'Optimisé pour Android',
    androidOptimizedItems: [
      'Icône adaptative avec raccourcis par appui long (Aujourd’hui, Sport, Finances).',
      'Cache hors-ligne Service Worker et cibles tactiles 44–48 px.',
      'Affichage plein écran sans barre d’adresse.',
    ],
    iphoneOpenSafariWarn: 'Sur iPhone, ouvrez ce lien dans Safari pour voir « Sur l’écran d’accueil ».',
    iphoneStepsTitle: 'Installation sur iPhone / iPad (Safari)',
    iphoneSteps: [
      'Appuyez sur Partager (icône flèche vers le haut) dans Safari.',
      'Faites défiler et touchez « Sur l’écran d’accueil ».',
      'Confirmez avec « Ajouter » en haut à droite.',
    ],
    iphoneOptimizedTitle: 'Optimisé pour iPhone',
    iphoneOptimizedItems: [
      'Adaptation safe-area pour Dynamic Island, encoche et barre d’accueil.',
      'Champs 16 px sans zoom automatique et défilement fluide 60 fps.',
      'Icône Apple Touch haute netteté et accès hors-ligne.',
    ],
    copyLinkBtn: 'Copier le lien',
    copiedLinkBtn: 'Lien copié',
    shareToPhoneBtn: 'Envoyer au mobile',
    closeBtn: 'Fermer',
    openInSafariHint: 'Copier le lien et ouvrir dans Safari',
    scanQrTitle: 'Scanner avec le téléphone',
    scanQrDesc: 'Scannez avec la caméra pour ouvrir et installer immédiatement.',
    showQrBtn: 'Code QR',
    hideQrBtn: 'Masquer QR',
    interactiveHint: 'Touchez une étape pour visualiser le bouton',
    safariShareLabel: 'Partager',
    safariAddHomeLabel: 'Sur l’écran d’accueil',
    safariAddConfirmLabel: 'Ajouter',
    chromeBrowserLabel: 'Ouvrir dans Chrome',
    chromeMenuLabel: 'Menu ⋮',
    chromeInstallLabel: 'Installer l’application',
    privatePreviewQrTitle: 'Aperçu privé : publiez pour scanner le QR',
    privatePreviewQrDesc:
      'Ce lien de développement (ais-dev) est limité à votre session AI Studio et affiche « Vous n’avez pas la permission » sur mobile. Publiez l’app d’abord ou collez votre URL publique ci-dessous.',
    publicUrlPlaceholder: 'https://votre-app-publique.run.app',
    applyPublicUrlBtn: 'Appliquer',
    resetPublicUrlBtn: 'Réinitialiser',
    invalidPublicUrlMsg: 'Entrez une URL publique https:// valide (hors ais-dev et localhost).',
    showPreviewQrBtn: 'Afficher le QR d’aperçu',
    hidePreviewQrBtn: 'Masquer QR',
    qrTargetLabel: 'Lien du QR :',
    sharedAuthHint: 'Si le lien partagé restreint l’accès, connectez-vous avec le compte autorisé.',
  },
  de: {
    downloadAppBtn: 'App laden',
    androidBtn: 'Für Android laden',
    iphoneBtn: 'Für iPhone laden',
    androidSub: 'Direkte Installation + App-Shortcuts',
    iphoneSub: 'Optimiert für Safari, Dynamic Island & Offline',
    installedBadge: 'App auf diesem Gerät installiert',
    modalTitle: 'Kairos Performance',
    modalSubtitle: 'Optimiert für Android und iPhone mit Offline-Nutzung.',
    appMeta: 'studio.kairos.app · Offline · 0 MB',
    androidTab: 'Android',
    iphoneTab: 'iPhone (iOS)',
    installNowAndroid: 'Jetzt auf Android installieren',
    installing: 'Installationsdialog öffnet...',
    installedSuccess: 'Erfolgreich installiert.',
    androidStepsTitle: 'Installation auf Android (Chrome / Edge)',
    androidSteps: [
      'Öffne diese Seite in Google Chrome.',
      'Tippe oben rechts auf das Menü ⋮.',
      'Wähle „App installieren“ oder „Zum Startbildschirm hinzufügen“.',
    ],
    androidOptimizedTitle: 'Für Android optimiert',
    androidOptimizedItems: [
      'Adaptives App-Symbol mit Schnellzugriff beim Gedrückthalten (Heute, Training, Finanzen).',
      'Offline-Cache via Service Worker und 44–48 px Touch-Felder.',
      'Vollbild-Start ohne Browser-Leiste.',
    ],
    iphoneOpenSafariWarn: 'Öffne diesen Link auf dem iPhone in Safari, um „Zum Home-Bildschirm“ zu nutzen.',
    iphoneStepsTitle: 'Installation auf iPhone / iPad (Safari)',
    iphoneSteps: [
      'Tippe unten in Safari auf Teilen (Quadrat mit Pfeil nach oben).',
      'Scrolle nach unten und wähle „Zum Home-Bildschirm“.',
      'Tippe oben rechts auf „Hinzufügen“.',
    ],
    iphoneOptimizedTitle: 'Für iPhone optimiert',
    iphoneOptimizedItems: [
      'Safe-Area-Layout für Dynamic Island, Notch und Home-Leiste.',
      '16 px Eingabefelder ohne ungewolltes Auto-Zoomen und 60 fps Scrolling.',
      'Hochauflösendes Apple-Touch-Symbol und Offline-Cache.',
    ],
    copyLinkBtn: 'Link kopieren',
    copiedLinkBtn: 'Kopiert',
    shareToPhoneBtn: 'An Handy senden',
    closeBtn: 'Schließen',
    openInSafariHint: 'Link kopieren und in Safari öffnen',
    scanQrTitle: 'Mit Kamera scannen',
    scanQrDesc: 'Richte deine Smartphone-Kamera auf den Code für den Direktstart.',
    showQrBtn: 'QR-Code',
    hideQrBtn: 'QR ausblenden',
    interactiveHint: 'Tippe auf einen Schritt zur Vorschau',
    safariShareLabel: 'Teilen',
    safariAddHomeLabel: 'Zum Home-Bildschirm',
    safariAddConfirmLabel: 'Hinzufügen',
    chromeBrowserLabel: 'In Chrome öffnen',
    chromeMenuLabel: 'Menü ⋮',
    chromeInstallLabel: 'App installieren',
    privatePreviewQrTitle: 'Private Vorschau: App zum Scannen veröffentlichen',
    privatePreviewQrDesc:
      'Dieser Entwickler-Link (ais-dev) gilt nur für deine AI-Studio-Sitzung und zeigt auf dem Handy „Keine Berechtigung“. Veröffentliche die App zuerst oder füge unten deine öffentliche URL ein.',
    publicUrlPlaceholder: 'https://deine-oeffentliche-app.run.app',
    applyPublicUrlBtn: 'Übernehmen',
    resetPublicUrlBtn: 'Zurücksetzen',
    invalidPublicUrlMsg: 'Gib eine gültige öffentliche https://-URL ein (kein ais-dev oder localhost).',
    showPreviewQrBtn: 'Vorschau-QR anzeigen',
    hidePreviewQrBtn: 'QR ausblenden',
    qrTargetLabel: 'QR-Ziel:',
    sharedAuthHint: 'Falls der Link eingeschränkt ist, melde dich mit dem berechtigten Konto an.',
  },
  it: {
    downloadAppBtn: 'Scarica App',
    androidBtn: 'Scarica per Android',
    iphoneBtn: 'Scarica per iPhone',
    androidSub: 'Installazione diretta + scorciatoie',
    iphoneSub: 'Ottimizzata per Safari, Dynamic Island e offline',
    installedBadge: 'App installata su questo dispositivo',
    modalTitle: 'Kairos Performance',
    modalSubtitle: 'Ottimizzata per Android e iPhone con supporto offline.',
    appMeta: 'studio.kairos.app · Offline · 0 MB',
    androidTab: 'Android',
    iphoneTab: 'iPhone (iOS)',
    installNowAndroid: 'Installa ora su Android',
    installing: 'Apertura installer...',
    installedSuccess: 'Installata su questo dispositivo.',
    androidStepsTitle: 'Come installare su Android (Chrome / Edge)',
    androidSteps: [
      'Apri questa pagina in Google Chrome.',
      'Tocca il menu ⋮ in alto a destra.',
      'Seleziona «Installa app» o «Aggiungi a schermata Home».',
    ],
    androidOptimizedTitle: 'Ottimizzata per Android',
    androidOptimizedItems: [
      'Icona adattiva con scorciatoie rapide tenendo premuto (Oggi, Allenamento, Finanze).',
      'Cache offline con Service Worker e pulsanti tattili da 44–48 px.',
      'Schermo intero senza barre del browser.',
    ],
    iphoneOpenSafariWarn: 'Su iPhone apri questo link in Safari per trovare «Aggiungi alla schermata Home».',
    iphoneStepsTitle: 'Come installare su iPhone / iPad (Safari)',
    iphoneSteps: [
      'Tocca Condividi (riquadro con freccia verso l’alto) nella barra inferiore di Safari.',
      'Scorri e tocca «Aggiungi alla schermata Home».',
      'Conferma toccando «Aggiungi» in alto a destra.',
    ],
    iphoneOptimizedTitle: 'Ottimizzata per iPhone',
    iphoneOptimizedItems: [
      'Layout safe-area adattato a Dynamic Island, notch e barra inferiore.',
      'Campi da 16 px senza zoom automatico e scorrimento fluido a 60 fps.',
      'Icona Retina Apple Touch e funzionamento offline.',
    ],
    copyLinkBtn: 'Copia link',
    copiedLinkBtn: 'Link copiato',
    shareToPhoneBtn: 'Invia al telefono',
    closeBtn: 'Chiudi',
    openInSafariHint: 'Copia il link e aprilo in Safari',
    scanQrTitle: 'Scansiona con la fotocamera',
    scanQrDesc: 'Inquadra il codice con iPhone o Android per aprire e installare subito.',
    showQrBtn: 'Codice QR',
    hideQrBtn: 'Nascondi QR',
    interactiveHint: 'Tocca un passaggio per vedere dove premere',
    safariShareLabel: 'Condividi',
    safariAddHomeLabel: 'Aggiungi alla schermata Home',
    safariAddConfirmLabel: 'Aggiungi',
    chromeBrowserLabel: 'Apri in Chrome',
    chromeMenuLabel: 'Menu ⋮',
    chromeInstallLabel: 'Installa app',
    privatePreviewQrTitle: 'Anteprima privata: pubblica per usare il QR',
    privatePreviewQrDesc:
      'Questo link di sviluppo (ais-dev) funziona solo nella tua sessione AI Studio e mostra «Permesso negato» sul telefono. Pubblica prima l’app o incolla qui il tuo URL pubblico.',
    publicUrlPlaceholder: 'https://tua-app-pubblica.run.app',
    applyPublicUrlBtn: 'Applica',
    resetPublicUrlBtn: 'Ripristina',
    invalidPublicUrlMsg: 'Inserisci un URL pubblico https:// valido (non ais-dev o localhost).',
    showPreviewQrBtn: 'Mostra QR anteprima',
    hidePreviewQrBtn: 'Nascondi QR',
    qrTargetLabel: 'Link QR:',
    sharedAuthHint: 'Se il link condiviso limita l’accesso, accedi con l’account autorizzato.',
  },
};

export function getMobileDownloadCopy(language: AppLanguage): MobileDownloadCopy {
  return DOWNLOAD_COPY[language] ?? DOWNLOAD_COPY.en;
}
