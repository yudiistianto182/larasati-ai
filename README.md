# Midwife Circuit Challenge

```bash
npm install
npm run dev
```

Untuk menampilkan tombol TanStack Devtools selama pengembangan, isi `.env.local` dengan `VITE_SHOW_DEVTOOLS=true` lalu mulai ulang server pengembangan.

## Data contoh Mahasiswa dan API Key

Secara bawaan, kedua halaman pengelolaan menggunakan data contoh. Perubahan hanya ada selama halaman terbuka dan akan direset ketika halaman dimuat ulang atau ditinggalkan. Gunakan kata sandi dan nilai key fiktif. Login, daftar peserta lomba, dan layanan AI tetap memakai sumber data aslinya.

Ketika kedua API siap, isi `.env.local` dengan pengaturan berikut lalu mulai ulang server pengembangan. Untuk produksi, terapkan variabel ini saat build.

```dotenv
VITE_MANAGEMENT_DATA_SOURCE=api
```

Sakelar berada di `src/routes/(admin)/dashboard/-components/management-source.ts`. Data contoh dan aksi lokal terpisah di `student-accounts.ts` dan `api-key-accounts.ts` pada halaman masing-masing.

## Liveview publik

Di **Liveview Sirkuit** admin, pilih lomba untuk melihat data dari endpoint lomba, tim, respons, dan detail jawaban. Halaman admin tidak menyediakan kontrol publikasi. Rute publik `/liveview` masih tersedia secara terpisah dan menampilkan lomba yang sudah dipublikasikan.

Server hanya meneruskan ID, nama, status, dan posisi kelompok yang dipublikasikan. Setiap `groupNum` harus berupa bilangan bulat positif dan unik dalam satu lomba. Nilai `pos` adalah 0 untuk perkenalan atau 1 sampai 5 untuk stase. Contoh respons backend yang menyertakan posisi kelompok

```json
{
  "status": true,
  "data": [
    { "id": 7, "name": "Lomba A", "status": "Berlangsung", "groups": [{ "groupNum": 1, "pos": 2 }] }
  ]
}
```

Jika `groups` belum ada atau formatnya keliru, penonton tetap melihat sirkuit tanpa penanda. Jawaban dan detail penilaian tetap di admin. Endpoint integrasi API key hanya menyajikan status tayangan.

## Pengaturan server

| Variabel | Fungsi |
| --- | --- |
| `LARASATI_API_KEYS_PATH` | Path sementara pengelolaan key. Default `/v1/sys_api_key`. |
| `LARASATI_LIVEVIEW_PATH` | Path sementara tayangan dan publikasi. Default `/v1/liveview`. |
| `LARASATI_INTEGRATION_CONTESTS_PATH` | Path sementara akses status untuk integrasi. Default `/v1/integrations/lomba`. |

## Login dan akses API

Browser memanggil `https://larasati.online/api/v1/...` langsung untuk login, profil, logout, dan data lomba. Token akun disimpan di `localStorage` dengan nama `app_auth_token`. Saat membuka halaman lomba, dashboard, atau Live View admin, aplikasi memeriksa token lewat `/v1/auth/profile`. Pengguna versi lama yang hanya memiliki cookie sesi perlu login ulang sekali.

Perubahan akun dan logout berlaku di tab lain pada origin yang sama. JavaScript di origin tersebut dapat membaca token akun. API Larasati bertanggung jawab membatasi akses baca dan tulis per tim.

Fungsi server untuk AI dan pengelolaan khusus memeriksa token Bearer dan izin pengguna melalui API. Kredensial provider AI tetap dibaca di server dari API SysConfig Larasati. Saat mengaktifkan key provider, backend perlu memperbarui konfigurasi terkait, seperti `GEMINI_API_KEY` atau `SIMLI_API_KEY`.

## Kontrak sementara untuk integrasi backend

| Fitur | Permintaan ke base URL API |
| --- | --- |
| Daftar dan buat API key | `GET` dan `POST` pada path API Key. Form mengirim `name`, `kind`, `provider`, dan `secret` sesuai jenis. |
| Ubah dan cabut | `PUT` dan `DELETE` pada path API Key diikuti `/:id`. |
| Aktifkan, nonaktifkan, rotasi | `POST` pada path API Key diikuti `/:id/activate`, `/:id/deactivate`, atau `/:id/rotate`. |
| Status tayangan publik | `GET` pada path Liveview. Respons `data` berupa daftar `{ id, name, status, groups? }`. Status yang ditampilkan adalah `Terjadwal`, `Berlangsung`, atau `Selesai`. |
| Buka atau hentikan tayangan | `PUT` pada path Liveview diikuti `/:contestId` dengan body `{ published: boolean }` dan token admin. |
| Akses status lewat API key aplikasi | `GET` pada path integrasi dengan header `Authorization: Bearer <key>`. Backend memverifikasi key dan mengembalikan data status tayangan. |

Daftar key mengembalikan metadata `id`, `name`, `kind` (`provider` atau `application`), `provider`, `state` (`active`, `inactive`, atau `revoked`), `hint`, dan `expires_at`. Buat atau rotasi key aplikasi mengembalikan nilai lengkap sekali dalam `data.issued_key`. Mutasi lainnya memakai respons Larasati `{ status, data?, message? }` atau HTTP 204.

Admin membuka **/admin/liveview**. Penonton membuka **/liveview** dan melihat nama serta status lomba yang ditayangkan. Path backend di tabel masih sementara dan dapat disesuaikan lewat pengaturan di atas.
