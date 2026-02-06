# Halısaha Uygulaması

Futbol maçları için katılım takip, maç yönetimi ve takım organizasyonu uygulaması. Admin maç oluşturur, oyuncular link ile katılım bildirir; saha görseli, sohbet, fotoğraf ve ödeme takibi tek ekranda toplanır.

---

## İçindekiler

- [Özellikler](#özellikler)
- [Teknolojiler](#teknolojiler)
- [Gereksinimler](#gereksinimler)
- [Kurulum](#kurulum)
- [Ortam Değişkenleri](#ortam-değişkenleri)
- [NPM Script'leri](#npm-scriptleri)
- [Proje Yapısı](#proje-yapısı)
- [Swagger (API dokümantasyonu)](#swagger-api-dokümantasyonu)
- [API Referansı](#api-referansı)
- [Frontend Sayfaları ve Rotalar](#frontend-sayfaları-ve-rotalar)
- [Kullanıcı Rolleri ve Akışlar](#kullanıcı-rolleri-ve-akışlar)
- [Geliştirme ve Build](#geliştirme-ve-build)
- [Sorun Giderme](#sorun-giderme)
- [Lisans](#lisans)

---

## Özellikler

### Maç yönetimi
- Admin panelinden maç oluşturma: tarih, saat, konum, takım isimleri, format (5v5, 7v7, 11v11).
- Maç durumu: `scheduled`, `in_progress`, `completed`, `cancelled`.
- Maç sonucu girişi: skor ve gol atanlar (admin).

### Katılım ve formasyon
- Katılım bildirimi: **Geleceğim** / **Gelemeyeceğim**.
- Gelecekler için takım (1 veya 2) ve mevki: **GK** (Kaleci), **DEF** (Defans), **MID** (Orta Saha), **FWD** (Forvet).
- Saha üzerinde oyuncu yerleşimi (SVG futbol sahası).
- Aynı maçta aynı ad-soyad ile tek kayıt; güncelleme ile değiştirilebilir.

### Konum ve harita
- Google Maps / Places ile adres arama.
- Haritadan koordinat seçimi (lat/lng).
- Maç sayfasında “Tarif al” ile Google Maps’te yol tarifi linki.

### Paylaşım
- Her maç için benzersiz link: `/match/:matchId`.
- QR kod üretimi ile paylaşım.

### Ek modüller
- **Sohbet** — Maça özel mesajlar (gönderen ad-soyad, mesaj).
- **Fotoğraf galerisi** — Maça fotoğraf URL’i ekleme ve listeleme.
- **Ödeme takibi** — Maça ödeme kaydı (tutar, ödeyen, yöntem), ödendi/beklemede durumu.
- **Bildirim planlama** — Maça katılacaklara hatırlatma (saat öncesi) planlama (admin).
- **Hava durumu** — Maç sayfasında hava bilgisi alanı (opsiyonel entegrasyon).

### Kullanıcı ve yetki
- **Kayıt Ol** ile yeni hesap; rol her zaman **user**.
- **Admin** yalnızca seed script veya `POST /api/auth/register-admin` ile oluşturulur.
- JWT ile oturum; token 30 gün geçerli.
- Admin-only route’lar: maç sonucu güncelleme, maç durumu güncelleme, bildirim planlama.

### Arayüz
- **Mantine UI 7** ile bileşenler; responsive, mobil uyumlu.
- Sayfalar: Giriş, Kayıt, Dashboard, Takvim, Admin, Maç detay, Profil.

---

## Teknolojiler

| Katman      | Teknoloji |
|------------|-----------|
| **Backend** | Node.js, Express 4.x, Mongoose 8.x, JWT (jsonwebtoken), bcryptjs, CORS, dotenv |
| **Frontend** | React 18, React Router 6, Axios, Mantine UI 7, Emotion, qrcode.react |
| **Veritabanı** | MongoDB 7 |
| **Altyapı** | Docker Compose (MongoDB container) |

---

## Gereksinimler

- **Node.js** 18 veya üzeri (npm ile)
- **MongoDB** — Yerel kurulum veya Docker ile
- **Git** — Projeyi klonlamak için
- **Tarayıcı** — Chrome, Firefox, Edge (modern sürüm)

---

## Kurulum

### 1. Projeyi klonlama

```bash
git clone <repo-url>
cd "halısaha uygulaması"
```

### 2. MongoDB’yi başlatma (Docker ile önerilir)

Proje kök dizininde:

```bash
docker compose up -d
```

- **Port:** 27017  
- **Kullanıcı:** `admin`  
- **Şifre:** `password`  
- **Veritabanı:** Uygulama `halisaha` kullanır; ilk bağlantıda gerekirse oluşturulur.  
- **Bağlantı URI (auth):** `mongodb://admin:password@localhost:27017/halisaha?authSource=admin`

MongoDB’yi Docker olmadan kullanacaksanız, aynı URI formatında kendi adresinizi `MONGODB_URI` ile verin.

### 3. Backend

```bash
cd backend
npm install
```

Ortam değişkenleri için `backend/.env` oluşturun (bkz. [Ortam Değişkenleri](#ortam-değişkenleri)).

```bash
npm start
# veya otomatik yeniden başlatma ile
npm run dev
```

Backend varsayılan olarak **http://localhost:5002** adresinde çalışır.

### 4. Frontend

Yeni bir terminalde:

```bash
cd frontend
npm install
```

Gerekirse `frontend/.env` ile API adresini ayarlayın (bkz. [Ortam Değişkenleri](#ortam-değişkenleri)).

```bash
npm start
```

Frontend varsayılan olarak **http://localhost:3000** adresinde açılır.

### 5. İlk kullanıcıları oluşturma

Backend ve MongoDB çalışırken, `backend` klasöründe:

```bash
npm run seed-user
```

Bu komut veritabanında hiç kullanıcı yoksa **admin** kullanıcısını oluşturur (kullanıcı adı: `admin`, şifre: `trk123`).

İsteğe bağlı normal kullanıcı:

```bash
npm run seed-regular-user
```

(kullanıcı adı: `kullanici`, şifre: `sifre123`, rol: user)

---

## Ortam Değişkenleri

### Backend (`backend/.env`)

| Değişken | Zorunlu | Varsayılan | Açıklama |
|----------|--------|------------|----------|
| `PORT` | Hayır | `5002` | API sunucusunun dinlediği port |
| `MONGODB_URI` | Hayır | `mongodb://admin:password@localhost:27017/halisaha?authSource=admin` | MongoDB bağlantı URI’si |
| `JWT_SECRET` | Hayır | (güvensiz varsayılan) | JWT imzası için gizli anahtar; **production’da mutlaka değiştirin** |
| `NODE_ENV` | Hayır | - | `development` / `production` |

### Frontend (`frontend/.env`)

| Değişken | Zorunlu | Varsayılan | Açıklama |
|----------|--------|------------|----------|
| `REACT_APP_API_URL` | Hayır | `http://localhost:5002/api` | Backend API base URL’i |

Not: Frontend’de değişken değişince `npm start` yeniden başlatılmalıdır.

---

## NPM Script'leri

### Backend (`backend/package.json`)

| Komut | Açıklama |
|--------|----------|
| `npm start` | Sunucuyu başlatır (`node server.js`) |
| `npm run dev` | Nodemon ile sunucuyu başlatır; dosya değişince yeniden başlar |
| `npm run check-db` | MongoDB’ye bağlanır, tüm collection’ların doküman sayılarını listeler |
| `npm run seed-user` | Hiç kullanıcı yoksa tek bir admin kullanıcısı oluşturur (admin / trk123) |
| `npm run seed-regular-user` | `kullanici` adlı kullanıcı yoksa normal kullanıcı oluşturur (kullanici / sifre123) |

### Frontend (`frontend/package.json`)

| Komut | Açıklama |
|--------|----------|
| `npm start` | Geliştirme sunucusunu başlatır (varsayılan port 3000) |
| `npm run build` | Production build alır (`build/`) |
| `npm test` | Testleri çalıştırır |

---

## Proje Yapısı

```
halısaha uygulaması/
├── backend/
│   ├── config/
│   │   └── database.js          # MongoDB bağlantısı
│   ├── middleware/
│   │   └── auth.js              # JWT doğrulama, admin kontrolü (protect)
│   ├── models/
│   │   ├── User.js
│   │   ├── Match.js
│   │   ├── Attendance.js
│   │   ├── Message.js
│   │   ├── Photo.js
│   │   ├── Payment.js
│   │   ├── Notification.js
│   │   ├── Player.js
│   │   └── Team.js
│   ├── routes/
│   │   ├── auth.js              # login, register, register-admin, me
│   │   ├── matches.js           # CRUD, result, status
│   │   ├── attendance.js        # create/update, list by match
│   │   ├── messages.js          # send, list by match
│   │   ├── photos.js            # add, list by match
│   │   ├── payments.js          # create, list by match, update status
│   │   ├── notifications.js     # schedule, list by match
│   │   ├── players.js           # CRUD, stats
│   │   └── teams.js             # CRUD, players add/remove
│   ├── scripts/
│   │   ├── check-db.js          # Collection sayıları
│   │   ├── seed-one-user.js     # İlk admin
│   │   └── seed-regular-user.js # Örnek user
│   ├── server.js                # Express app, route mount, CORS
│   └── package.json
├── frontend/
│   ├── public/
│   │   ├── index.html
│   │   └── field-background.png
│   ├── src/
│   │   ├── components/
│   │   │   ├── Layout.jsx
│   │   │   ├── Header.jsx
│   │   │   ├── MatchForm.jsx
│   │   │   ├── MatchView.jsx
│   │   │   ├── MatchResultForm.jsx
│   │   │   ├── AttendanceForm.jsx
│   │   │   ├── AttendanceList.jsx
│   │   │   ├── FootballField.jsx
│   │   │   ├── PositionSelector.jsx
│   │   │   ├── GoogleMapPicker.jsx
│   │   │   ├── GoogleMapsLink.jsx
│   │   │   ├── GooglePlacesAutocomplete.jsx
│   │   │   ├── MapPicker.jsx
│   │   │   ├── QRCodeGenerator.jsx
│   │   │   ├── Chat.jsx
│   │   │   ├── PhotoGallery.jsx
│   │   │   ├── PaymentTracker.jsx
│   │   │   ├── NotificationScheduler.jsx
│   │   │   ├── WeatherWidget.jsx
│   │   │   └── UserProfile.jsx
│   │   ├── pages/
│   │   │   ├── Login.jsx
│   │   │   ├── Register.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Admin.jsx
│   │   │   ├── Calendar.jsx
│   │   │   └── MatchPage.jsx
│   │   ├── services/
│   │   │   └── api.js           # Axios instance, base URL, token
│   │   ├── App.jsx               # Router, route tanımları
│   │   ├── index.js
│   │   └── index.css
│   └── package.json
├── docker-compose.yml            # MongoDB 7 servisi
├── .gitignore
└── README.md
```

---

## Swagger (API dokümantasyonu)

Backend çalışırken tüm endpoint'leri görmek ve tarayıcıdan denemek için Swagger UI kullanılır:

- **Adres:** http://localhost:5002/api-docs
- **İçerik:** Health, Auth, Matches, Attendance, Messages, Photos, Payments, Notifications, Players, Teams.
- **Try it out:** Her endpoint için "Try it out" ile istek gönderebilirsiniz. Korunan route'lar için önce `/api/auth/login` ile giriş yapıp dönen token'ı sayfanın üstündeki "Authorize" butonuna yapıştırın (Bearer otomatik eklenir).

---

## API Referansı

Tüm API’ler `/api` prefix’i altındadır. Base URL örnek: `http://localhost:5002/api`.

**Kimlik doğrulama:** Korunan route’larda header: `Authorization: Bearer <token>`.

### Health

| Method | Endpoint | Açıklama |
|--------|----------|----------|
| GET | `/api/health` | Sunucu sağlık kontrolü. Yanıt: `{ status: 'OK', message: 'Server is running' }` |

### Auth (`/api/auth`)

| Method | Endpoint | Auth | Açıklama |
|--------|----------|------|----------|
| POST | `/login` | Hayır | Giriş. Body: `{ username, password }`. Döner: `{ token, user }` |
| POST | `/register` | Hayır | Kayıt (rol: user). Body: `{ username, password, name?, surname?, email?, phone? }` |
| POST | `/register-admin` | Hayır | İlk kurulum için admin kaydı. Body: `{ username, password }` |
| GET | `/me` | Evet (Bearer) | Mevcut kullanıcı bilgisi. Header: `Authorization: Bearer <token>` |

### Maçlar (`/api/matches`)

| Method | Endpoint | Auth | Açıklama |
|--------|----------|------|----------|
| GET | `/` | Hayır | Tüm maçları listeler (tarih azalan) |
| GET | `/:matchId` | Hayır | Tek maç detayı |
| POST | `/` | Hayır* | Maç oluştur. Body: `date`, `time`, `location`, `locationCoords: { lat, lng }`, `teamNames?`, `format` (5v5\|7v7\|11v11). *Token varsa createdBy set edilir |
| PUT | `/:matchId/result` | Admin | Sonuç güncelle. Body: `team1Score`, `team2Score`, `scorers?` |
| PUT | `/:matchId/status` | Admin | Durum güncelle. Body: `status` (scheduled\|in_progress\|completed\|cancelled) |

### Katılım (`/api/attendance`)

| Method | Endpoint | Auth | Açıklama |
|--------|----------|------|----------|
| POST | `/` | Hayır | Katılım oluştur/güncelle. Body: `matchId`, `name`, `surname`, `status` (coming\|not_coming), `position?` (GK\|DEF\|MID\|FWD), `team?` (1\|2), `positionOnField?` |
| GET | `/:matchId` | Hayır | Maça göre tüm katılımlar |

### Mesajlar (`/api/messages`)

| Method | Endpoint | Auth | Açıklama |
|--------|----------|------|----------|
| POST | `/` | Hayır | Mesaj gönder. Body: `matchId`, `sender: { name, surname }`, `message` |
| GET | `/match/:matchId` | Hayır | Maça ait mesajlar (son 100) |

### Fotoğraflar (`/api/photos`)

| Method | Endpoint | Auth | Açıklama |
|--------|----------|------|----------|
| POST | `/` | Hayır | Fotoğraf ekle (URL). Body: `matchId`, `url`, `uploadedBy?`, `caption?` |
| GET | `/match/:matchId` | Hayır | Maça ait fotoğraflar |

### Ödemeler (`/api/payments`)

| Method | Endpoint | Auth | Açıklama |
|--------|----------|------|----------|
| POST | `/` | Hayır | Ödeme kaydı. Body: `matchId`, `amount`, `payer: { name, surname }`, `paymentMethod?` |
| GET | `/match/:matchId` | Hayır | Maça ait ödemeler ve toplam ödenen. Yanıt: `{ payments, totalPaid }` |
| PUT | `/:id/status` | Hayır | Ödeme durumu. Body: `status` (paid vb.); paid ise paidAt set edilir |

### Bildirimler (`/api/notifications`)

| Method | Endpoint | Auth | Açıklama |
|--------|----------|------|----------|
| POST | `/schedule` | Hayır | Maç için hatırlatma planla. Body: `matchId`, `reminderHours?` (örn. [24, 1]) |
| GET | `/match/:matchId` | Hayır | Maça ait bildirimler |

### Oyuncular (`/api/players`)

| Method | Endpoint | Auth | Açıklama |
|--------|----------|------|----------|
| GET | `/` | Hayır | Tüm oyuncular |
| GET | `/:id` | Hayır | Tek oyuncu |
| POST | `/` | Hayır | Oyuncu oluştur/güncelle (name+surname ile upsert). Body: `name`, `surname`, `email?`, `phone?`, `preferredPosition?` |
| PUT | `/:id/stats` | Hayır | İstatistik güncelle. Body: `goals?`, `assists?`, `win?`, `loss?` |

### Takımlar (`/api/teams`)

| Method | Endpoint | Auth | Açıklama |
|--------|----------|------|----------|
| GET | `/` | Hayır | Tüm takımlar |
| GET | `/:id` | Hayır | Tek takım |
| POST | `/` | Hayır | Takım oluştur. Body: `name`, `color?`, `playerIds?` |
| PUT | `/:id/players` | Hayır | Oyuncu ekle/çıkar. Body: `playerId`, `action` (add\|remove) |

---

## Frontend Sayfaları ve Rotalar

| Rota | Bileşen | Açıklama |
|------|---------|----------|
| `/` | Dashboard | Ana sayfa (Layout içinde) |
| `/dashboard` | Dashboard | Dashboard’a yönlendirme |
| `/login` | Login | Giriş formu |
| `/register` | Register | Kayıt formu (rol: user) |
| `/admin` | Admin | Admin paneli; maç oluşturma, listeleme |
| `/calendar` | Calendar | Takvim görünümü (Layout içinde) |
| `/profile` | UserProfile | Kullanıcı profili (Layout içinde) |
| `/match/:matchId` | MatchPage | Maç detayı: katılım, saha, sohbet, fotoğraf, ödeme, harita, QR (Layout içinde) |

Layout: Header + outlet; giriş yapmamış kullanıcılar için yönlendirme yapılabilir.

---

## Kullanıcı Rolleri ve Akışlar

### Roller
- **user** — Kayıt olan herkes. Maçları görüntüleyebilir, katılım/mesaj/fotoğraf/ödeme ekleyebilir; admin paneline erişemez.
- **admin** — Maç oluşturur, maç sonucu ve durumunu günceller, bildirim planlar. `protect` middleware ile korunan route’lar sadece admin’e açıktır.

### Örnek akışlar
1. **İlk kurulum:** Docker + backend + frontend + `npm run seed-user` → admin ile giriş → Admin’den maç oluştur.
2. **Yeni kullanıcı:** Kayıt Ol → giriş → Dashboard/Takvim’den maçlara bakma, maç linkine tıklayıp katılım/mesaj/fotoğraf/ödeme.
3. **Maç paylaşımı:** Admin maç oluşturur → Maç sayfasındaki linki veya QR’ı paylaşır → Oyuncular linkten katılım/mevki girer.

---

## Geliştirme ve Build

### Geliştirme
- Backend: `cd backend && npm run dev` (nodemon).
- Frontend: `cd frontend && npm start` (hot reload).
- API adresi frontend’de `REACT_APP_API_URL` veya `api.js` içindeki varsayılanla eşleşmeli (örn. `http://localhost:5002/api`).

### Production build
- Frontend: `cd frontend && npm run build`. Çıktı: `frontend/build/`. Bu klasörü statik sunucu veya backend’ten servis edebilirsiniz.
- Backend: `NODE_ENV=production` ve güçlü `JWT_SECRET`, doğru `MONGODB_URI` kullanın.

---

## Sorun Giderme

- **MongoDB bağlanamıyor:** Docker ile çalışıyorsanız `docker compose up -d` ve port 27017’nin açık olduğundan emin olun. URI’de kullanıcı/şifre ve `authSource=admin` kullanın.
- **CORS hatası:** Backend’te `cors()` kullanılıyor; frontend farklı portta (örn. 3000) ise sorun olmamalı. Production’da frontend domain’ini CORS’a ekleyin.
- **401 / token hatası:** Giriş sonrası token’ın `Authorization: Bearer <token>` ile gönderildiğini kontrol edin; süresi dolmuşsa tekrar giriş yapın.
- **Admin yetkisi yok:** Sadece `role: 'admin'` olan kullanıcılar maç sonucu/durum ve bildirim route’larına erişebilir. İlk admin için `npm run seed-user` veya `POST /api/auth/register-admin` kullanın.
- **Proje yolunda Türkçe karakter:** Bazı ortamlarda proje yolundaki Türkçe karakterler terminal komutlarını etkileyebilir; projeyi İngilizce karakterli bir dizine kopyalayıp deneyebilirsiniz.

---

## Lisans

MIT
