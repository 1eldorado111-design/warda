import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  CalendarDays,
  Check,
  Clock3,
  Facebook,
  Instagram,
  Languages,
  LockKeyhole,
  LogOut,
  MapPin,
  Minus,
  Plus,
  Scissors,
  Settings,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';

type Language = 'fr' | 'ary' | 'en' | 'es';
type View = 'book' | 'admin';
type AdminTab = 'overview' | 'schedule' | 'services' | 'settings';
type SocialKey = 'facebook' | 'instagram' | 'tiktok';

type Service = {
  id: string;
  category: string;
  name: Record<Language, string>;
  description: Record<Language, string>;
  duration: number;
  price: number;
  priceText?: Record<Language, string>;
};

type Booking = {
  id: string;
  date: string;
  time: string;
  station: number;
  serviceId: string;
  clientName: string;
  phone: string;
  notes: string;
  createdAt: string;
};

type SettingsData = {
  businessName: string;
  capacity: number;
  logo: string;
  showcase: string[];
  social: Record<SocialKey, string>;
  daysOff: string[];
  blockedSlots: string[];
};

type Store = {
  services: Service[];
  bookings: Booking[];
  settings: SettingsData;
};

type InstallPromptEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };

const languages: { key: Language; label: string }[] = [
  { key: 'fr', label: 'FR' },
  { key: 'ary', label: 'دارجة' },
  { key: 'en', label: 'EN' },
  { key: 'es', label: 'ES' },
];

const copy: Record<Language, Record<string, string>> = {
  fr: {
    book: 'Réserver', admin: 'Espace pro', welcome: 'Votre moment de beauté, à votre rythme.',
    subtitle: 'Une parenthèse élégante pensée pour vous.', explore: 'Choisir un soin', services: 'Nos soins',
    salon: 'Le salon', availability: 'Disponibilités', chooseDate: 'Choisissez une date', chooseTime: 'Choisissez votre heure',
    available: 'Disponible', booked: 'Réservé', closed: 'Fermé', summary: 'Votre rendez-vous', continue: 'Continuer',
    confirm: 'Confirmer le rendez-vous', name: 'Votre nom', phone: 'Téléphone', notes: 'Une demande particulière ?',
    notesPlaceholder: 'Dites-nous ce qui vous ferait plaisir…', confirmed: 'Rendez-vous confirmé', confirmedText: 'Votre moment est bien réservé. Nous avons hâte de vous accueillir.',
    newBooking: 'Prendre un autre rendez-vous', duration: 'min', from: 'À partir de', all: 'Tous', login: 'Connexion professionnelle',
    loginText: 'Accédez à la gestion du salon', username: 'Identifiant', password: 'Mot de passe', connect: 'Se connecter',
    demoAccess: 'Accès démo : admin / 1234', dashboard: 'Tableau de bord', logout: 'Déconnexion', today: "Aujourd'hui",
    appointments: 'Rendez-vous', capacity: 'Postes actifs', next: 'Prochains rendez-vous', noBookings: 'Aucun rendez-vous à venir.',
    schedule: 'Planning', manageServices: 'Prestations', settings: 'Réglages', save: 'Enregistrer', addService: 'Ajouter un soin',
    serviceName: 'Nom du soin', category: 'Catégorie', price: 'Prix (MAD)', add: 'Ajouter', delete: 'Supprimer',
    identity: 'Identité du salon', salonName: 'Nom du salon', social: 'Réseaux sociaux', daysOff: 'Jours fermés',
    install: "Télécharger l'application sur votre téléphone", installHint: 'Réservez encore plus vite depuis votre téléphone.',
    footer: 'Créé avec soin par', close: 'Fermer', station: 'Poste', saveBooking: 'Réserver ce créneau',
    required: 'Veuillez renseigner votre nom et votre téléphone.', loginError: 'Identifiant ou mot de passe incorrect.',
    date: 'Date', client: 'Client', action: 'Action', update: 'Mettre à jour', reset: 'Réinitialiser',
  },
  ary: {
    book: 'حجز', admin: 'فضاء المسير', welcome: 'لحظتك ديال الجمال، على خاطرك.', subtitle: 'استراحة زوينة معمولة غير ليك.',
    explore: 'اختاري الخدمة', services: 'الخدمات ديالنا', salon: 'الصالون', availability: 'الأوقات المتاحة', chooseDate: 'اختاري النهار', chooseTime: 'اختاري الوقت',
    available: 'متاح', booked: 'محجوز', closed: 'مسدود', summary: 'الموعد ديالك', continue: 'كملي', confirm: 'أكدي الموعد', name: 'الاسم ديالك', phone: 'التلفون',
    notes: 'شي طلب خاص؟', notesPlaceholder: 'قولي لينا شنو بغيتي…', confirmed: 'تأكد الموعد', confirmedText: 'الموعد ديالك تحجز. كنتسناوك بفرح.', newBooking: 'حجزي موعد آخر', duration: 'د', from: 'ابتداءً من', all: 'الكل',
    login: 'الدخول المهني', loginText: 'دبري الصالون ديالك', username: 'المعرف', password: 'كلمة السر', connect: 'دخلي', demoAccess: 'الدخول التجريبي: admin / 1234', dashboard: 'لوحة التحكم', logout: 'خرجي', today: 'اليوم',
    appointments: 'المواعيد', capacity: 'الكراسي خدامين', next: 'المواعيد الجاية', noBookings: 'ما كاين حتى موعد جاي.', schedule: 'البرنامج', manageServices: 'الخدمات', settings: 'الإعدادات', save: 'حفظ', addService: 'زيدي خدمة',
    serviceName: 'اسم الخدمة', category: 'الفئة', price: 'الثمن (درهم)', add: 'زيدي', delete: 'حيدي', identity: 'هوية الصالون', salonName: 'اسم الصالون', social: 'السوشيال ميديا', daysOff: 'أيام مسدودة',
    install: 'تحميل التطبيق في هاتفك', installHint: 'حجزي بسرعة أكثر من التلفون.', footer: 'صايبو بعناية عند', close: 'سدي', station: 'كرسي', saveBooking: 'حجزي هاد الوقت', required: 'دخلي الاسم والتلفون ديالك.', loginError: 'المعرف ولا كلمة السر غلط.', date: 'النهار', client: 'الزبون', action: 'الإجراء', update: 'حدّثي', reset: 'عاودي',
  },
  en: {
    book: 'Book now', admin: 'Pro space', welcome: 'Your beauty moment, at your own pace.', subtitle: 'An elegant pause designed around you.', explore: 'Choose a service', services: 'Our services', salon: 'The salon', availability: 'Availability', chooseDate: 'Choose a date', chooseTime: 'Choose your time', available: 'Available', booked: 'Booked', closed: 'Closed', summary: 'Your appointment', continue: 'Continue', confirm: 'Confirm appointment', name: 'Your name', phone: 'Phone number', notes: 'A special request?', notesPlaceholder: 'Tell us how we can make it special…', confirmed: 'Appointment confirmed', confirmedText: 'Your moment is reserved. We look forward to welcoming you.', newBooking: 'Book another appointment', duration: 'min', from: 'From', all: 'All', login: 'Professional login', loginText: 'Manage your salon space', username: 'Username', password: 'Password', connect: 'Sign in', demoAccess: 'Demo access: admin / 1234', dashboard: 'Dashboard', logout: 'Log out', today: 'Today', appointments: 'Appointments', capacity: 'Active stations', next: 'Upcoming appointments', noBookings: 'No upcoming appointments.', schedule: 'Schedule', manageServices: 'Services', settings: 'Settings', save: 'Save', addService: 'Add service', serviceName: 'Service name', category: 'Category', price: 'Price (MAD)', add: 'Add', delete: 'Delete', identity: 'Salon identity', salonName: 'Salon name', social: 'Social links', daysOff: 'Days off', install: 'Download the app to your phone', installHint: 'Book even faster from your phone.', footer: 'Crafted with care by', close: 'Close', station: 'Station', saveBooking: 'Book this slot', required: 'Please enter your name and phone number.', loginError: 'Incorrect username or password.', date: 'Date', client: 'Client', action: 'Action', update: 'Update', reset: 'Reset',
  },
  es: {
    book: 'Reservar', admin: 'Zona profesional', welcome: 'Tu momento de belleza, a tu ritmo.', subtitle: 'Una pausa elegante pensada para ti.', explore: 'Elegir servicio', services: 'Nuestros servicios', salon: 'El salón', availability: 'Disponibilidad', chooseDate: 'Elige una fecha', chooseTime: 'Elige tu hora', available: 'Disponible', booked: 'Reservado', closed: 'Cerrado', summary: 'Tu cita', continue: 'Continuar', confirm: 'Confirmar cita', name: 'Tu nombre', phone: 'Teléfono', notes: '¿Alguna petición especial?', notesPlaceholder: 'Cuéntanos cómo podemos hacerlo especial…', confirmed: 'Cita confirmada', confirmedText: 'Tu momento está reservado. Estamos deseando recibirte.', newBooking: 'Reservar otra cita', duration: 'min', from: 'Desde', all: 'Todos', login: 'Acceso profesional', loginText: 'Gestiona tu salón', username: 'Usuario', password: 'Contraseña', connect: 'Entrar', demoAccess: 'Acceso demo: admin / 1234', dashboard: 'Panel de control', logout: 'Salir', today: 'Hoy', appointments: 'Citas', capacity: 'Puestos activos', next: 'Próximas citas', noBookings: 'No hay próximas citas.', schedule: 'Agenda', manageServices: 'Servicios', settings: 'Ajustes', save: 'Guardar', addService: 'Añadir servicio', serviceName: 'Nombre del servicio', category: 'Categoría', price: 'Precio (MAD)', add: 'Añadir', delete: 'Eliminar', identity: 'Identidad del salón', salonName: 'Nombre del salón', social: 'Redes sociales', daysOff: 'Días cerrados', install: 'Descargar la aplicación en tu móvil', installHint: 'Reserva aún más rápido desde tu móvil.', footer: 'Creado con cuidado por', close: 'Cerrar', station: 'Puesto', saveBooking: 'Reservar esta hora', required: 'Introduce tu nombre y teléfono.', loginError: 'Usuario o contraseña incorrectos.', date: 'Fecha', client: 'Cliente', action: 'Acción', update: 'Actualizar', reset: 'Reiniciar',
  },
};

