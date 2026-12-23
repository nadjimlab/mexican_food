import type { Language, QRType } from '../types/restaurant';

export interface AdminDictionary {
  verifyingSession: string;
  portalTitle: string;
  portalSubtitle: string;
  signInGoogle: string;
  signingIn: string;
  accessRestrictedTitle: string;
  accessRestrictedBody: string;
  signedInAs: string;
  yourUid: string;
  authError: string;
  returnToMenu: string;
  signOut: string;
  customerMenu: string;
  adminBreadcrumb: string;
  seedDemo: string;
  seeding: string;
  removeDemo: string;
  demoNoticeTitle: string;
  demoNoticeBody: string;
  publishDemoNow: string;
  menuLink: string;
  openSidebar: string;
  closeSidebar: string;
  pinTitle: string;
  pinSubtitle: string;
  pinPlaceholder: string;
  pinUnlock: string;
  pinInvalid: string;
  pinHint: string;
  lockAdmin: string;
  cloudSyncTitle: string;
  cloudSyncBody: string;
  cloudSyncConnect: string;
  tabs: {
    overview: string;
    categories: string;
    products: string;
    promotions: string;
    qr: string;
    settings: string;
  };
  overview: {
    activeCategories: string;
    availableProducts: string;
    activePromotions: string;
    activeTables: string;
    featuredItems: string;
    categorySummary: string;
    manageProducts: string;
    manageQr: string;
    itemsUnit: string;
    recentActivity: string;
    noActivityYet: string;
  };
  categories: {
    title: string;
    subtitle: string;
    addBtn: string;
    demoTag: string;
    active: string;
    hidden: string;
    modalCreate: string;
    modalEdit: string;
    nameFr: string;
    nameEn: string;
    nameAr: string;
    slug: string;
    displayOrder: string;
    descriptionsLabel: string;
    photoLabel: string;
    upload: string;
    uploading: string;
    markDemo: string;
    saving: string;
    save: string;
  };
  products: {
    searchPlaceholder: string;
    allCategories: string;
    addBtn: string;
    colProduct: string;
    colCategory: string;
    colPrice: string;
    colAvailable: string;
    colFeatured: string;
    colActions: string;
    promoPrefix: string;
    inStock: string;
    soldOut: string;
    featured: string;
    standard: string;
    modalNew: string;
    modalEdit: string;
    nameFr: string;
    nameEn: string;
    nameAr: string;
    descriptionsLabel: string;
    ingredientsLabel: string;
    ingredientsFr: string;
    ingredientsEn: string;
    ingredientsAr: string;
    category: string;
    priceLabel: string;
    discountLabel: string;
    optional: string;
    prepMin: string;
    photoLabel: string;
    upload: string;
    uploading: string;
    sizesVariants: string;
    addSize: '+ Add Size' | string;
    extrasSauces: string;
    addExtra: string;
    remove: string;
    demoItem: string;
    demoTag: string;
    descriptionFr: string;
    descriptionEn: string;
    descriptionAr: string;
    featuredCheck: string;
    saving: string;
    saveProduct: string;
  };
  promotions: {
    title: string;
    subtitle: string;
    newOffer: string;
    active: string;
    paused: string;
    modalTitle: string;
    modalEdit: string;
    titleFr: string;
    titleEn: string;
    titleAr: string;
    subtitleFr: string;
    subtitleEn: string;
    subtitleAr: string;
    discountPercent: string;
    linkedProduct: string;
    none: string;
    saving: string;
    saveOffer: string;
  };
  qr: {
    title: string;
    subtitle: string;
    exportPdf: string;
    printSheet: string;
    productionDomain: string;
    resetOrigin: string;
    tableCodePlaceholder: string;
    zonePlaceholder: string;
    seatsPlaceholder: string;
    types: Record<QRType, string>;
    addQrBtn: string;
    editTable: string;
    saveTable: string;
    saving: string;
    activeLabel: string;
    inactiveLabel: string;
    labelFr: string;
    labelEn: string;
    labelAr: string;
    seatsUnit: string;
    generating: string;
    scanCaption: string;
    pdfTitleCaption: string;
    noActiveTablesPdf: string;
    openMenuBtn: string;
  };
  settings: {
    title: string;
    subtitle: string;
    savedBadge: string;
    restaurantName: string;
    address: string;
    phone: string;
    hoursFr: string;
    hoursEn: string;
    hoursAr: string;
    currency: string;
    defaultLanguage: string;
    showDemoBanner: string;
    saving: string;
    saveSettings: string;
    pinSectionTitle: string;
    pinSectionSubtitle: string;
    currentPin: string;
    newPin: string;
    confirmPin: string;
    updatePinBtn: string;
    pinUpdated: string;
    pinWrongCurrent: string;
    pinTooShort: string;
    pinMismatch: string;
    adminsTitle: string;
    adminsSubtitle: string;
    uidPlaceholder: string;
    emailPlaceholder: string;
    displayNamePlaceholder: string;
    authorizeBtn: string;
    ownerTag: string;
    brandingTitle: string;
    logoLabel: string;
    coverLabel: string;
    uploadImage: string;
    uploading: string;
    resetDefault: string;
  };
}

