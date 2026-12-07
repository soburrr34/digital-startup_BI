import os
import docx
from docx import Document
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT, WD_ALIGN_VERTICAL
from docx.oxml import OxmlElement, parse_xml
from docx.oxml.ns import nsdecls, qn

def set_cell_background(cell, fill_hex):
    tcPr = cell._tc.get_or_add_tcPr()
    shd = parse_xml(f'<w:shd {nsdecls("w")} w:fill="{fill_hex}"/>')
    tcPr.append(shd)

def set_cell_margins(cell, top=100, bottom=100, left=150, right=150):
    tcPr = cell._tc.get_or_add_tcPr()
    tcMar = parse_xml(f'<w:tcMar {nsdecls("w")}><w:top w:w="{top}" w:type="dxa"/><w:bottom w:w="{bottom}" w:type="dxa"/><w:left w:w="{left}" w:type="dxa"/><w:right w:w="{right}" w:type="dxa"/></w:tcMar>')
    tcPr.append(tcMar)

def add_heading_with_spacing(doc, text, level, space_before=14, space_after=6, color_rgb=(20, 35, 60)):
    heading = doc.add_heading(text, level=level)
    heading.paragraph_format.space_before = Pt(space_before)
    heading.paragraph_format.space_after = Pt(space_after)
    heading.paragraph_format.keep_with_next = True
    for run in heading.runs:
        run.font.name = 'Calibri'
        run.font.color.rgb = RGBColor(*color_rgb)
    return heading

def add_styled_paragraph(doc, text, space_after=6, bold=False, italic=False, color_rgb=(40, 40, 40)):
    p = doc.add_paragraph()
    p.paragraph_format.space_after = Pt(space_after)
    p.paragraph_format.line_spacing = 1.15
    run = p.add_run(text)
    run.bold = bold
    run.italic = italic
    run.font.name = 'Calibri'
    run.font.size = Pt(11)
    run.font.color.rgb = RGBColor(*color_rgb)
    return p

def add_callout_box(doc, text, title="CATATAN DESAIN UI/UX"):
    table = doc.add_table(rows=1, cols=1)
    table.alignment = WD_TABLE_ALIGNMENT.CENTER
    table.autofit = False
    cell = table.cell(0, 0)
    cell.width = Inches(6.5)
    set_cell_background(cell, "F4F6F9")
    set_cell_margins(cell, top=140, bottom=140, left=200, right=200)
    
    # Left border highlight
    tcPr = cell._tc.get_or_add_tcPr()
    borders = parse_xml(f'<w:tcBorders {nsdecls("w")}><w:left w:val="single" w:sz="36" w:space="0" w:color="1A365D"/><w:top w:val="none"/><w:right w:val="none"/><w:bottom w:val="none"/></w:tcBorders>')
    tcPr.append(borders)
    
    p = cell.paragraphs[0]
    p.paragraph_format.space_after = Pt(3)
    r_title = p.add_run(f"📌 {title}\n")
    r_title.bold = True
    r_title.font.name = 'Calibri'
    r_title.font.size = Pt(10.5)
    r_title.font.color.rgb = RGBColor(26, 54, 93)
    
    r_body = p.add_run(text)
    r_body.font.name = 'Calibri'
    r_body.font.size = Pt(10)
    r_body.font.color.rgb = RGBColor(50, 60, 75)
    doc.add_paragraph().paragraph_format.space_after = Pt(4)

