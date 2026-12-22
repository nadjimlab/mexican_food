import type { Language, OrderStatusValue, QRType } from '../types/restaurant';

export interface AdminDictionary {
  verifyingSession: string;
  portalTitle: string;
  portalSubtitle: string;
  pinLabel: string;
  pinPlaceholder: string;
  showPin: string;
  hidePin: string;
  signInPin: string;
  signingIn: string;
  invalidPin: string;
  tooManyAttempts: string;
  networkError: string;
  adminSessionLabel: string;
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
  tabs: {
    overview: string;
    orders: string;
    categories: string;
    products: string;
    promotions: string;
    qr: string;
    settings: string;
  };
  overview: {
    totalOrders: string;
    todayOrders: string;
    todaySales: string;
    activePending: string;
    completed: string;
    bestSelling: string;
    viewOrders: string;
    noOrdersYet: string;
    productCol: string;
    qtyCol: string;
    revenueCol: string;
    recentActivity: string;
    noActivityYet: string;
  };
  orders: {
    all: string;
    statusLabels: Record<OrderStatusValue, string>;
    noOrdersQueue: string;
    dineInTable: string;
    takeaway: string;
    delivery: string;
    orderHeading: string;
    tableLabel: string;
    priceVerified: string;
    customPrice: string;
    noteLabel: string;
    orderNoteLabel: string;
    subtotal: string;
    deliveryFee: string;
    total: string;
    accept: string;
    preparing: string;
    markReady: string;
    complete: string;
    reject: string;
    cancelOrder: string;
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
    category: string;
    priceLabel: string;
    discountLabel: string;
    optional: string;
    prepMin: string;
    photoLabel: string;
    upload: string;
    uploading: string;
    sizesVariants: string;
    addSize: string;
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
    seatsUnit: string;
    generating: string;
    scanCaption: string;
    pdfTitleCaption: string;
  };
  settings: {
    title: string;
    subtitle: string;
    savedBadge: string;
    restaurantName: string;
    address: string;
    phone: string;
    whatsappLabel: string;
    hoursFr: string;
    hoursEn: string;
    hoursAr: string;
    deliveryFee: string;
    freeDeliveryOver: string;
    currency: string;
    defaultLanguage: string;
    dineInOrdering: string;
    takeawayOrdering: string;
    deliveryOrdering: string;
    showDemoBanner: string;
    saving: string;
    saveSettings: string;
    adminsTitle: string;
    adminsSubtitle: string;
    uidPlaceholder: string;
    emailPlaceholder: string;
    displayNamePlaceholder: string;
    authorizeBtn: string;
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
    portalSubtitle: 'أدخل رمز الدخول الخاص بالإدارة للوصول إلى الطلبات المباشرة، قائمة الطعام، الأسعار، ورموز QR.',
    pinLabel: 'رمز الدخول (PIN)',
    pinPlaceholder: 'أدخل رمز الدخول',
    showPin: 'إظهار الرمز',
    hidePin: 'إخفاء الرمز',
    signInPin: 'دخول لوحة الإدارة',
    signingIn: 'جاري التحقق...',
    invalidPin: 'رمز الدخول غير صحيح. يرجى المحاولة مرة أخرى.',
    tooManyAttempts: 'محاولات كثيرة جداً. يرجى الانتظار قليلاً ثم المحاولة مجدداً.',
    networkError: 'تعذر الاتصال بالخادم. يرجى المحاولة مرة أخرى.',
    adminSessionLabel: 'جلسة الإدارة (PIN)',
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
    tabs: {
      overview: 'نظرة عامة',
      orders: 'الطلبات المباشرة',
      categories: 'الأصناف',
      products: 'المنتجات',
      promotions: 'العروض',
      qr: 'رموز QR والطاولات',
      settings: 'الإعدادات',
    },
    overview: {
      totalOrders: 'إجمالي الطلبات',
      todayOrders: 'طلبات اليوم',
      todaySales: 'مبيعات اليوم',
      activePending: 'قيد الانتظار / التحضير',
      completed: 'الطلبات المكتملة',
      bestSelling: 'الأطباق الأكثر مبيعاً',
      viewOrders: 'عرض الطلبات',
      noOrdersYet: 'لا توجد طلبات بعد. ستظهر الإحصائيات تلقائياً عند استلام أول طلب.',
      productCol: 'المنتج',
      qtyCol: 'الكمية',
      revenueCol: 'الإيرادات',
      recentActivity: 'النشاط الأخير',
      noActivityYet: 'لا يوجد نشاط مسجل بعد.',
    },
    orders: {
      all: 'الكل',
      statusLabels: {
        pending: 'قيد الانتظار',
        accepted: 'مقبول',
        preparing: 'قيد التحضير',
        ready: 'جاهز',
        completed: 'مكتمل',
        rejected: 'مرفوض',
        cancelled: 'ملغى',
      },
      noOrdersQueue: 'لا توجد طلبات في هذه الحالة حالياً. الطلبات الجديدة تظهر هنا مباشرة.',
      dineInTable: 'داخل المطعم · طاولة',
      takeaway: 'سفري',
      delivery: 'توصيل',
      orderHeading: 'طلب رقم',
      tableLabel: 'طاولة',
      priceVerified: 'السعر موثق',
      customPrice: 'سعر مخصص / سابق',
      noteLabel: 'ملاحظة:',
      orderNoteLabel: 'ملاحظة الطلب:',
      subtotal: 'المجموع الفرعي',
      deliveryFee: 'رسوم التوصيل',
      total: 'المجموع النهائي',
      accept: 'قبول',
      preparing: 'قيد التحضير',
      markReady: 'جاهز',
      complete: 'إتمام',
      reject: 'رفض',
      cancelOrder: 'إلغاء الطلب',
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
      title: 'استوديو رموز QR والطاولات',
      subtitle: 'كل رمز QR يشير إلى رابط عام دائم يستمر بالعمل عند تحديث المنتجات أو الأسعار.',
      exportPdf: 'تصدير ملف PDF للطباعة (A4)',
      printSheet: 'طباعة الصفحة',
      productionDomain: 'نطاق الموقع العام:',
      resetOrigin: 'إعادة للنطاق الحالي',
      tableCodePlaceholder: 'رمز الطاولة (مثل T09)',
      zonePlaceholder: 'المنطقة (مثل الشرفة)',
      seatsPlaceholder: 'المقاعد',
      types: {
        table: 'QR للطاولة',
        takeaway: 'QR للاستلام السفري',
        restaurant: 'QR عام للمطعم',
      },
      addQrBtn: 'إضافة طاولة / QR',
      seatsUnit: 'مقاعد',
      generating: 'جاري التوليد...',
      scanCaption: 'امسح للطلب · القائمة الرقمية',
      pdfTitleCaption: 'امسح الرمز لعرض القائمة والطلب',
    },
    settings: {
      title: 'إعدادات المطعم والتوصيل',
      subtitle: 'تخصيص الهوية، رقم الطلب عبر واتساب، رسوم التوصيل، واللغة الافتراضية.',
      savedBadge: 'تم الحفظ في قاعدة البيانات',
      restaurantName: 'اسم المطعم',
      address: 'العنوان (الوادي)',
      phone: 'رقم الهاتف العام',
      whatsappLabel: 'رقم واتساب للطلبات (مع رمز الدولة، مثال 213...)',
      hoursFr: 'أوقات العمل (FR)',
      hoursEn: 'أوقات العمل (EN)',
      hoursAr: 'أوقات العمل (AR)',
      deliveryFee: 'رسوم التوصيل (دج)',
      freeDeliveryOver: 'توصيل مجاني فوق (دج)',
      currency: 'العملة',
      defaultLanguage: 'اللغة الافتراضية',
      dineInOrdering: 'الطلب داخل المطعم',
      takeawayOrdering: 'الطلب السفري',
      deliveryOrdering: 'خدمة التوصيل',
      showDemoBanner: 'إظهار شريط البيانات التجريبية',
      saving: 'جاري الحفظ...',
      saveSettings: 'حفظ الإعدادات',
      adminsTitle: 'المدراء المصرح لهم',
      adminsSubtitle: 'التسجيل العام معطل. فقط المالك والحسابات المضافة هنا يمكنهم الدخول للوحة الإدارة.',
      uidPlaceholder: 'معرف المستخدم (Firebase UID)',
      emailPlaceholder: 'البريد الإلكتروني (Google)',
      displayNamePlaceholder: 'الاسم',
      authorizeBtn: 'منح صلاحية مدير',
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
    portalSubtitle: 'Entrez le code d’accès administrateur pour gérer les commandes en direct, le menu, les prix et les QR codes.',
    pinLabel: 'Code d’accès (PIN)',
    pinPlaceholder: 'Entrez le code d’accès',
    showPin: 'Afficher le code',
    hidePin: 'Masquer le code',
    signInPin: 'Accéder au panneau',
    signingIn: 'Vérification...',
    invalidPin: 'Code d’accès incorrect. Veuillez réessayer.',
    tooManyAttempts: 'Trop de tentatives. Veuillez patienter avant de réessayer.',
    networkError: 'Impossible de contacter le serveur. Veuillez réessayer.',
    adminSessionLabel: 'Session Admin (PIN)',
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
    tabs: {
      overview: 'Vue d’ensemble',
      orders: 'Commandes',
      categories: 'Catégories',
      products: 'Produits',
      promotions: 'Promotions',
      qr: 'QR & Tables',
      settings: 'Paramètres',
    },
    overview: {
      totalOrders: 'Total Commandes',
      todayOrders: 'Commandes du jour',
      todaySales: 'Ventes du jour',
      activePending: 'En cours / Attente',
      completed: 'Terminées',
      bestSelling: 'Produits les plus vendus',
      viewOrders: 'Voir commandes',
      noOrdersYet: 'Aucune commande pour le moment.',
      productCol: 'Produit',
      qtyCol: 'Qté',
      revenueCol: 'Revenus',
      recentActivity: 'Activité récente',
      noActivityYet: 'Aucune activité enregistrée.',
    },
    orders: {
      all: 'Toutes',
      statusLabels: {
        pending: 'En attente',
        accepted: 'Acceptée',
        preparing: 'En préparation',
        ready: 'Prête',
        completed: 'Terminée',
        rejected: 'Refusée',
        cancelled: 'Annulée',
      },
      noOrdersQueue: 'Aucune commande dans cette file.',
      dineInTable: 'Sur place · Table',
      takeaway: 'À emporter',
      delivery: 'Livraison',
      orderHeading: 'Commande',
      tableLabel: 'Table',
      priceVerified: 'Prix vérifié',
      customPrice: 'Prix personnalisé',
      noteLabel: 'Note :',
      orderNoteLabel: 'Note commande :',
      subtotal: 'Sous-total',
      deliveryFee: 'Frais de livraison',
      total: 'Total',
      accept: 'Accepter',
      preparing: 'Préparer',
      markReady: 'Prête',
      complete: 'Terminer',
      reject: 'Refuser',
      cancelOrder: 'Annuler',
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
      subtitle: 'Chaque QR pointe vers une URL publique permanente qui reste valide après mise à jour des prix.',
      exportPdf: 'Exporter PDF A4',
      printSheet: 'Imprimer',
      productionDomain: 'Domaine public :',
      resetOrigin: 'Domaine actuel',
      tableCodePlaceholder: 'Code table (ex: T09)',
      zonePlaceholder: 'Zone (ex: Terrasse)',
      seatsPlaceholder: 'Places',
      types: {
        table: 'QR Table',
        takeaway: 'QR À Emporter',
        restaurant: 'QR Menu Global',
      },
      addQrBtn: 'Ajouter QR / Table',
      seatsUnit: 'places',
      generating: 'Génération...',
      scanCaption: 'Scanner pour commander · Menu Digital',
      pdfTitleCaption: 'Scan to view menu & order',
    },
    settings: {
      title: 'Paramètres Restaurant & Livraison',
      subtitle: 'Configurer l’enseigne, le numéro WhatsApp, les frais de livraison et la langue par défaut.',
      savedBadge: 'Enregistré dans Firestore',
      restaurantName: 'Nom du restaurant',
      address: 'Adresse (El Oued)',
      phone: 'Téléphone public',
      whatsappLabel: 'Numéro WhatsApp commandes (avec indicatif, ex: 213...)',
      hoursFr: 'Horaires (FR)',
      hoursEn: 'Horaires (EN)',
      hoursAr: 'Horaires (AR)',
      deliveryFee: 'Frais livraison (DA)',
      freeDeliveryOver: 'Livraison gratuite dès (DA)',
      currency: 'Devise',
      defaultLanguage: 'Langue par défaut',
      dineInOrdering: 'Commandes Sur Place',
      takeawayOrdering: 'Commandes À Emporter',
      deliveryOrdering: 'Commandes Livraison',
      showDemoBanner: 'Afficher bannière démo',
      saving: 'Enregistrement...',
      saveSettings: 'Enregistrer Paramètres',
      adminsTitle: 'Administrateurs Autorisés',
      adminsSubtitle: 'L’inscription publique est désactivée. Seul le propriétaire et les UID autorisés ont accès.',
      uidPlaceholder: 'UID Firebase',
      emailPlaceholder: 'Email Google',
      displayNamePlaceholder: 'Nom',
      authorizeBtn: 'Autoriser Admin',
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
    portalSubtitle: 'Enter the administrator access code to manage live orders, menu catalog, pricing, and QR tables.',
    pinLabel: 'Access Code (PIN)',
    pinPlaceholder: 'Enter access code',
    showPin: 'Show code',
    hidePin: 'Hide code',
    signInPin: 'Unlock Admin Dashboard',
    signingIn: 'Verifying...',
    invalidPin: 'Invalid access code. Please try again.',
    tooManyAttempts: 'Too many failed attempts. Please wait before trying again.',
    networkError: 'Could not reach server. Please try again.',
    adminSessionLabel: 'Admin Session (PIN)',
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
    tabs: {
      overview: 'Overview',
      orders: 'Live Orders',
      categories: 'Categories',
      products: 'Products',
      promotions: 'Promotions',
      qr: 'QR & Tables',
      settings: 'Settings',
    },
    overview: {
      totalOrders: 'Total Orders',
      todayOrders: "Today's Orders",
      todaySales: "Today's Sales",
      activePending: 'Active / Pending',
      completed: 'Completed',
      bestSelling: 'Best-Selling Products',
      viewOrders: 'View Orders',
      noOrdersYet: 'No completed or active orders yet. Orders placed via the digital menu will rank here automatically.',
      productCol: 'Product',
      qtyCol: 'Qty',
      revenueCol: 'Revenue',
      recentActivity: 'Recent Activity',
      noActivityYet: 'No admin activity logged yet.',
    },
    orders: {
      all: 'All',
      statusLabels: {
        pending: 'Pending',
        accepted: 'Accepted',
        preparing: 'Preparing',
        ready: 'Ready',
        completed: 'Completed',
        rejected: 'Rejected',
        cancelled: 'Cancelled',
      },
      noOrdersQueue: 'No orders in this status queue yet. Live customer orders appear here in real time.',
      dineInTable: 'Dine-In · Table',
      takeaway: 'Takeaway',
      delivery: 'Delivery',
      orderHeading: 'Order',
      tableLabel: 'Table',
      priceVerified: 'Price Verified',
      customPrice: 'Custom / Legacy Price',
      noteLabel: 'Note:',
      orderNoteLabel: 'Order Note:',
      subtotal: 'Subtotal',
      deliveryFee: 'Delivery Fee',
      total: 'Total',
      accept: 'Accept',
      preparing: 'Preparing',
      markReady: 'Mark Ready',
      complete: 'Complete',
      reject: 'Reject',
      cancelOrder: 'Cancel Order',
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
      subtitle: 'Every QR code encodes a permanent public menu path that keeps working when dishes or prices change.',
      exportPdf: 'Export Printable A4 PDF',
      printSheet: 'Print Sheet',
      productionDomain: 'Public Production Domain:',
      resetOrigin: 'Reset to Current Origin',
      tableCodePlaceholder: 'Table Code (e.g. T09)',
      zonePlaceholder: 'Zone (e.g. Terrace)',
      seatsPlaceholder: 'Seats',
      types: {
        table: 'Table QR',
        takeaway: 'Takeaway QR',
        restaurant: 'Restaurant-Wide QR',
      },
      addQrBtn: 'Add QR / Table',
      seatsUnit: 'seats',
      generating: 'Generating...',
      scanCaption: 'Scan to Order · Digital Menu',
      pdfTitleCaption: 'Scan to view menu & order',
    },
    settings: {
      title: 'Restaurant & Delivery Settings',
      subtitle: 'Configure branding, WhatsApp ordering phone, delivery fees, and default language.',
      savedBadge: 'Saved to Firestore',
      restaurantName: 'Restaurant Name',
      address: 'Address (El Oued)',
      phone: 'Public Phone Number',
      whatsappLabel: 'WhatsApp Ordering Number (with country code, e.g. 213...)',
      hoursFr: 'Opening Hours (FR)',
      hoursEn: 'Opening Hours (EN)',
      hoursAr: 'Opening Hours (AR)',
      deliveryFee: 'Delivery Fee (DA)',
      freeDeliveryOver: 'Free Delivery Over (DA)',
      currency: 'Currency',
      defaultLanguage: 'Default Language',
      dineInOrdering: 'Dine-In Ordering',
      takeawayOrdering: 'Takeaway Ordering',
      deliveryOrdering: 'Delivery Ordering',
      showDemoBanner: 'Show Demo Banner on Menu',
      saving: 'Saving...',
      saveSettings: 'Save Settings',
      adminsTitle: 'Authorized Administrators',
      adminsSubtitle: 'Public admin registration is disabled. Only the primary owner and explicitly listed Firebase UIDs can access this dashboard.',
      uidPlaceholder: 'Firebase User UID',
      emailPlaceholder: 'Staff Google Email',
      displayNamePlaceholder: 'Display Name',
      authorizeBtn: 'Authorize Admin',
      brandingTitle: 'Restaurant Branding Photos (Logo & Cover)',
      logoLabel: 'Restaurant Logo',
      coverLabel: 'Hero Cover Photo',
      uploadImage: 'Upload Image',
      uploading: 'Uploading...',
      resetDefault: 'Reset',
    },
  },
};