export const ADMIN_STRINGS: Record<Language, AdminDictionary> = {
  ar: {
    verifyingSession: 'جاري التحقق من جلسة المدير...',
    portalTitle: 'بوابة إدارة المطعم',
    portalSubtitle: 'سجل الدخول بحساب Google المصرح به لإدارة القائمة، الأسعار، الأصناف، وطاولات QR.',
    signInGoogle: 'تسجيل الدخول عبر Google',
    signingIn: 'جاري فتح نافذة Google...',
    accessRestrictedTitle: 'الوصول مقتصر على الإدارة',
    accessRestrictedBody: 'التسجيل العام معطّل. يجب أن يضيف المالك معرف حسابك (UID) في إعدادات المدراء المصرح لهم.',
    signedInAs: 'مسجل الدخول باسم:',
    yourUid: 'معرف الحساب (UID):',
    authError: 'تعذر تسجيل الدخول عبر Google. يرجى المحاولة مرة أخرى.',
    returnToMenu: 'العودة إلى القائمة الرقمية',
    signOut: 'تسجيل الخروج',
    customerMenu: 'قائمة الزبائن',
    adminBreadcrumb: 'الإدارة',
    seedDemo: 'نشر القائمة التجريبية في قاعدة البيانات',
    seeding: 'جاري النشر...',
    removeDemo: 'حذف البيانات التجريبية',
    demoNoticeTitle: 'تنبيه بيانات تجريبية:',
    demoNoticeBody: 'الأطباق والأسعار المعروضة هي بيانات تجريبية فقط. قم بتعديلها أو حذفها قبل نشر الأسعار الحقيقية.',
    publishDemoNow: 'نشر القائمة التجريبية الآن',
    menuLink: 'القائمة',
    openSidebar: 'فتح قائمة الإدارة',
    closeSidebar: 'إغلاق قائمة الإدارة',
    pinTitle: 'دخول الإدارة',
    pinSubtitle: 'أدخل كود الدخول لفتح لوحة تحكم المطعم.',
    pinPlaceholder: 'كود الدخول (مثال: 1234)',
    pinUnlock: 'دخول',
    pinInvalid: 'كود الدخول غير صحيح. حاول مرة أخرى.',
    pinHint: 'الكود الافتراضي: 1234 (يمكنك تغييره لاحقاً من الإعدادات)',
    lockAdmin: 'قفل الإدارة',
    cloudSyncTitle: 'مزامنة قاعدة البيانات (Firebase):',
    cloudSyncBody: 'سجّل الدخول بحساب Google المصرح به لحفظ التعديلات في السحابة لجميع الطاولات.',
    cloudSyncConnect: 'ربط حساب Google',
    tabs: {
      overview: 'نظرة عامة',
      categories: 'الأصناف',
      products: 'المنتجات',
      promotions: 'العروض',
      qr: 'طاولات ورموز QR',
      settings: 'الإعدادات',
    },
    overview: {
      activeCategories: 'الأصناف المفعلة',
      availableProducts: 'الأطباق المتوفرة',
      activePromotions: 'العروض النشطة',
      activeTables: 'طاولات QR النشطة',
      featuredItems: 'الأطباق المميزة',
      categorySummary: 'توزيع الأطباق حسب الصنف',
      manageProducts: 'إدارة المنتجات',
      manageQr: 'إدارة طاولات QR',
      itemsUnit: 'أطباق',
      recentActivity: 'النشاط الأخير',
      noActivityYet: 'لا يوجد نشاط مسجل بعد.',
    },
    categories: {
      title: 'أصناف القائمة',
      subtitle: 'إدارة أسماء الأصناف بالعربية والفرنسية والإنجليزية، الترتيب، وحالة الظهور.',
      addBtn: 'إضافة صنف',
      demoTag: '· تجريبي',
      active: 'مفعّل',
      hidden: 'مخفي',
      modalCreate: 'إضافة صنف جديد',
      modalEdit: 'تعديل الصنف',
      nameFr: 'الاسم (فرنسية)',
      nameEn: 'الاسم (إنجليزية)',
      nameAr: 'الاسم (عربية)',
      slug: 'المعرف (Slug)',
      displayOrder: 'ترتيب العرض',
      descriptionsLabel: 'الوصف (FR / EN / AR)',
      photoLabel: 'صورة الصنف (رفع من الجهاز أو اختيار جاهز)',
      upload: 'رفع صورة',
      uploading: 'جاري الرفع...',
      markDemo: 'تمييز كصنف تجريبي',
      saving: 'جاري الحفظ...',
      save: 'حفظ الصنف',
    },
    products: {
      searchPlaceholder: 'ابحث عن منتج...',
      allCategories: 'كل الأصناف',
      addBtn: 'إضافة منتج',
      colProduct: 'المنتج',
      colCategory: 'الصنف',
      colPrice: 'السعر (دج)',
      colAvailable: 'التوفر',
      colFeatured: 'مميز',
      colActions: 'إجراءات',
      promoPrefix: 'تخفيض:',
      inStock: 'متوفر',
      soldOut: 'نفد',
      featured: 'مميز',
      standard: 'عادي',
      modalNew: 'منتج جديد',
      modalEdit: 'تعديل المنتج',
      nameFr: 'الاسم (فرنسية)',
      nameEn: 'الاسم (إنجليزية)',
      nameAr: 'الاسم (عربية)',
      descriptionsLabel: 'الأوصاف (FR / EN / AR)',
      ingredientsLabel: 'المكونات (FR / EN / AR)',
      ingredientsFr: 'المكونات بالفرنسية (اختياري)',
      ingredientsEn: 'المكونات بالإنجليزية (اختياري)',
      ingredientsAr: 'المكونات بالعربية (اختياري)',
      category: 'الصنف',
      priceLabel: 'السعر (دج)',
      discountLabel: 'سعر التخفيض (دج)',
      optional: 'اختياري',
      prepMin: 'التحضير (دقيقة)',
      photoLabel: 'صورة المنتج (رفع للتخزين أو اختيار صورة جاهزة)',
      upload: 'رفع صورة',
      uploading: 'جاري الرفع...',
      sizesVariants: 'الأحجام والخيارات',
      addSize: '+ إضافة حجم',
      extrasSauces: 'الإضافات والصلصات',
      addExtra: '+ إضافة ملحق',
      remove: 'حذف',
      demoItem: 'منتج تجريبي',
      demoTag: '· تجريبي',
      descriptionFr: 'الوصف بالفرنسية',
      descriptionEn: 'الوصف بالإنجليزية',
      descriptionAr: 'الوصف بالعربية',
      featuredCheck: 'طبق مميز',
      saving: 'جاري الحفظ...',
      saveProduct: 'حفظ المنتج',
    },
    promotions: {
      title: 'العروض الترويجية الخاصة',
      subtitle: 'إنشاء عروض مميزة وربطها مباشرة بأطباق القائمة.',
      newOffer: 'عرض جديد',
      active: 'مفعّل',
      paused: 'متوقف',
      modalTitle: 'إنشاء عرض ترويجي',
      modalEdit: 'تعديل العرض الترويجي',
      titleFr: 'العنوان (فرنسية)',
      titleEn: 'العنوان (إنجليزية)',
      titleAr: 'العنوان (عربية)',
      subtitleFr: 'الوصف المختصر (فرنسية)',
      subtitleEn: 'الوصف المختصر (إنجليزية)',
      subtitleAr: 'الوصف المختصر (عربية)',
      discountPercent: 'نسبة الخصم %',
      linkedProduct: 'المنتج المرتبط',
      none: 'بدون',
      saving: 'جاري الحفظ...',
      saveOffer: 'حفظ العرض',
    },
    qr: {
      title: 'استوديو طاولات ورموز QR',
      subtitle: 'كل رمز QR يشير إلى رابط دائم للطاولة. تحديث الأسعار والأطباق يتزامن فوراً دون إعادة طباعة الرموز.',
      exportPdf: 'تصدير PDF للطباعة (A4)',
      printSheet: 'طباعة الورقة',
      productionDomain: 'نطاق القائمة العام:',
      resetOrigin: 'النطاق الحالي',
      tableCodePlaceholder: 'رمز الطاولة (مثل T09)',
      zonePlaceholder: 'المنطقة (مثل الشرفة)',
      seatsPlaceholder: 'المقاعد',
      types: {
        table: 'QR للطاولة',
        takeaway: 'QR قديم',
        restaurant: 'QR عام للمطعم',
      },
      addQrBtn: 'إضافة طاولة / QR',
      editTable: 'تعديل الطاولة',
      saveTable: 'حفظ الطاولة',
      saving: 'جاري الحفظ...',
      activeLabel: 'مفعّلة',
      inactiveLabel: 'معطّلة',
      labelFr: 'الاسم (FR)',
      labelEn: 'الاسم (EN)',
      labelAr: 'الاسم (AR)',
      seatsUnit: 'مقاعد',
      generating: 'جاري التوليد...',
      scanCaption: 'امسح لعرض القائمة الرقمية',
      pdfTitleCaption: 'امسح الرمز لتصفح القائمة الرقمية',
      noActiveTablesPdf: 'لا توجد طاولات مفعلة للتصدير.',
      openMenuBtn: 'عرض قائمة الطعام',
    },
    settings: {
      title: 'إعدادات المطعم والهوية',
      subtitle: 'تخصيص الاسم، العنوان، أوقات العمل، الشعار، واللغة الافتراضية.',
      savedBadge: 'تم الحفظ في قاعدة البيانات',
      restaurantName: 'اسم المطعم',
      address: 'العنوان (الوادي)',
      phone: 'رقم الهاتف العام',
      hoursFr: 'أوقات العمل (FR)',
      hoursEn: 'أوقات العمل (EN)',
      hoursAr: 'أوقات العمل (AR)',
      currency: 'العملة',
      defaultLanguage: 'اللغة الافتراضية',
      showDemoBanner: 'إظهار شريط البيانات التجريبية',
      saving: 'جاري الحفظ...',
      saveSettings: 'حفظ الإعدادات',
      pinSectionTitle: 'تغيير كود دخول الإدارة',
      pinSectionSubtitle: 'الكود الافتراضي هو 1234. يمكنك تغييره إلى أي كود سري جديد لا يقل عن 4 رموز.',
      currentPin: 'الكود الحالي',
      newPin: 'الكود الجديد',
      confirmPin: 'تأكيد الكود الجديد',
      updatePinBtn: 'تحديث كود الدخول',
      pinUpdated: 'تم تغيير كود الدخول بنجاح',
      pinWrongCurrent: 'الكود الحالي غير صحيح.',
      pinTooShort: 'يجب أن يتكون الكود الجديد من 4 رموز على الأقل.',
      pinMismatch: 'الكود الجديد وتأكيده غير متطابقين.',
      adminsTitle: 'المدراء المصرح لهم',
      adminsSubtitle: 'التسجيل العام معطل. فقط المالك والحسابات المضافة هنا يمكنهم الدخول للوحة الإدارة.',
      uidPlaceholder: 'معرف المستخدم (Firebase UID)',
      emailPlaceholder: 'البريد الإلكتروني (Google)',
      displayNamePlaceholder: 'الاسم',
      authorizeBtn: 'منح صلاحية مدير',
      ownerTag: 'المالك الأساسي',
      brandingTitle: 'صور المطعم (الشعار وصورة الغلاف)',
      logoLabel: 'شعار المطعم',
      coverLabel: 'صورة الغلاف الرئيسية',
      uploadImage: 'رفع صورة',
      uploading: 'جاري الرفع...',
      resetDefault: 'افتراضي',
    },
  },
  fr: {
    verifyingSession: 'Vérification de la session administrateur...',
    portalTitle: 'Portail Administration',
    portalSubtitle: 'Connectez-vous avec un compte Google autorisé pour gérer le menu, les prix, les ingrédients et les QR de tables.',
    signInGoogle: 'Connexion avec Google',
    signingIn: 'Connexion Google...',
    accessRestrictedTitle: 'Accès Administrateur Restreint',
    accessRestrictedBody: 'L’inscription publique est désactivée. Demandez au propriétaire d’autoriser votre UID ci-dessous.',
    signedInAs: 'Connecté en tant que :',
    yourUid: 'Votre UID :',
    authError: 'Échec de la connexion Google. Veuillez réessayer.',
    returnToMenu: 'Retour au Menu Digital',
    signOut: 'Déconnexion',
    customerMenu: 'Menu Client',
    adminBreadcrumb: 'Admin',
    seedDemo: 'Publier le catalogue démo',
    seeding: 'Publication...',
    removeDemo: 'Supprimer données démo',
    demoNoticeTitle: 'DONNÉES DÉMO :',
    demoNoticeBody: 'Les produits et tarifs affichés sont des exemples de démonstration. Modifiez ou supprimez-les avant mise en ligne réelle.',
    publishDemoNow: 'Publier maintenant',
    menuLink: 'Menu',
    openSidebar: 'Ouvrir le menu admin',
    closeSidebar: 'Fermer le menu admin',
    pinTitle: 'Accès Administration',
    pinSubtitle: 'Entrez le code d’accès pour ouvrir le tableau de bord.',
    pinPlaceholder: 'Code d’accès (ex: 1234)',
    pinUnlock: 'Déverrouiller',
    pinInvalid: 'Code d’accès incorrect. Veuillez réessayer.',
    pinHint: 'Code par défaut : 1234 (modifiable dans Paramètres)',
    lockAdmin: 'Verrouiller',
    cloudSyncTitle: 'Synchronisation Firebase :',
    cloudSyncBody: 'Connectez votre compte Google autorisé pour enregistrer les modifications dans le cloud.',
    cloudSyncConnect: 'Connecter Google',
    tabs: {
      overview: 'Vue d’ensemble',
      categories: 'Catégories',
      products: 'Produits',
      promotions: 'Promotions',
      qr: 'QR & Tables',
      settings: 'Paramètres',
    },
    overview: {
      activeCategories: 'Catégories Actives',
      availableProducts: 'Plats Disponibles',
      activePromotions: 'Promotions Actives',
      activeTables: 'Tables QR Actives',
      featuredItems: 'Plats Vedettes',
      categorySummary: 'Répartition par Catégorie',
      manageProducts: 'Gérer Produits',
      manageQr: 'Gérer Tables QR',
      itemsUnit: 'plats',
      recentActivity: 'Activité récente',
      noActivityYet: 'Aucune activité enregistrée.',
    },
    categories: {
      title: 'Catégories du Menu',
      subtitle: 'Gérer les noms AR / FR / EN, l’ordre d’affichage et la visibilité.',
      addBtn: 'Ajouter Catégorie',
      demoTag: '· Démo',
      active: 'Active',
      hidden: 'Masquée',
      modalCreate: 'Nouvelle Catégorie',
      modalEdit: 'Modifier Catégorie',
      nameFr: 'Nom (FR)',
      nameEn: 'Nom (EN)',
      nameAr: 'Nom (AR)',
      slug: 'Slug',
      displayOrder: 'Ordre',
      descriptionsLabel: 'Descriptions (FR / EN / AR)',
      photoLabel: 'Image catégorie (Téléverser ou prédéfinie)',
      upload: 'Téléverser',
      uploading: 'Envoi...',
      markDemo: 'Marquer comme démo',
      saving: 'Enregistrement...',
      save: 'Enregistrer',
    },
    products: {
      searchPlaceholder: 'Rechercher un produit...',
      allCategories: 'Toutes catégories',
      addBtn: 'Ajouter Produit',
      colProduct: 'Produit',
      colCategory: 'Catégorie',
      colPrice: 'Prix (DA)',
      colAvailable: 'Dispo',
      colFeatured: 'Vedette',
      colActions: 'Actions',
      promoPrefix: 'Promo :',
      inStock: 'Disponible',
      soldOut: 'Épuisé',
      featured: 'Vedette',
      standard: 'Standard',
      modalNew: 'Nouveau Produit',
      modalEdit: 'Modifier Produit',
      nameFr: 'Nom (FR)',
      nameEn: 'Nom (EN)',
      nameAr: 'Nom (AR)',
      descriptionsLabel: 'Descriptions (FR / EN / AR)',
      ingredientsLabel: 'Ingrédients (FR / EN / AR)',
      ingredientsFr: 'Ingrédients (FR) — optionnel',
      ingredientsEn: 'Ingrédients (EN) — optionnel',
      ingredientsAr: 'المكونات بالعربية (اختياري)',
      category: 'Catégorie',
      priceLabel: 'Prix (DA)',
      discountLabel: 'Prix Promo (DA)',
      optional: 'Optionnel',
      prepMin: 'Prép (min)',
      photoLabel: 'Photo produit (Upload Storage ou modèle intégré)',
      upload: 'Téléverser',
      uploading: 'Envoi...',
      sizesVariants: 'Tailles / Formats',
      addSize: '+ Ajouter taille',
      extrasSauces: 'Suppléments & Sauces',
      addExtra: '+ Ajouter supplément',
      remove: 'Retirer',
      demoItem: 'Produit démo',
      demoTag: '· Démo',
      descriptionFr: 'Description (FR)',
      descriptionEn: 'Description (EN)',
      descriptionAr: 'الوصف بالعربية',
      featuredCheck: 'Plat vedette',
      saving: 'Enregistrement...',
      saveProduct: 'Enregistrer Produit',
    },
    promotions: {
      title: 'Promotions & Offres Spéciales',
      subtitle: 'Planifier et lier des offres aux plats vedettes.',
      newOffer: 'Nouvelle Offre',
      active: 'Active',
      paused: 'En pause',
      modalTitle: 'Créer une Promotion',
      modalEdit: 'Modifier la Promotion',
      titleFr: 'Titre (FR)',
      titleEn: 'Titre (EN)',
      titleAr: 'العنوان بالعربية',
      subtitleFr: 'Sous-titre (FR)',
      subtitleEn: 'Sous-titre (EN)',
      subtitleAr: 'الوصف بالعربية',
      discountPercent: 'Réduction %',
      linkedProduct: 'Produit lié',
      none: 'Aucun',
      saving: 'Enregistrement...',
      saveOffer: 'Enregistrer l’offre',
    },
    qr: {
      title: 'Studio QR & Tables',
      subtitle: 'Chaque QR pointe vers une URL permanente de table. Les changements de menu se synchronisent sans régénérer les QR codes.',
      exportPdf: 'Exporter PDF A4',
      printSheet: 'Imprimer',
      productionDomain: 'Domaine public :',
      resetOrigin: 'Domaine actuel',
      tableCodePlaceholder: 'Code table (ex: T09)',
      zonePlaceholder: 'Zone (ex: Terrasse)',
      seatsPlaceholder: 'Places',
      types: {
        table: 'QR Table',
        takeaway: 'QR Ancien',
        restaurant: 'QR Menu Global',
      },
      addQrBtn: 'Ajouter Table / QR',
      editTable: 'Modifier la table',
      saveTable: 'Enregistrer',
      saving: 'Enregistrement...',
      activeLabel: 'Active',
      inactiveLabel: 'Désactivée',
      labelFr: 'Libellé (FR)',
      labelEn: 'Libellé (EN)',
      labelAr: 'الاسم بالعربية',
      seatsUnit: 'places',
      generating: 'Génération...',
      scanCaption: 'Scanner pour voir le menu digital',
      pdfTitleCaption: 'Scan to view digital menu',
      noActiveTablesPdf: 'Aucune table active à exporter.',
      openMenuBtn: 'Voir le Menu',
    },
    settings: {
      title: 'Paramètres du Restaurant',
      subtitle: 'Configurer l’enseigne, les horaires, le logo, la couverture et la langue par défaut.',
      savedBadge: 'Enregistré dans Firestore',
      restaurantName: 'Nom du restaurant',
      address: 'Adresse (El Oued)',
      phone: 'Téléphone public',
      hoursFr: 'Horaires (FR)',
      hoursEn: 'Horaires (EN)',
      hoursAr: 'Horaires (AR)',
      currency: 'Devise',
      defaultLanguage: 'Langue par défaut',
      showDemoBanner: 'Afficher bannière démo',
      saving: 'Enregistrement...',
      saveSettings: 'Enregistrer Paramètres',
      pinSectionTitle: 'Modifier le code d’accès Admin',
      pinSectionSubtitle: 'Le code par défaut est 1234. Changez-le à tout moment (minimum 4 caractères).',
      currentPin: 'Code actuel',
      newPin: 'Nouveau code',
      confirmPin: 'Confirmer le code',
      updatePinBtn: 'Mettre à jour le code',
      pinUpdated: 'Code d’accès mis à jour',
      pinWrongCurrent: 'Code actuel incorrect.',
      pinTooShort: 'Le nouveau code doit contenir au moins 4 caractères.',
      pinMismatch: 'La confirmation ne correspond pas.',
      adminsTitle: 'Administrateurs Autorisés',
      adminsSubtitle: 'L’inscription publique est désactivée. Seul le propriétaire et les UID autorisés ont accès.',
      uidPlaceholder: 'UID Firebase',
      emailPlaceholder: 'Email Google',
      displayNamePlaceholder: 'Nom',
      authorizeBtn: 'Autoriser Admin',
      ownerTag: 'Propriétaire principal',
      brandingTitle: 'Images du restaurant (Logo & Couverture)',
      logoLabel: 'Logo du restaurant',
      coverLabel: 'Image de couverture',
      uploadImage: 'Téléverser image',
      uploading: 'Envoi...',
      resetDefault: 'Par défaut',
    },
  },
  en: {
    verifyingSession: 'Verifying administrator session...',
    portalTitle: 'Restaurant Admin Portal',
    portalSubtitle: 'Sign in with an authorized Google account to manage the digital menu, prices, ingredients, and dining table QR codes.',
    signInGoogle: 'Sign in with Google',
    signingIn: 'Opening Google Sign-In...',
    accessRestrictedTitle: 'Administrator Access Restricted',
    accessRestrictedBody: 'Public admin registration is disabled. Ask the restaurant owner to authorize your Firebase UID in Settings.',
    signedInAs: 'Signed in as:',
    yourUid: 'Your Firebase UID:',
    authError: 'Google sign-in failed. Please try again.',
    returnToMenu: 'Return to Digital Menu',
    signOut: 'Sign Out',
    customerMenu: 'Customer Menu',
    adminBreadcrumb: 'Admin',
    seedDemo: 'Seed Demo Catalog to Firestore',
    seeding: 'Seeding...',
    removeDemo: 'Remove Demo Data',
    demoNoticeTitle: 'DEMO DATA NOTICE:',
    demoNoticeBody: 'Sample products and DZD prices are demonstration values only. Edit, replace, or remove demo entries before publishing live restaurant prices.',
    publishDemoNow: 'Publish Demo Catalog Now',
    menuLink: 'Menu',
    openSidebar: 'Open admin navigation',
    closeSidebar: 'Close admin navigation',
    pinTitle: 'Admin Access',
    pinSubtitle: 'Enter the access code to open the restaurant management portal.',
    pinPlaceholder: 'Access Code (e.g. 1234)',
    pinUnlock: 'Unlock Admin',
    pinInvalid: 'Incorrect access code. Please try again.',
    pinHint: 'Default code: 1234 (changeable anytime in Settings)',
    lockAdmin: 'Lock Admin',
    cloudSyncTitle: 'Firebase Cloud Sync:',
    cloudSyncBody: 'Connect an authorized Google account to save changes to Cloud Firestore.',
    cloudSyncConnect: 'Connect Google',
    tabs: {
      overview: 'Overview',
      categories: 'Categories',
      products: 'Products',
      promotions: 'Promotions',
      qr: 'QR & Tables',
      settings: 'Settings',
    },
    overview: {
      activeCategories: 'Active Categories',
      availableProducts: 'Available Dishes',
      activePromotions: 'Active Promotions',
      activeTables: 'Active QR Tables',
      featuredItems: 'Featured Dishes',
      categorySummary: 'Catalog by Category',
      manageProducts: 'Manage Products',
      manageQr: 'Manage QR Tables',
      itemsUnit: 'items',
      recentActivity: 'Recent Activity',
      noActivityYet: 'No admin activity logged yet.',
    },
    categories: {
      title: 'Menu Categories',
      subtitle: 'Manage Arabic, French, and English category names, ordering, and visibility.',
      addBtn: 'Add Category',
      demoTag: '· Demo',
      active: 'Active',
      hidden: 'Hidden',
      modalCreate: 'Add Category',
      modalEdit: 'Edit Category',
      nameFr: 'Name (FR)',
      nameEn: 'Name (EN)',
      nameAr: 'Name (AR)',
      slug: 'Slug',
      displayOrder: 'Display Order',
      descriptionsLabel: 'Description (FR / EN / AR)',
      photoLabel: 'Category Image (Upload or Preset)',
      upload: 'Upload',
      uploading: 'Uploading...',
      markDemo: 'Mark as Demo Category',
      saving: 'Saving...',
      save: 'Save Category',
    },
    products: {
      searchPlaceholder: 'Search products...',
      allCategories: 'All Categories',
      addBtn: 'Add Product',
      colProduct: 'Product',
      colCategory: 'Category',
      colPrice: 'Price (DZD)',
      colAvailable: 'Available',
      colFeatured: 'Featured',
      colActions: 'Actions',
      promoPrefix: 'Promo:',
      inStock: 'In Stock',
      soldOut: 'Sold Out',
      featured: 'Featured',
      standard: 'Standard',
      modalNew: 'New Product',
      modalEdit: 'Edit Product',
      nameFr: 'Name (FR)',
      nameEn: 'Name (EN)',
      nameAr: 'Name (AR)',
      descriptionsLabel: 'Descriptions (FR / EN / AR)',
      ingredientsLabel: 'Ingredients (FR / EN / AR)',
      ingredientsFr: 'Ingredients FR (optional)',
      ingredientsEn: 'Ingredients EN (optional)',
      ingredientsAr: 'المكونات بالعربية (اختياري)',
      category: 'Category',
      priceLabel: 'Price (DA)',
      discountLabel: 'Discount (DA)',
      optional: 'Optional',
      prepMin: 'Prep (min)',
      photoLabel: 'Product Photo (Storage Upload or Preset)',
      upload: 'Upload',
      uploading: 'Uploading...',
      sizesVariants: 'Sizes / Variants',
      addSize: '+ Add Size',
      extrasSauces: 'Extras & Sauces',
      addExtra: '+ Add Extra',
      remove: 'Remove',
      demoItem: 'Demo Item',
      demoTag: '· Demo',
      descriptionFr: 'Description FR',
      descriptionEn: 'Description EN',
      descriptionAr: 'الوصف بالعربية',
      featuredCheck: 'Featured',
      saving: 'Saving...',
      saveProduct: 'Save Product',
    },
    promotions: {
      title: 'Promotions & Special Offers',
      subtitle: 'Schedule highlight banners and link them directly to signature dishes.',
      newOffer: 'New Offer',
      active: 'Active',
      paused: 'Paused',
      modalTitle: 'Create Promotion',
      modalEdit: 'Edit Promotion',
      titleFr: 'Title (FR)',
      titleEn: 'Title (EN)',
      titleAr: 'العنوان بالعربية',
      subtitleFr: 'Subtitle (FR)',
      subtitleEn: 'Subtitle (EN)',
      subtitleAr: 'الوصف بالعربية',
      discountPercent: 'Discount %',
      linkedProduct: 'Linked Product',
      none: 'None',
      saving: 'Saving...',
      saveOffer: 'Save Offer',
    },
    qr: {
      title: 'QR Code & Table Studio',
      subtitle: 'Each QR code points to a permanent table URL. Menu and price updates sync in real time without reprinting QR codes.',
      exportPdf: 'Export Printable A4 PDF',
      printSheet: 'Print Sheet',
      productionDomain: 'Public Production Domain:',
      resetOrigin: 'Reset to Current Origin',
      tableCodePlaceholder: 'Table Code (e.g. T09)',
      zonePlaceholder: 'Zone (e.g. Terrace)',
      seatsPlaceholder: 'Seats',
      types: {
        table: 'Table QR',
        takeaway: 'Legacy QR',
        restaurant: 'Restaurant-Wide QR',
      },
      addQrBtn: 'Add Table / QR',
      editTable: 'Edit Table',
      saveTable: 'Save Table',
      saving: 'Saving...',
      activeLabel: 'Active',
      inactiveLabel: 'Disabled',
      labelFr: 'Label (FR)',
      labelEn: 'Label (EN)',
      labelAr: 'الاسم بالعربية',
      seatsUnit: 'seats',
      generating: 'Generating...',
      scanCaption: 'Scan to View Digital Menu',
      pdfTitleCaption: 'Scan to view digital menu',
      noActiveTablesPdf: 'No active tables available to export.',
      openMenuBtn: 'View Food Menu',
    },
    settings: {
      title: 'Restaurant & Branding Settings',
      subtitle: 'Configure branding, contact info, opening hours, logo, cover image, and default language.',
      savedBadge: 'Saved to Firestore',
      restaurantName: 'Restaurant Name',
      address: 'Address (El Oued)',
      phone: 'Public Phone Number',
      hoursFr: 'Opening Hours (FR)',
      hoursEn: 'Opening Hours (EN)',
      hoursAr: 'Opening Hours (AR)',
      currency: 'Currency',
      defaultLanguage: 'Default Language',
      showDemoBanner: 'Show Demo Banner on Menu',
      saving: 'Saving...',
      saveSettings: 'Save Settings',
      pinSectionTitle: 'Change Admin Access Code',
      pinSectionSubtitle: 'Default code is 1234. Change it to any new secret code (minimum 4 characters).',
      currentPin: 'Current Code',
      newPin: 'New Code',
      confirmPin: 'Confirm New Code',
      updatePinBtn: 'Update Access Code',
      pinUpdated: 'Access code updated',
      pinWrongCurrent: 'Current access code is incorrect.',
      pinTooShort: 'New access code must be at least 4 characters.',
      pinMismatch: 'New code and confirmation do not match.',
      adminsTitle: 'Authorized Administrators',
      adminsSubtitle: 'Public admin registration is disabled. Only the primary owner and explicitly listed Firebase UIDs can access this dashboard.',
      uidPlaceholder: 'Firebase User UID',
      emailPlaceholder: 'Staff Google Email',
      displayNamePlaceholder: 'Display Name',
      authorizeBtn: 'Authorize Admin',
      ownerTag: 'Primary Owner',
      brandingTitle: 'Restaurant Branding Photos (Logo & Cover)',
      logoLabel: 'Restaurant Logo',
      coverLabel: 'Hero Cover Photo',
      uploadImage: 'Upload Image',
      uploading: 'Uploading...',
      resetDefault: 'Reset',
    },
  },
};
