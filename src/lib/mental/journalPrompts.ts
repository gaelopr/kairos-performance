import type { AppLanguage } from '../../types/domain.ts';
import { shiftIsoDate } from '../utils/day.ts';

export type JournalThemeId = 'clarity' | 'focus' | 'resilience' | 'values' | 'presence';

export interface JournalPromptItem {
  key: string;
  themeId: JournalThemeId;
  theme: Record<AppLanguage, string>;
  text: Record<AppLanguage, string>;
}

const THEME_LABELS: Record<JournalThemeId, Record<AppLanguage, string>> = {
  clarity: {
    en: 'Clarity',
    es: 'Claridad',
    pt: 'Clareza',
    fr: 'Clarté',
    de: 'Klarheit',
    it: 'Chiarezza',
  },
  focus: {
    en: 'Focus & Agency',
    es: 'Enfoque y Agencia',
    pt: 'Foco e Agência',
    fr: 'Focus et Action',
    de: 'Fokus & Handeln',
    it: 'Focus e Azione',
  },
  resilience: {
    en: 'Resilience',
    es: 'Resiliencia',
    pt: 'Resiliência',
    fr: 'Résilience',
    de: 'Resilienz',
    it: 'Resilienza',
  },
  values: {
    en: 'Values & Alignment',
    es: 'Valores y Coherencia',
    pt: 'Valores e Alinhamento',
    fr: 'Valeurs et Alignement',
    de: 'Werte & Ausrichtung',
    it: 'Valori e Coerenza',
  },
  presence: {
    en: 'Presence & Gratitude',
    es: 'Presencia y Gratitud',
    pt: 'Presença e Gratidão',
    fr: 'Présence et Gratitude',
    de: 'Präsenz & Dankbarkeit',
    it: 'Presenza e Gratitudine',
  },
};

function makePrompt(
  key: string,
  themeId: JournalThemeId,
  text: Record<AppLanguage, string>
): JournalPromptItem {
  return {
    key,
    themeId,
    theme: THEME_LABELS[themeId],
    text,
  };
}

