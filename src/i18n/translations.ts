import type { Language, TrilingualText } from '../types/restaurant';

export function tText(text: TrilingualText | string | undefined | null, lang: Language): string {
  // Supabase JSONB fields may contain legacy strings or malformed values.
  // Always return a string so UI callers can safely use trim(), includes(), etc.
  if (typeof text === 'string') return text;
  if (!text || typeof text !== 'object' || Array.isArray(text)) return '';

  const candidates = [text[lang], text.fr, text.en, text.ar];
  const value = candidates.find((candidate) => typeof candidate === 'string' && candidate.trim().length > 0);
  return typeof value === 'string' ? value : '';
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
  navAdmin: string;
  skipToMenu: string;
  openNav: string;
  closeNav: string;
  selectionBtn: string;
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
  tableZoneLabel: string;
  tableInvalidTitle: string;
  tableInvalidDesc: string;
  tableInactiveTitle: string;
  tableInactiveDesc: string;
  openGeneralMenu: string;
  prepTime: string;
  minutes: string;
  unavailable: string;
  featured: string;
  spicy: string;
  ingredientsLabel: string;
  customizeAndAdd: string;
  sizeOrVariant: string;
  extrasAndSauces: string;
  specialInstructions: string;
  instructionsPlaceholder: string;
  addToSelection: string;
  selectionSummaryTitle: string;
  emptySelectionTitle: string;
  emptySelectionDesc: string;
  browseDishes: string;
  clearSelection: string;
  estimatedTotal: string;
  itemsCountLabel: string;
  waiterInstructionTitle: string;
  waiterInstructionBody: string;
  noOnlineOrderBadge: string;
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
    navAdmin: 'Admin',
    skipToMenu: 'Aller au menu',
    openNav: 'Ouvrir le menu',
    closeNav: 'Fermer le menu',
    selectionBtn: 'Ma Sélection',
    exploreMenu: 'Découvrir le Menu',
    searchPlaceholder: 'Rechercher burgers, tacos, pizzas...',
    allCategories: 'Tout',
    featuredDishes: 'Plats Vedettes',
    specialOffers: 'Offres Spéciales',
    menuCatalog: 'Notre Carte',
    openingHours: 'Horaires',
    locationLabel: 'Adresse',
    phoneLabel: 'Téléphone',
    demoPreviewBanner: 'Menu de démonstration · Connectez-vous en Admin pour publier vos tarifs réels',
    tableBanner: 'Table identifiée',
    tableZoneLabel: 'Zone',
    tableInvalidTitle: 'Code table invalide ou introuvable',
    tableInvalidDesc:
      'Ce QR code ne correspond à aucune table enregistrée. Veuillez scanner le QR code de votre table ou contacter votre serveur.',
    tableInactiveTitle: 'Cette table est actuellement désactivée',
    tableInactiveDesc:
      'Le QR code de cette table est temporairement inactif. Merci de demander assistance au personnel ou d’ouvrir le menu général.',
    openGeneralMenu: 'Ouvrir le menu général',
    prepTime: 'Préparation',
    minutes: 'min',
    unavailable: 'Indisponible',
    featured: 'Chef',
    spicy: 'Épicé',
    ingredientsLabel: 'Ingrédients',
    customizeAndAdd: 'Choisir',
    sizeOrVariant: 'Taille / Format',
    extrasAndSauces: 'Suppléments & Sauces',
    specialInstructions: 'Remarque pour le serveur',
    instructionsPlaceholder: 'Ex: Sans oignons, bien cuit, sauce à part...',
    addToSelection: 'Ajouter à ma sélection',
    selectionSummaryTitle: 'Ma Sélection (Sur Place)',
    emptySelectionTitle: 'Aucune sélection pour le moment',
    emptySelectionDesc:
      'Parcourez le menu et sélectionnez vos plats pour préparer votre commande auprès du serveur.',
    browseDishes: 'Voir le menu',
    clearSelection: 'Vider la sélection',
    estimatedTotal: 'Total estimé',
    itemsCountLabel: 'Articles sélectionnés',
    waiterInstructionTitle: 'Présentez cette sélection à votre serveur',
    waiterInstructionBody:
      'Cet écran est un récapitulatif local pour faciliter votre choix. Aucune commande n’est envoyée en ligne : informez votre serveur manuellement.',
    noOnlineOrderBadge: 'Consultation menu · Commande auprès du serveur',
    noProductsMatch: 'Aucun plat ne correspond à votre recherche.',
    resetFilters: 'Réinitialiser les filtres',
    installApp: "Installer l'App",
    installIOS: 'Installer sur iPhone',
    offlineBanner: 'Mode hors ligne — Menu en cache affiché localement.',
    offlinePageTitle: 'Vous êtes hors ligne',
    offlinePageDesc:
      'La consultation du menu en cache reste disponible hors ligne. Reconnectez-vous pour recevoir les dernières mises à jour des prix et disponibilités.',
    retryConnection: 'Réessayer',
    footerRights: 'Tous droits réservés.',
  },
  en: {
    brandSub: 'El Oued, Algeria',
    navMenu: 'Menu',
    navOffers: 'Offers',
    navAdmin: 'Admin',
    skipToMenu: 'Skip to menu',
    openNav: 'Open navigation menu',
    closeNav: 'Close navigation menu',
    selectionBtn: 'My Selection',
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
    tableBanner: 'Dining Table',
    tableZoneLabel: 'Zone',
    tableInvalidTitle: 'Invalid or unknown table QR code',
    tableInvalidDesc:
      'This QR code does not match any registered dining table. Please scan a valid table QR code or ask a waiter for assistance.',
    tableInactiveTitle: 'This table QR code is currently disabled',
    tableInactiveDesc:
      'This table has been deactivated by restaurant staff. Please notify a waiter or open the general digital menu.',
    openGeneralMenu: 'Open General Menu',
    prepTime: 'Prep time',
    minutes: 'min',
    unavailable: 'Sold Out',
    featured: 'Signature',
    spicy: 'Spicy',
    ingredientsLabel: 'Ingredients',
    customizeAndAdd: 'Select',
    sizeOrVariant: 'Select Size / Option',
    extrasAndSauces: 'Extras & Sauces',
    specialInstructions: 'Notes for Waiter',
    instructionsPlaceholder: 'E.g. No onions, extra crispy, sauce on the side...',
    addToSelection: 'Add to Selection',
    selectionSummaryTitle: 'Selection Summary',
    emptySelectionTitle: 'No dishes selected yet',
    emptySelectionDesc:
      'Browse the digital menu and add dishes to build a local summary to show your waiter.',
    browseDishes: 'Browse Menu',
    clearSelection: 'Clear Selection',
    estimatedTotal: 'Calculated Total',
    itemsCountLabel: 'Selected Items',
    waiterInstructionTitle: 'Inform your waiter manually to order',
    waiterInstructionBody:
      'This is a local selection summary only — no online order is sent or stored. Please show or read this list to your waiter.',
    noOnlineOrderBadge: 'Digital Menu · Manual Waiter Service',
    noProductsMatch: 'No dishes match your search or filter.',
    resetFilters: 'Reset Filters',
    installApp: 'Install App',
    installIOS: 'Install on iOS',
    offlineBanner: 'Offline Mode — Cached digital menu is shown locally.',
    offlinePageTitle: 'You are offline',
    offlinePageDesc:
      'You can still browse the cached digital menu offline. Reconnect to sync the latest dishes, availability, and DZD prices.',
    retryConnection: 'Retry Connection',
    footerRights: 'All rights reserved.',
  },
  ar: {
    brandSub: 'الوادي، الجزائر',
    navMenu: 'القائمة',
    navOffers: 'العروض',
    navAdmin: 'الإدارة',
    skipToMenu: 'الانتقال إلى القائمة',
    openNav: 'فتح القائمة',
    closeNav: 'إغلاق القائمة',
    selectionBtn: 'اختياراتي',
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
    tableBanner: 'طاولة رقم',
    tableZoneLabel: 'المنطقة',
    tableInvalidTitle: 'رمز الطاولة غير صالح أو غير مسجل',
    tableInvalidDesc:
      'رمز QR هذا لا يطابق أي طاولة مسجلة في المطعم. يرجى مسح رمز الطاولة الصحيح أو طلب المساعدة من النادل.',
    tableInactiveTitle: 'هذه الطاولة معطّلة حالياً',
    tableInactiveDesc:
      'تم إيقاف رمز QR الخاص بهذه الطاولة مؤقتاً من طرف الإدارة. يرجى إبلاغ النادل أو فتح القائمة العامة.',
    openGeneralMenu: 'فتح القائمة العامة',
    prepTime: 'التحضير',
    minutes: 'دقيقة',
    unavailable: 'غير متوفر',
    featured: 'مميز',
    spicy: 'حار',
    ingredientsLabel: 'المكونات',
    customizeAndAdd: 'اختيار',
    sizeOrVariant: 'اختر الحجم',
    extrasAndSauces: 'الإضافات والصلصات',
    specialInstructions: 'ملاحظات للنادل',
    instructionsPlaceholder: 'مثال: بدون بصل، صلصة جانبية...',
    addToSelection: 'إضافة إلى الاختيارات',
    selectionSummaryTitle: 'ملخص اختياراتي',
    emptySelectionTitle: 'لم تختر أي أطباق بعد',
    emptySelectionDesc:
      'تصفح القائمة الرقمية وأضف الأطباق لحساب التكلفة ومشاركتها مع النادل.',
    browseDishes: 'تصفح الأطباق',
    clearSelection: 'مسح الاختيارات',
    estimatedTotal: 'المجموع المحسوب',
    itemsCountLabel: 'الأطباق المختارة',
    waiterInstructionTitle: 'يرجى إبلاغ النادل يدوياً لتأكيد الطلب',
    waiterInstructionBody:
      'هذه القائمة لحساب اختياراتك محلياً فقط ولا يتم إرسال أي طلب إلكتروني. اعرض هذه القائمة على النادل عند وصوله.',
    noOnlineOrderBadge: 'قائمة رقمية · الطلب يدوياً عبر النادل',
    noProductsMatch: 'لا توجد أطباق مطابقة لبحثك.',
    resetFilters: 'إعادة ضبط البحث',
    installApp: 'تثبيت التطبيق',
    installIOS: 'تثبيت على iOS',
    offlineBanner: 'وضع عدم الاتصال — يتم عرض القائمة المحفوظة محلياً.',
    offlinePageTitle: 'لا يوجد اتصال بالإنترنت',
    offlinePageDesc:
      'يمكنك متابعة تصفح القائمة المحفوظة بدون إنترنت. أعد الاتصال لمزامنة أحدث الأسعار وتوفر الأطباق.',
    retryConnection: 'إعادة المحاولة',
    footerRights: 'جميع الحقوق محفوظة.',
  },
};
