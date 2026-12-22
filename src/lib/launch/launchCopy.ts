import type { AppLanguage } from '../../types/domain.ts';

export type LegalTab = 'privacy' | 'terms' | 'refunds';

export interface LaunchCopy {
  footer: {
    privacy: string;
    terms: string;
    refunds: string;
    feedback: string;
  };
  legal: {
    title: string;
    updated: string;
    contactLabel: string;
    close: string;
    tabs: Record<LegalTab, string>;
    sections: Record<LegalTab, { intro: string; bullets: string[] }>;
  };
  feedback: {
    title: string;
    subtitle: string;
    categoryLabel: string;
    categories: {
      bug: string;
      feature: string;
      question: string;
    };
    ratingLabel: string;
    messageLabel: string;
    messagePlaceholder: string;
    emailLabel: string;
    emailPlaceholder: string;
    submit: string;
    submitting: string;
    successTitle: string;
    successBody: string;
    done: string;
    errorFallback: string;
    minLengthError: string;
    close: string;
  };
  supportRow: {
    title: string;
    subtitle: string;
    sendFeedback: string;
    reportBug: string;
    privacy: string;
    terms: string;
    refunds: string;
  };
  admin: {
    title: string;
    subtitle: string;
    refresh: string;
    refreshing: string;
    readinessTitle: string;
    telemetryTitle: string;
    feedbackTitle: string;
    noFeedback: string;
    noErrors: string;
    topEvents: string;
    recentErrors: string;
    errors24h: string;
    events24h: string;
    openFeedback: string;
    markResolved: string;
    reopen: string;
    statusOk: string;
    statusSandbox: string;
    statusMissing: string;
    statusActive: string;
    checks: {
      database: string;
      gemini: string;
      paddle: string;
      paypal: string;
      canonicalHttps: string;
      adminEmails: string;
      aiQuota: string;
    };
    aiQuotaDetail: string;
    errorLoad: string;
    tabChecklist: string;
    tabHealth: string;
    tabInbox: string;
    externalNote: string;
  };
  errorBoundary: {
    reportButton: string;
  };
}

export const SUPPORT_CONTACT_EMAIL = 'gaelobusiness@gmail.com';

