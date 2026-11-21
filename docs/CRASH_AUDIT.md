# Crash / hata riski denetimi (2026-11-21)

Kapsam: `lib/` (ölü dosyalar hariç). Öncelik = kullanıcının karşılaşma
olasılığı × etkisi. Durum sütunu bu denetimde yapılan düzeltmeyi gösterir.

| # | Öncelik | Yer | Risk | Durum |
|---|---|---|---|---|
| 1 | Kritik | `lib/main.dart` `main()` | `runApp` öncesi `AnalyticsService.init`, `InAppPurchaseService.initialize`, `QuickActionsService.initialize` (try yok), `VersionService.getVersionInfo` korumasız `await`. Biri throw ederse uygulama siyah/beyaz ekranda kalır, her açılışta tekrarlar. | Düzeltildi: her init `_safeInit` ile sarıldı, hata loglanıp açılış devam ediyor. |
| 2 | Yüksek | `fal_ai_service.dart` (submit, status poll, result, image/video indirme, flux `response_url`) + `main_navigation_page_refactored.dart` görsel indirme | Hiçbir HTTP çağrısında timeout yok. Askıda kalan tek istek, poll döngüsünün `deadline`ını aşar; kullanıcı üretim ekranında sonsuza kadar bekler. | Düzeltildi: tüm istekler `.timeout(...)`, `TimeoutException` → `FalAiException`. |
| 3 | Yüksek | `fal_ai_service.dart` `_queue` | 502/HTML gibi JSON olmayan gövde `jsonDecode`'da `FormatException` / tip hatası verir, kullanıcıya anlamsız hata. | Düzeltildi: `_decodeMap` güvenli çözümleme, `FalAiException`. |
| 4 | Yüksek | `image_storage_service.dart` `getSavedImages` | Tek bozuk kayıt tüm listeyi `catch`e düşürür: galeri tamamen boş görünür. | Düzeltildi: kayıt bazında try, bozuk kayıt atlanıp siliniyor. |
| 5 | Orta | `video_result_page.dart` `initState` | `initialize().then(...)` hata yakalamıyor: bozuk/eksik video dosyasında yakalanmamış async hata + sonsuz spinner. | Düzeltildi: `catchError` → hata ikonu. |
| 6 | Orta | `result_rating_card.dart` `_submit` | `RatingService.submit` (secure storage yazımı) throw ederse `_sending` true kalır, buton kilitlenir. | Düzeltildi: try/finally. |
| 7 | Düşük | `content_reporting_service.dart` `ContentReport.fromJson` | `firstWhere` `orElse`siz: enum adı değişirse tüm şikayet geçmişi kaybolur. | Düzeltildi: `orElse`. |
| 8 | Düşük | `prompt_service.dart` `getTextToImagePrompts/getImageToImagePrompts` | `firstWhere` `orElse`siz; kategori id'si değişirse `StateError` (Generate sekmesi açılışı). | Düzeltildi: boş liste döner. |

## Kontrol edilip sorun bulunmayanlar
- Firebase init: try/catch var; analytics Firebase yoksa no-op.
- Global hata yakalama: `AnalyticsService.init` `FlutterError.onError` ve `PlatformDispatcher.onError` kuruyor (Crashlytics).
- Satın alma (`purchase_provider.dart`), promo kod, günlük giriş, kullanıcı prompt'ları, video listesi, rating geçmişi: try/catch mevcut.
- Token: üretim sonrası düşülüyor (başarısız üretimde ücret yok).
- `trend_service` `s.items.first`: parse boş bölümü zaten eliyor.
- Async sonrası `setState`: incelenen dosyalarda `mounted` kontrolü var.

## Sonraki adımlar (yapılmadı)
- Crashlytics panosundan gerçek crash listesi ile bu tabloyu karşılaştır.
- Cihazda uçak modu ile üretim, video oynatma ve galeri açılışını dene.
