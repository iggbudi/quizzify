<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Str;

class QuizifyController extends Controller
{
    public function index()
    {
        return view('index');
    }

    public function generate(Request $request)
    {
        $request->validate([
            'materi' => 'required|string|min:50|max:10000'
        ]);

        // T2.5: Strip HTML tags and sanitize
        $materi = strip_tags($request->materi);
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
                    'message' => 'Materi mengandung pola yang tidak diizinkan. Silakan periksa kembali materi Anda.'
                ], 422);
            }
        }

        $prompt = "Kamu adalah asisten dosen. Berdasarkan materi berikut, buatkan ringkasan singkat (3-5 poin) dan 3 soal pilihan ganda. 
        MATERI: \"{$materi}\"
        
        WAJIB balas HANYA dengan format JSON persis seperti ini, tanpa markdown, tanpa teks penjelasan apa pun di luar JSON:
        {
            \"rangkuman\": [\"poin 1\", \"poin 2\"],
            \"kuis\": [
                {
                    \"soal\": \"Pertanyaan?\",
                    \"opsi\": {\"A\": \"...\", \"B\": \"...\", \"C\": \"...\", \"D\": \"...\"},
                    \"jawaban_benar\": \"A\",
                    \"penjelasan\": \"...\"
                }
            ]
        }";

        try {
            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . config('services.groq.api_key'),
                'Content-Type' => 'application/json',
            ])->post('https://api.groq.com/openai/v1/chat/completions', [
                'model' => config('services.groq.model'),
                'messages' => [
                    ['role' => 'user', 'content' => $prompt]
                ],
                'temperature' => 0.2,
            ]);

            $result = $response->json();
            
            if (!isset($result['choices'][0]['message']['content'])) {
                // T2.2: Log detailed error, return generic message
                $groqError = $result['error']['message'] ?? json_encode($result);
                \Log::error('Groq API Error', ['error' => $groqError]);
                return response()->json(['success' => false, 'message' => 'Terjadi kesalahan saat memproses materi. Silakan coba lagi.'], 500);
            }

            $rawContent = $result['choices'][0]['message']['content'];
            $cleanJson = preg_replace('/^```json\s*|\s*```$/i', '', trim($rawContent));
            $content = json_decode($cleanJson, true);

            if (json_last_error() !== JSON_ERROR_NONE) {
                // T2.3: Log detailed error, return generic message
                \Log::error('JSON Parse Error', ['error' => json_last_error_msg()]);
                return response()->json([
                    'success' => false,
                    'message' => 'Terjadi kesalahan saat memproses respons AI. Silakan coba lagi.'
                ], 500);
            }

            return response()->json([
                'success' => true,
                'data' => $content
            ]);

        } catch (\Exception $e) {
            // T2.4: Log detailed error, return generic message
            \Log::error('Groq Connection Failed', ['exception' => $e->getMessage()]);
            return response()->json([
                'success' => false,
                'message' => 'Terjadi kesalahan koneksi. Silakan periksa koneksi internet Anda dan coba lagi.'
            ], 500);
        }
    }
}