const defaultServices: Service[] = [
  // 1. Coiffure
  { id: 'brushing-simple', category: 'Coiffure', name: { ary: 'بروشينغ عادي', fr: 'Brushing simple', en: 'Simple blow-dry', es: 'Brushing simple' }, description: { ary: 'بروشينغ ناعم وأنيق للشعر.', fr: 'Mise en forme douce et brillante.', en: 'Smooth, glossy blow-dry styling.', es: 'Peinado suave y luminoso.' }, duration: 45, price: 50, priceText: { ary: 'من 50 إلى 100 درهم', fr: 'de 50 à 100 Dhs', en: '50 to 100 MAD', es: 'de 50 a 100 MAD' } },
  { id: 'brushing-boucle', category: 'Coiffure', name: { ary: 'بروشينغ مموّج (بوكلي)', fr: 'Brushing bouclé', en: 'Curly blow-dry', es: 'Brushing rizado' }, description: { ary: 'تموجات طبيعية ثابتة وجذابة.', fr: 'Boucles souples et tenue durable.', en: 'Bouncy curls with lasting hold.', es: 'Ondas definidas y duraderas.' }, duration: 50, price: 60, priceText: { ary: 'من 60 إلى 120 درهم', fr: 'de 60 à 120 Dhs', en: '60 to 120 MAD', es: 'de 60 a 120 MAD' } },

  // 2. Coupe
  { id: 'coupe-effilee', category: 'Coupe', name: { ary: 'تقطيعة خفيفة (إفيلي)', fr: 'Coupe effilée', en: 'Textured / feathered cut', es: 'Corte desfilado' }, description: { ary: 'تخفيف الأطراف لإطلالة طبيعية.', fr: 'Légèreté et mouvement naturel.', en: 'Lightweight movement and shape.', es: 'Ligereza y movimiento natural.' }, duration: 40, price: 50 },
  { id: 'coupe-degradee', category: 'Coupe', name: { ary: 'تقطيعة مدرجة (ديغرادي)', fr: 'Coupe dégradée', en: 'Layered cut', es: 'Corte a capas' }, description: { ary: 'تدرج متناسق يعطي حجم للشعر.', fr: 'Volume harmonieux et dégradé.', en: 'Balanced layers for volume.', es: 'Capas equilibradas con volumen.' }, duration: 45, price: 50 },
  { id: 'coupe-effilee-degradee', category: 'Coupe', name: { ary: 'تقطيعة إفيلي + ديغرادي', fr: 'Coupe effilée + dégradée', en: 'Textured & layered cut', es: 'Corte desfilado + capas' }, description: { ary: 'مزيج بين التدرج والخفة.', fr: 'Double technique pour un rendu fluide.', en: 'Combined layering and texture.', es: 'Combinación de capas y textura.' }, duration: 50, price: 70 },
  { id: 'carre-classique', category: 'Coupe', name: { ary: 'كاري كلاسيك', fr: 'Carré classique', en: 'Classic bob', es: 'Bob clásico' }, description: { ary: 'قصة كاري أنيقة ومتساوية.', fr: 'Ligne nette et intemporelle.', en: 'Clean, timeless bob cut.', es: 'Corte bob recto clásico.' }, duration: 45, price: 50 },
  { id: 'carre-degrade', category: 'Coupe', name: { ary: 'كاري مدرج (ديغرادي)', fr: 'Carré dégradé', en: 'Layered bob', es: 'Bob a capas' }, description: { ary: 'كاري عصري بتدرج ناعم.', fr: 'Carré structuré tout en légèreté.', en: 'Softly layered modern bob.', es: 'Bob moderno con capas suaves.' }, duration: 45, price: 70 },
  { id: 'carre-plongeant', category: 'Coupe', name: { ary: 'كاري بلونجون', fr: 'Carré plongeant', en: 'Angled / A-line bob', es: 'Bob asimétrico' }, description: { ary: 'قصير من الخلف وطويل من الأمام.', fr: 'Nuque dégagée et pointes allongées.', en: 'Shorter back with angled front.', es: 'Más corto atrás y largo delante.' }, duration: 50, price: 100 },
  { id: 'coupe-garconne', category: 'Coupe', name: { ary: 'تقطيعة قصيرة (غارسون)', fr: 'Coupe garçonne', en: 'Pixie cut', es: 'Corte pixie' }, description: { ary: 'قصة قصيرة عصرية وجريئة.', fr: 'Coupe courte chic et structurée.', en: 'Chic, structured short cut.', es: 'Corte corto moderno.' }, duration: 45, price: 100 },
  { id: 'coupe-pointes', category: 'Coupe', name: { ary: 'تقطيع الأطراف فقط', fr: 'Coupe pointes', en: 'Trim ends', es: 'Cortar puntas' }, description: { ary: 'تنقية الأطراف المتقصفة.', fr: 'Rafraîchissement des pointes.', en: 'Clean split-end trim.', es: 'Saneamiento de puntas.' }, duration: 25, price: 30 },
  { id: 'coupe-franche', category: 'Coupe', name: { ary: 'قصة مستقيمة / القصة (فرانش)', fr: 'Coupe franche', en: 'Bangs / blunt trim', es: 'Corte recto / flequillo' }, description: { ary: 'تعديل دقيق ومستقيم.', fr: 'Coupe nette ou frange.', en: 'Crisp straight cut or bangs.', es: 'Corte recto preciso.' }, duration: 20, price: 20 },

  // 3. Coloration
  { id: 'col-racines', category: 'Coloration', name: { ary: 'صباغة الجذور (لي راسين)', fr: 'Racines', en: 'Root touch-up', es: 'Raíces' }, description: { ary: 'تغطية مثالية لجذور الشعر.', fr: 'Retouche racines uniforme.', en: 'Seamless root color refresh.', es: 'Retoque uniforme de raíces.' }, duration: 60, price: 150 },
  { id: 'col-1-tube', category: 'Coloration', name: { ary: 'صباغة (1 تيب)', fr: 'Coloration 1 tube', en: 'Coloring (1 tube)', es: 'Coloración 1 tubo' }, description: { ary: 'صباغة كاملة للشعر القصير.', fr: 'Pour cheveux courts.', en: 'Full color for short hair.', es: 'Para cabello corto.' }, duration: 75, price: 200 },
  { id: 'col-15-tube', category: 'Coloration', name: { ary: 'صباغة (1.5 تيب)', fr: 'Coloration 1,5 tube', en: 'Coloring (1.5 tubes)', es: 'Coloración 1,5 tubos' }, description: { ary: 'صباغة كاملة للشعر المتوسط.', fr: 'Pour cheveux mi-longs.', en: 'Full color for medium hair.', es: 'Para media melena.' }, duration: 90, price: 300 },
  { id: 'col-2-tubes', category: 'Coloration', name: { ary: 'صباغة (2 تيبات)', fr: 'Coloration 2 tubes', en: 'Coloring (2 tubes)', es: 'Coloración 2 tubos' }, description: { ary: 'صباغة كاملة للشعر الطويل.', fr: 'Pour cheveux longs.', en: 'Full color for long hair.', es: 'Para cabello largo.' }, duration: 105, price: 400 },

  // 4. Balayage
  { id: 'bal-courts', category: 'Balayage', name: { ary: 'بالياج شعر قصير', fr: 'Balayage cheveux courts', en: 'Balayage short hair', es: 'Balayage pelo corto' }, description: { ary: 'تفتيح طبيعي وإضاءة للشعر القصير.', fr: 'Reflets lumineux sur cheveux courts.', en: 'Natural sun-kissed short hair.', es: 'Reflejos luminosos en pelo corto.' }, duration: 120, price: 400, priceText: { ary: 'ابتداءً من 400 درهم', fr: 'à partir de 400 Dhs', en: 'From 400 MAD', es: 'Desde 400 MAD' } },
  { id: 'bal-milongs', category: 'Balayage', name: { ary: 'بالياج شعر متوسط', fr: 'Balayage cheveux mi-longs', en: 'Balayage medium hair', es: 'Balayage media melena' }, description: { ary: 'تدرج لوني ناعم للشعر المتوسط.', fr: 'Nuances fondues sur mi-longs.', en: 'Blended dimension on medium hair.', es: 'Tonos fundidos en media melena.' }, duration: 135, price: 500, priceText: { ary: 'ابتداءً من 500 درهم', fr: 'à partir de 500 Dhs', en: 'From 500 MAD', es: 'Desde 500 MAD' } },
  { id: 'bal-longs', category: 'Balayage', name: { ary: 'بالياج شعر طويل', fr: 'Balayage cheveux longs', en: 'Balayage long hair', es: 'Balayage pelo largo' }, description: { ary: 'إشراقة متدرجة للشعر الطويل.', fr: 'Éclat sur mesure pour cheveux longs.', en: 'Custom luminosity for long hair.', es: 'Luminosidad en cabello largo.' }, duration: 150, price: 600, priceText: { ary: 'ابتداءً من 600 درهم', fr: 'à partir de 600 Dhs', en: 'From 600 MAD', es: 'Desde 600 MAD' } },
  { id: 'bal-tres-longs', category: 'Balayage', name: { ary: 'بالياج شعر طويل جداً', fr: 'Balayage cheveux très longs', en: 'Balayage extra-long hair', es: 'Balayage muy largo' }, description: { ary: 'عناية وتفتيح كامل للشعر الطويل جداً.', fr: 'Balayage complet très longs.', en: 'Full extra-long balayage.', es: 'Balayage completo muy largo.' }, duration: 180, price: 700, priceText: { ary: 'ابتداءً من 700 درهم', fr: 'à partir de 700 Dhs', en: 'From 700 MAD', es: 'Desde 700 MAD' } },

  // 5. Soin Capillaire & Masque
  { id: 'masque-normal', category: 'Soin Capillaire', name: { ary: 'ماسك عادي للشعر', fr: 'Masque normal', en: 'Classic hair mask', es: 'Mascarilla normal' }, description: { ary: 'ترطيب وتغذية للشعر.', fr: 'Hydratation et douceur.', en: 'Deep moisture and softness.', es: 'Hidratación y suavidad.' }, duration: 35, price: 50 },
  { id: 'masque-proteine', category: 'Soin Capillaire', name: { ary: 'ماسك البروتين للشعر', fr: 'Masque protéine', en: 'Protein hair mask', es: 'Mascarilla de proteína' }, description: { ary: 'علاج مقوّي وملمّس حريري.', fr: 'Réparation intense à la protéine.', en: 'Intensive protein repair.', es: 'Reparación intensiva con proteína.' }, duration: 60, price: 150, priceText: { ary: 'ابتداءً من 150 درهم', fr: 'à partir de 150 Dhs', en: 'From 150 MAD', es: 'Desde 150 MAD' } },

  // 6. Maquillage
  { id: 'maquillage', category: 'Maquillage', name: { ary: 'مكياج', fr: 'Maquillage', en: 'Makeup', es: 'Maquillaje' }, description: { ary: 'مكياج أنيق وثابت للمناسبات.', fr: 'Mise en beauté soignée.', en: 'Polished, long-wear makeup.', es: 'Maquillaje elegante y duradero.' }, duration: 45, price: 50 },

  // 7. Soins Visage
  { id: 'soin-visage-simple', category: 'Soins Visage', name: { ary: 'عناية عادية بالوجه (سوان)', fr: 'Soin simple', en: 'Classic facial care', es: 'Limpieza facial simple' }, description: { ary: 'تنظيف وترطيب ونضارة البشرة.', fr: 'Nettoyage et éclat du visage.', en: 'Cleansing and glow facial.', es: 'Limpieza e hidratación facial.' }, duration: 50, price: 200 },
  { id: 'epilation-sourcils', category: 'Soins Visage', name: { ary: 'تنظيف الحواجب بالشمع', fr: 'Épilation sourcils (à la cire)', en: 'Wax brow shaping', es: 'Depilación cejas (cera)' }, description: { ary: 'تحديد نظيف للحواجب بالشمع.', fr: 'Dessin net des sourcils à la cire.', en: 'Clean wax eyebrow shaping.', es: 'Diseño de cejas con cera.' }, duration: 15, price: 30 },
  { id: 'epilation-duvet', category: 'Soins Visage', name: { ary: 'إزالة شعر الشارب (دوفي)', fr: 'Duvet', en: 'Upper lip wax', es: 'Labio superior' }, description: { ary: 'إزالة لطيفة وسريعة.', fr: 'Épilation douce du duvet.', en: 'Gentle upper lip waxing.', es: 'Depilación suave.' }, duration: 10, price: 20 },
  { id: 'epilation-visage', category: 'Soins Visage', name: { ary: 'تنظيف الوجه كامل', fr: 'Épilation visage complet', en: 'Full face waxing', es: 'Depilación facial completa' }, description: { ary: 'إزالة شاملة ولطيفة لشعر الوجه.', fr: 'Épilation complète du visage.', en: 'Gentle full-face waxing.', es: 'Depilación facial completa.' }, duration: 25, price: 70 },
];