def build_word_document(output_path):
    doc = Document()
    
    # Page setup (A4 margins 1 inch)
    for section in doc.sections:
        section.top_margin = Inches(1.0)
        section.bottom_margin = Inches(1.0)
        section.left_margin = Inches(1.0)
        section.right_margin = Inches(1.0)
        
    # --- HEADER COVER ---
    title_p = doc.add_paragraph()
    title_p.paragraph_format.space_before = Pt(20)
    title_p.paragraph_format.space_after = Pt(4)
    run_pre = title_p.add_run("DOKUMEN SPESIFIKASI DESAIN & ALUR PENGGUNA\n")
    run_pre.font.name = 'Calibri'
    run_pre.font.size = Pt(13)
    run_pre.bold = True
    run_pre.font.color.rgb = RGBColor(197, 157, 98) # Gold accent
    
    run_main = title_p.add_run("Alur Penggunaan UI/UX: Nonton Santuyy\n")
    run_main.font.name = 'Calibri'
    run_main.font.size = Pt(24)
    run_main.bold = True
    run_main.font.color.rgb = RGBColor(15, 23, 42) # Deep Dark Slate
    
    run_sub = title_p.add_run("Platform Sinematik Streaming Video & Perpustakaan Unduhan Offline")
    run_sub.font.name = 'Calibri'
    run_sub.font.size = Pt(12)
    run_sub.italic = True
    run_sub.font.color.rgb = RGBColor(100, 116, 139)
    
    # Metadata Meta Table
    meta_table = doc.add_table(rows=4, cols=2)
    meta_table.alignment = WD_TABLE_ALIGNMENT.CENTER
    meta_data = [
        ("Nama Proyek", "Project Nonton Santuyy (Web & Offline App)"),
        ("Peran Perancang", "Lead UI/UX Designer & Product Architect"),
        ("Teknologi Target", "React SPA + IndexedDB + CSS Cinematic Dark + Laravel API"),
        ("Status Dokumen", "Final Release (v1.0) - Siap Implementasi"),
    ]
    for idx, (label, val) in enumerate(meta_data):
        c0 = meta_table.cell(idx, 0)
        c1 = meta_table.cell(idx, 1)
        c0.width = Inches(2.2)
        c1.width = Inches(4.3)
        set_cell_background(c0, "F1F5F9")
        set_cell_background(c1, "FFFFFF")
        set_cell_margins(c0, 60, 60, 100, 100)
        set_cell_margins(c1, 60, 60, 100, 100)
        
        p0 = c0.paragraphs[0]
        r0 = p0.add_run(label)
        r0.bold = True
        r0.font.name = 'Calibri'
        r0.font.size = Pt(9.5)
        r0.font.color.rgb = RGBColor(30, 41, 59)
        
        p1 = c1.paragraphs[0]
        r1 = p1.add_run(val)
        r1.font.name = 'Calibri'
        r1.font.size = Pt(9.5)
        r1.font.color.rgb = RGBColor(51, 65, 85)
        
    doc.add_paragraph().paragraph_format.space_after = Pt(12)
    
    # --- BAB 1: PENDAHULUAN & PRINSIP DESAIN UI ---
    add_heading_with_spacing(doc, "1. Filosofi Desain UI & Fondasi Visual (Design System)", level=1, color_rgb=(15, 23, 42))
    
    add_styled_paragraph(doc, 
        "Aplikasi Nonton Santuyy dirancang dengan pendekatan 'Cinematic First Experience'. "
        "Tujuan utamanya adalah menghadirkan kenyamanan bioskop premium langsung ke genggaman pengguna, "
        "meminimalkan beban kognitif saat memilih konten, serta menyediakan fleksibilitas penuh antara "
        "mode streaming daring (online) dan pemutaran mandiri tanpa kuota (offline)."
    )
    
    add_styled_paragraph(doc, "Palet warna dan elemen identitas visual yang diimplementasikan meliputi:")
    
    color_table = doc.add_table(rows=5, cols=3)
    color_table.alignment = WD_TABLE_ALIGNMENT.CENTER
    color_headers = ["Elemen Warna", "Kode Hex & Karakter", "Fungsi & Penerapan Antarmuka"]
    for i, h in enumerate(color_headers):
        cell = color_table.cell(0, i)
        set_cell_background(cell, "0F172A")
        set_cell_margins(cell, 80, 80, 100, 100)
        p = cell.paragraphs[0]
        r = p.add_run(h)
        r.bold = True
        r.font.name = 'Calibri'
        r.font.color.rgb = RGBColor(255, 255, 255)
        r.font.size = Pt(9.5)
        
    color_rows = [
        ("Deep Cinema Black", "#0a0a0c / #0f172a", "Latar belakang utama untuk mereduksi kelelahan mata dan memunculkan kontras poster film."),
        ("Cinematic Gold", "#dfb76c / #c59d62", "Aksen mewah untuk rating bintang, tombol primer, logo NS, dan highlight elemen terpilih."),
        ("Crimson Alert / Netflix Red", "#e50914 / #dc2626", "Aksen tombol aksi autentikasi, status 'Trending', dan indikator penanda kuantitas watchlist."),
        ("Emerald Offline Green", "#22c55e", "Indikator visual penyimpanan memori offline (IndexedDB), badge status unduhan, dan kesiapan tanpa internet.")
    ]
    for row_idx, data in enumerate(color_rows, start=1):
        bg = "FFFFFF" if row_idx % 2 != 0 else "F8FAFC"
        for col_idx, text in enumerate(data):
            cell = color_table.cell(row_idx, col_idx)
            set_cell_background(cell, bg)
            set_cell_margins(cell, 60, 60, 100, 100)
            p = cell.paragraphs[0]
            r = p.add_run(text)
            r.font.name = 'Calibri'
            r.font.size = Pt(9)
            if col_idx == 0:
                r.bold = True
                
    doc.add_paragraph().paragraph_format.space_after = Pt(10)
    
    add_callout_box(doc, 
        "Prinsip 'Zero-Distraction': Semua navigasi, filter genre, dan tombol aksi dirancang mengambang "
        "dengan transisi halus (smooth cubic-bezier), sehingga fokus utama mata penonton tetap berada pada estetika poster dan cuplikan film.",
        title="PRINSIP UX UTAMA"
    )

    # --- BAB 2: ARSITEKTUR INFORMASI & STRUKTUR HALAMAN ---
    add_heading_with_spacing(doc, "2. Arsitektur Informasi & Struktur Halaman", level=1, color_rgb=(15, 23, 42))
    add_styled_paragraph(doc, 
        "Struktur aplikasi dibagi menjadi 3 layar utama (views) dan 1 modal interaktif terisolasi untuk memastikan navigasi cepat dan efisien:"
    )
    
    struct_table = doc.add_table(rows=5, cols=3)
    struct_table.alignment = WD_TABLE_ALIGNMENT.CENTER
    s_headers = ["Layar / View", "Routing Hash", "Komponen Utama & Tanggung Jawab UI"]
    for i, h in enumerate(s_headers):
        cell = struct_table.cell(0, i)
        set_cell_background(cell, "1E293B")
        set_cell_margins(cell, 80, 80, 100, 100)
        p = cell.paragraphs[0]
        r = p.add_run(h)
        r.bold = True
        r.font.name = 'Calibri'
        r.font.color.rgb = RGBColor(255, 255, 255)
        r.font.size = Pt(9.5)
        
    s_rows = [
        ("Landing / Onboarding", "#login / #landing", "Poster wall background, form login/daftar email + password dengan visibility toggle, tombol Google Auth, footer."),
        ("Katalog & Streaming", "#browse", "Topbar dinamis, Offline Network Banner, Spotlight Hero Trending, Filter Genre Pills, Movie Grid, Tab Unduhan, Tab Watchlist."),
        ("Modal Detail & Player", "Overlay Dialog", "Pemutar video (YouTube / MP4 / Blob Offline), kontrol unduh video & poster, form rating bintang 1-5, daftar ulasan."),
        ("Admin Console", "#admin", "Metrik katalog film, form penambahan film baru (metadata & URL), tabel daftar film dengan aksi hapus cepat.")
    ]
    for row_idx, data in enumerate(s_rows, start=1):
        bg = "FFFFFF" if row_idx % 2 != 0 else "F8FAFC"
        for col_idx, text in enumerate(data):
            cell = struct_table.cell(row_idx, col_idx)
            set_cell_background(cell, bg)
            set_cell_margins(cell, 60, 60, 100, 100)
            p = cell.paragraphs[0]
            r = p.add_run(text)
            r.font.name = 'Calibri'
            r.font.size = Pt(9)
            if col_idx == 0:
                r.bold = True
                
    doc.add_paragraph().paragraph_format.space_after = Pt(12)

    # --- BAB 3: DETAIL ALUR PENGGUNAAN (USER FLOW) ---
    add_heading_with_spacing(doc, "3. Rincian Alur Penggunaan Lengkap (Step-by-Step Flow)", level=1, color_rgb=(15, 23, 42))

    # Flow 1
    add_heading_with_spacing(doc, "3.1. Alur Masuk & Autentikasi Pengguna (Onboarding & Auth Flow)", level=2, color_rgb=(30, 58, 138))
    add_styled_paragraph(doc, 
        "Alur ini dirancang untuk memastikan proses registrasi maupun login berjalan singkat dengan toleransi kesalahan input yang tinggi:"
    )
    p_f1 = doc.add_paragraph()
    p_f1.paragraph_format.left_indent = Inches(0.25)
    p_f1.paragraph_format.line_spacing = 1.2
    f1_steps = [
        "Langkah 1: Pengguna membuka aplikasi dan disajikan Landing Page dengan latar belakang kolase poster miring beranimasi redup.",
        "Langkah 2: Pengguna dapat memilih metode autentikasi yang diinginkan:\n"
        "  a. Email & Password: Mengisi email dan password (tersedia tombol 'Eye' untuk cek ketikan).\n"
        "  b. Registrasi Akun Baru: Menginput nama lengkap, email, password, dan konfirmasi kata sandi.\n"
        "  c. Google Instant Login: Memilih akun Google terverifikasi atau memilih akun demo siap pakai.",
        "Langkah 3: Sistem memverifikasi kredensial ke API backend atau penyimpanan lokal terenkripsi.",
        "Langkah 4: Routing berbasis hak akses (Role-Based Routing):\n"
        "  - Jika akun berstatus Administrator (role: admin) -> diarahkan ke '#admin' (Admin Console).\n"
        "  - Jika akun berstatus Penonton Biasa -> diarahkan ke '#browse' (Katalog Sinematik) disertai notifikasi sambutan personal."
    ]
    for s in f1_steps:
        p_item = doc.add_paragraph(s, style='List Number')
        p_item.paragraph_format.space_after = Pt(3)

    doc.add_paragraph().paragraph_format.space_after = Pt(6)

    # Flow 2
    add_heading_with_spacing(doc, "3.2. Alur Eksplorasi Katalog & Pencarian Pintar (Discovery Flow)", level=2, color_rgb=(30, 58, 138))
    add_styled_paragraph(doc, 
        "Memudahkan penonton menemukan film yang cocok dalam hitungan detik tanpa perlu scrolling berlebihan:"
    )
    f2_steps = [
        "Hero Spotlight: Penonton langsung disambut cuplikan film tren hari ini lengkap dengan rating ★, batasan umur, resolusi 4K, dan sinopsis.",
        "Filter Genre Instan: Baris tombol chip (Semua, Action, Sci-Fi, Crime, Drama, Thriller, dll) dapat diklik untuk menyaring daftar film secara seketika (zero page reload).",
        "Pencarian Real-Time (Live Search): Mengetik judul, genre, atau tahun rilis pada search bar atas langsung menyaring kartu film secara reaktif.",
        "Interaksi Watchlist: Klik tombol '+' pada kartu film langsung menyematkan film ke tab 'Daftar Saya' tanpa mengganggu sesi penjelajahan."
    ]
    for s in f2_steps:
        p_item = doc.add_paragraph(s, style='List Number')
        p_item.paragraph_format.space_after = Pt(3)

    doc.add_paragraph().paragraph_format.space_after = Pt(6)

    # Flow 3
    add_heading_with_spacing(doc, "3.3. Alur Pengalaman Menonton & Interaksi Komunitas (Watch & Community)", level=2, color_rgb=(30, 58, 138))
    add_styled_paragraph(doc, 
        "Ketika pengguna mengklik poster film, antarmuka bertransisi mulus ke Cinematic Modal:"
    )
    f3_steps = [
        "Inisialisasi Pemutar: Modal gelap muncul. Sistem mengecek ketersediaan video di memori lokal (IndexedDB). Jika ada, pemutar langsung memutar file lokal dengan badge 'MODE OFFLINE'. Jika online, video di-stream melalui pemutar YouTube/MP4 responsif.",
        "Penilaian Bintang Komunitas: Pengguna dapat memilih bintang 1 hingga 5. Sistem memberikan umpan balik kata emosional ('Kurang', 'Cukup', 'Bagus', 'Sangat Bagus', 'Luar Biasa!').",
        "Publikasi Ulasan: Penonton menulis ulasan film (hingga 500 karakter). Ulasan ditampilkan di feed publik dengan avatar dan lencana Google Pengguna Terverifikasi.",
        "Kontrol Privasi Ulasan: Pengguna memiliki hak menghapus ulasannya sendiri kapan saja melalui tombol ikon tempat sampah."
    ]
    for s in f3_steps:
        p_item = doc.add_paragraph(s, style='List Number')
        p_item.paragraph_format.space_after = Pt(3)

    doc.add_paragraph().paragraph_format.space_after = Pt(6)

    # Flow 4
    add_heading_with_spacing(doc, "3.4. Alur Perpustakaan Unduhan & Mode Nonton Offline (Offline Engine)", level=2, color_rgb=(30, 58, 138))
    add_styled_paragraph(doc, 
        "Fitur unggulan Nonton Santuyy yang memungkinkan penonton menyimpan video ke dalam browser agar dapat ditonton saat kuota habis atau saat tidak ada sinyal:"
    )
    f4_steps = [
        "Memicu Unduhan: Pengguna menekan tombol 'Unduh Offline' pada kartu film atau di dalam modal video.",
        "Visualisasi Progress: Tombol berubah menampilkan progress bar dinamis (15% Menghubungkan -> 50% Mengunduh -> 85% Menyimpan ke IndexedDB -> 100% Selesai).",
        "Penyimpanan Ganda: File video binary disimpan ke IndexedDB browser dan sekaligus memicu pengunduhan file .mp4 ke folder Download komputer/HP.",
        "Transisi Mode Offline Otomatis: Saat koneksi internet terputus (event offline), muncul 'Offline Banner' di atas layar dengan tombol 1-klik menuju tab 'Unduhan'.",
        "Manajemen Memori: Tab 'Unduhan' menyajikan kartu ringkasan total byte memori yang terpakai serta tombol hapus per film untuk menghemat ruang penyimpanan."
    ]
    for s in f4_steps:
        p_item = doc.add_paragraph(s, style='List Number')
        p_item.paragraph_format.space_after = Pt(3)

    doc.add_paragraph().paragraph_format.space_after = Pt(6)

    # Flow 5
    add_heading_with_spacing(doc, "3.5. Alur Tata Kelola Administrator (Admin Console Flow)", level=2, color_rgb=(30, 58, 138))
    add_styled_paragraph(doc, 
        "Dikhususkan bagi pengguna dengan role 'admin' untuk mengelola konten katalog film secara terpusat:"
    )
    f5_steps = [
        "Verifikasi Akses: Tombol 'Dashboard Admin' hanya dimunculkan jika akun login memiliki atribut role: admin.",
        "Pemantauan Metrik: Admin melihat kartu ringkasan jumlah film yang tayang dan status konektivitas API.",
        "Penambahan Film Baru: Form terintegrasi untuk memasukkan judul film, genre, tahun rilis, durasi, URL gambar poster, URL video, dan deskripsi sinopsis.",
        "Pembaruan Real-Time: Film yang ditambahkan langsung disuntikkan ke state katalog tanpa reload browser.",
        "Penghapusan Katalog: Tindakan penghapusan film dilengkapi konfirmasi peringatan modal demi mencegah kekeliruan hapus data."
    ]
    for s in f5_steps:
        p_item = doc.add_paragraph(s, style='List Number')
        p_item.paragraph_format.space_after = Pt(3)

    doc.add_paragraph().paragraph_format.space_after = Pt(10)

    # --- BAB 4: STATE MANAGEMENT & INTERAKSI MIKRO ---
    add_heading_with_spacing(doc, "4. Manajemen Kondisi Layar (State UX) & Interaksi Mikro", level=1, color_rgb=(15, 23, 42))
    
    state_table = doc.add_table(rows=5, cols=3)
    state_table.alignment = WD_TABLE_ALIGNMENT.CENTER
    st_headers = ["Kondisi (State)", "Tampilan Antarmuka (UI Behavior)", "Solusi & Panduan Pengguna"]
    for i, h in enumerate(st_headers):
        cell = state_table.cell(0, i)
        set_cell_background(cell, "0F172A")
        set_cell_margins(cell, 80, 80, 100, 100)
        p = cell.paragraphs[0]
        r = p.add_run(h)
        r.bold = True
        r.font.name = 'Calibri'
        r.font.color.rgb = RGBColor(255, 255, 255)
        r.font.size = Pt(9.5)
        
    st_rows = [
        ("Katalog Kosong / Filter Nihil", "Menampilkan ilustrasi ikon film redup dengan pesan 'Belum ada film ditemukan'.", "Menyediakan tombol 'Reset Filter' yang langsung mengembalikan query ke kosong dan genre ke 'Semua'."),
        ("Tab Unduhan Kosong", "Ikon hard drive redup dengan pesan bahwa belum ada video yang disimpan offline.", "Menyediakan tombol ajakan bertindak (CTA) 'Jelajahi Katalog Film' agar penonton tidak menemui jalan buntu."),
        ("Koneksi Internet Putus", "Banner peringatan meluncur dari bagian atas: 'Anda sedang dalam Mode Offline'.", "Tombol cepat 'Buka Unduhan' untuk memutar koleksi yang sudah tersimpan di browser tanpa kuota."),
        ("API Backend Offline / Gagal", "Badge penjelas di bawah judul: 'Mode demo lokal · fitur download & ulasan tetap aktif'.", "Aplikasi beralih otomatis ke data fallbackMovies sehingga pengguna tetap dapat menikmati film.")
    ]
    for row_idx, data in enumerate(st_rows, start=1):
        bg = "FFFFFF" if row_idx % 2 != 0 else "F8FAFC"
        for col_idx, text in enumerate(data):
            cell = state_table.cell(row_idx, col_idx)
            set_cell_background(cell, bg)
            set_cell_margins(cell, 60, 60, 100, 100)
            p = cell.paragraphs[0]
            r = p.add_run(text)
            r.font.name = 'Calibri'
            r.font.size = Pt(9)
            if col_idx == 0:
                r.bold = True
                
    doc.add_paragraph().paragraph_format.space_after = Pt(14)

    # --- BAB 5: FITUR TAMBAHAN & REKOMENDASI PENGEMBANGAN ---
    add_heading_with_spacing(doc, "5. Rekomendasi Fitur & Peningkatan UI Mendatang", level=1, color_rgb=(15, 23, 42))
    
    recom_items = [
        ("Fitur Download Foto Poster (Image Downloader):", 
         "Menambahkan tombol khusus untuk mengunduh gambar poster film secara mandiri ke komputer/HP dengan konversi otomatis ke file .jpg, memisahkan opsi unduh video dan unduh gambar poster."),
        ("Indikator 'Lanjutkan Menonton' (Continue Watching):", 
         "Menyimpan posisi detik/menit video terakhir yang ditonton di memori lokal sehingga pengguna dapat melanjutkan film kapan saja dengan sekali klik."),
        ("Mode Cahaya Sinema (Ambient Glow Player):", 
         "Menghasilkan efek pencahayaan dinamis di sekeliling pemutar video yang warnanya menyesuaikan frame video yang sedang diputar untuk efek menonton ala bioskop."),
        ("Sortir Katalog Fleksibel:", 
         "Pilihan urutan katalog berdasarkan: Rating Bintang Tertinggi, Tahun Rilis Terbaru, dan Film Paling Banyak Diulas.")
    ]
    for title, desc in recom_items:
        p = doc.add_paragraph(style='List Bullet')
        p.paragraph_format.space_after = Pt(4)
        p.paragraph_format.line_spacing = 1.15
        r_t = p.add_run(title + " ")
        r_t.bold = True
        r_t.font.name = 'Calibri'
        r_t.font.size = Pt(10.5)
        r_t.font.color.rgb = RGBColor(15, 23, 42)
        r_d = p.add_run(desc)
        r_d.font.name = 'Calibri'
        r_d.font.size = Pt(10)
        r_d.font.color.rgb = RGBColor(51, 65, 85)

    # Footer note
    doc.add_paragraph().paragraph_format.space_after = Pt(20)
    p_foot = doc.add_paragraph()
    p_foot.alignment = WD_ALIGN_PARAGRAPH.CENTER
    r_foot = p_foot.add_run("— Dokumen Spesifikasi UI/UX Nonton Santuyy • Disusun secara profesional —")
    r_foot.font.name = 'Calibri'
    r_foot.font.size = Pt(9)
    r_foot.italic = True
    r_foot.font.color.rgb = RGBColor(148, 163, 184)

    doc.save(output_path)
    print(f"Document successfully created at: {output_path}")

if __name__ == '__main__':
    target = os.path.abspath('Alur_Pengguna_UI_Nonton_Santuyy.docx')
    build_word_document(target)

