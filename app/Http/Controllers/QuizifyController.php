<?php

namespace App\Http\Controllers;

use App\Services\AIProviderService;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class QuizifyController extends Controller
{
    public function index()
    {
        return view('index');
    }

    public function generate(Request $request)
    {
        $validated = $request->validate([
            'materi'       => 'required|string|min:50|max:10000',
            'jumlah_soal'  => 'required|integer|in:5,10,20',
            'tingkat_soal' => 'nullable|string|in:campuran,mudah,sedang,sulit',
        ]);

        $jumlahSoal = (int) $validated['jumlah_soal'];
        $tingkatSoal = $validated['tingkat_soal'] ?? 'campuran';

        // T2.5: Strip HTML tags and sanitize
        $materi = strip_tags($validated['materi']);
        $materi = htmlspecialchars($materi, ENT_QUOTES, 'UTF-8');
        $materi = Str::limit($materi, 10000, '');

        // T2.7: Detect prompt injection patterns
        $injectionPatterns = [
            '/ignore\s+(all\s+)?previous\s+instructions/i',
            '/you\s+are\s+now\s+/i',
            '/system\s*:\s*/i',
            '/forget\s+(everything|all|previous)/i',
            '/new\s+instructions?\s*:/i',
            '/override\s+(instructions|system)/i',
        ];

        foreach ($injectionPatterns as $pattern) {
            if (preg_match($pattern, $materi)) {
                \Log::warning('Potential prompt injection detected', [
                    'pattern' => $pattern,
                    'ip' => $request->ip(),
                ]);
                return response()->json([
                    'success' => false,
                    'message' => 'Materi mengandung pola yang tidak diizinkan. Silakan periksa kembali materi Anda.',
                ], 422);
            }
        }

        $prompt = $this->buildPrompt($materi, $jumlahSoal, $tingkatSoal);

        try {
            $rawContent = app(AIProviderService::class)->generateText($prompt, 0.2, 60);
            $cleanJson = preg_replace('/^```json\s*|\s*```$/i', '', trim($rawContent));
            $content = json_decode($cleanJson, true);

            if (json_last_error() !== JSON_ERROR_NONE || ! is_array($content)) {
                \Log::error('JSON Parse Error', [
                    'error' => json_last_error_msg(),
                    'snippet' => Str::limit($rawContent ?? '', 500),
                ]);
                return response()->json([
                    'success' => false,
                    'message' => 'Terjadi kesalahan saat memproses respons AI. Silakan coba lagi.',
                ], 500);
            }

            $normalized = $this->normalizeAiPayload($content, $jumlahSoal);

            if ($normalized === null) {
                \Log::error('AI payload shape invalid', [
                    'keys' => array_keys($content),
                ]);
                return response()->json([
                    'success' => false,
                    'message' => 'Terjadi kesalahan saat memproses respons AI. Silakan coba lagi.',
                ], 500);
            }

            return response()->json([
                'success' => true,
                'data' => $normalized,
            ]);
        } catch (\Exception $e) {
            \Log::error('AI Connection Failed', ['exception' => $e->getMessage()]);
            return response()->json([
                'success' => false,
                'message' => 'Terjadi kesalahan koneksi. Silakan periksa koneksi internet Anda dan coba lagi.',
            ], 500);
        }
    }

    private function buildPrompt(string $materi, int $jumlahSoal, string $tingkatSoal): string
    {
        $difficultyInstruction = match ($tingkatSoal) {
            'mudah' => 'Semua soal tingkat MUDAH (definisi & recall dasar). Set field "tingkat" tiap soal ke "mudah".',
            'sedang' => 'Semua soal tingkat SEDANG (pemahaman & aplikasi sederhana). Set "tingkat" ke "sedang".',
            'sulit' => 'Semua soal tingkat SULIT (analisis, kasus, jebakan umum UTS). Set "tingkat" ke "sulit".',
            default => 'Campurkan tingkat: ±40% mudah, ±40% sedang, ±20% sulit. Isi field "tingkat" per soal dengan "mudah"|"sedang"|"sulit".',
        };

        return <<<PROMPT
Kamu adalah asisten dosen untuk persiapan UTS mahasiswa Indonesia.
Berdasarkan MATERI berikut, buat rangkuman siap review ujian dan {$jumlahSoal} soal pilihan ganda.

MATERI:
"""
{$materi}
"""

Aturan rangkuman:
- "inti": 3-5 poin konsep wajib dipahami
- "istilah": 2-5 entri singkat "istilah: definisi"
- "tips_ujian": 1-3 tips jebakan / yang sering keluar ujian

Aturan kuis:
- {$difficultyInstruction}
- 4 opsi A-D, satu jawaban benar
- Sertakan "penjelasan" singkat mengapa benar
- Opsional "topik" (label subbab singkat)

WAJIB balas HANYA JSON valid (tanpa markdown, tanpa teks di luar JSON) dengan bentuk:
{
  "rangkuman": {
    "inti": ["..."],
    "istilah": ["istilah: definisi"],
    "tips_ujian": ["..."]
  },
  "kuis": [
    {
      "soal": "Pertanyaan?",
      "opsi": {"A": "...", "B": "...", "C": "...", "D": "..."},
      "jawaban_benar": "A",
      "penjelasan": "...",
      "tingkat": "sedang",
      "topik": "..."
    }
  ]
}
PROMPT;
    }

    /**
     * Normalize AI JSON to a stable shape for the frontend.
     * Supports structured rangkuman + legacy flat string[].
     *
     * @param  array<string, mixed>  $content
     * @return array<string, mixed>|null
     */
    private function normalizeAiPayload(array $content, int $jumlahSoal): ?array
    {
        $struktur = $this->normalizeRangkumanStruktur($content['rangkuman'] ?? null);
        if ($struktur === null) {
            return null;
        }

        $flat = array_values(array_filter(array_merge(
            $struktur['inti'],
            $struktur['istilah'],
            $struktur['tips_ujian'],
        ), fn ($v) => is_string($v) && trim($v) !== ''));

        if (count($flat) === 0) {
            return null;
        }

        $kuisRaw = $content['kuis'] ?? null;
        if (! is_array($kuisRaw) || count($kuisRaw) === 0) {
            return null;
        }

        $kuis = [];
        foreach ($kuisRaw as $item) {
            if (! is_array($item)) {
                continue;
            }
            $normalized = $this->normalizeKuisItem($item);
            if ($normalized !== null) {
                $kuis[] = $normalized;
            }
        }

        if (count($kuis) === 0) {
            return null;
        }

        // Soft cap: do not invent items; keep what model returned (may be < requested)
        return [
            'rangkuman' => $flat,
            'rangkuman_struktur' => $struktur,
            'kuis' => $kuis,
            'meta' => [
                'jumlah_soal_diminta' => $jumlahSoal,
                'jumlah_soal' => count($kuis),
            ],
        ];
    }

    /**
     * @return array{inti: list<string>, istilah: list<string>, tips_ujian: list<string>}|null
     */
    private function normalizeRangkumanStruktur(mixed $rangkuman): ?array
    {
        if (is_array($rangkuman) && array_is_list($rangkuman)) {
            $inti = $this->stringList($rangkuman);
            if (count($inti) === 0) {
                return null;
            }

            return [
                'inti' => $inti,
                'istilah' => [],
                'tips_ujian' => [],
            ];
        }

        if (! is_array($rangkuman)) {
            return null;
        }

        $inti = $this->stringList($rangkuman['inti'] ?? $rangkuman['poin'] ?? $rangkuman['kunci'] ?? []);
        $istilah = $this->stringList($rangkuman['istilah'] ?? $rangkuman['definisi'] ?? []);
        $tips = $this->stringList($rangkuman['tips_ujian'] ?? $rangkuman['tips'] ?? $rangkuman['jebakan'] ?? []);

        if (count($inti) + count($istilah) + count($tips) === 0) {
            return null;
        }

        return [
            'inti' => $inti,
            'istilah' => $istilah,
            'tips_ujian' => $tips,
        ];
    }

    /**
     * @param  array<string, mixed>  $item
     * @return array<string, mixed>|null
     */
    private function normalizeKuisItem(array $item): ?array
    {
        $soal = trim((string) ($item['soal'] ?? ''));
        $opsi = $item['opsi'] ?? null;
        $benar = strtoupper(trim((string) ($item['jawaban_benar'] ?? '')));
        $penjelasan = trim((string) ($item['penjelasan'] ?? ''));

        if ($soal === '' || ! is_array($opsi)) {
            return null;
        }

        $normalizedOpsi = [];
        foreach (['A', 'B', 'C', 'D'] as $key) {
            if (! array_key_exists($key, $opsi) && ! array_key_exists(strtolower($key), $opsi)) {
                // allow partial but need at least 2 options
                continue;
            }
            $val = $opsi[$key] ?? $opsi[strtolower($key)] ?? '';
            $normalizedOpsi[$key] = trim((string) $val);
        }

        if (count($normalizedOpsi) < 2 || $benar === '' || ! isset($normalizedOpsi[$benar])) {
            return null;
        }

        $tingkat = strtolower(trim((string) ($item['tingkat'] ?? 'sedang')));
        if (! in_array($tingkat, ['mudah', 'sedang', 'sulit'], true)) {
            $tingkat = 'sedang';
        }

        $topik = trim((string) ($item['topik'] ?? ''));

        return [
            'soal' => $soal,
            'opsi' => $normalizedOpsi,
            'jawaban_benar' => $benar,
            'penjelasan' => $penjelasan !== '' ? $penjelasan : 'Lihat kembali materi terkait.',
            'tingkat' => $tingkat,
            'topik' => $topik,
        ];
    }

    /**
     * @param  mixed  $value
     * @return list<string>
     */
    private function stringList(mixed $value): array
    {
        if (! is_array($value)) {
            return [];
        }

        $out = [];
        foreach ($value as $item) {
            if (is_string($item) || is_numeric($item)) {
                $t = trim((string) $item);
                if ($t !== '') {
                    $out[] = $t;
                }
            }
        }

        return $out;
    }
}