export const LAUNCH_COPY: Record<AppLanguage, LaunchCopy> = {
  en: {
    footer: {
      privacy: 'Privacy',
      terms: 'Terms',
      refunds: 'Refunds',
      feedback: 'Feedback',
    },
    legal: {
      title: 'Legal & Privacy',
      updated: 'Effective 2026',
      contactLabel: 'Support & legal contact',
      close: 'Close',
      tabs: {
        privacy: 'Privacy',
        terms: 'Terms',
        refunds: 'Refunds',
      },
      sections: {
        privacy: {
          intro: 'Kairos Performance stores only the data you enter to power your Economic, Physical, and Mental tracking.',
          bullets: [
            'Your workouts, meals, finances, and focus logs are private to your account and never sold to third parties.',
            'Optional AI features (receipt scanning, meal estimates, briefings) process only the request you submit and are protected by daily quotas.',
            'You can export all your data or permanently delete your account anytime from Settings.',
            'Anonymous error diagnostics contain no personal logs, passwords, or payment details.',
          ],
        },
        terms: {
          intro: 'By using Kairos Performance, you agree to use the workspace responsibly and for personal tracking.',
          bullets: [
            'Financial, nutrition, and workout insights are informational tools and do not replace licensed medical, fitness, or financial advice.',
            'You keep full ownership of your data. Do not upload unlawful content or abuse automated endpoints.',
            'Subscriptions renew automatically according to the plan selected unless canceled before the renewal date.',
            'We may update features or limits to keep the service reliable and fast.',
          ],
        },
        refunds: {
          intro: 'We keep billing transparent and cancellation simple across web and mobile.',
          bullets: [
            'You can cancel your Pro subscription at any time; access continues through the end of the current billing period.',
            'Eligible refund requests made within 14 days of your initial web purchase can be sent to our support email below.',
            'Purchases made via Apple App Store or Google Play are refunded directly through the respective store.',
            'Include the email associated with your account so we can review your request quickly.',
          ],
        },
      },
    },
    feedback: {
      title: 'Send feedback',
      subtitle: 'Spot a bug or have an idea to improve Kairos? It goes straight to the team.',
      categoryLabel: 'Type',
      categories: {
        bug: 'Bug report',
        feature: 'Feature idea',
        question: 'Question',
      },
      ratingLabel: 'Experience rating (optional)',
      messageLabel: 'Message',
      messagePlaceholder: 'Describe what happened or what you would love to see next...',
      emailLabel: 'Reply email (optional)',
      emailPlaceholder: 'you@example.com',
      submit: 'Send message',
      submitting: 'Sending...',
      successTitle: 'Thanks for sharing!',
      successBody: 'Your note has been logged and will be reviewed shortly.',
      done: 'Done',
      errorFallback: 'Could not send feedback right now. Please try again in a moment.',
      minLengthError: 'Please write at least 5 characters.',
      close: 'Close',
    },
    supportRow: {
      title: 'Support & Legal',
      subtitle: 'Send feedback, report an issue, or review our concise privacy, terms, and refund policies.',
      sendFeedback: 'Send feedback',
      reportBug: 'Report bug',
      privacy: 'Privacy',
      terms: 'Terms',
      refunds: 'Refunds',
    },
    admin: {
      title: 'Launch & Health',
      subtitle: 'Admin-only readiness checks, 24h error/funnel summary, and user feedback inbox.',
      refresh: 'Refresh',
      refreshing: 'Refreshing...',
      readinessTitle: 'Production readiness',
      telemetryTitle: 'Last 24 hours',
      feedbackTitle: 'Feedback inbox',
      noFeedback: 'No feedback messages yet.',
      noErrors: 'No client errors recorded in the last 24 hours.',
      topEvents: 'Top events (24h)',
      recentErrors: 'Recent errors',
      errors24h: 'Errors (24h)',
      events24h: 'Events (24h)',
      openFeedback: 'Open feedback',
      markResolved: 'Mark resolved',
      reopen: 'Reopen',
      statusOk: 'Ready',
      statusSandbox: 'Sandbox',
      statusMissing: 'Not set',
      statusActive: 'Active',
      checks: {
        database: 'Database connection',
        gemini: 'AI engine key',
        paddle: 'Paddle billing',
        paypal: 'PayPal billing',
        canonicalHttps: 'HTTPS canonical domain',
        adminEmails: 'Admin access list',
        aiQuota: 'AI daily cost guardrails',
      },
      aiQuotaDetail: 'Free: {free}/day · Pro: {pro}/day',
      errorLoad: 'Unable to load admin launch diagnostics.',
      tabChecklist: 'Readiness',
      tabHealth: 'Health',
      tabInbox: 'Feedback',
      externalNote: 'Switch Paddle/PayPal keys to live and point APP_URL to your custom HTTPS domain right before public launch.',
    },
    errorBoundary: {
      reportButton: 'Report issue',
    },
  },
  es: {
    footer: {
      privacy: 'Privacidad',
      terms: 'Términos',
      refunds: 'Reembolsos',
      feedback: 'Feedback',
    },
    legal: {
      title: 'Legal y Privacidad',
      updated: 'Vigente 2026',
      contactLabel: 'Contacto legal y soporte',
      close: 'Cerrar',
      tabs: {
        privacy: 'Privacidad',
        terms: 'Términos',
        refunds: 'Reembolsos',
      },
      sections: {
        privacy: {
          intro: 'Kairos Performance guarda únicamente los datos que registras para tus pilares Económico, Físico y Mental.',
          bullets: [
            'Tus entrenamientos, comidas, finanzas y sesiones de enfoque son privados y nunca se venden a terceros.',
            'Las funciones opcionales de IA (recibos, estimación de comidas, resúmenes) solo procesan lo que envías y tienen límites diarios.',
            'Puedes exportar todos tus datos o eliminar tu cuenta de forma permanente desde Ajustes.',
            'Los reportes automáticos de errores no incluyen tus registros personales, contraseñas ni datos de pago.',
          ],
        },
        terms: {
          intro: 'Al usar Kairos Performance aceptas utilizar la plataforma de forma responsable para tu seguimiento personal.',
          bullets: [
            'Los cálculos financieros, nutricionales y de entrenamiento son informativos y no sustituyen asesoría profesional.',
            'Conservas la propiedad total de tus datos. No subas contenido ilegal ni abuses de los endpoints automatizados.',
            'Las suscripciones se renuevan según el plan elegido salvo que canceles antes de la fecha de renovación.',
            'Podemos actualizar funciones o límites para mantener el servicio rápido y fiable.',
          ],
        },
        refunds: {
          intro: 'Mantenemos la facturación transparente y la cancelación sencilla en web y móvil.',
          bullets: [
            'Puedes cancelar tu suscripción Pro en cualquier momento; conservarás el acceso hasta el final del periodo pagado.',
            'Las solicitudes de reembolso dentro de los primeros 14 días de tu compra web pueden enviarse al correo de soporte.',
            'Las compras hechas por Apple App Store o Google Play se reembolsan directamente en la tienda correspondiente.',
            'Incluye el correo de tu cuenta para revisar tu solicitud más rápido.',
          ],
        },
      },
    },
    feedback: {
      title: 'Enviar comentarios',
      subtitle: '¿Encontraste un fallo o tienes una idea? Llega directo al equipo.',
      categoryLabel: 'Tipo',
      categories: {
        bug: 'Error',
        feature: 'Idea',
        question: 'Pregunta',
      },
      ratingLabel: 'Calificación (opcional)',
      messageLabel: 'Mensaje',
      messagePlaceholder: 'Cuéntanos qué pasó o qué te gustaría mejorar...',
      emailLabel: 'Correo de respuesta (opcional)',
      emailPlaceholder: 'tu@correo.com',
      submit: 'Enviar mensaje',
      submitting: 'Enviando...',
      successTitle: '¡Gracias por escribirnos!',
      successBody: 'Tu mensaje quedó registrado y lo revisaremos pronto.',
      done: 'Listo',
      errorFallback: 'No se pudo enviar tu mensaje ahora. Intenta de nuevo en un momento.',
      minLengthError: 'Escribe al menos 5 caracteres.',
      close: 'Cerrar',
    },
    supportRow: {
      title: 'Soporte y Legal',
      subtitle: 'Envía comentarios, reporta un error o consulta nuestras políticas breves de privacidad, términos y reembolsos.',
      sendFeedback: 'Enviar feedback',
      reportBug: 'Reportar error',
      privacy: 'Privacidad',
      terms: 'Términos',
      refunds: 'Reembolsos',
    },
    admin: {
      title: 'Lanzamiento y Salud',
      subtitle: 'Panel exclusivo de admin con estado de producción, errores/eventos 24h y bandeja de feedback.',
      refresh: 'Actualizar',
      refreshing: 'Actualizando...',
      readinessTitle: 'Estado para lanzamiento',
      telemetryTitle: 'Últimas 24 horas',
      feedbackTitle: 'Bandeja de feedback',
      noFeedback: 'Aún no hay mensajes de feedback.',
      noErrors: 'No se registraron errores en las últimas 24 horas.',
      topEvents: 'Eventos principales (24h)',
      recentErrors: 'Errores recientes',
      errors24h: 'Errores (24h)',
      events24h: 'Eventos (24h)',
      openFeedback: 'Feedback abierto',
      markResolved: 'Marcar resuelto',
      reopen: 'Reabrir',
      statusOk: 'Listo',
      statusSandbox: 'Sandbox',
      statusMissing: 'Falta',
      statusActive: 'Activo',
      checks: {
        database: 'Conexión a base de datos',
        gemini: 'Clave del motor IA',
        paddle: 'Pagos Paddle',
        paypal: 'Pagos PayPal',
        canonicalHttps: 'Dominio HTTPS canónico',
        adminEmails: 'Lista de admins',
        aiQuota: 'Límites diarios de IA',
      },
      aiQuotaDetail: 'Gratis: {free}/día · Pro: {pro}/día',
      errorLoad: 'No se pudo cargar el diagnóstico de lanzamiento.',
      tabChecklist: 'Preparación',
      tabHealth: 'Salud',
      tabInbox: 'Feedback',
      externalNote: 'Antes de abrir al público, cambia Paddle/PayPal a modo live y apunta APP_URL a tu dominio HTTPS definitivo.',
    },
    errorBoundary: {
      reportButton: 'Reportar fallo',
    },
  },
  pt: {
    footer: {
      privacy: 'Privacidade',
      terms: 'Termos',
      refunds: 'Reembolsos',
      feedback: 'Feedback',
    },
    legal: {
      title: 'Legal e Privacidade',
      updated: 'Vigente 2026',
      contactLabel: 'Contato legal e suporte',
      close: 'Fechar',
      tabs: {
        privacy: 'Privacidade',
        terms: 'Termos',
        refunds: 'Reembolsos',
      },
      sections: {
        privacy: {
          intro: 'O Kairos Performance armazena apenas os dados que você registra para seus pilares Financeiro, Físico e Mental.',
          bullets: [
            'Seus treinos, refeições, finanças e sessões de foco são privados e nunca vendidos a terceiros.',
            'Recursos opcionais de IA processam apenas a solicitação enviada e possuem cotas diárias.',
            'Você pode exportar todos os dados ou excluir sua conta a qualquer momento em Configurações.',
            'Diagnósticos de erro não incluem registros pessoais, senhas nem dados de pagamento.',
          ],
        },
        terms: {
          intro: 'Ao usar o Kairos Performance, você concorda em usar a plataforma de forma responsável para acompanhamento pessoal.',
          bullets: [
            'Insights financeiros, nutricionais e de treino são informativos e não substituem aconselhamento profissional.',
            'Você mantém total propriedade dos seus dados.',
            'Assinaturas renovam automaticamente salvo cancelamento antes da renovação.',
            'Podemos ajustar recursos ou limites para manter a confiabilidade do serviço.',
          ],
        },
        refunds: {
          intro: 'Cobrança transparente e cancelamento simples na web e no celular.',
          bullets: [
            'Cancele o plano Pro quando quiser; o acesso continua até o fim do ciclo pago.',
            'Pedidos de reembolso em até 14 dias da compra inicial na web podem ser enviados ao nosso e-mail de suporte.',
            'Compras pela App Store ou Google Play são reembolsadas diretamente na loja correspondente.',
            'Informe o e-mail da sua conta para agilizar o atendimento.',
          ],
        },
      },
    },
    feedback: {
      title: 'Enviar feedback',
      subtitle: 'Encontrou um erro ou tem uma ideia? Ela vai direto para a equipe.',
      categoryLabel: 'Tipo',
      categories: {
        bug: 'Erro',
        feature: 'Ideia',
        question: 'Dúvida',
      },
      ratingLabel: 'Avaliação (opcional)',
      messageLabel: 'Mensagem',
      messagePlaceholder: 'Conte o que aconteceu ou o que podemos melhorar...',
      emailLabel: 'E-mail para resposta (opcional)',
      emailPlaceholder: 'voce@exemplo.com',
      submit: 'Enviar mensagem',
      submitting: 'Enviando...',
      successTitle: 'Obrigado por compartilhar!',
      successBody: 'Sua mensagem foi registrada e será analisada em breve.',
      done: 'Concluir',
      errorFallback: 'Não foi possível enviar agora. Tente novamente em instantes.',
      minLengthError: 'Escreva pelo menos 5 caracteres.',
      close: 'Fechar',
    },
    supportRow: {
      title: 'Suporte e Legal',
      subtitle: 'Envie feedback, relate um problema ou consulte nossas políticas resumidas.',
      sendFeedback: 'Enviar feedback',
      reportBug: 'Relatar erro',
      privacy: 'Privacidade',
      terms: 'Termos',
      refunds: 'Reembolsos',
    },
    admin: {
      title: 'Lançamento e Saúde',
      subtitle: 'Verificações de produção, resumo de 24h e caixa de feedback exclusiva para admins.',
      refresh: 'Atualizar',
      refreshing: 'Atualizando...',
      readinessTitle: 'Prontidão para lançamento',
      telemetryTitle: 'Últimas 24 horas',
      feedbackTitle: 'Caixa de feedback',
      noFeedback: 'Nenhuma mensagem de feedback ainda.',
      noErrors: 'Nenhum erro registrado nas últimas 24 horas.',
      topEvents: 'Principais eventos (24h)',
      recentErrors: 'Erros recentes',
      errors24h: 'Erros (24h)',
      events24h: 'Eventos (24h)',
      openFeedback: 'Feedback aberto',
      markResolved: 'Resolver',
      reopen: 'Reabrir',
      statusOk: 'Pronto',
      statusSandbox: 'Sandbox',
      statusMissing: 'Ausente',
      statusActive: 'Ativo',
      checks: {
        database: 'Conexão com banco de dados',
        gemini: 'Chave do motor de IA',
        paddle: 'Cobrança Paddle',
        paypal: 'Cobrança PayPal',
        canonicalHttps: 'Domínio HTTPS canônico',
        adminEmails: 'Lista de admins',
        aiQuota: 'Limites diários de IA',
      },
      aiQuotaDetail: 'Grátis: {free}/dia · Pro: {pro}/dia',
      errorLoad: 'Não foi possível carregar o diagnóstico de lançamento.',
      tabChecklist: 'Prontidão',
      tabHealth: 'Saúde',
      tabInbox: 'Feedback',
      externalNote: 'Antes de lançar, mude Paddle/PayPal para live e configure APP_URL com seu domínio HTTPS final.',
    },
    errorBoundary: {
      reportButton: 'Relatar erro',
    },
  },
  fr: {
    footer: {
      privacy: 'Confidentialité',
      terms: 'Conditions',
      refunds: 'Remboursements',
      feedback: 'Avis',
    },
    legal: {
      title: 'Mentions & Confidentialité',
      updated: 'En vigueur 2026',
      contactLabel: 'Contact légal et support',
      close: 'Fermer',
      tabs: {
        privacy: 'Confidentialité',
        terms: 'Conditions',
        refunds: 'Remboursements',
      },
      sections: {
        privacy: {
          intro: 'Kairos Performance stocke uniquement les données que vous saisissez pour vos piliers Économique, Physique et Mental.',
          bullets: [
            'Vos séances, repas, finances et sessions de concentration restent privés et ne sont jamais vendus.',
            'Les fonctions IA optionnelles traitent uniquement la demande envoyée avec des quotas quotidiens.',
            'Exportez vos données ou supprimez votre compte à tout moment dans les Paramètres.',
            'Les diagnostics d’erreur ne contiennent aucune donnée personnelle ni bancaire.',
          ],
        },
        terms: {
          intro: 'En utilisant Kairos Performance, vous acceptez d’utiliser l’espace de manière responsable.',
          bullets: [
            'Les indicateurs financiers, nutritionnels et sportifs sont informatifs et ne remplacent pas un avis professionnel.',
            'Vous conservez la pleine propriété de vos données.',
            'Les abonnements se renouvellent automatiquement sauf annulation avant l’échéance.',
            'Nous pouvons ajuster les fonctionnalités ou limites pour préserver la fiabilité.',
          ],
        },
        refunds: {
          intro: 'Facturation claire et annulation simple sur le web et mobile.',
          bullets: [
            'Annulez votre abonnement Pro à tout moment ; l’accès reste actif jusqu’à la fin de la période.',
            'Les demandes de remboursement web sous 14 jours peuvent être envoyées à notre e-mail de support.',
            'Les achats App Store ou Google Play sont remboursés directement par la boutique.',
            'Indiquez l’e-mail de votre compte pour accélérer le traitement.',
          ],
        },
      },
    },
    feedback: {
      title: 'Envoyer un avis',
      subtitle: 'Un bug ou une idée ? Votre message arrive directement à l’équipe.',
      categoryLabel: 'Type',
      categories: {
        bug: 'Bug',
        feature: 'Idée',
        question: 'Question',
      },
      ratingLabel: 'Note (optionnel)',
      messageLabel: 'Message',
      messagePlaceholder: 'Décrivez ce qui s’est passé ou votre suggestion...',
      emailLabel: 'E-mail de réponse (optionnel)',
      emailPlaceholder: 'vous@exemple.com',
      submit: 'Envoyer',
      submitting: 'Envoi...',
      successTitle: 'Merci pour votre retour !',
      successBody: 'Votre message a bien été enregistré.',
      done: 'Terminé',
      errorFallback: 'Impossible d’envoyer votre message pour le moment.',
      minLengthError: 'Veuillez écrire au moins 5 caractères.',
      close: 'Fermer',
    },
    supportRow: {
      title: 'Support & Légal',
      subtitle: 'Envoyez un avis, signalez un bug ou consultez nos politiques essentielles.',
      sendFeedback: 'Envoyer un avis',
      reportBug: 'Signaler un bug',
      privacy: 'Confidentialité',
      terms: 'Conditions',
      refunds: 'Remboursements',
    },
    admin: {
      title: 'Lancement & Santé',
      subtitle: 'Vérifications de production, résumé 24h et boîte de réception des retours.',
      refresh: 'Actualiser',
      refreshing: 'Actualisation...',
      readinessTitle: 'État de lancement',
      telemetryTitle: 'Dernières 24 heures',
      feedbackTitle: 'Retours utilisateurs',
      noFeedback: 'Aucun retour pour le moment.',
      noErrors: 'Aucune erreur enregistrée sur 24h.',
      topEvents: 'Événements clés (24h)',
      recentErrors: 'Erreurs récentes',
      errors24h: 'Erreurs (24h)',
      events24h: 'Événements (24h)',
      openFeedback: 'Retours ouverts',
      markResolved: 'Marquer résolu',
      reopen: 'Rouvrir',
      statusOk: 'Prêt',
      statusSandbox: 'Sandbox',
      statusMissing: 'Manquant',
      statusActive: 'Actif',
      checks: {
        database: 'Base de données',
        gemini: 'Clé IA',
        paddle: 'Paiement Paddle',
        paypal: 'Paiement PayPal',
        canonicalHttps: 'Domaine HTTPS canonique',
        adminEmails: 'Liste des admins',
        aiQuota: 'Quotas IA quotidiens',
      },
      aiQuotaDetail: 'Gratuit : {free}/jour · Pro : {pro}/jour',
      errorLoad: 'Impossible de charger les diagnostics de lancement.',
      tabChecklist: 'Préparation',
      tabHealth: 'Santé',
      tabInbox: 'Avis',
      externalNote: 'Passez Paddle/PayPal en mode live et pointez APP_URL vers votre domaine HTTPS final avant le lancement.',
    },
    errorBoundary: {
      reportButton: 'Signaler',
    },
  },
  de: {
    footer: {
      privacy: 'Datenschutz',
      terms: 'AGB',
      refunds: 'Erstattungen',
      feedback: 'Feedback',
    },
    legal: {
      title: 'Rechtliches & Datenschutz',
      updated: 'Gültig 2026',
      contactLabel: 'Support & rechtlicher Kontakt',
      close: 'Schließen',
      tabs: {
        privacy: 'Datenschutz',
        terms: 'AGB',
        refunds: 'Erstattungen',
      },
      sections: {
        privacy: {
          intro: 'Kairos Performance speichert nur Daten, die du für deine Bereiche Finanzen, Körper und Fokus eingibst.',
          bullets: [
            'Deine Trainings, Mahlzeiten, Finanzen und Fokus-Sessions sind privat und werden niemals verkauft.',
            'Optionale KI-Funktionen verarbeiten nur die gesendete Anfrage mit täglichen Limits.',
            'Exportiere deine Daten oder lösche dein Konto jederzeit in den Einstellungen.',
            'Fehlerdiagnosen enthalten keine persönlichen Einträge, Passwörter oder Zahlungsdaten.',
          ],
        },
        terms: {
          intro: 'Mit der Nutzung von Kairos Performance stimmst du einer verantwortungsvollen privaten Nutzung zu.',
          bullets: [
            'Finanz-, Ernährungs- und Trainingshinweise dienen der Information und ersetzen keine Fachberatung.',
            'Du behältst das volle Eigentum an deinen Daten.',
            'Abos verlängern sich automatisch, sofern sie nicht vor der Verlängerung gekündigt werden.',
            'Wir können Funktionen oder Limits anpassen, um die Zuverlässigkeit zu sichern.',
          ],
        },
        refunds: {
          intro: 'Klare Abrechnung und einfache Kündigung im Web und mobil.',
          bullets: [
            'Kündige Pro jederzeit; der Zugang bleibt bis zum Ende des bezahlten Zeitraums aktiv.',
            'Web-Erstattungsanfragen innerhalb von 14 Tagen können per E-Mail an unseren Support gesendet werden.',
            'Käufe über App Store oder Google Play werden direkt über den jeweiligen Store erstattet.',
            'Bitte gib die E-Mail-Adresse deines Kontos an.',
          ],
        },
      },
    },
    feedback: {
      title: 'Feedback senden',
      subtitle: 'Fehler entdeckt oder eine Idee? Es geht direkt ans Team.',
      categoryLabel: 'Typ',
      categories: {
        bug: 'Fehler',
        feature: 'Idee',
        question: 'Frage',
      },
      ratingLabel: 'Bewertung (optional)',
      messageLabel: 'Nachricht',
      messagePlaceholder: 'Beschreibe kurz, was passiert ist oder was du dir wünschst...',
      emailLabel: 'Antwort-E-Mail (optional)',
      emailPlaceholder: 'du@beispiel.de',
      submit: 'Senden',
      submitting: 'Wird gesendet...',
      successTitle: 'Danke für dein Feedback!',
      successBody: 'Deine Nachricht wurde gespeichert und wird bald geprüft.',
      done: 'Fertig',
      errorFallback: 'Feedback konnte gerade nicht gesendet werden.',
      minLengthError: 'Bitte gib mindestens 5 Zeichen ein.',
      close: 'Schließen',
    },
    supportRow: {
      title: 'Support & Rechtliches',
      subtitle: 'Sende Feedback, melde Fehler oder lies unsere kompakten Richtlinien.',
      sendFeedback: 'Feedback senden',
      reportBug: 'Fehler melden',
      privacy: 'Datenschutz',
      terms: 'AGB',
      refunds: 'Erstattungen',
    },
    admin: {
      title: 'Launch & Status',
      subtitle: 'Admin-Checkliste, 24h Fehler-/Event-Übersicht und Feedback-Postfach.',
      refresh: 'Aktualisieren',
      refreshing: 'Lädt...',
      readinessTitle: 'Launch-Bereitschaft',
      telemetryTitle: 'Letzte 24 Stunden',
      feedbackTitle: 'Feedback-Postfach',
      noFeedback: 'Noch keine Feedback-Nachrichten.',
      noErrors: 'Keine Fehler in den letzten 24 Stunden.',
      topEvents: 'Top-Events (24h)',
      recentErrors: 'Aktuelle Fehler',
      errors24h: 'Fehler (24h)',
      events24h: 'Events (24h)',
      openFeedback: 'Offenes Feedback',
      markResolved: 'Erledigt',
      reopen: 'Wieder öffnen',
      statusOk: 'Bereit',
      statusSandbox: 'Sandbox',
      statusMissing: 'Fehlt',
      statusActive: 'Aktiv',
      checks: {
        database: 'Datenbankverbindung',
        gemini: 'KI-Schlüssel',
        paddle: 'Paddle-Zahlungen',
        paypal: 'PayPal-Zahlungen',
        canonicalHttps: 'HTTPS-Domain',
        adminEmails: 'Admin-Liste',
        aiQuota: 'Tägliche KI-Limits',
      },
      aiQuotaDetail: 'Gratis: {free}/Tag · Pro: {pro}/Tag',
      errorLoad: 'Launch-Diagnose konnte nicht geladen werden.',
      tabChecklist: 'Bereitschaft',
      tabHealth: 'Status',
      tabInbox: 'Feedback',
      externalNote: 'Vor dem Launch Paddle/PayPal auf live umstellen und APP_URL auf deine HTTPS-Domain setzen.',
    },
    errorBoundary: {
      reportButton: 'Fehler melden',
    },
  },
  it: {
    footer: {
      privacy: 'Privacy',
      terms: 'Termini',
      refunds: 'Rimborsi',
      feedback: 'Feedback',
    },
    legal: {
      title: 'Note legali e Privacy',
      updated: 'In vigore 2026',
      contactLabel: 'Contatto legale e supporto',
      close: 'Chiudi',
      tabs: {
        privacy: 'Privacy',
        terms: 'Termini',
        refunds: 'Rimborsi',
      },
      sections: {
        privacy: {
          intro: 'Kairos Performance conserva solo i dati che inserisci per i pilastri Economico, Fisico e Mentale.',
          bullets: [
            'Allenamenti, pasti, finanze e sessioni di focus sono privati e non vengono mai venduti a terzi.',
            'Le funzioni IA opzionali elaborano solo la richiesta inviata e rispettano limiti giornalieri.',
            'Puoi esportare tutti i dati o eliminare definitivamente l’account dalle Impostazioni.',
            'La diagnostica errori non contiene dati personali, password o dettagli di pagamento.',
          ],
        },
        terms: {
          intro: 'Usando Kairos Performance accetti di utilizzare lo spazio in modo responsabile per il monitoraggio personale.',
          bullets: [
            'Gli approfondimenti finanziari, nutrizionali e sportivi sono informativi e non sostituiscono pareri professionali.',
            'Mantieni la piena proprietà dei tuoi dati.',
            'Gli abbonamenti si rinnovano automaticamente salvo disdetta prima del rinnovo.',
            'Possiamo aggiornare funzioni o limiti per mantenere il servizio affidabile.',
          ],
        },
        refunds: {
          intro: 'Fatturazione trasparente e disdetta semplice su web e mobile.',
          bullets: [
            'Puoi annullare Pro in qualsiasi momento; l’accesso continua fino alla fine del periodo pagato.',
            'Le richieste di rimborso web entro 14 giorni possono essere inviate alla nostra email di supporto.',
            'Gli acquisti tramite App Store o Google Play sono rimborsati direttamente dallo store.',
            'Includi l’email del tuo account per velocizzare la verifica.',
          ],
        },
      },
    },
    feedback: {
      title: 'Invia feedback',
      subtitle: 'Hai trovato un bug o hai un’idea? Arriva direttamente al team.',
      categoryLabel: 'Tipo',
      categories: {
        bug: 'Bug',
        feature: 'Idea',
        question: 'Domanda',
      },
      ratingLabel: 'Valutazione (opzionale)',
      messageLabel: 'Messaggio',
      messagePlaceholder: 'Raccontaci cosa è successo o cosa vorresti migliorare...',
      emailLabel: 'Email di risposta (opzionale)',
      emailPlaceholder: 'tu@esempio.it',
      submit: 'Invia messaggio',
      submitting: 'Invio...',
      successTitle: 'Grazie per il tuo messaggio!',
      successBody: 'Il tuo feedback è stato registrato e lo leggeremo presto.',
      done: 'Fatto',
      errorFallback: 'Impossibile inviare il feedback ora. Riprova tra poco.',
      minLengthError: 'Scrivi almeno 5 caratteri.',
      close: 'Chiudi',
    },
    supportRow: {
      title: 'Supporto e Note legali',
      subtitle: 'Invia feedback, segnala un problema o consulta le nostre policy essenziali.',
      sendFeedback: 'Invia feedback',
      reportBug: 'Segnala bug',
      privacy: 'Privacy',
      terms: 'Termini',
      refunds: 'Rimborsi',
    },
    admin: {
      title: 'Lancio e Stato',
      subtitle: 'Controlli di produzione, riepilogo errori/eventi 24h e casella feedback per admin.',
      refresh: 'Aggiorna',
      refreshing: 'Aggiornamento...',
      readinessTitle: 'Prontezza al lancio',
      telemetryTitle: 'Ultime 24 ore',
      feedbackTitle: 'Casella feedback',
      noFeedback: 'Nessun messaggio di feedback ancora.',
      noErrors: 'Nessun errore registrato nelle ultime 24 ore.',
      topEvents: 'Eventi principali (24h)',
      recentErrors: 'Errori recenti',
      errors24h: 'Errori (24h)',
      events24h: 'Eventi (24h)',
      openFeedback: 'Feedback aperti',
      markResolved: 'Segna risolto',
      reopen: 'Riapri',
      statusOk: 'Pronto',
      statusSandbox: 'Sandbox',
      statusMissing: 'Mancante',
      statusActive: 'Attivo',
      checks: {
        database: 'Connessione database',
        gemini: 'Chiave motore IA',
        paddle: 'Pagamenti Paddle',
        paypal: 'Pagamenti PayPal',
        canonicalHttps: 'Dominio HTTPS canonico',
        adminEmails: 'Lista admin',
        aiQuota: 'Limiti giornalieri IA',
      },
      aiQuotaDetail: 'Gratis: {free}/giorno · Pro: {pro}/giorno',
      errorLoad: 'Impossibile caricare la diagnostica di lancio.',
      tabChecklist: 'Prontezza',
      tabHealth: 'Stato',
      tabInbox: 'Feedback',
      externalNote: 'Prima del lancio, passa Paddle/PayPal in live e imposta APP_URL sul dominio HTTPS definitivo.',
    },
    errorBoundary: {
      reportButton: 'Segnala',
    },
  },
};