export const DAILY_JOURNAL_PROMPTS: JournalPromptItem[] = [
  makePrompt('prompt-01', 'clarity', {
    en: 'What assumption are you treating as an undeniable fact this week—and what opens up if it is only a habit of thought?',
    es: '¿Qué suposición estás tratando como un hecho indiscutible esta semana, y qué cambiaría si fuera solo una costumbre mental?',
    pt: 'Que suposição você está tratando como um fato indiscutível esta semana — e o que muda se ela for apenas um hábito mental?',
    fr: 'Quelle supposition traitez-vous comme un fait établi cette semaine, et qu’est-ce qui change si ce n’est qu’une habitude de pensée ?',
    de: 'Welche Annahme behandeln Sie diese Woche als unumstößliche Tatsache – und was wird möglich, wenn sie nur eine Denkgewohnheit ist?',
    it: 'Quale supposizione stai trattando come un fatto indiscutibile questa settimana, e cosa cambia se fosse solo un’abitudine mentale?',
  }),
  makePrompt('prompt-02', 'focus', {
    en: 'If you could protect only two uninterrupted hours tomorrow, which single piece of work would earn them?',
    es: 'Si mañana solo pudieras proteger dos horas sin interrupciones, ¿qué única tarea merecería ese tiempo?',
    pt: 'Se você pudesse proteger apenas duas horas sem interrupções amanhã, qual único trabalho mereceria esse tempo?',
    fr: 'Si vous ne pouviez protéger que deux heures ininterrompues demain, quelle tâche unique mériterait ce temps ?',
    de: 'Wenn Sie morgen nur zwei ungestörte Stunden schützen könnten, welche einzige Aufgabe hätte sie verdient?',
    it: 'Se domani potessi proteggere solo due ore senza interruzioni, quale singolo lavoro meriterebbe quel tempo?',
  }),
  makePrompt('prompt-03', 'resilience', {
    en: 'Where did you trade long-term peace for short-term relief today, and what triggered that trade?',
    es: '¿En qué momento cambiaste paz a largo plazo por alivio inmediato hoy, y qué detonó esa decisión?',
    pt: 'Onde você trocou paz de longo prazo por alívio imediato hoje, e o que disparou essa escolha?',
    fr: 'Où avez-vous échangé une paix durable contre un soulagement immédiat aujourd’hui, et qu’est-ce qui a déclenché ce choix ?',
    de: 'Wo haben Sie heute langfristigen Frieden gegen kurzfristige Erleichterung eingetauscht, und was war der Auslöser?',
    it: 'Dove hai scambiato pace a lungo termine per un sollievo immediato oggi, e cosa ha innescato quella scelta?',
  }),
  makePrompt('prompt-04', 'values', {
    en: 'Notice what drained your attention today versus what quietly restored it. What is that contrast trying to tell you?',
    es: 'Observa qué agotó tu atención hoy frente a qué la restauró en silencio. ¿Qué intenta decirte ese contraste?',
    pt: 'Observe o que drenou sua atenção hoje versus o que a restaurou em silêncio. O que esse contraste está tentando dizer?',
    fr: 'Observez ce qui a épuisé votre attention aujourd’hui face à ce qui l’a restaurée. Que vous dit ce contraste ?',
    de: 'Achten Sie darauf, was heute Ihre Aufmerksamkeit erschöpft und was sie still wiederhergestellt hat. Was sagt Ihnen dieser Kontrast?',
    it: 'Osserva cosa ha prosciugato la tua attenzione oggi rispetto a ciò che l’ha rigenerata in silenzio. Cosa ti dice questo contrasto?',
  }),
  makePrompt('prompt-05', 'presence', {
    en: 'What ordinary detail from today would you miss five years from now if it suddenly vanished?',
    es: '¿Qué detalle cotidiano de hoy extrañarías dentro de cinco años si desapareciera de repente?',
    pt: 'Que detalhe comum de hoje faria falta daqui a cinco anos se desaparecesse de repente?',
    fr: 'Quel détail ordinaire d’aujourd’hui vous manquerait dans cinq ans s’il disparaissait soudainement ?',
    de: 'Welches alltägliche Detail von heute würden Sie in fünf Jahren vermissen, wenn es plötzlich verschwinden würde?',
    it: 'Quale dettaglio ordinario di oggi ti mancherebbe tra cinque anni se sparisse all’improvviso?',
  }),
  makePrompt('prompt-06', 'clarity', {
    en: 'What problem in your life right now would become much simpler if you stopped trying to look impressive while solving it?',
    es: '¿Qué problema actual se volvería mucho más simple si dejaras de intentar impresionar mientras lo resuelves?',
    pt: 'Qual problema atual ficaria muito mais simples se você parasse de tentar parecer impressionante ao resolvê-lo?',
    fr: 'Quel problème actuel deviendrait bien plus simple si vous cessiez d’essayer d’impressionner en le résolvant ?',
    de: 'Welches Problem wäre viel einfacher, wenn Sie aufhören würden, beim Lösen beeindruckend wirken zu wollen?',
    it: 'Quale problema attuale diventerebbe molto più semplice se smettessi di voler impressionare mentre lo risolvi?',
  }),
  makePrompt('prompt-07', 'focus', {
    en: 'What task have you been carrying across multiple days solely because you have not defined its very first physical step?',
    es: '¿Qué tarea llevas posponiendo varios días simplemente porque no has definido su primer paso concreto?',
    pt: 'Que tarefa você vem adiando há dias apenas porque ainda não definiu o primeiro passo concreto?',
    fr: 'Quelle tâche reportez-vous depuis plusieurs jours uniquement parce que vous n’avez pas défini sa toute première étape ?',
    de: 'Welche Aufgabe schieben Sie seit Tagen vor sich her, nur weil der allererste konkrete Schritt noch nicht definiert ist?',
    it: 'Quale compito rimandi da giorni solo perché non hai ancora definito il primissimo passo concreto?',
  }),
  makePrompt('prompt-08', 'resilience', {
    en: 'What difficult conversation, boundary, or truth did you postpone today—and what is the real cost of waiting another week?',
    es: '¿Qué conversación difícil, límite o verdad postergaste hoy, y cuál es el costo real de esperar una semana más?',
    pt: 'Que conversa difícil, limite ou verdade você adiou hoje — e qual é o custo real de esperar mais uma semana?',
    fr: 'Quelle conversation difficile, limite ou vérité avez-vous repoussée aujourd’hui, et quel est le coût d’attendre encore une semaine ?',
    de: 'Welches schwierige Gespräch oder welche Grenze haben Sie heute vertagt – und was kostet es, eine weitere Woche zu warten?',
    it: 'Quale conversazione difficile, confine o verità hai rimandato oggi, e qual è il costo reale di aspettare un’altra settimana?',
  }),
  makePrompt('prompt-09', 'values', {
    en: 'If an honest observer looked only at your calendar and spending this week, what would they conclude you care about most?',
    es: 'Si alguien observara únicamente tu agenda y tus gastos de esta semana, ¿qué concluiría que es lo más importante para ti?',
    pt: 'Se alguém observasse apenas sua agenda e seus gastos desta semana, o que concluiria que é mais importante para você?',
    fr: 'Si quelqu’un n’observait que votre agenda et vos dépenses cette semaine, que conclurait-il sur vos vraies priorités ?',
    de: 'Wenn jemand nur Ihren Kalender und Ihre Ausgaben dieser Woche sähe, was wäre seiner Meinung nach Ihre größte Priorität?',
    it: 'Se qualcuno osservasse solo la tua agenda e le tue spese di questa settimana, cosa dedurrebbe che conti di più per te?',
  }),
  makePrompt('prompt-10', 'presence', {
    en: 'Who helped make your day lighter—perhaps without even realizing it—and how could you acknowledge them tomorrow?',
    es: '¿Quién hizo tu día más ligero hoy —quizá sin darse cuenta— y cómo podrías agradecérselo mañana?',
    pt: 'Quem tornou seu dia mais leve hoje — talvez sem perceber — e como você poderia reconhecer isso amanhã?',
    fr: 'Qui a rendu votre journée plus légère aujourd’hui — peut-être sans le savoir — et comment le remercier demain ?',
    de: 'Wer hat Ihren Tag heute leichter gemacht – vielleicht unbemerkt – und wie könnten Sie das morgen würdigen?',
    it: 'Chi ha reso la tua giornata più leggera oggi, magari senza saperlo, e come potresti ringraziarlo domani?',
  }),
  makePrompt('prompt-11', 'clarity', {
    en: 'Which worry in your mind right now is actually a disguised decision you have not made yet?',
    es: '¿Qué preocupación en tu mente ahora mismo es en realidad una decisión disfrazada que aún no has tomado?',
    pt: 'Qual preocupação na sua mente agora é, na verdade, uma decisão disfarçada que você ainda não tomou?',
    fr: 'Quelle inquiétude dans votre esprit en ce moment est en réalité une décision déguisée que vous n’avez pas encore prise ?',
    de: 'Welche Sorge in Ihrem Kopf ist eigentlich eine verkleidete Entscheidung, die Sie noch nicht getroffen haben?',
    it: 'Quale preoccupazione nella tua mente adesso è in realtà una decisione mascherata che non hai ancora preso?',
  }),
  makePrompt('prompt-12', 'focus', {
    en: 'What noise, commitment, or digital habit could you drop for the next 7 days to reclaim mental bandwidth?',
    es: '¿Qué ruido, compromiso o hábito digital podrías soltar durante los próximos 7 días para recuperar claridad mental?',
    pt: 'Que ruído, compromisso ou hábito digital você poderia largar pelos próximos 7 dias para recuperar espaço mental?',
    fr: 'Quel bruit, engagement ou habitude numérique pourriez-vous laisser de côté pendant 7 jours pour retrouver de la clarté ?',
    de: 'Welchen Lärm, welche Verpflichtung oder digitale Gewohnheit könnten Sie 7 Tage lang streichen, um geistige Freiheit zu gewinnen?',
    it: 'Quale rumore, impegno o abitudine digitale potresti lasciare andare per i prossimi 7 giorni per recuperare spazio mentale?',
  }),
  makePrompt('prompt-13', 'resilience', {
    en: 'Recall a setback from six months ago that felt heavy at the time. What perspective does distance give you today?',
    es: 'Recuerda un tropiezo de hace seis meses que entonces parecía enorme. ¿Qué perspectiva te da la distancia hoy?',
    pt: 'Lembre-se de um contratempo de seis meses atrás que parecia enorme na época. Que perspectiva a distância traz hoje?',
    fr: 'Rappelez-vous un revers d’il y a six mois qui semblait lourd à l’époque. Quel recul la distance vous donne-t-elle aujourd’hui ?',
    de: 'Erinnern Sie sich an einen Rückschlag vor sechs Monaten, der damals schwer wog. Welche Perspektive gibt Ihnen der Abstand heute?',
    it: 'Ricorda una battuta d’arresto di sei mesi fa che allora sembrava pesante. Che prospettiva ti dà la distanza oggi?',
  }),
  makePrompt('prompt-14', 'values', {
    en: 'In what area of your life are you optimizing for speed when depth or patience would serve you far better?',
    es: '¿En qué área de tu vida estás buscando velocidad cuando la profundidad o la paciencia te servirían mucho más?',
    pt: 'Em que área da sua vida você está otimizando para velocidade quando profundidade ou paciência serviriam muito melhor?',
    fr: 'Dans quel domaine privilégiez-vous la vitesse alors que la profondeur ou la patience vous serviraient bien mieux ?',
    de: 'In welchem Lebensbereich optimieren Sie auf Tempo, obwohl Tiefe oder Geduld Ihnen viel besser dienen würden?',
    it: 'In quale ambito della tua vita stai ottimizzando per la velocità quando profondità o pazienza ti servirebbero molto di più?',
  }),
  makePrompt('prompt-15', 'presence', {
    en: 'Describe one moment today where you were genuinely absorbed in what you were doing without checking the clock.',
    es: 'Describe un momento de hoy en el que estuviste tan absorto en lo que hacías que olvidaste mirar el reloj.',
    pt: 'Descreva um momento de hoje em que você esteve tão absorvido no que fazia que esqueceu de olhar o relógio.',
    fr: 'Décrivez un moment aujourd’hui où vous étiez vraiment absorbé par votre activité sans regarder l’heure.',
    de: 'Beschreiben Sie einen Moment heute, in dem Sie so vertieft waren, dass Sie nicht auf die Uhr geschaut haben.',
    it: 'Descrivi un momento di oggi in cui eri davvero immerso in quello che facevi senza guardare l’orologio.',
  }),
  makePrompt('prompt-16', 'clarity', {
    en: 'If you advised a close friend facing your exact current situation, what single sentence would you say first?',
    es: 'Si aconsejaras a un gran amigo que estuviera exactamente en tu situación actual, ¿qué frase le dirías primero?',
    pt: 'Se você aconselhasse um amigo próximo na sua exata situação atual, qual frase diria primeiro?',
    fr: 'Si vous conseilliez un ami proche dans votre exacte situation actuelle, quelle phrase diriez-vous en premier ?',
    de: 'Wenn Sie einem engen Freund in genau Ihrer jetzigen Lage raten würden, welchen Satz würden Sie zuerst sagen?',
    it: 'Se consigliassi un caro amico nella tua esatta situazione attuale, quale frase gli diresti per prima?',
  }),
  makePrompt('prompt-17', 'focus', {
    en: 'What small friction in your daily environment repeatedly derails your best intentions—and how can you redesign it tonight?',
    es: '¿Qué pequeña fricción en tu entorno diario sabotea repetidamente tus mejores intenciones, y cómo puedes rediseñarla hoy?',
    pt: 'Que pequeno atrito no seu ambiente diário sabota suas melhores intenções — e como você pode ajustá-lo hoje à noite?',
    fr: 'Quelle petite friction dans votre environnement sabote vos meilleures intentions — et comment la corriger dès ce soir ?',
    de: 'Welche kleine Reibung im Alltag bremst Ihre besten Vorsätze immer wieder aus – und wie können Sie sie heute Abend lösen?',
    it: 'Quale piccolo attrito nel tuo ambiente quotidiano ostacola sempre le tue migliori intenzioni, e come puoi cambiarlo stasera?',
  }),
  makePrompt('prompt-18', 'resilience', {
    en: 'What emotion did you try hardest to avoid feeling today, and what message might it carry if you sat with it for two minutes?',
    es: '¿Qué emoción intentaste evitar hoy con más fuerza, y qué mensaje traería si te sentaras con ella dos minutos?',
    pt: 'Que emoção você mais tentou evitar sentir hoje, e que mensagem ela traria se você a ouvisse por dois minutos?',
    fr: 'Quelle émotion avez-vous le plus cherché à éviter aujourd’hui, et quel message porte-t-elle si vous l’écoutez deux minutes ?',
    de: 'Welches Gefühl wollten Sie heute am meisten vermeiden, und welche Botschaft hätte es, wenn Sie ihm zwei Minuten zuhören?',
    it: 'Quale emozione hai cercato di evitare di più oggi, e quale messaggio porterebbe se l’ascoltassi per due minuti?',
  }),
  makePrompt('prompt-19', 'values', {
    en: 'Where are you saying "yes" out of guilt or habit instead of genuine conviction?',
    es: '¿En qué compromisos estás diciendo "sí" por culpa o costumbre en lugar de convicción real?',
    pt: 'Onde você está dizendo "sim" por culpa ou hábito em vez de convicção genuína?',
    fr: 'Où dites-vous « oui » par culpabilité ou habitude plutôt que par conviction sincère ?',
    de: 'Wo sagen Sie aus Pflichtgefühl oder Gewohnheit „Ja“ statt aus echter Überzeugung?',
    it: 'Dove stai dicendo "sì" per senso di colpa o abitudine invece che per genuina convinzione?',
  }),
  makePrompt('prompt-20', 'presence', {
    en: 'What physical sensation—breath, posture, tension, or warmth—are you noticing in your body right now as you write?',
    es: '¿Qué sensación física —respiración, postura, tensión o calma— notas en tu cuerpo justo ahora mientras escribes?',
    pt: 'Que sensação física — respiração, postura, tensão ou calor — você percebe no seu corpo agora ao escrever?',
    fr: 'Quelle sensation physique — respiration, posture, tension ou chaleur — percevez-vous dans votre corps en écrivant ?',
    de: 'Welche körperliche Empfindung – Atem, Haltung, Spannung oder Ruhe – nehmen Sie jetzt beim Schreiben wahr?',
    it: 'Quale sensazione fisica — respiro, postura, tensione o calma — noti nel tuo corpo proprio ora mentre scrivi?',
  }),
  makePrompt('prompt-21', 'clarity', {
    en: 'What did you believe a year ago about success or progress that you no longer believe today?',
    es: '¿Qué creías hace un año sobre el éxito o el progreso que hoy ya no ves de la misma manera?',
    pt: 'O que você acreditava há um ano sobre sucesso ou progresso que hoje não acredita mais?',
    fr: 'Que croyiez-vous il y a un an sur la réussite ou le progrès que vous ne croyez plus aujourd’hui ?',
    de: 'Was haben Sie vor einem Jahr über Erfolg oder Fortschritt geglaubt, das Sie heute nicht mehr glauben?',
    it: 'Cosa credevi un anno fa riguardo al successo o al progresso che oggi non credi più?',
  }),
  makePrompt('prompt-22', 'focus', {
    en: 'What single skill, if practiced 20 minutes a day for the next 90 days, would quietly transform your work or craft?',
    es: '¿Qué única habilidad, practicada 20 minutos al día durante los próximos 90 días, transformaría silenciosamente tu trabajo?',
    pt: 'Qual única habilidade, praticada 20 minutos por dia pelos próximos 90 dias, transformaria seu trabalho?',
    fr: 'Quelle compétence unique, pratiquée 20 minutes par jour pendant 90 jours, transformerait votre travail ?',
    de: 'Welche einzelne Fähigkeit würde Ihre Arbeit in 90 Tagen spürbar verändern, wenn Sie sie täglich 20 Minuten üben?',
    it: 'Quale singola abilità, praticata 20 minuti al giorno per 90 giorni, trasformerebbe silenziosamente il tuo lavoro?',
  }),
  makePrompt('prompt-23', 'resilience', {
    en: 'What mistake or imperfect attempt today actually proved that you are stretching beyond your comfort zone?',
    es: '¿Qué error o intento imperfecto de hoy demostró en realidad que te estás atreviendo a salir de tu zona cómoda?',
    pt: 'Que erro ou tentativa imperfeita de hoje provou que você está saindo da sua zona de conforto?',
    fr: 'Quelle erreur ou tentative imparfaite aujourd’hui prouve que vous sortez de votre zone de confort ?',
    de: 'Welcher Fehler oder unvollkommene Versuch heute zeigt eigentlich, dass Sie über Ihre Komfortzone hinauswachsen?',
    it: 'Quale errore o tentativo imperfetto di oggi dimostra in realtà che stai uscendo dalla tua zona di comfort?',
  }),
  makePrompt('prompt-24', 'values', {
    en: 'Who are you becoming when nobody is watching or keeping score?',
    es: '¿En quién te estás convirtiendo cuando nadie está mirando ni llevando la cuenta?',
    pt: 'Quem você está se tornando quando ninguém está observando ou contando pontos?',
    fr: 'Qui devenez-vous lorsque personne ne regarde ni ne compte les points ?',
    de: 'Wer werden Sie, wenn niemand zusieht und niemand Punkte zählt?',
    it: 'Chi stai diventando quando nessuno ti guarda né tiene il punteggio?',
  }),
  makePrompt('prompt-25', 'presence', {
    en: 'What simple pleasure today cost almost nothing yet made the day noticeably richer?',
    es: '¿Qué placer sencillo de hoy no costó casi nada pero hizo tu día notablemente más rico?',
    pt: 'Que prazer simples de hoje não custou quase nada, mas tornou o dia muito mais rico?',
    fr: 'Quel plaisir simple aujourd’hui n’a presque rien coûté mais a rendu votre journée plus riche ?',
    de: 'Welche einfache Freude heute hat fast nichts gekostet und den Tag doch spürbar bereichert?',
    it: 'Quale semplice piacere di oggi non è costato quasi nulla ma ha reso la giornata molto più ricca?',
  }),
  makePrompt('prompt-26', 'clarity', {
    en: 'What story are you repeating about yourself that may have been true once, but now keeps you smaller than you are?',
    es: '¿Qué historia sobre ti mismo sigues repitiendo que quizá fue cierta antes, pero hoy te limita?',
    pt: 'Que história sobre você mesmo você repete que talvez já tenha sido verdade, mas hoje te limita?',
    fr: 'Quelle histoire sur vous-même répétez-vous qui était peut-être vraie autrefois, mais vous freine aujourd’hui ?',
    de: 'Welche Geschichte über sich selbst erzählen Sie noch immer, die früher stimmte, Sie aber heute klein hält?',
    it: 'Quale storia su te stesso continui a ripetere che forse un tempo era vera, ma oggi ti limita?',
  }),
  makePrompt('prompt-27', 'focus', {
    en: 'Look at your to-do list: which item feels urgent only because someone else made it loud, not because it is truly important?',
    es: 'Mira tus pendientes: ¿cuál parece urgente solo porque alguien más hizo ruido, y no porque sea realmente importante?',
    pt: 'Olhe sua lista de tarefas: qual item parece urgente só porque faz barulho, e não por ser importante?',
    fr: 'Regardez votre liste : quelle tâche semble urgente uniquement parce qu’elle est bruyante, et non importante ?',
    de: 'Schauen Sie auf Ihre Aufgaben: Was wirkt nur dringend, weil andere Druck machen, ist aber gar nicht wichtig?',
    it: 'Guarda la tua lista: quale attività sembra urgente solo perché fa rumore, e non perché è davvero importante?',
  }),
  makePrompt('prompt-28', 'resilience', {
    en: 'How did you speak to yourself after a moment of frustration today—and would you speak that way to someone you love?',
    es: '¿Cómo te hablaste a ti mismo tras un momento de frustración hoy? ¿Le hablarías así a alguien que quieres?',
    pt: 'Como você falou consigo mesmo após um momento de frustração hoje — falaria assim com alguém que ama?',
    fr: 'Comment vous êtes-vous parlé après une frustration aujourd’hui — parleriez-vous ainsi à un proche ?',
    de: 'Wie haben Sie heute nach einem Frustmoment mit sich gesprochen – würden Sie so mit einem geliebten Menschen reden?',
    it: 'Come hai parlato a te stesso dopo un momento di frustrazione oggi — parleresti così a qualcuno che ami?',
  }),
  makePrompt('prompt-29', 'values', {
    en: 'What principle do you admire most in others that you want to practice more visibly in your own week?',
    es: '¿Qué principio admiras más en otras personas que deseas practicar de forma más visible en tu propia semana?',
    pt: 'Que princípio você mais admira nos outros e quer praticar com mais clareza nesta semana?',
    fr: 'Quel principe admirez-vous le plus chez les autres et souhaitez-vous pratiquer davantage cette semaine ?',
    de: 'Welches Prinzip bewundern Sie an anderen am meisten, das Sie diese Woche sichtbarer leben möchten?',
    it: 'Quale principio ammiri di più negli altri che desideri praticare con maggiore coerenza questa settimana?',
  }),
  makePrompt('prompt-30', 'presence', {
    en: 'What sound, scent, or piece of light made you pause—even briefly—and notice that you were right here?',
    es: '¿Qué sonido, aroma o luz te hizo detenerte —aunque fuera un segundo— y notar que estabas aquí y ahora?',
    pt: 'Que som, aroma ou luz fez você parar por um instante e perceber que estava presente aqui e agora?',
    fr: 'Quel son, parfum ou lumière vous a fait marquer une pause pour sentir que vous étiez pleinement là ?',
    de: 'Welches Geräusch, welcher Duft oder welches Licht ließ Sie kurz innehalten und ganz im Moment ankommen?',
    it: 'Quale suono, profumo o luce ti ha fatto fermare per un attimo facendoti sentire davvero presente?',
  }),
  makePrompt('prompt-31', 'clarity', {
    en: 'What question have you been avoiding asking yourself because you already suspect the honest answer?',
    es: '¿Qué pregunta has estado evitando hacerte porque en el fondo ya sospechas la respuesta honesta?',
    pt: 'Que pergunta você tem evitado fazer a si mesmo porque já suspeita da resposta honesta?',
    fr: 'Quelle question évitez-vous de vous poser parce que vous devinez déjà la réponse honnête ?',
    de: 'Welche Frage vermeiden Sie sich zu stellen, weil Sie die ehrliche Antwort bereits ahnen?',
    it: 'Quale domanda stai evitando di farti perché in fondo sospetti già la risposta onesta?',
  }),
  makePrompt('prompt-32', 'focus', {
    en: 'If you treated energy—not hours—as your scarcest resource tomorrow, how would you structure your morning?',
    es: 'Si mañana trataras tu energía —y no las horas— como tu recurso más escaso, ¿cómo organizarías tu mañana?',
    pt: 'Se amanhã você tratasse sua energia — e não as horas — como o recurso mais escasso, como organizaria a manhã?',
    fr: 'Si demain vous traitiez votre énergie — et non le temps — comme votre ressource la plus rare, comment organiseriez-vous la matinée ?',
    de: 'Wenn Sie morgen Ihre Energie – nicht Stunden – als knappstes Gut behandeln würden, wie sähe Ihr Morgen aus?',
    it: 'Se domani trattassi la tua energia — e non le ore — come la risorsa più scarsa, come organizzeresti la mattina?',
  }),
  makePrompt('prompt-33', 'resilience', {
    en: 'What hard thing feels slightly less intimidating today than it did thirty days ago?',
    es: '¿Qué reto difícil se siente hoy un poco menos intimidante de lo que se sentía hace treinta días?',
    pt: 'Que desafio difícil parece hoje um pouco menos intimidador do que há trinta dias?',
    fr: 'Quelle chose difficile vous semble aujourd’hui un peu moins intimidante qu’il y a trente jours ?',
    de: 'Was Schwieriges wirkt heute etwas weniger einschüchternd als noch vor dreißig Tagen?',
    it: 'Quale cosa difficile ti sembra oggi leggermente meno intimidatoria rispetto a trenta giorni fa?',
  }),
  makePrompt('prompt-34', 'values', {
    en: 'What would "enough" look like for your work, money, and pace of life—so you actually recognize it when you reach it?',
    es: '¿Cómo se vería "suficiente" para tu trabajo, dinero y ritmo de vida, de modo que lo reconozcas cuando llegues ahí?',
    pt: 'Como seria o "suficiente" para seu trabalho, dinheiro e ritmo de vida para que você o reconheça ao chegar lá?',
    fr: 'À quoi ressemblerait « assez » pour votre travail, votre argent et votre rythme de vie afin de le reconnaître à temps ?',
    de: 'Wie sähe „genug“ bei Arbeit, Geld und Lebenstempo aus, damit Sie es erkennen, wenn Sie es erreichen?',
    it: 'Come sarebbe "abbastanza" per il tuo lavoro, denaro e ritmo di vita, così da riconoscerlo quando lo raggiungi?',
  }),
  makePrompt('prompt-35', 'presence', {
    en: 'Write down three small wins from today that had nothing to do with external applause.',
    es: 'Anota tres pequeñas victorias de hoy que no tuvieron nada que ver con aplausos externos.',
    pt: 'Anote três pequenas vitórias de hoje que não dependeram de reconhecimento externo.',
    fr: 'Notez trois petites victoires d’aujourd’hui qui ne doivent rien aux applaudissements extérieurs.',
    de: 'Notieren Sie drei kleine Erfolge von heute, die nichts mit äußerer Anerkennung zu tun hatten.',
    it: 'Scrivi tre piccole vittorie di oggi che non hanno nulla a che vedere con applausi esterni.',
  }),
  makePrompt('prompt-36', 'clarity', {
    en: 'Where are you waiting for permission or certainty before starting something you already know matters?',
    es: '¿Dónde estás esperando permiso o certeza absoluta antes de empezar algo que ya sabes que importa?',
    pt: 'Onde você está esperando permissão ou certeza total antes de começar algo que já sabe que importa?',
    fr: 'Où attendez-vous une permission ou une certitude avant de commencer ce qui compte déjà pour vous ?',
    de: 'Wo warten Sie auf Erlaubnis oder Sicherheit, bevor Sie etwas beginnen, von dem Sie wissen, dass es zählt?',
    it: 'Dove stai aspettando un permesso o una certezza prima di iniziare qualcosa che sai già essere importante?',
  }),
  makePrompt('prompt-37', 'focus', {
    en: 'What is one distraction you reached for automatically today—and what feeling were you hoping it would numb or fix?',
    es: '¿A qué distracción recurriste hoy en piloto automático, y qué sensación esperabas calmar o evitar con ella?',
    pt: 'Que distração você buscou no piloto automático hoje — e que sensação esperava aliviar com ela?',
    fr: 'Vers quelle distraction vous êtes-vous tourné automatiquement aujourd’hui, et quel sentiment cherchiez-vous à apaiser ?',
    de: 'Zu welcher Ablenkung griffen Sie heute automatisch – und welches Gefühl wollten Sie damit überdecken?',
    it: 'Quale distrazione hai cercato in automatico oggi, e quale sensazione speravi di attenuare?',
  }),
  makePrompt('prompt-38', 'resilience', {
    en: 'If today were a single chapter in a much longer book, what honest lesson did this chapter leave behind?',
    es: 'Si hoy fuera un solo capítulo de un libro mucho más largo, ¿qué enseñanza honesta dejó este capítulo?',
    pt: 'Se hoje fosse apenas um capítulo de um livro muito mais longo, que lição honesta ele deixou?',
    fr: 'Si aujourd’hui était un chapitre d’un livre bien plus long, quelle leçon honnête ce chapitre laisse-t-il ?',
    de: 'Wenn heute ein einzelnes Kapitel eines langen Buches wäre, welche ehrliche Lehre bliebe zurück?',
    it: 'Se oggi fosse un solo capitolo di un libro molto più lungo, quale lezione onesta ha lasciato?',
  }),
  makePrompt('prompt-39', 'values', {
    en: 'What relationship in your life deserves deliberate care this week rather than leftover attention?',
    es: '¿Qué relación en tu vida merece cuidado deliberado esta semana en lugar de atención sobrante?',
    pt: 'Que relacionamento na sua vida merece cuidado intencional esta semana em vez do tempo que sobra?',
    fr: 'Quelle relation mérite une attention choisie cette semaine plutôt que le temps qu’il vous reste ?',
    de: 'Welche Beziehung verdient diese Woche bewusste Pflege statt nur die Reste Ihrer Aufmerksamkeit?',
    it: 'Quale relazione nella tua vita merita cura intenzionale questa settimana invece dell’attenzione avanzata?',
  }),
  makePrompt('prompt-40', 'presence', {
    en: 'What part of today unfolded better than you expected, even in a quiet or subtle way?',
    es: '¿Qué parte del día salió mejor de lo que esperabas, aunque haya sido de forma sutil o silenciosa?',
    pt: 'Que parte do dia aconteceu melhor do que você esperava, mesmo que de forma sutil?',
    fr: 'Quelle partie de la journée s’est déroulée mieux que prévu, même de manière discrète ?',
    de: 'Welcher Teil des Tages lief besser als erwartet, selbst wenn es ganz leise oder unscheinbar war?',
    it: 'Quale parte della giornata è andata meglio del previsto, anche in modo silenzioso o sottile?',
  }),
  makePrompt('prompt-41', 'clarity', {
    en: 'What are you currently overcomplicating that could be tested in fifteen minutes?',
    es: '¿Qué estás complicando demasiado ahora mismo que podrías poner a prueba en quince minutos?',
    pt: 'O que você está complicando demais agora que poderia ser testado em quinze minutos?',
    fr: 'Que compliquez-vous en ce moment alors que vous pourriez le tester en quinze minutes ?',
    de: 'Was verkomplizieren Sie gerade, obwohl Sie es in fünfzehn Minuten einfach testen könnten?',
    it: 'Cosa stai complicando eccessivamente adesso che potresti testare in quindici minuti?',
  }),
  makePrompt('prompt-42', 'focus', {
    en: 'What unfinished loop is quietly taxing your memory, and can you close, delegate, or consciously drop it today?',
    es: '¿Qué asunto inconcluso está consumiendo tu memoria en segundo plano, y puedes cerrarlo, delegarlo o soltarlo hoy?',
    pt: 'Que pendência aberta está consumindo sua memória em silêncio — você pode fechá-la ou soltá-la hoje?',
    fr: 'Quelle boucle ouverte pèse sur votre esprit, et pouvez-vous la clore ou la lâcher consciemment aujourd’hui ?',
    de: 'Welche offene Schleife belastet still Ihren Kopf, und können Sie sie heute schließen oder bewusst loslassen?',
    it: 'Quale questione aperta sta stancando la tua mente in silenzio, e puoi chiuderla o lasciarla andare oggi?',
  }),
  makePrompt('prompt-43', 'resilience', {
    en: 'When you felt resistance today, was it a sign to push through—or a signal that your method needs to change?',
    es: 'Cuando sentiste resistencia hoy, ¿era señal de insistir un poco más o de cambiar el método?',
    pt: 'Quando você sentiu resistência hoje, era sinal para persistir — ou um aviso para mudar o método?',
    fr: 'Quand vous avez senti une résistance aujourd’hui, fallait-il persévérer ou changer de méthode ?',
    de: 'Als Sie heute Widerstand spürten: War es ein Zeichen weiterzumachen oder die Methode zu ändern?',
    it: 'Quando hai sentito resistenza oggi, era un segnale per insistere o per cambiare metodo?',
  }),
  makePrompt('prompt-44', 'values', {
    en: 'What standard do you hold yourself to that actually brings out your best, versus one that merely creates burnout?',
    es: '¿Qué estándar propio saca lo mejor de ti, y cuál solo te genera desgaste innecesario?',
    pt: 'Que padrão próprio extrai o seu melhor, em contraste com aquele que apenas gera exaustão?',
    fr: 'Quelle exigence vous élève vraiment, par opposition à celle qui ne fait que vous épuiser ?',
    de: 'Welcher eigene Anspruch bringt Ihr Bestes hervor – im Gegensatz zu einem, der nur erschöpft?',
    it: 'Quale standard personale tira fuori il meglio di te, rispetto a uno che genera soltanto esaurimento?',
  }),
  makePrompt('prompt-45', 'presence', {
    en: 'Before today closes, what single thought or tension are you willing to set down so tomorrow begins clean?',
    es: 'Antes de cerrar el día, ¿qué pensamiento o tensión estás dispuesto a soltar para que mañana empiece ligero?',
    pt: 'Antes de o dia terminar, que pensamento ou tensão você aceita deixar para trás para amanhã começar leve?',
    fr: 'Avant de clore cette journée, quelle pensée ou tension acceptez-vous de déposer pour repartir léger demain ?',
    de: 'Bevor der Tag endet: Welchen Gedanken oder welche Anspannung legen Sie ab, damit morgen frei beginnen kann?',
    it: 'Prima che la giornata finisca, quale pensiero o tensione sei disposto a posare per iniziare leggero domani?',
  }),
];

