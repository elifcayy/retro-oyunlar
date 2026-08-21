# 🎮 Retro Games Collection

HTML5 Canvas ve Vanilla JavaScript kullanılarak geliştirilmiş,
farklı klasik oyun mekaniklerini modern retro/arcade atmosferiyle
birleştiren 7 bağımsız mini oyun koleksiyonu.

Bu proje; JavaScript ile oyun döngüsü, kullanıcı girdileri,
çarpışma sistemleri, skor mekanikleri, seviye ilerlemesi,
prosedürel içerik üretimi ve Canvas tabanlı görsel efektler
üzerine pratik yapmak amacıyla geliştirilmiştir.

---

## 🕹️ Games

### ⛳ Mini Golf 8-Bit

Retro 8-bit atmosferine sahip mini golf oyunu.

Oyuncunun amacı, topu mümkün olan en az vuruşla deliğe
ulaştırmaktır. Farklı saha tasarımları ve engeller,
oyuncunun vuruşlarını dikkatli planlamasını gerektirir.

**Mekanikler:**
- Top fiziği
- Vuruş sistemi
- Engel ve duvar çarpışmaları
- Skor sistemi
- Minimum vuruş hedefi
- 8-bit görsel atmosfer

📁 `MiniGolf/`

---

### 🏃 Cyber Runner

Neon şehir atmosferinde geçen hızlı tempolu bir arcade
koşu oyunudur.

Oyuncu sürekli ilerlerken lazerlerden, robotlardan ve
boşluklardan kaçmaya çalışır. Power-up'lar oyuncuya
geçici avantajlar sağlar.

**Mekanikler:**
- Endless runner sistemi
- Engel sistemi
- Artan oyun hızı
- Power-up sistemi
- Skor sistemi
- Neon arcade görsel efektleri

📁 `CyberRunner/`

---

### 🤖 Robot Factory

Oyuncunun fabrikadaki robotları doğru üretim hatlarına
yönlendirdiği refleks tabanlı arcade oyunudur.

Robotlar ilerledikçe oyuncunun doğru hatta yönlendirme
yapması gerekir. Yanlış hatta gönderilen robot üretim
hatasına sebep olur.

**Mekanikler:**
- Klavye tabanlı kontrol
- Robot yönlendirme sistemi
- Üretim hattı sistemi
- Hızın giderek artması
- Hata ve Game Over sistemi
- High Score sistemi

📁 `RobotFactory/`

---

### 🎣 Retro Fisher

Retro tarzda hazırlanmış balıkçılık ve ilerleme oyunudur.

Oyuncu balık yakalayarak para kazanır ve kazandığı parayla
daha iyi oltalar satın alarak daha derin bölgelere iner.

Derinlik arttıkça daha nadir ve değerli balıklar ortaya çıkar.

Oyunun finalinde oyuncu 100 metre derinliğe ulaşarak
Legendary Fish'i yakalamaya çalışır.

**Mekanikler:**
- Balık tutma sistemi
- Para ve ekonomi sistemi
- Olta geliştirme sistemi
- Derinlik sistemi
- Farklı balık türleri
- Legendary Fish final karşılaşması
- İlerleme sistemi

📁 `RetroFisher/`

---

### 🐍 Neon Snake

Klasik Snake oyununun neon arcade versiyonudur.

Oyuncu yemleri topladıkça yılan büyür. Oyun ilerledikçe
hareket hızı artar ve daha fazla engel ortaya çıkar.

Amaç mümkün olan en yüksek skoru elde etmektir.

**Mekanikler:**
- Grid tabanlı hareket sistemi
- Yılan büyüme sistemi
- Yem sistemi
- Engel sistemi
- Level sistemi
- Artan oyun hızı
- High Score sistemi
- LocalStorage ile skor kaydı
- Neon görsel efektler

📁 `NeonSnake/`

---

### ⛏️ Pixel Miner

Retro pixel-art atmosferinde geçen maden kazma oyunudur.

Oyuncu yer altına indikçe farklı kaynaklar keşfeder,
kaynakları toplayarak ilerler ve daha değerli madenlere
ulaşmaya çalışır.

**Mekanikler:**
- Grid tabanlı maden sistemi
- Kaynak toplama
- Derinlik sistemi
- Farklı maden türleri
- Skor ve ilerleme sistemi
- Retro pixel-art atmosferi

📁 `PixelMiner/`

---

### ⚔️ Mini RogueLike

Sıra tabanlı retro rogue-lite zindan oyunudur.

Oyuncu prosedürel olarak oluşturulan zindanlarda ilerler,
düşmanlarla savaşır, anahtar ve eşyalar toplar ve çıkış
portalına ulaşmaya çalışır.

Her hamlede düşmanlar da tepki verir.

**Mekanikler:**
- Turn-based grid sistemi
- Procedural map generation
- Drunkard's Walk
- Fog of War
- Görüş alanı sistemi
- Düşman yapay zekâsı
- Slash Dash mekaniği
- Relic sistemi
- Boss savaşları
- 30 katlı zindan sistemi
- Web Audio API ses efektleri
- Particle ve screen shake efektleri

📁 `MiniRogueLike/`

---

# 🛠️ Technologies

Bu projelerde harici oyun motoru veya framework kullanılmamıştır.

- HTML5
- CSS3
- Vanilla JavaScript
- HTML5 Canvas
- Web Audio API
- LocalStorage

---

# 🎯 Project Goals

Bu koleksiyonun temel amacı, JavaScript kullanarak farklı
oyun mekaniklerini uygulamak ve oyun geliştirme mantığını
pratik etmektir.

Projeler boyunca özellikle şu konular üzerinde çalışılmıştır:

- Game Loop
- Keyboard Input
- Collision Detection
- Game State Management
- Score Systems
- Level Systems
- Increasing Difficulty
- Procedural Generation
- Particle Effects
- Canvas Rendering
- LocalStorage
- Web Audio API
- Player Progression
- Game Feel

---

# 📁 Project Structure

```text
Retro-Games/
│
├── MiniGolf/
│   ├── index.html
│   └── game.js
│
├── CyberRunner/
│   ├── index.html
│   └── game.js
│
├── RobotFactory/
│   ├── index.html
│   └── game.js
│
├── RetroFisher/
│   ├── index.html
│   └── game.js
│
├── NeonSnake/
│   ├── index.html
│   └── game.js
│
├── PixelMiner/
│   ├── index.html
│   └── game.js
│
├── MiniRogueLike/
│   ├── index.html
│   └── game.js
│
└── README.md

🚀 Running the Games

Her oyun bağımsız olarak çalışır.

Oyunun klasörüne girip:

index.html

dosyasını bir web tarayıcısında açmanız yeterlidir.

Herhangi bir oyun motoru veya harici JavaScript kütüphanesi
gerektirmez.

📌 Notes

Bu projedeki oyunlar küçük ölçekli bağımsız web oyunlarıdır.
Her oyun farklı bir oyun mekaniğini ve programlama yaklaşımını
uygulamak amacıyla geliştirilmiştir.

Projenin temel odağı; küçük kapsamlı oyunlar üzerinden
JavaScript, Canvas API ve oyun geliştirme prensiplerini
uygulamalı olarak öğrenmektir.

👩‍💻 Author

Elif

Game Development & Programming Student

⭐ Bu projeyi beğendiyseniz repository'ye yıldız bırakabilirsiniz.