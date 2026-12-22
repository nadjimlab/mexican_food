import type { Language, OrderStatusValue, TrilingualText } from '../types/restaurant';

export function tText(text: TrilingualText | undefined | null, lang: Language): string {
  if (!text) return '';
  return text[lang] || text.fr || text.en || text.ar || '';
}

export function formatDZD(amount: number, lang: Language): string {
  const rounded = Math.round(amount);
  const formatted = new Intl.NumberFormat('fr-DZ').format(rounded);
  return lang === 'ar' ? `${formatted} دج` : `${formatted} DA`;
}

export interface UIDictionary {
  brandSub: string;
  navMenu: string;
  navOffers: string;
  navTracker: string;
  navAdmin: string;
  skipToMenu: string;
  openNav: string;
  closeNav: string;
  cart: string;
  exploreMenu: string;
  searchPlaceholder: string;
  allCategories: string;
  featuredDishes: string;
  specialOffers: string;
  menuCatalog: string;
  openingHours: string;
  locationLabel: string;
  phoneLabel: string;
  demoPreviewBanner: string;
  tableBanner: string;
  takeawayBanner: string;
  prepTime: string;
  minutes: string;
  unavailable: string;
  featured: string;
  spicy: string;
  customizeAndAdd: string;
  quickAdd: string;
  sizeOrVariant: string;
  extrasAndSauces: string;
  specialInstructions: string;
  instructionsPlaceholder: string;
  addToCart: string;
  yourOrder: string;
  emptyCartTitle: string;
  emptyCartDesc: string;
  browseDishes: string;
  orderMethod: string;
  dineIn: string;
  takeaway: string;
  delivery: string;
  customerDetails: string;
  fullName: string;
  phoneNumber: string;
  tableNumber: string;
  deliveryAddress: string;
  orderNotes: string;
  subtotal: string;
  deliveryFee: string;
  freeDelivery: string;
  total: string;
  placeOrder: string;
  orderViaWhatsApp: string;
  whatsappNotConfigured: string;
  placingOrder: string;
  orderConfirmed: string;
  dineInQrConfirmed: string;
  dineInManualConfirmed: string;
  externalOrderLabel: string;
  optionalLabel: string;
  noContactNeededForTable: string;
  trackOrderTitle: string;
  enterOrderIdPrompt: string;
  orderStatusLabels: Record<OrderStatusValue, string>;
  noProductsMatch: string;
  resetFilters: string;
  installApp: string;
  installIOS: string;
  offlineBanner: string;
  offlinePageTitle: string;
  offlinePageDesc: string;
  retryConnection: string;
  footerRights: string;
}