/**
 * Deterministically maps any YYYY-MM-DD calendar date to a unique prompt
 * in DAILY_JOURNAL_PROMPTS so every day presents a distinct prompt without shuffling on reload.
 */
export function getDailyPromptForDate(dateIso: string, offset = 0): JournalPromptItem {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateIso);
  let dayIndex = 0;
  if (match) {
    const year = Number(match[1]);
    const month = Number(match[2]) - 1;
    const day = Number(match[3]);
    const utcDays = Math.floor(Date.UTC(year, month, day) / 86_400_000);
    dayIndex = utcDays;
  }
  const len = DAILY_JOURNAL_PROMPTS.length;
  const idx = (((dayIndex + offset) % len) + len) % len;
  return DAILY_JOURNAL_PROMPTS[idx] ?? DAILY_JOURNAL_PROMPTS[0]!;
}

/**
 * Counts consecutive calendar days with at least one journal entry,
 * allowing today to still be pending if yesterday was logged.
 */
export function calculateJournalStreak(entryDates: string[], todayIso: string): number {
  const uniqueDates = new Set(entryDates.filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d)));
  if (uniqueDates.size === 0) return 0;

  let cursorIso = todayIso;
  if (!uniqueDates.has(todayIso)) {
    const yesterdayIso = shiftIsoDate(todayIso, -1);
    if (!uniqueDates.has(yesterdayIso)) {
      return 0;
    }
    cursorIso = yesterdayIso;
  }

  let streak = 0;
  while (uniqueDates.has(cursorIso)) {
    streak += 1;
    cursorIso = shiftIsoDate(cursorIso, -1);
  }
  return streak;
}
