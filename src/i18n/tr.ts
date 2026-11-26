/**
 * Turkish UI string catalog. Keys are English; values are user-facing Turkish.
 * All user-visible text must come from here (CLAUDE.md §7).
 */
export const tr = {
  app: {
    name: "MedLogic",
    tagline: "Klinik akıl yürütme ve TUS hazırlığı için tıp eğitimi platformu",
    description:
      "MedLogic; TUS hazırlığı, kılavuz temelli öğrenme ve etkileşimli klinik vakalarla klinik akıl yürütmenizi geliştirmenize yardımcı olur.",
  },
  nav: {
    home: "Ana sayfa",
    skipToContent: "İçeriğe geç",
  },
  home: {
    heading: "Klinik düşünmeyi öğrenin, TUS'a güvenle hazırlanın",
    lead: "Kaynakları belirtilmiş, editör incelemesinden geçmiş içerikler; TUS tarzı sorular ve adım adım klinik vakalar. İlk uzmanlık alanımız kardiyoloji.",
    comingSoon: "Yakında",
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
  },
  footer: {
    disclaimer:
      "MedLogic bir eğitim platformudur ve tıbbi tavsiye vermez. İçerikler hekim editörler tarafından incelenir ancak hata içerebilir; klinik kararlarınızda güncel kılavuzlara ve yetkili kaynaklara başvurun.",
    rights: "Tüm hakları saklıdır.",
  },
} as const;

export type TrCatalog = typeof tr;
