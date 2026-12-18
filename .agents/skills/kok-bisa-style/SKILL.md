---
name: kok-bisa-style
description: Sistem animasi explainer 2D modular gaya Kok Bisa? untuk format vertikal 9:16 (~1 menit) di Remotion — satu rig karakter dasar dengan variasi dinamis (rambut, ekspresi, baju, gender), lingkungan adaptif (waktu × tempat × tema), dan objek/flora/fauna yang tunduk pada satu bahasa visual.
---

# Panduan Gaya Visual Modular (Kok Bisa? Style — 9:16 Vertical)

Gunakan panduan ini bersama plugin `remotion` (`remotion-best-practices`, `remotion-elements`, `remotion-captions`, `remotion-multimedia`). Tujuan utamanya adalah konsistensi **satu dunia visual**, sementara karakter, lokasi, dan properti selalu dinamis mengikuti naskah.

## 1. Spesifikasi Kanvas & Safe Zone (YT Shorts / TikTok / FB Reels)
- **Ukuran:** `1080x1920` (`9:16`), **full-bleed** tanpa bar hitam kiri/kanan.
- **FPS & Durasi Default:** `30 fps`, target `~60 detik` (`1800 frame`, fleksibel 50–65 detik sesuai durasi voiceover).
- **Safe Zone Wajib:**
  - Atas (`y: 0–240`): bebas teks penting.
  - Bawah (`y: 1500–1920`): bebas teks & fokus aksi utama.
  - Kanan (`x: 930–1080`, `y: 900–1600`): bebas teks/ikon penting (area tombol UI platform).
  - **Zona Aksi Utama:** `x: 60–920`, `y: 260–1480`.

## 2. Aturan "Satu Dunia Visual" (Wajib untuk SEMUA Elemen)
Karakter, tempat, tumbuhan, hewan, dan barang harus terlihat digambar oleh ilustrator yang sama:
- **No-Outline Default:** DILARANG memakai *outline*/stroke hitam di sekeliling karakter, bangunan, pohon, hewan, maupun furnitur. Bentuk dibedakan lewat kontras bidang warna, bayangan datar halus, dan *rim light* / gradasi tipis searah sumber cahaya.
- **Batas Detail (2–3 Tone Rule):** Setiap elemen cukup punya warna dasar (*base*), 1 nada bayangan sedikit lebih gelap, dan maksimal 1 *highlight* tipis (seperti goresan lengkung putih `opacity: 0.4–0.65` pada permukaan kaca, plastik, atau logam).
- **Sudut Membulat:** Gunakan ujung tumpul dan sudut lembut (`rx`, `strokeLinecap="round"`, `strokeLinejoin="round"`).
- **Selective Sticker Border:** Outline putih solid (`4px–6px`) HANYA dipakai pada:
  - Ikon diagram penjelas di mode Blueprint / Papan Tulis.
  - Teks seruan dramatis / judul peringatan (contoh: `BAHAYA???`).
  - Objek yang sedang diberi sorotan fokus (*callout* / *halo glow*).
- **Konsistensi Pencahayaan:** Warna objek, tumbuhan, dan hewan TIDAK BOLEH tetap mencolok sendiri — sesuaikan *tint*/kecerahan dengan waktu dan tema adegan (misalnya daun hijau segar di siang hari otomatis menjadi hijau gelap kebiruan di malam hari atau kemerahan saat suasana darurat).

## 3. Sistem Karakter Modular (1 Base Rig, Banyak Variasi)
Wajib bangun satu komponen reusable `src/components/KokBisaCharacter.tsx` agar semua tokoh di berbagai episode punya "DNA visual" yang sama.

### Bagian yang DIKUNCI (Identik di Semua Karakter)
- Kepala besar berbentuk kotak membulat (*squircle*) dengan rasio kepala terhadap tinggi badan sekitar `1:1` sampai `1:1.2`.
- Tanpa hidung dan tanpa telinga menonjol.
- Lengan dan kaki berbentuk tabung/kapsul membulat tanpa detail jari (ujung tangan membulat seperti *mitten*).
- Tanpa outline hitam; beri *highlight* gradasi lembut sangat tipis di tepi atas rambut/pipi mengikuti arah cahaya adegan.

### Bagian yang DINAMIS (Diatur lewat Props)
```ts
type CharacterProps = {
  genderStyle: 'masculine' | 'feminine' | 'neutral' | 'kid' | 'elder'; // beda proporsi bahu/tinggi tipis & opsi aksesori, kepala tetap sama
  skinTone: string;       // variasi natural sesuai konteks naskah
  hairStyle: 'short' | 'quiff' | 'parted' | 'long' | 'curly' | 'bun' | 'bald' | 'white-elder' | 'hijab';
  hairColor: string;
  expression: 'neutral' | 'calm' | 'happy' | 'flat' | 'panic' | 'sad' | 'surprised' | 'focused';
  // neutral: dua titik • • | calm: lengkung bawah ︶ ︶ | flat: garis datar — — | panic: > < | sad: tetes air mata biru
  outfit: 'tshirt' | 'shirt' | 'labcoat' | 'hoodie' | 'jacket' | 'muslim' | 'suit' | 'workvest' | 'custom';
  outfitColor: string;
  accessory?: 'none' | 'peci' | 'glasses' | 'scarf' | 'hat' | 'helmet' | 'tie' | 'stethoscope';
  pose: 'idle' | 'walk' | 'sit' | 'point' | 'wave' | 'hold' | 'shocked' | 'lookUp';
  facing?: 'left' | 'right' | 'front';
  rimLightColor?: string; // otomatis ikut suasana adegan (mis. merah saat darurat, putih hangat saat siang)
};