const defaultSettings: SettingsData = {
  businessName: 'صالون وردة — Salon Warda', capacity: 1, logo: '/logo.jpg', showcase: ['/IMG_20261203_162519.jpg', '/IMG_20261203_162604.jpg'], social: { facebook: '', instagram: '', tiktok: '' }, daysOff: [], blockedSlots: [],
};

const hours = ['09:00', '10:00', '11:00', '12:00', '14:00', '15:00', '16:00', '17:00', '18:00'];
function getInitialStore(): Store {
  const saved = localStorage.getItem('warda-beauty-store-v1');
  if (saved) {
    try { return JSON.parse(saved) as Store; } catch { localStorage.removeItem('warda-beauty-store-v1'); }
  }
  return { services: defaultServices, bookings: [], settings: defaultSettings };
}

function formatDate(date: string, language: Language) {
  return new Intl.DateTimeFormat(language === 'ary' ? 'ar-MA' : language, { weekday: 'short', day: 'numeric', month: 'short' }).format(new Date(`${date}T12:00:00`));
}

function dateKey(date: Date) { return date.toISOString().split('T')[0]; }
function makeDates() { return Array.from({ length: 10 }, (_, index) => { const date = new Date(); date.setHours(12, 0, 0, 0); date.setDate(date.getDate() + index); return dateKey(date); }); }

