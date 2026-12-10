/** الخطوط العربية المعروضة في مختبر الخطوط ومعرض الشعار: [العائلة, الطابع, الوزن]. */
export const FONT_LIST = [
  ['El Messiri', 'فاخر', 700], ['IBM Plex Sans Arabic', 'عصري', 600], ['Alexandria', 'هندسي', 800], ['Tajawal', 'واضح', 700],
  ['Amiri', 'نسخ كلاسيكي', 700], ['Reem Kufi', 'كوفي', 700], ['Cairo', 'متوازن', 700], ['Almarai', 'نظيف', 700],
  ['Kufam', 'كوفي معاصر', 600], ['Changa', 'قوي', 600], ['Aref Ruqaa', 'رقعة', 700], ['Scheherazade New', 'نسخ أصيل', 700],
  ['Mada', 'هادئ', 700], ['Lemonada', 'يدوي', 600], ['Marhey', 'مرح', 600], ['Lalezar', 'إعلاني', 400],
  ['Rakkas', 'زخرفي', 400], ['Jomhuria', 'عنوان ضخم', 400], ['Gulzar', 'نستعليق', 400],
];
export const FONTS = FONT_LIST.map(([f, n]) => [f, n]);
export const FW = Object.fromEntries(FONT_LIST.map(([f, , w]) => [f, w]));
