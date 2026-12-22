# Kairos Performance — Guía de publicación en Google Play y App Store

Kairos Performance ya está configurado con **PWA (`vite-plugin-pwa`)** y **Capacitor (`capacitor.config.ts`)**, listo para instalarse directamente desde el navegador en iOS/Android o empaquetarse como aplicación nativa para **Google Play Store (`.aab`)** y **Apple App Store (`.ipa`)**.

> **Nota técnica**: Este entorno de ejecución construye la aplicación web/API en Linux y no incluye Xcode (macOS) ni Android Studio SDK para firmar binarios `.ipa` / `.aab` directamente desde aquí. Por eso incluimos toda la configuración nativa lista para compilar en tu equipo o en CI/CD.

---

## Opción 1: Instalación inmediata como App Móvil (PWA)
1. Abre la URL publicada de Kairos Performance en **Chrome (Android)** o **Safari (iOS)**.
2. Usa el botón **"Install Mobile App"** (Android/Chrome) o **"Install on iPhone"** (Safari → Compartir → Agregar a pantalla de inicio).
3. Se ejecutará en modo `standalone` (pantalla completa sin barra de navegador), con barra inferior móvil ergonómica y soporte de caché offline.

---

## Opción 2: Publicar en Google Play Store (Android `.aab`) con Capacitor
Requisitos locales: **Node.js 20+**, **Android Studio** (SDK + Java 17) y cuenta de **Google Play Console**.

1. Configura la URL de tu backend en `.env`:
   ```bash
   VITE_API_BASE_URL="https://TU_DOMINIO_EN_PRODUCCION"
   ```
2. Compila la web app y crea el proyecto nativo Android:
   ```bash
   npm run build
   npm run cap:android
   npm run cap:sync
   ```
3. Abre Android Studio para firmar el App Bundle (`.aab`):
   ```bash
   npx cap open android
   ```
   En Android Studio: **Build → Generate Signed Bundle / APK → Android App Bundle (`.aab`)** y súbelo a Google Play Console.

*(Alternativa rápida para Android si ya está publicada como HTTPS PWA: usar **PWABuilder** o **Bubblewrap** para generar un Trusted Web Activity `.aab` apuntando a tu dominio.)*

---

## Opción 3: Publicar en Apple App Store (iOS `.ipa`) con Capacitor
Requisitos locales: **Mac con Xcode 15+**, **CocoaPods** y cuenta de **Apple Developer Program**.

1. Configura `VITE_API_BASE_URL` apuntando a tu servidor HTTPS en producción.
2. Compila y sincroniza iOS:
   ```bash
   npm run build
   npm run cap:ios
   npm run cap:sync
   ```
3. Abre Xcode y archiva para App Store Connect:
   ```bash
   npx cap open ios
   ```
   En Xcode: selecciona tu Team de firma en *Signing & Capabilities*, usa **Product → Archive** y **Distribute App → App Store Connect**.
   *(Recuerda incluir tu URL scheme/dominio autorizado en Firebase Authentication → Authorized domains y Google Sign-In para iOS si usas OAuth nativo).*