export const UI_STRINGS: Record<Language, UIDictionary> = {
  fr: {
    brandSub: 'El Oued, Algérie',
    navMenu: 'Menu',
    navOffers: 'Offres',
    navTracker: 'Suivi',
    navAdmin: 'Admin',
    skipToMenu: 'Aller au menu',
    openNav: 'Ouvrir le menu',
    closeNav: 'Fermer le menu',
    cart: 'Panier',
    exploreMenu: 'Découvrir le Menu',
    searchPlaceholder: 'Rechercher burgers, tacos, pizzas...',
    allCategories: 'Tout',
    featuredDishes: 'Plats Vedettes',
    specialOffers: 'Offres Spéciales',
    menuCatalog: 'Notre Carte',
    openingHours: 'Horaires',
    locationLabel: 'Adresse',
    phoneLabel: 'Téléphone',
    demoPreviewBanner: 'Menu de démonstration · Connectez-vous en Admin pour publier vos prix réels',
    tableBanner: 'Commande à table',
    takeawayBanner: 'Mode À Emporter activé',
    prepTime: 'Préparation',
    minutes: 'min',
    unavailable: 'Indisponible',
    featured: 'Chef',
    spicy: 'Épicé',
    customizeAndAdd: 'Personnaliser',
    quickAdd: 'Ajouter',
    sizeOrVariant: 'Taille / Format',
    extrasAndSauces: 'Suppléments & Sauces',
    specialInstructions: 'Instructions spéciales',
    instructionsPlaceholder: 'Ex: Sans oignons, bien cuit, sauce à part...',
    addToCart: 'Ajouter au panier',
    yourOrder: 'Votre Commande',
    emptyCartTitle: 'Votre panier est vide',
    emptyCartDesc: 'Explorez nos burgers mexicains, tacos grillés et pizzas au feu de pierre.',
    browseDishes: 'Voir le menu',
    orderMethod: 'Mode de commande',
    dineIn: 'Sur place',
    takeaway: 'À emporter',
    delivery: 'Livraison',
    customerDetails: 'Vos coordonnées',
    fullName: 'Nom complet',
    phoneNumber: 'Numéro de téléphone',
    tableNumber: 'Numéro de table',
    deliveryAddress: 'Adresse de livraison (El Oued)',
    orderNotes: 'Remarques pour la cuisine',
    subtotal: 'Sous-total',
    deliveryFee: 'Frais de livraison',
    freeDelivery: 'Gratuite',
    total: 'Total',
    placeOrder: 'Confirmer la commande',
    orderViaWhatsApp: 'Commander via WhatsApp',
    whatsappNotConfigured: 'Numéro WhatsApp non encore configuré par le restaurant.',
    placingOrder: 'Envoi en cours...',
    orderConfirmed: 'Commande envoyée en cuisine',
    dineInQrConfirmed: 'Sur place via QR Table',
    dineInManualConfirmed: 'Commande sur place · Table',
    externalOrderLabel: 'Commande externe',
    optionalLabel: 'Optionnel',
    noContactNeededForTable: 'Nom et téléphone non requis pour une commande sur table.',
    trackOrderTitle: 'Suivi en direct',
    enterOrderIdPrompt: 'Votre commande est suivie en temps réel ci-dessous.',
    orderStatusLabels: {
      pending: 'En attente',
      accepted: 'Acceptée',
      preparing: 'En préparation',
      ready: 'Prête',
      completed: 'Terminée',
      rejected: 'Refusée',
      cancelled: 'Annulée',
    },
    noProductsMatch: 'Aucun plat ne correspond à votre recherche.',
    resetFilters: 'Réinitialiser les filtres',
    installApp: "Installer l'App",
    installIOS: 'Installer sur iPhone',
    offlineBanner: 'Mode hors ligne — Menu en cache affiché. La commande en ligne nécessite internet.',
    offlinePageTitle: 'Vous êtes hors ligne',
    offlinePageDesc:
      'La consultation du menu en cache reste disponible, mais l’envoi de nouvelles commandes et le suivi en direct nécessitent une connexion internet.',
    retryConnection: 'Réessayer',
    footerRights: 'Tous droits réservés.',
  },
  en: {
    brandSub: 'El Oued, Algeria',
    navMenu: 'Menu',
    navOffers: 'Offers',
    navTracker: 'Track Order',
    navAdmin: 'Admin',
    skipToMenu: 'Skip to menu',
    openNav: 'Open navigation menu',
    closeNav: 'Close navigation menu',
    cart: 'Cart',
    exploreMenu: 'Explore Menu',
    searchPlaceholder: 'Search burgers, tacos, pizza...',
    allCategories: 'All',
    featuredDishes: 'Featured Dishes',
    specialOffers: 'Special Offers',
    menuCatalog: 'Full Menu',
    openingHours: 'Hours',
    locationLabel: 'Location',
    phoneLabel: 'Phone',
    demoPreviewBanner: 'Demo Menu Preview · Sign in as Admin to publish live menu & pricing',
    tableBanner: 'Dine-In Table',
    takeawayBanner: 'Takeaway Mode Active',
    prepTime: 'Prep time',
    minutes: 'min',
    unavailable: 'Sold Out',
    featured: 'Signature',
    spicy: 'Spicy',
    customizeAndAdd: 'Customize',
    quickAdd: 'Add',
    sizeOrVariant: 'Select Size / Option',
    extrasAndSauces: 'Extras & Sauces',
    specialInstructions: 'Special Instructions',
    instructionsPlaceholder: 'E.g. No onions, extra crispy, sauce on the side...',
    addToCart: 'Add to Order',
    yourOrder: 'Your Order',
    emptyCartTitle: 'Your cart is empty',
    emptyCartDesc: 'Add Mexican smash burgers, grilled tacos, or artisan pizzas to start.',
    browseDishes: 'Browse Menu',
    orderMethod: 'Order Method',
    dineIn: 'Dine-in',
    takeaway: 'Takeaway',
    delivery: 'Delivery',
    customerDetails: 'Customer Information',
    fullName: 'Full Name',
    phoneNumber: 'Phone Number',
    tableNumber: 'Table Number',
    deliveryAddress: 'Delivery Address (El Oued)',
    orderNotes: 'Order Notes',
    subtotal: 'Subtotal',
    deliveryFee: 'Delivery Fee',
    freeDelivery: 'Free',
    total: 'Total',
    placeOrder: 'Place Order',
    orderViaWhatsApp: 'Order via WhatsApp',
    whatsappNotConfigured: 'Restaurant WhatsApp number is not configured yet in Settings.',
    placingOrder: 'Submitting order...',
    orderConfirmed: 'Order received by kitchen',
    dineInQrConfirmed: 'Dine-In via Table QR',
    dineInManualConfirmed: 'Dine-In · Table',
    externalOrderLabel: 'External Order',
    optionalLabel: 'Optional',
    noContactNeededForTable: 'Full name and phone are not required for table dine-in orders.',
    trackOrderTitle: 'Live Order Status',
    enterOrderIdPrompt: 'Track your kitchen progress in real time below.',
    orderStatusLabels: {
      pending: 'Pending',
      accepted: 'Accepted',
      preparing: 'Preparing',
      ready: 'Ready',
      completed: 'Completed',
      rejected: 'Rejected',
      cancelled: 'Cancelled',
    },
    noProductsMatch: 'No dishes match your search or filter.',
    resetFilters: 'Reset Filters',
    installApp: 'Install App',
    installIOS: 'Install on iOS',
    offlineBanner: 'Offline Mode — Cached menu shown. Online ordering requires an internet connection.',
    offlinePageTitle: 'You are offline',
    offlinePageDesc:
      'You can browse cached menu items offline, but placing live orders and tracking kitchen status require an active internet connection.',
    retryConnection: 'Retry Connection',
    footerRights: 'All rights reserved.',
  },
  ar: {
    brandSub: 'الوادي، الجزائر',
    navMenu: 'القائمة',
    navOffers: 'العروض',
    navTracker: 'تتبع الطلب',
    navAdmin: 'الإدارة',
    skipToMenu: 'الانتقال إلى القائمة',
    openNav: 'فتح القائمة',
    closeNav: 'إغلاق القائمة',
    cart: 'السلة',
    exploreMenu: 'تصفح القائمة',
    searchPlaceholder: 'ابحث عن برغر، تاكوس، بيتزا...',
    allCategories: 'الكل',
    featuredDishes: 'أطباق مميزة',
    specialOffers: 'عروض خاصة',
    menuCatalog: 'قائمة الطعام',
    openingHours: 'أوقات العمل',
    locationLabel: 'العنوان',
    phoneLabel: 'الهاتف',
    demoPreviewBanner: 'بيانات تجريبية · سجل الدخول كمدير لنشر الأسعار الحقيقية',
    tableBanner: 'طلب على الطاولة',
    takeawayBanner: 'وضع الاستلام المباشر مفعّل',
    prepTime: 'التحضير',
    minutes: 'دقيقة',
    unavailable: 'غير متوفر',
    featured: 'مميز',
    spicy: 'حار',
    customizeAndAdd: 'تخصيص',
    quickAdd: 'إضافة',
    sizeOrVariant: 'اختر الحجم',
    extrasAndSauces: 'الإضافات والصلصات',
    specialInstructions: 'ملاحظات خاصة',
    instructionsPlaceholder: 'مثال: بدون بصل، صلصة جانبية...',
    addToCart: 'أضف إلى السلة',
    yourOrder: 'سلة الطلبات',
    emptyCartTitle: 'سلتك فارغة حالياً',
    emptyCartDesc: 'أضف البرغر المكسيكي، التاكوس المشوي، أو البيتزا لتبدأ طلبك.',
    browseDishes: 'تصفح الأطباق',
    orderMethod: 'طريقة الطلب',
    dineIn: 'داخل المطعم',
    takeaway: 'سفري',
    delivery: 'توصيل',
    customerDetails: 'معلومات الزبون',
    fullName: 'الاسم الكامل',
    phoneNumber: 'رقم الهاتف',
    tableNumber: 'رقم الطاولة',
    deliveryAddress: 'عنوان التوصيل (الوادي)',
    orderNotes: 'ملاحظات إضافية للمطبخ',
    subtotal: 'المجموع الفرعي',
    deliveryFee: 'رسوم التوصيل',
    freeDelivery: 'مجاني',
    total: 'المجموع النهائي',
    placeOrder: 'تأكيد الطلب',
    orderViaWhatsApp: 'اطلب عبر واتساب',
    whatsappNotConfigured: 'رقم الواتساب غير مضبوط حالياً في إعدادات المطعم.',
    placingOrder: 'جاري إرسال الطلب...',
    orderConfirmed: 'تم إرسال طلبك إلى المطبخ',
    dineInQrConfirmed: 'طلب داخل المطعم عبر QR الطاولة',
    dineInManualConfirmed: 'طلب داخل المطعم · طاولة',
    externalOrderLabel: 'طلب خارجي',
    optionalLabel: 'اختياري',
    noContactNeededForTable: 'الاسم الكامل ورقم الهاتف غير مطلوبين للطلبات داخل المطعم (الطاولة).',
    trackOrderTitle: 'تتبع حالة الطلب',
    enterOrderIdPrompt: 'تابع حالة تحضير طلبك مباشرة.',
    orderStatusLabels: {
      pending: 'قيد الانتظار',
      accepted: 'تم القبول',
      preparing: 'قيد التحضير',
      ready: 'جاهز للاستلام',
      completed: 'مكتمل',
      rejected: 'مرفوض',
      cancelled: 'ملغى',
    },
    noProductsMatch: 'لا توجد أطباق مطابقة لبحثك.',
    resetFilters: 'إعادة ضبط البحث',
    installApp: 'تثبيت التطبيق',
    installIOS: 'تثبيت على iOS',
    offlineBanner: 'وضع عدم الاتصال — يتم عرض القائمة المحفوظة. الطلب المباشر يتطلب اتصالاً بالإنترنت.',
    offlinePageTitle: 'لا يوجد اتصال بالإنترنت',
    offlinePageDesc:
      'يمكنك تصفح القائمة المحفوظة بدون إنترنت، لكن إرسال الطلبات وتتبعها مباشرة يتطلبان اتصالاً بالشبكة.',
    retryConnection: 'إعادة المحاولة',
    footerRights: 'جميع الحقوق محفوظة.',
  },
};