function App() {
  const [store, setStore] = useState<Store>(getInitialStore);
  const [language, setLanguage] = useState<Language>(() => (localStorage.getItem('warda-language') as Language) || 'ary');
  const [view, setView] = useState<View>('book');
  const [adminTab, setAdminTab] = useState<AdminTab>('overview');
  const [selectedService, setSelectedService] = useState<string>('brushing-simple');
  const [selectedDate, setSelectedDate] = useState(makeDates()[0]);
  const [selectedTime, setSelectedTime] = useState('');
  const [selectedStation, setSelectedStation] = useState(1);
  const [bookingStep, setBookingStep] = useState(1);
  const [bookingDone, setBookingDone] = useState(false);
  const [client, setClient] = useState({ name: '', phone: '', notes: '' });
  const [login, setLogin] = useState({ username: '', password: '' });
  const [loginError, setLoginError] = useState('');
  const [isAdmin, setIsAdmin] = useState(false);
  const [showLogin, setShowLogin] = useState(false);
  const [showIosGuide, setShowIosGuide] = useState(false);
  const [installPrompt, setInstallPrompt] = useState<InstallPromptEvent | null>(null);
  const t = (key: string) => copy[language][key] || key;
  const dates = useMemo(makeDates, []);
  const selected = store.services.find((service) => service.id === selectedService) || store.services[0];
  const categories = [t('all'), ...Array.from(new Set(store.services.map((service) => service.category)))];
  const [category, setCategory] = useState(t('all'));

  useEffect(() => { localStorage.setItem('warda-beauty-store-v1', JSON.stringify(store)); }, [store]);
  useEffect(() => { localStorage.setItem('warda-language', language); document.documentElement.lang = language; document.documentElement.dir = language === 'ary' ? 'rtl' : 'ltr'; }, [language]);
  useEffect(() => {
    const handler = (event: Event) => { event.preventDefault(); setInstallPrompt(event as InstallPromptEvent); };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);
  useEffect(() => { if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => undefined); }, []);

  const filteredServices = category === t('all') ? store.services : store.services.filter((service) => service.category === category);
  const isClosed = store.settings.daysOff.includes(selectedDate);
  const isBooked = (time: string, station: number) => store.bookings.some((booking) => booking.date === selectedDate && booking.time === time && booking.station === station);
  const isBlocked = (time: string) => store.settings.blockedSlots.includes(`${selectedDate}_${time}`);
  const slotsAvailable = (time: string) => !isClosed && !isBlocked(time) && Array.from({ length: store.settings.capacity }, (_, index) => index + 1).some((station) => !isBooked(time, station));
  const upcoming = [...store.bookings].filter((booking) => booking.date >= dates[0]).sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`));

  function changeLanguage(next: Language) { setLanguage(next); setCategory(copy[next].all); }
  function resetBooking() { setBookingStep(1); setBookingDone(false); setSelectedTime(''); setClient({ name: '', phone: '', notes: '' }); }
  function submitBooking() {
    if (!client.name.trim() || !client.phone.trim()) return;
    if (!selectedTime || isBooked(selectedTime, selectedStation)) { setSelectedTime(''); return; }
    const booking: Booking = { id: crypto.randomUUID(), date: selectedDate, time: selectedTime, station: selectedStation, serviceId: selected.id, clientName: client.name.trim(), phone: client.phone.trim(), notes: client.notes.trim(), createdAt: new Date().toISOString() };
    setStore((current) => ({ ...current, bookings: [...current.bookings, booking] }));
    setBookingDone(true);
  }
  function enterAdmin(event: React.FormEvent<HTMLFormElement>) { event.preventDefault(); if (login.username === 'admin' && login.password === '1234') { setIsAdmin(true); setShowLogin(false); setView('admin'); setLoginError(''); } else setLoginError(t('loginError')); }
  function deleteBooking(id: string) { setStore((current) => ({ ...current, bookings: current.bookings.filter((booking) => booking.id !== id) })); }
  function toggleBlocked(time: string) { const key = `${selectedDate}_${time}`; setStore((current) => ({ ...current, settings: { ...current.settings, blockedSlots: current.settings.blockedSlots.includes(key) ? current.settings.blockedSlots.filter((item) => item !== key) : [...current.settings.blockedSlots, key] } })); }
  function setCapacity(value: number) { setStore((current) => ({ ...current, settings: { ...current.settings, capacity: Math.max(1, Math.min(6, value)) } })); }
  async function installApp() { if (installPrompt) { await installPrompt.prompt(); setInstallPrompt(null); } else if (/iphone|ipad|ipod/i.test(navigator.userAgent) && !window.matchMedia('(display-mode: standalone)').matches) setShowIosGuide(true); }
  function handleLogo(event: React.ChangeEvent<HTMLInputElement>) { const file = event.target.files?.[0]; if (!file) return; const reader = new FileReader(); reader.onload = () => setStore((current) => ({ ...current, settings: { ...current.settings, logo: String(reader.result) } })); reader.readAsDataURL(file); }

  return (
    <div className="app-shell">
      <header className="topbar">
        <button className="brand" onClick={() => { setView('book'); resetBooking(); }} aria-label={store.settings.businessName}>
          <span className="brand-mark"><img src={store.settings.logo} alt="" /></span><span><strong>{store.settings.businessName}</strong><small>COIFFURE & BEAUTÉ</small></span>
        </button>
        <div className="top-actions">
          <div className="language-switcher"> <Languages size={16} /> {languages.map((item) => <button key={item.key} className={language === item.key ? 'active' : ''} onClick={() => changeLanguage(item.key)}>{item.label}</button>)}</div>
          <button className="admin-link" onClick={() => isAdmin ? setView(view === 'admin' ? 'book' : 'admin') : setShowLogin(true)}>{isAdmin ? <Settings size={16} /> : <LockKeyhole size={16} />}<span>{isAdmin ? t('dashboard') : t('admin')}</span></button>
        </div>
      </header>

      {view === 'book' ? <main>
        <section className="hero container">
          <div className="hero-copy">
            <span className="eyebrow"><Sparkles size={14} /> {t('salon')}</span>
            <h1>{t('welcome')}</h1>
            <p>{t('subtitle')}</p>
            <button className="primary-button" onClick={() => document.getElementById('booking')?.scrollIntoView({ behavior: 'smooth' })}>{t('explore')} <ArrowRight size={17} /></button>
            <div className="hero-proof"><span><strong>5.0</strong><span className="stars">★★★★★</span></span><span className="proof-divider" /><span className="location-proof"><MapPin size={13} />{language === 'ary' ? 'المغرب' : language === 'fr' ? 'Maroc' : language === 'es' ? 'Marruecos' : 'Morocco'}</span></div>
            {(store.settings.social.facebook || store.settings.social.instagram || store.settings.social.tiktok) && <div className="social-links">{store.settings.social.facebook && <a href={store.settings.social.facebook} target="_blank" rel="noreferrer"><Facebook size={14} /> Facebook</a>}{store.settings.social.instagram && <a href={store.settings.social.instagram} target="_blank" rel="noreferrer"><Instagram size={14} /> Instagram</a>}{store.settings.social.tiktok && <a href={store.settings.social.tiktok} target="_blank" rel="noreferrer"><span className="tiktok-mark">t</span> TikTok</a>}</div>}
          </div>
          <div className="hero-visual"><img src="/IMG_20261203_162604.jpg" alt="Interior of صالون وردة — Salon Warda" /><div className="hero-caption"><span className="caption-dot" /><span>{language === 'ary' ? 'جمالك يبدأ من هنا' : language === 'fr' ? 'Votre beauté, notre passion' : language === 'es' ? 'Tu belleza, nuestra pasión' : 'Where beauty feels like home'}</span></div></div>
        </section>

        <section className="services-section container" id="booking">
          <div className="section-heading"><div><span className="eyebrow">01 · {t('services')}</span><h2>{t('explore')}</h2></div><span className="section-note">{store.services.length} {language === 'fr' ? 'expériences' : 'experiences'}</span></div>
          <div className="category-pills">{categories.map((item) => <button key={item} className={category === item ? 'active' : ''} onClick={() => setCategory(item)}>{item}</button>)}</div>
          <div className="service-grid">{filteredServices.map((service) => <button key={service.id} className={`service-card ${selectedService === service.id ? 'selected' : ''}`} onClick={() => { setSelectedService(service.id); setBookingStep(1); }}><span className="service-number">{String(store.services.indexOf(service) + 1).padStart(2, '0')}</span><span className="service-icon"><Scissors size={19} /></span><span className="service-content"><strong>{service.name[language]}</strong><span>{service.description[language]}</span><small><Clock3 size={13} /> {service.duration} {t('duration')} <i /> {service.priceText ? service.priceText[language] : `${service.price} MAD`}</small></span><ArrowRight className="service-arrow" size={18} /></button>)}</div>
        </section>

        <section className="booking-section container">
          <div className="booking-panel">
            <div className="booking-intro"><span className="eyebrow">02 · {t('availability')}</span><h2>{t('chooseDate')}</h2><p>{selected?.name[language]}</p><div className="legend"><span><i className="legend-dot available" />{t('available')}</span><span><i className="legend-dot booked" />{t('booked')}</span><span><i className="legend-dot closed" />{t('closed')}</span></div></div>
            <div className="date-strip">{dates.map((date, index) => <button key={date} className={selectedDate === date ? 'active' : ''} onClick={() => { setSelectedDate(date); setSelectedTime(''); }}><small>{new Intl.DateTimeFormat(language === 'ary' ? 'ar-MA' : language, { weekday: 'short' }).format(new Date(`${date}T12:00:00`))}</small><strong>{new Date(`${date}T12:00:00`).getDate()}</strong><span>{index === 0 ? t('today') : new Intl.DateTimeFormat(language === 'ary' ? 'ar-MA' : language, { month: 'short' }).format(new Date(`${date}T12:00:00`))}</span></button>)}</div>
            <div className="time-area"><div className="time-heading"><h3>{t('chooseTime')}</h3><span>{formatDate(selectedDate, language)}</span></div>{isClosed ? <div className="empty-state"><CalendarDays size={25} /><strong>{t('closed')}</strong><span>{language === 'fr' ? 'Le salon est fermé ce jour.' : 'The salon is closed on this day.'}</span></div> : <div className="time-grid">{hours.map((time) => <button key={time} disabled={!slotsAvailable(time)} className={`${selectedTime === time ? 'active' : ''} ${!slotsAvailable(time) ? 'disabled' : ''}`} onClick={() => { setSelectedTime(time); setSelectedStation(Array.from({ length: store.settings.capacity }, (_, index) => index + 1).find((station) => !isBooked(time, station)) || 1); }}>{time}<small>{isBlocked(time) ? t('closed') : isBooked(time, 1) && store.settings.capacity === 1 ? t('booked') : t('available')}</small></button>)}</div>}</div>
            {selectedTime && <div className="selected-slot"><span><Check size={16} /> {selectedTime} · {t('station')} {selectedStation}</span><button onClick={() => setBookingStep(2)}>{t('continue')} <ArrowRight size={16} /></button></div>}
          </div>
        </section>

        <section className="story-section container"><div className="story-image"><img src="/IMG_20261203_162519.jpg" alt="Beauty salon chairs and styling station" /></div><div className="story-copy"><span className="eyebrow">03 · {t('salon')}</span><h2>{t('welcome')}</h2><p>{t('subtitle')}</p><div className="story-details"><span><strong>01</strong>{t('available')}</span><span><strong>02</strong>{t('services')}</span><span><strong>03</strong>{t('confirmed')}</span></div></div></section>
      </main> : <AdminDashboard store={store} setStore={setStore} tab={adminTab} setTab={setAdminTab} language={language} t={t} upcoming={upcoming} selectedDate={selectedDate} setSelectedDate={setSelectedDate} isBooked={isBooked} toggleBlocked={toggleBlocked} setCapacity={setCapacity} deleteBooking={deleteBooking} handleLogo={handleLogo} onLogout={() => { setIsAdmin(false); setView('book'); }} />}

      <div className="container" style={{ paddingBottom: '20px', textAlign: 'center' }}>
        <button
          type="button"
          onClick={() => { if (installPrompt) { installApp(); } else { setShowIosGuide(true); } }}
          style={{
            width: '100%',
            maxWidth: '440px',
            backgroundColor: '#DC2626',
            color: '#FFFFFF',
            border: '2px solid #991B1B',
            fontSize: '17px',
            fontWeight: 900,
            padding: '16px 22px',
            borderRadius: '14px',
            boxShadow: '0 10px 24px rgba(220, 38, 38, 0.35)',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '12px',
            cursor: 'pointer'
          }}
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 6.33c.67-.81 1.12-1.94 1-3.07-.96.04-2.13.64-2.82 1.45-.61.71-1.15 1.86-1 2.96 1.07.08 2.15-.53 2.82-1.34z"/>
          </svg>
          <span>{t('install')}</span>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M17.6 9.48l1.84-3.18c.16-.31.04-.69-.26-.85-.29-.15-.65-.06-.83.22l-1.88 3.24c-2.86-1.21-6.08-1.21-8.94 0L5.65 5.67c-.19-.28-.54-.37-.83-.22-.3.16-.42.54-.26.85l1.84 3.18C4.8 10.85 3.66 12.83 3.5 15h17c-.16-2.17-1.3-4.15-2.9-5.52zM9 12.75c-.41 0-.75-.34-.75-.75s.34-.75.75-.75.75.34.75.75-.34.75-.75.75zm6 0c-.41 0-.75-.34-.75-.75s.34-.75.75-.75.75.34.75.75-.34.75-.75.75zM5 16v5c0 .55.45 1 1 1h1v-6H5zm3 0v6h8v-6H8zm9 0v6h1c.55 0 1-.45 1-1v-5h-2z"/>
          </svg>
        </button>
      </div>
      <footer className="footer">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
          <span>{t('footer')} <strong style={{ fontSize: '12px' }}>zakastano</strong></span>
          <a href="mailto:zakastano@gmail.com" style={{ fontWeight: 700, fontSize: '11px' }}>zakastano@gmail.com</a>
        </div>
        <a
          href="mailto:zakastano@gmail.com"
          aria-label="Contact developer zakastano"
          style={{ marginInlineStart: 'auto', display: 'inline-flex', alignItems: 'center', gap: '8px', background: '#fff', padding: '5px', borderRadius: '8px', border: '1px solid var(--line)' }}
        >
          <svg width="36" height="36" viewBox="0 0 21 21" aria-hidden="true">
            <rect x="1" y="1" width="6" height="6" fill="none" stroke="#8F1D4C" strokeWidth="1.5" />
            <rect x="3" y="3" width="2" height="2" fill="#8F1D4C" />
            <rect x="14" y="1" width="6" height="6" fill="none" stroke="#8F1D4C" strokeWidth="1.5" />
            <rect x="16" y="3" width="2" height="2" fill="#8F1D4C" />
            <rect x="1" y="14" width="6" height="6" fill="none" stroke="#8F1D4C" strokeWidth="1.5" />
            <rect x="3" y="16" width="2" height="2" fill="#8F1D4C" />
            <rect x="9" y="2" width="2" height="2" fill="#8F1D4C" /><rect x="10" y="6" width="2" height="2" fill="#8F1D4C" />
            <rect x="9" y="10" width="3" height="3" fill="#8F1D4C" /><rect x="14" y="10" width="2" height="2" fill="#8F1D4C" />
            <rect x="14" y="15" width="4" height="2" fill="#8F1D4C" /><rect x="10" y="16" width="2" height="3" fill="#8F1D4C" />
          </svg>
        </a>
      </footer>

      {bookingStep === 2 && !bookingDone && <div className="modal-backdrop"><div className="modal booking-modal"><button className="modal-close" onClick={() => setBookingStep(1)}><X size={18} /></button><span className="eyebrow">{t('summary')}</span><h2>{selected.name[language]}</h2><div className="booking-summary"><span><CalendarDays size={16} />{formatDate(selectedDate, language)}</span><span><Clock3 size={16} />{selectedTime} · {t('station')} {selectedStation}</span><span><Sparkles size={16} />{selected.duration} {t('duration')} · {selected.priceText ? selected.priceText[language] : `${selected.price} MAD`}</span></div><label>{t('name')}<input value={client.name} onChange={(event) => setClient({ ...client, name: event.target.value })} placeholder="سلمى / Salma" /></label><label>{t('phone')}<input value={client.phone} onChange={(event) => setClient({ ...client, phone: event.target.value })} placeholder="06 00 00 00 00" inputMode="tel" /></label><label>{t('notes')}<textarea value={client.notes} onChange={(event) => setClient({ ...client, notes: event.target.value })} placeholder={t('notesPlaceholder')} /></label>{(!client.name && client.phone === '') && <small className="form-hint">{t('required')}</small>}<button className="primary-button full" onClick={submitBooking}>{t('confirm')} <Check size={17} /></button></div></div>}
      {bookingDone && <div className="modal-backdrop"><div className="modal success-modal"><div className="success-icon"><Check size={29} /></div><span className="eyebrow">{t('confirmed')}</span><h2>{t('confirmed')}</h2><p>{t('confirmedText')}</p><div className="booking-summary"><span><CalendarDays size={16} />{formatDate(selectedDate, language)}</span><span><Clock3 size={16} />{selectedTime} · {t('station')} {selectedStation}</span></div><button className="primary-button full" onClick={resetBooking}>{t('newBooking')} <ArrowRight size={17} /></button></div></div>}
      {showLogin && <div className="modal-backdrop"><div className="modal login-modal"><button className="modal-close" onClick={() => setShowLogin(false)}><X size={18} /></button><div className="login-emblem"><LockKeyhole size={21} /></div><span className="eyebrow">{t('admin')}</span><h2>{t('login')}</h2><p>{t('loginText')}</p><form onSubmit={enterAdmin}><label>{t('username')}<input value={login.username} onChange={(event) => setLogin({ ...login, username: event.target.value })} autoComplete="username" /></label><label>{t('password')}<input type="password" value={login.password} onChange={(event) => setLogin({ ...login, password: event.target.value })} autoComplete="current-password" /></label>{loginError && <small className="form-hint error">{loginError}</small>}<button className="primary-button full">{t('connect')} <ArrowRight size={17} /></button></form><small className="demo-hint">{t('demoAccess')}</small></div></div>}
      {showIosGuide && <div className="modal-backdrop"><div className="modal ios-modal"><button className="modal-close" onClick={() => setShowIosGuide(false)}><X size={18} /></button><span className="eyebrow">صالون وردة</span><h2>{t('install')}</h2><p>{t('installHint')}</p><div className="ios-steps">
  <span><b>1</b>{language === 'ary' ? 'وركي على علامة المشاركة (Share) فالمتصفح' : language === 'fr' ? 'Appuyez sur Partager' : language === 'es' ? 'Toca Compartir' : 'Tap Share'}</span>
  <span><b>2</b>{language === 'ary' ? 'اختاري « إضافة إلى الشاشة الرئيسية » (Add to Home Screen)' : language === 'fr' ? 'Choisissez Sur l’écran d’accueil' : language === 'es' ? 'Elige Añadir a pantalla de inicio' : 'Choose Add to Home Screen'}</span>
  <span><b>3</b>{language === 'ary' ? 'وركي على « إضافة » باش تبان الأيقونة فالتليفون' : language === 'fr' ? 'Appuyez sur Ajouter' : language === 'es' ? 'Toca Añadir' : 'Tap Add to confirm'}</span>
</div><button className="secondary-button full" onClick={() => setShowIosGuide(false)}>{t('close')}</button></div></div>}
    </div>
  );
}

function AdminDashboard({ store, setStore, tab, setTab, language, t, upcoming, selectedDate, setSelectedDate, isBooked, toggleBlocked, setCapacity, deleteBooking, handleLogo, onLogout }: { store: Store; setStore: React.Dispatch<React.SetStateAction<Store>>; tab: AdminTab; setTab: React.Dispatch<React.SetStateAction<AdminTab>>; language: Language; t: (key: string) => string; upcoming: Booking[]; selectedDate: string; setSelectedDate: React.Dispatch<React.SetStateAction<string>>; isBooked: (time: string, station: number) => boolean; toggleBlocked: (time: string) => void; setCapacity: (value: number) => void; deleteBooking: (id: string) => void; handleLogo: (event: React.ChangeEvent<HTMLInputElement>) => void; onLogout: () => void }) {
  const [newService, setNewService] = useState({ name: '', category: 'Hair', duration: '60', price: '180' });
  const [nameDraft, setNameDraft] = useState(store.settings.businessName);
  function addService(event: React.FormEvent<HTMLFormElement>) { event.preventDefault(); if (!newService.name.trim()) return; const id = newService.name.toLowerCase().replace(/[^a-z0-9]+/g, '-'); const service: Service = { id: `${id}-${Date.now()}`, category: newService.category || 'Beauty', name: { fr: newService.name, ary: newService.name, en: newService.name, es: newService.name }, description: { fr: 'Une expérience personnalisée au salon.', ary: 'تجربة معمولة على قياسك.', en: 'A personalized salon experience.', es: 'Una experiencia personalizada en el salón.' }, duration: Number(newService.duration) || 60, price: Number(newService.price) || 0 }; setStore((current) => ({ ...current, services: [...current.services, service] })); setNewService({ name: '', category: 'Hair', duration: '60', price: '180' }); }
  const bookingService = (id: string) => store.services.find((service) => service.id === id);
  return <main className="admin-page container"><div className="admin-heading"><div><span className="eyebrow"><Settings size={14} /> {t('admin')}</span><h1>{t('dashboard')}</h1></div><button className="logout-button" onClick={onLogout}><LogOut size={16} /> {t('logout')}</button></div><nav className="admin-tabs">{([['overview', t('appointments')], ['schedule', t('schedule')], ['services', t('manageServices')], ['settings', t('settings')]] as [AdminTab, string][]).map(([key, label]) => <button key={key} className={tab === key ? 'active' : ''} onClick={() => setTab(key)}>{label}</button>)}</nav>{tab === 'overview' && <section className="admin-content"><div className="stat-grid"><div className="stat-card"><span>{t('appointments')}</span><strong>{upcoming.length}</strong><small>+ {language === 'fr' ? 'à venir' : 'upcoming'}</small></div><div className="stat-card"><span>{t('capacity')}</span><strong>{store.settings.capacity}</strong><small>{t('station').toLowerCase()}s</small></div><div className="stat-card gold"><span>{t('manageServices')}</span><strong>{store.services.length}</strong><small>{language === 'fr' ? 'prestations actives' : 'active services'}</small></div></div><div className="admin-card"><div className="card-heading"><div><span className="eyebrow">{t('next')}</span><h2>{t('appointments')}</h2></div><CalendarDays size={20} /></div>{upcoming.length === 0 ? <div className="empty-admin"><CalendarDays size={25} /><p>{t('noBookings')}</p></div> : <div className="appointments-list">{upcoming.map((booking) => <div className="appointment-row" key={booking.id}><div className="appointment-date"><strong>{new Date(`${booking.date}T12:00:00`).getDate()}</strong><span>{new Intl.DateTimeFormat(language === 'ary' ? 'ar-MA' : language, { month: 'short' }).format(new Date(`${booking.date}T12:00:00`))}</span></div><div className="appointment-info"><strong>{booking.clientName}</strong><span>{bookingService(booking.serviceId)?.name[language] || 'Service'} · {booking.time}</span><small>{booking.phone}{booking.notes ? ` · ${booking.notes}` : ''}</small></div><button className="icon-button danger" onClick={() => deleteBooking(booking.id)} aria-label={t('delete')}><Trash2 size={16} /></button></div>)}</div>}</div></section>}{tab === 'schedule' && <section className="admin-content"><div className="admin-card schedule-admin"><div className="card-heading"><div><span className="eyebrow">{t('schedule')}</span><h2>{formatDate(selectedDate, language)}</h2></div><div className="capacity-control"><span>{t('capacity')}</span><button onClick={() => setCapacity(store.settings.capacity - 1)}><Minus size={14} /></button><strong>{store.settings.capacity}</strong><button onClick={() => setCapacity(store.settings.capacity + 1)}><Plus size={14} /></button></div></div><div className="admin-date-row">{makeDates().slice(0, 7).map((date) => <button key={date} className={date === selectedDate ? 'active' : ''} onClick={() => setSelectedDate(date)}>{new Date(`${date}T12:00:00`).getDate()}<small>{new Intl.DateTimeFormat(language === 'ary' ? 'ar-MA' : language, { weekday: 'short' }).format(new Date(`${date}T12:00:00`))}</small></button>)}</div><div className="schedule-table">{hours.map((time) => <div className="schedule-row" key={time}><strong>{time}</strong><div>{Array.from({ length: store.settings.capacity }, (_, index) => index + 1).map((station) => <button key={station} className={isBooked(time, station) ? 'booked' : ''} onClick={() => toggleBlocked(time)}>{isBooked(time, station) ? `${t('booked')} · ${station}` : `${t('station')} ${station} · ${t('available')}`}</button>)}</div><button className="block-toggle" onClick={() => toggleBlocked(time)}>{store.settings.blockedSlots.includes(`${selectedDate}_${time}`) ? t('reset') : t('closed')}</button></div>)}</div></div></section>}{tab === 'services' && <section className="admin-content services-admin"><div className="admin-card"><div className="card-heading"><div><span className="eyebrow">{t('manageServices')}</span><h2>{store.services.length} {t('services')}</h2></div></div><div className="manage-service-list">{store.services.map((service) => <div className="manage-service" key={service.id}><span className="service-mini-icon"><Scissors size={15} /></span><div><strong>{service.name[language]}</strong><small>{service.category} · {service.duration} {t('duration')}</small></div><b>{service.priceText ? service.priceText[language] : `${service.price} MAD`}</b><button className="icon-button danger" onClick={() => setStore((current) => ({ ...current, services: current.services.filter((item) => item.id !== service.id) }))}><Trash2 size={16} /></button></div>)}</div></div><div className="admin-card"><div className="card-heading"><div><span className="eyebrow">{t('addService')}</span><h2>{t('addService')}</h2></div></div><form className="add-service-form" onSubmit={addService}><label>{t('serviceName')}<input value={newService.name} onChange={(event) => setNewService({ ...newService, name: event.target.value })} /></label><label>{t('category')}<input value={newService.category} onChange={(event) => setNewService({ ...newService, category: event.target.value })} /></label><div className="form-row"><label>{t('duration')}<input type="number" value={newService.duration} onChange={(event) => setNewService({ ...newService, duration: event.target.value })} /></label><label>{t('price')}<input type="number" value={newService.price} onChange={(event) => setNewService({ ...newService, price: event.target.value })} /></label></div><button className="primary-button full">{t('add')} <Plus size={16} /></button></form></div></section>}{tab === 'settings' && <section className="admin-content settings-admin"><div className="admin-card"><div className="card-heading"><div><span className="eyebrow">{t('identity')}</span><h2>{t('identity')}</h2></div></div><label>{t('salonName')}<input value={nameDraft} onChange={(event) => setNameDraft(event.target.value)} onBlur={() => setStore((current) => ({ ...current, settings: { ...current.settings, businessName: nameDraft } }))} /></label><div className="upload-row"><div className="brand-mark large"><img src={store.settings.logo} alt="" /></div><label className="upload-button">{t('update')}<input type="file" accept="image/*" onChange={handleLogo} /></label></div></div><div className="admin-card"><div className="card-heading"><div><span className="eyebrow">{t('social')}</span><h2>{t('social')}</h2></div></div>{(['facebook', 'instagram', 'tiktok'] as SocialKey[]).map((key) => <label key={key}>{key}<input value={store.settings.social[key]} onChange={(event) => setStore((current) => ({ ...current, settings: { ...current.settings, social: { ...current.settings.social, [key]: event.target.value } } }))} placeholder={`https://${key}.com/`} /></label>)}</div></section>}</main>;
}

export default App;
