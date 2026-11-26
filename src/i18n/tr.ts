/**
 * Turkish UI string catalog. Keys are English; values are user-facing Turkish.
 * All user-visible text must come from here (CLAUDE.md §7).
 */
export const tr = {
  app: {
    name: "MedLogic",
    tagline: "Bilgiden klinik düşünceye.",
    description:
      "MedLogic; TUS hazırlığı, kılavuz temelli öğrenme ve etkileşimli klinik vakalarla klinik akıl yürütmenizi geliştirmenize yardımcı olan tıp eğitimi platformudur.",
    developmentNotice:
      "MedLogic geliştirme aşamasındadır. Tıbbi içerikler, hekim editörlerin incelemesinden geçtikten sonra yayımlanacaktır.",
  },
  nav: {
    home: "Ana sayfa",
    skipToContent: "İçeriğe geç",
    mainNavigation: "Ana menü",
    dashboard: "Panel",
    subjects: "Dersler",
    search: "Arama",
    comingSoonSection: "Yakında",
    questionBank: "Soru bankası",
    clinicalCases: "Klinik vakalar",
    comingSoon: "Yakında",
    openMenu: "Menüyü aç",
    menuTitle: "Menü",
    menuDescription: "MedLogic bölümleri arasında gezinin.",
    browseTopics: "Konulara göz at",
    signIn: "Giriş yap",
  },
  search: {
    label: "Konu veya kategori ara",
    placeholder: "Konu ara…",
    submit: "Ara",
    pageTitle: "Arama",
    pageLead: "Ders, kategori ve konu adlarında arama yapın.",
    resultsFor: (query: string) => `“${query}” için sonuçlar`,
    categories: "Kategoriler",
    topics: "Konular",
    emptyQueryTitle: "Aramak istediğiniz konuyu yazın",
    emptyQueryBody: "Örneğin “aritmi” veya “kalp yetersizliği”.",
    noResultsTitle: "Sonuç bulunamadı",
    noResultsBody: "Farklı bir kelime deneyin veya dersler sayfasından konulara göz atın.",
    invalidQuery: "Arama en fazla 100 karakter olabilir.",
    scopeNote: "Arama şimdilik yalnızca ders, kategori ve konu adlarını kapsar.",
  },
  theme: {
    label: "Tema",
    light: "Açık",
    dark: "Koyu",
    system: "Sistem",
    change: "Temayı değiştir",
  },
  userMenu: {
    open: "Kullanıcı menüsünü aç",
    guest: "Misafir",
    guestHint: "Oturum açılmadı",
    signIn: "Giriş yap",
    profile: "Profil",
    settings: "Ayarlar",
    comingSoon: "Yakında",
  },
  home: {
    eyebrow: "TUS hazırlığı ve klinik akıl yürütme",
    heading: "Bilgiden klinik düşünceye.",
    lead: "Kaynakları belirtilen ve hekim editör incelemesinden geçen konu özetleri, TUS tarzı sorular ve adım adım klinik vakalar. İlk uzmanlık alanımız kardiyoloji olacak.",
    primaryCta: "Konulara göz at",
    secondaryCta: "Giriş yap",
    featuresTitle: "Neler sunacağız?",
    features: {
      questions: {
        title: "TUS tarzı sorular",
        body: "Her seçenek için gerekçeli açıklamalar ve kaynak referansları.",
      },
      cases: {
        title: "Etkileşimli klinik vakalar",
        body: "Öykü, muayene, tetkik ve tedavi kararlarını adım adım verin.",
      },
      guidelines: {
        title: "Kılavuz temelli konu özetleri",
        body: "Güncel kılavuzlara dayanan, sürümlenen ve düzenli gözden geçirilen içerik.",
      },
    },
    principlesTitle: "İçerik ilkelerimiz",
    principles: {
      sourced: {
        title: "Kaynaklı",
        body: "Her tıbbi ifade, belirli bir kaynağa ve konuma bağlanır.",
      },
      reviewed: {
        title: "İncelenmiş",
        body: "Hiçbir içerik, yazarından farklı bir hekim editör onaylamadan yayımlanmaz.",
      },
      versioned: {
        title: "Sürümlenmiş",
        body: "Yayımlanan içerik değiştirilmez; her güncelleme yeni bir sürümdür.",
      },
    },
  },
  dashboard: {
    title: "Panel",
    lead: "Çalışmalarınızı buradan takip edebileceksiniz.",
    continueTitle: "Çalışmaya devam et",
    continueEmptyTitle: "Henüz bir çalışma kaydınız yok",
    continueEmptyBody:
      "Giriş ve ilerleme takibi henüz etkin değil. Şimdilik derslere ve konu başlıklarına göz atabilirsiniz.",
    progressTitle: "İlerleme özeti",
    progressDescription: "İlerleme göstergelerinin nasıl görüneceğine dair bir önizleme.",
    subjectsTitle: "Dersler",
    allSubjects: "Tüm dersler",
  },
  demo: {
    badge: "Örnek veri",
    progressNotice:
      "Bu kartta gösterilen değerler örnektir; gerçek kullanıcı verisi veya istatistiği değildir.",
  },
  subjects: {
    title: "Dersler",
    lead: "Derslere ve alt kategorilere göre konuları keşfedin.",
    moreSoon: "Yeni dersler ve uzmanlık alanları zamanla eklenecek.",
    categoriesTitle: "Kategoriler",
    listTitle: "Ders listesi",
  },
  counts: {
    categories: (n: number) => `${n} kategori`,
    topics: (n: number) => `${n} konu`,
    subcategories: (n: number) => `${n} alt kategori`,
  },
  category: {
    subcategoriesTitle: "Alt kategoriler",
    topicsTitle: "Konular",
    noTopicsTitle: "Bu kategoride henüz konu yok",
    noTopicsBody: "Konular eklendikçe burada listelenecek.",
  },
  topic: {
    notPublishedBadge: "Yayımlanmadı",
    categoriesLabel: "Kategoriler",
    notPublishedTitle: "Bu konunun içeriği henüz yayımlanmadı",
    notPublishedBody:
      "Konu özeti, klinik incelikler ve kaynaklar; hekim editörlerin incelemesinden geçtikten sonra burada yer alacak.",
    backToCategory: "Kategoriye dön",
    premiumNote: "Bu konu premium erişim gerektirecek. Ücretli üyelik henüz kullanıma açılmadı.",
  },
  access: {
    premium: "Premium",
    free: "Ücretsiz",
    premiumDescription: "Premium içerik",
    freeDescription: "Ücretsiz içerik",
  },
  progress: {
    label: (name: string) => `${name} ilerlemesi`,
    percent: (value: number) => `%${value}`,
    ofTotal: (done: number, total: number) => `${total} sorudan ${done} tanesi`,
  },
  login: {
    title: "Giriş yap",
    lead: "MedLogic hesabınızla giriş yapın.",
    notActiveTitle: "Giriş henüz etkin değil",
    notActiveBody:
      "Hesap oluşturma ve giriş, bir sonraki geliştirme aşamasında açılacak. Bu form şimdilik yalnızca bir önizlemedir.",
    email: "E-posta",
    emailPlaceholder: "ad.soyad@ornek.com",
    password: "Şifre",
    submit: "Giriş yap",
    submitUnavailable: "Giriş yakında açılacak",
    backHome: "Ana sayfaya dön",
  },
  states: {
    loading: "Yükleniyor…",
    errorTitle: "Bir şeyler ters gitti",
    errorBody: "Sayfa yüklenirken beklenmeyen bir hata oluştu. Lütfen tekrar deneyin.",
    errorReference: (digest: string) => `Hata kodu: ${digest}`,
    retry: "Tekrar dene",
    goDashboard: "Panele dön",
    notFoundTitle: "Sayfa bulunamadı",
    notFoundBody: "Aradığınız sayfa taşınmış veya hiç var olmamış olabilir.",
    goHome: "Ana sayfaya dön",
  },
  footer: {
    disclaimer:
      "MedLogic bir eğitim platformudur ve tıbbi tavsiye vermez. İçerikler hekim editörler tarafından incelenir ancak hata içerebilir; klinik kararlarınızda güncel kılavuzlara ve yetkili kaynaklara başvurun.",
    rights: "Tüm hakları saklıdır.",
  },
} as const;

export type TrCatalog = typeof tr;
