# OYUK

Yeraltı madencilik haritası (0 … −50 m): Google Maps / GPS, canlı yürüyüş, saha referansı, oda/damar düzenleme, kuyu bağlantıları, hedef oda alarmı ve doğru ölçekli yeraltı kesiti.

## Çalıştırma

```bash
npm install
npm run dev
```

## Özellikler

- **Saha referansı** — kuyu ağzı lat/lng ve grid kökeni (`localStorage`)
- **Düzenle** — oda çiz, damar koy, kuyu koy (tüm katlara bağlanır)
- **Alarm** — hedef odaya giriş / çıkış uyarısı
- **Kesit** — yatay X, düşey derinlik 0 … −50 m (metre ölçeği)
- **Canlı konum** — Maps linki, GPS veya demo yürüyüş

Örnek veri `src/data/mine.js` ve `src/data/geo.js` içindedir.
