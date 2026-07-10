<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Quizify — Rangkuman &amp; Kuis dari Materi Kuliah</title>
    <meta name="description" content="Ubah materi kuliah jadi rangkuman singkat + soal latihan dalam hitungan detik. Khusus belajar, bukan chat AI bebas. Gratis, tanpa daftar.">
    @vite(['resources/css/app.css', 'resources/js/app.js'])
    <meta name="csrf-token" content="{{ csrf_token() }}">
</head>
<body class="desk min-h-screen flex flex-col">

    <nav class="desk-nav no-print px-4 py-3">
        <div class="max-w-5xl mx-auto flex justify-between items-center gap-3">
            <div class="flex items-center gap-2">
                <span class="inline-flex items-center justify-center w-8 h-8 border-2 border-accent bg-accent text-ink font-display font-extrabold text-sm" aria-hidden="true">Q</span>
                <h1 class="font-display text-2xl font-extrabold tracking-tight text-paper">Quizify.</h1>
            </div>
            <span class="desk-nav-badge">Rangkuman + Kuis</span>
        </div>
    </nav>

    <header class="desk-hero no-print">
        <div class="max-w-5xl mx-auto px-4 py-6 sm:py-8">
            <p class="font-mono-meta text-xs font-medium uppercase tracking-wider text-muted mb-2">AI study tool · buat mahasiswa</p>
            <h2 class="font-display text-2xl sm:text-3xl font-extrabold text-ink leading-tight mb-3">
                Dari materi panjang jadi
                <span class="bg-accent px-1 border-2 border-ink">rangkuman kunci + soal latihan</span>
                dalam hitungan detik.
            </h2>
            <p class="text-sm sm:text-base text-muted max-w-2xl mb-4">
                Bukan chat AI bebas — Quizify fokus untuk satu job: bantu kamu ngebut paham materi kuliah sebelum ujian.
            </p>

            <ol class="grid sm:grid-cols-3 gap-3 mb-4 text-sm">
                <li class="desk-step">
                    <span class="desk-step-num">1</span>
                    <span class="font-semibold text-ink">Paste materi</span>
                    <p class="text-muted mt-1 text-xs sm:text-sm">Modul, slide, atau catatan kuliah.</p>
                </li>
                <li class="desk-step">
                    <span class="desk-step-num">2</span>
                    <span class="font-semibold text-ink">AI rangkum + buat kuis</span>
                    <p class="text-muted mt-1 text-xs sm:text-sm">Poin penting + pilihan ganda siap latihan.</p>
                </li>
                <li class="desk-step">
                    <span class="desk-step-num">3</span>
                    <span class="font-semibold text-ink">Cek jawaban &amp; simpan PDF</span>
                    <p class="text-muted mt-1 text-xs sm:text-sm">Uji diri, print, atau share ke temen.</p>
                </li>
            </ol>

            <div class="flex flex-col sm:flex-row sm:items-start gap-2 sm:gap-4">
                <p id="trustLine" class="trust-box flex-1">
                    <span class="font-semibold text-ink">Privasi:</span>
                    Materi dikirim ke layanan AI hanya untuk membuat rangkuman &amp; kuis.
                    Tidak perlu daftar — kami tidak menyimpan riwayat belajar di akun server.
                </p>
                <details class="sm:max-w-xs text-sm">
                    <summary class="cursor-pointer font-semibold text-ink underline underline-offset-2 select-none">Detail singkat</summary>
                    <p class="mt-2 text-muted leading-relaxed">
                        Tanpa login. Riwayat hasil disimpan di browser perangkat ini saja (bukan cloud / multi-device).
                        Jangan tempel data sangat sensitif (kata sandi, data pribadi orang lain).
                    </p>
                </details>
            </div>
        </div>
    </header>

    <main class="max-w-5xl mx-auto p-4 py-6 sm:py-8 grid md:grid-cols-2 gap-6 flex-1 w-full">
        <div class="desk-panel p-5 sm:p-6 h-fit">
            <h2 class="font-display text-lg font-extrabold mb-1">1. Masukkan Materi Kuliah</h2>
            <p class="text-sm text-muted mb-3">Copy-paste modul/slide, atau unggah PDF berteks. Min. 50 · maks. 10.000 karakter.</p>

            <div id="pdfDropzone" class="desk-dropzone mb-3">
                <input type="file" id="pdfInput" accept="application/pdf,.pdf" class="hidden">
                <p class="text-sm font-semibold text-ink flex items-center justify-center gap-2">
                    <svg class="icon-svg" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12"/><path d="m7 10 5-5 5 5"/><path d="M5 19h14"/></svg>
                    Upload PDF (maks. 5 MB)
                </p>
                <p class="text-xs text-muted mt-1">PDF berteks / dari slide — bukan scan foto murni.</p>
                <button type="button" id="btnPickPdf" class="btn-ghost mt-2">
                    Pilih file PDF
                </button>
                <p id="pdfStatus" class="text-xs text-muted mt-2 hidden" aria-live="polite"></p>
            </div>

            <textarea id="materiInput" rows="12" maxlength="10000" class="desk-textarea" placeholder="Contoh: Kecerdasan Buatan (AI) adalah simulasi proses kecerdasan manusia oleh mesin..."></textarea>
            <div class="flex justify-between items-center mt-1 mb-4">
                <span id="charHint" class="meta-line">Min. 50 karakter untuk generate</span>
                <span id="charCounter" class="meta-line" aria-live="polite">0 / 10.000</span>
            </div>

            <div class="mb-4">
                <label for="matkulInput" class="desk-label">Label matkul <span class="font-normal text-muted">(opsional)</span></label>
                <input type="text" id="matkulInput" maxlength="80" autocomplete="off" placeholder="Contoh: Basis Data / Pemrograman Web" class="desk-input">
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                <div>
                    <span class="desk-label" id="labelJumlahSoal">Jumlah Soal</span>
                    <select id="jumlahSoal" class="sr-only" aria-labelledby="labelJumlahSoal">
                        <option value="5">5 Soal</option>
                        <option value="10" selected>10 Soal</option>
                        <option value="20">20 Soal</option>
                    </select>
                    <div class="chip-row" data-chips-for="jumlahSoal" role="group" aria-labelledby="labelJumlahSoal">
                        <button type="button" class="chip" data-value="5">5</button>
                        <button type="button" class="chip is-selected" data-value="10">10</button>
                        <button type="button" class="chip" data-value="20">20</button>
                    </div>
                </div>
                <div>
                    <span class="desk-label" id="labelTingkatSoal">Tingkat soal</span>
                    <select id="tingkatSoal" class="sr-only" aria-labelledby="labelTingkatSoal">
                        <option value="campuran" selected>Campuran (rekomendasi UTS)</option>
                        <option value="mudah">Mudah</option>
                        <option value="sedang">Sedang</option>
                        <option value="sulit">Sulit</option>
                    </select>
                    <div class="chip-row" data-chips-for="tingkatSoal" role="group" aria-labelledby="labelTingkatSoal">
                        <button type="button" class="chip is-selected" data-value="campuran">Campuran</button>
                        <button type="button" class="chip" data-value="mudah">Mudah</button>
                        <button type="button" class="chip" data-value="sedang">Sedang</button>
                        <button type="button" class="chip" data-value="sulit">Sulit</button>
                    </div>
                </div>
            </div>

            <button type="button" id="generateBtn" class="btn-primary">
                <svg class="icon-svg" viewBox="0 0 24 24" aria-hidden="true"><path d="M13 2 4 14h7l-1 8 9-12h-7l1-8z"/></svg>
                <span id="btnText">Gas. Rangkum + bikin kuis</span>
            </button>
            <p id="errorMsg" class="text-danger text-sm mt-3 hidden font-medium" role="alert"></p>
            <p id="historySaveMsg" class="text-ok text-xs mt-2 hidden font-medium" role="status"></p>
        </div>

        <div class="desk-panel p-5 sm:p-6">
            <h2 class="font-display text-lg font-extrabold mb-4">2. Hasil Belajar</h2>

            <div id="actionButtons" class="hidden flex flex-wrap gap-2 mb-4 pb-4 border-b-2 border-ink no-print">
                <button type="button" id="btnDownloadPdf" class="btn-secondary">
                    <svg class="icon-svg" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12"/><path d="m7 11 5 5 5-5"/><path d="M5 19h14"/></svg>
                    Download PDF
                </button>
                <button type="button" id="btnPrint" class="btn-secondary">
                    <svg class="icon-svg" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9V3h12v6"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><path d="M6 14h12v7H6z"/></svg>
                    Print
                </button>
                <button type="button" id="btnShareWa" class="btn-secondary">
                    <svg class="icon-svg" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12v8h8"/><path d="m20 4-9 9"/><path d="M14 4h6v6"/></svg>
                    Share WhatsApp
                </button>
            </div>

            <div id="loading" class="hidden flex-col items-center justify-center min-h-64 text-muted py-8">
                <div class="w-10 h-10 border-2 border-ink border-t-accent animate-spin mb-4" aria-hidden="true"></div>
                <p id="loadingStage" class="font-mono-meta text-sm font-medium text-ink text-center px-4">Menyiapkan…</p>
                <p class="text-xs text-muted mt-2 text-center">Biasanya 15–60 detik, tergantung panjang materi.</p>
            </div>

            <div id="emptyState" class="text-left">
                <p class="text-sm text-muted mb-4">Belum ada materi diproses. Contoh hasil (dummy):</p>

                <div class="mb-5">
                    <h3 class="section-title text-sm">Contoh rangkuman</h3>
                    <ul class="list-disc pl-5 space-y-1 text-sm text-ink">
                        <li>AI mensimulasikan kecerdasan manusia lewat mesin (belajar, menalar, memutuskan).</li>
                        <li>Machine learning melatih model dari data, bukan hard-code aturan manual saja.</li>
                    </ul>
                </div>

                <div class="border-2 border-ink border-dashed p-4 bg-[#efe9db]">
                    <p class="font-semibold text-sm mb-3 text-ink">Contoh soal</p>
                    <p class="text-sm text-ink mb-2">1. Apa tujuan utama machine learning?</p>
                    <div class="space-y-2 text-sm">
                        <div class="p-2 border-2 border-ink bg-card">A. Menyimpan file di cloud</div>
                        <div class="p-2 border-2 border-ink bg-card">B. Membuat model belajar dari data</div>
                        <div class="p-2 border-2 border-ink bg-card">C. Mengganti sistem operasi</div>
                        <div class="p-2 border-2 border-ink bg-card">D. Mempercepat Wi-Fi kampus</div>
                    </div>
                    <p class="text-xs text-muted mt-3">Setelah generate, kamu bisa klik opsi untuk cek jawaban + penjelasan.</p>
                </div>
            </div>

            <div id="resultContainer" class="hidden">
                <div class="mb-6" id="rangkumanSection">
                    <h3 class="section-title">Rangkuman siap UTS</h3>
                    <div id="rangkumanStructured" class="space-y-4 text-sm text-ink"></div>
                    <ul id="rangkumanList" class="list-disc pl-5 space-y-1 text-sm text-ink hidden"></ul>
                </div>

                <div>
                    <div class="flex justify-between items-center border-b-2 border-ink pb-1 mb-2">
                        <h3 class="font-display font-extrabold text-ink">Uji Pemahaman</h3>
                        <span id="progressCounter" class="meta-line">0/0 terjawab</span>
                    </div>
                    <div id="kuisList" class="space-y-4"></div>
                </div>

                <div id="reviewWrongPanel" class="review-panel hidden">
                    <h3 class="font-display font-extrabold text-ink mb-1 text-sm">Perlu diulang</h3>
                    <p class="text-xs text-ink/80 mb-3">Soal yang kamu jawab kurang tepat — fokusasikan lagi sebelum ujian.</p>
                    <ul id="reviewWrongList" class="space-y-3 text-sm text-ink"></ul>
                </div>
            </div>
        </div>
    </main>

    <section id="historySection" class="no-print max-w-5xl mx-auto px-4 pb-8 w-full">
        <div class="desk-panel p-5">
            <div class="flex flex-wrap items-start justify-between gap-3 mb-2">
                <div>
                    <h2 class="font-display text-lg font-extrabold text-ink">Riwayat di perangkat ini</h2>
                    <p id="historyTrust" class="meta-line mt-1">
                        Tersimpan di browser kamu saja — tidak sinkron ke cloud atau HP lain.
                    </p>
                </div>
                <button type="button" id="btnClearHistory" class="btn-danger-text" disabled>
                    Hapus semua
                </button>
            </div>
            <p id="historyEmpty" class="text-sm text-muted py-4 text-center border-2 border-dashed border-ink/30">
                Belum ada riwayat. Setelah generate sukses, sesi muncul di sini.
            </p>
            <ul id="historyList" class="" hidden></ul>
        </div>
    </section>

    <footer class="no-print border-t-2 border-ink py-4 px-4 text-center text-xs text-muted font-mono-meta">
        Quizify — rangkuman &amp; kuis dari materi kuliah. Gratis, tanpa daftar. Riwayat hanya di perangkat ini.
    </footer>
</body>
</html>
