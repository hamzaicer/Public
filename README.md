# OYUK

Yeraltı madencilik haritası: Google Maps / GPS koordinatı ile yer tespiti, canlı yürüyüş izi, altın-gümüş damarları ve oda içi konum.

## Çalıştırma

```bash
npm install
npm run dev
```

## Kullanım

1. **Google Maps’ten çek** — `lat,lng` veya Maps linkini yapıştırın.
2. **GPS ile takip et** — telefonda yürürken konum kat planına işlenir.
3. **Demo yürüyüş** — yeraltı / GPS yokken örnek galeri rotası.
4. Sonuç panelinde odanın hangi tarafında olduğunuz (kuzey/güney/doğu/batı) ve merkeze mesafe görünür.

Saha referansı `src/data/geo.js` içindedir; kendi kuyu ağzı lat/lng değerlerinizle değiştirin.
