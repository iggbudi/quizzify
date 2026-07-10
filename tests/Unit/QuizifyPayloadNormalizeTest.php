<?php

namespace Tests\Unit;

use App\Http\Controllers\QuizifyController;
use PHPUnit\Framework\Attributes\Test;
use ReflectionMethod;
use Tests\TestCase;

class QuizifyPayloadNormalizeTest extends TestCase
{
    private function normalize(array $content, int $jumlah = 5): ?array
    {
        $controller = new QuizifyController;
        $method = new ReflectionMethod(QuizifyController::class, 'normalizeAiPayload');
        $method->setAccessible(true);

        return $method->invoke($controller, $content, $jumlah);
    }

    #[Test]
    public function it_normalizes_structured_rangkuman(): void
    {
        $out = $this->normalize([
            'rangkuman' => [
                'inti' => ['Konsep A'],
                'istilah' => ['ORM: Object Relational Mapping'],
                'tips_ujian' => ['Jangan lupa normalisasi'],
            ],
            'kuis' => [
                [
                    'soal' => 'Apa itu ORM?',
                    'opsi' => ['A' => 'X', 'B' => 'Y', 'C' => 'Z', 'D' => 'W'],
                    'jawaban_benar' => 'B',
                    'penjelasan' => 'Benar Y',
                    'tingkat' => 'mudah',
                    'topik' => 'Database',
                ],
            ],
        ]);

        $this->assertNotNull($out);
        $this->assertArrayHasKey('rangkuman_struktur', $out);
        $this->assertSame(['Konsep A'], $out['rangkuman_struktur']['inti']);
        $this->assertCount(3, $out['rangkuman']);
        $this->assertSame('mudah', $out['kuis'][0]['tingkat']);
        $this->assertSame('Database', $out['kuis'][0]['topik']);
    }

    #[Test]
    public function it_falls_back_to_flat_rangkuman_array(): void
    {
        $out = $this->normalize([
            'rangkuman' => ['Poin 1', 'Poin 2'],
            'kuis' => [
                [
                    'soal' => 'Q?',
                    'opsi' => ['A' => '1', 'B' => '2', 'C' => '3', 'D' => '4'],
                    'jawaban_benar' => 'A',
                    'penjelasan' => 'ok',
                ],
            ],
        ]);

        $this->assertNotNull($out);
        $this->assertSame(['Poin 1', 'Poin 2'], $out['rangkuman']);
        $this->assertSame(['Poin 1', 'Poin 2'], $out['rangkuman_struktur']['inti']);
        $this->assertSame('sedang', $out['kuis'][0]['tingkat']);
    }

    #[Test]
    public function it_rejects_empty_payload(): void
    {
        $this->assertNull($this->normalize(['rangkuman' => [], 'kuis' => []]));
        $this->assertNull($this->normalize(['foo' => 1]));
    }
}
