<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use InvalidArgumentException;
use RuntimeException;

class AIProviderService
{
    protected string $provider;

    protected ?string $apiKey;

    protected string $baseUrl;

    protected string $model;

    public function __construct()
    {
        $this->provider = strtolower((string) config('services.ai.provider', 'openrouter'));

        $providerConfig = match ($this->provider) {
            'google' => config('services.ai.google', []),
            'groq' => config('services.ai.groq', []),
            'openrouter' => config('services.ai.openrouter', []),
            default => throw new InvalidArgumentException(
                'Unsupported AI_PROVIDER "' . $this->provider . '". Use "google", "groq", or "openrouter".'
            ),
        };

        $this->apiKey = $providerConfig['api_key'] ?? null;
        $this->baseUrl = rtrim((string) ($providerConfig['base_url'] ?? ''), '/');
        $this->model = (string) ($providerConfig['model'] ?? '');
    }

    public function generateText(string $userMessage, float $temperature = 0.2, int $timeoutSeconds = 60): string
    {
        $this->assertConfiguration();

        if ($this->provider === 'google') {
            return $this->generateTextWithGoogle($userMessage, $temperature, $timeoutSeconds);
        }

        $headers = [
            'Authorization' => 'Bearer ' . $this->apiKey,
            'Accept' => 'application/json',
            'Content-Type' => 'application/json',
        ];

        if ($this->provider === 'openrouter') {
            $headers['HTTP-Referer'] = config('app.url');
            $headers['X-Title'] = config('app.name');
        }

        try {
            $response = Http::timeout($timeoutSeconds)
                ->withHeaders($headers)
                ->post($this->baseUrl . '/chat/completions', [
                    'model' => $this->model,
                    'messages' => [
                        ['role' => 'user', 'content' => $userMessage],
                    ],
                    'temperature' => $temperature,
                ]);
        } catch (\Throwable $e) {
            Log::error('AI Provider Network Error', [
                'provider' => $this->provider,
                'base_url' => $this->baseUrl,
                'model' => $this->model,
                'error' => $e->getMessage(),
            ]);

            throw new RuntimeException(
                'Failed to connect to the ' . $this->provider . ' API: ' . $e->getMessage(),
                previous: $e
            );
        }

        if (! $response->successful()) {
            $errorMessage = $response->json('error.message')
                ?? $response->json('message')
                ?? $response->body();

            Log::error('AI Provider Error', [
                'provider' => $this->provider,
                'base_url' => $this->baseUrl,
                'model' => $this->model,
                'status' => $response->status(),
                'error' => $errorMessage,
            ]);

            throw new RuntimeException(
                ucfirst($this->provider) . ' API request failed (' . $response->status() . '): ' . $errorMessage
            );
        }

        $content = trim((string) ($response->json('choices.0.message.content') ?? ''));

        if ($content === '') {
            Log::error('AI Provider Error', [
                'provider' => $this->provider,
                'model' => $this->model,
                'error' => 'Empty AI response content',
            ]);

            throw new RuntimeException('The ' . $this->provider . ' API returned an empty response.');
        }

        return $content;
    }

    protected function generateTextWithGoogle(string $userMessage, float $temperature, int $timeoutSeconds): string
    {
        try {
            $response = Http::timeout($timeoutSeconds)
                ->withHeaders([
                    'x-goog-api-key' => (string) $this->apiKey,
                    'Accept' => 'application/json',
                    'Content-Type' => 'application/json',
                ])
                ->post($this->baseUrl . '/models/' . $this->model . ':generateContent', [
                    'contents' => [
                        [
                            'role' => 'user',
                            'parts' => [
                                ['text' => $userMessage],
                            ],
                        ],
                    ],
                    'generationConfig' => [
                        'temperature' => $temperature,
                    ],
                ]);
        } catch (\Throwable $e) {
            Log::error('AI Provider Network Error', [
                'provider' => $this->provider,
                'error' => $e->getMessage(),
            ]);

            throw new RuntimeException('Failed to connect to the google API: ' . $e->getMessage(), previous: $e);
        }

        if (! $response->successful()) {
            $errorMessage = $response->json('error.message') ?? $response->body();

            Log::error('AI Provider Error', [
                'provider' => $this->provider,
                'status' => $response->status(),
                'error' => $errorMessage,
            ]);

            throw new RuntimeException('Google API request failed (' . $response->status() . '): ' . $errorMessage);
        }

        $parts = $response->json('candidates.0.content.parts', []);
        $content = collect(is_array($parts) ? $parts : [])
            ->pluck('text')
            ->filter(fn ($part) => is_string($part) && trim($part) !== '')
            ->implode("\n\n");

        $content = trim($content);

        if ($content === '') {
            throw new RuntimeException('The google API returned an empty response.');
        }

        return $content;
    }

    protected function assertConfiguration(): void
    {
        if ($this->baseUrl === '') {
            throw new RuntimeException(
                'AI provider "' . $this->provider . '" is missing a base URL.'
            );
        }

        if ($this->model === '') {
            throw new RuntimeException(
                'AI provider "' . $this->provider . '" is missing a model.'
            );
        }

        if (blank($this->apiKey)) {
            $envVar = match ($this->provider) {
                'google' => 'GOOGLE_API_KEY',
                'groq' => 'GROQ_API_KEY',
                default => 'OPENROUTER_API_KEY',
            };

            throw new RuntimeException(
                'AI provider "' . $this->provider . '" is not configured. Set ' . $envVar . ' in .env.'
            );
        }
    }
}