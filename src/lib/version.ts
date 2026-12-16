export const APP_VERSION = "2.9";

export const SEEN_VERSION_STORAGE_KEY = "seen_app_version";

export interface ChangelogEntry {
  version: string;
  items: string[];
}

export const CHANGELOG: ChangelogEntry[] = [
  {
    version: "2.9",
    items: [
      "Sendika aidatı ve günlük yemek vergi istisnası gerçek bordro kurallarıyla birebir uyumlu hale getirildi.",
      "Vardiyalı Sendikalı, Vardiyalı Mühendis ve Vardiyasız modeller tamamen izole edildi; model geçişlerindeki hesaplama hataları giderildi.",
      "Giriş ekranı ve dashboard renk hiyerarşisi yenilendi, grafik ve kuruş tutarlılığı sağlandı.",
    ],
  },
];
