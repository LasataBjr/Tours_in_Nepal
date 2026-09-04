<?php

namespace App\Services\Payments;

use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use InvalidArgumentException;

class CurrencyConversionService
{
    /**
     * Convert an amount from one currency to another.     *
     * This service currently uses a configured exchange rate.
     * The exchange-rate source can be replaced later with a
     * live bank/API provider without changing the payment controllers.
     *
     * @return array{
     *     amount: float,
     *     from_currency: string,
     *     to_currency: string,
     *     exchange_rate: float
     * }
     */
    public function convert(float $amount, string $fromCurrency, string $toCurrency): array {
        $fromCurrency = strtoupper(trim($fromCurrency));
        $toCurrency = strtoupper(trim($toCurrency));

        if ($amount < 0) {
            throw new InvalidArgumentException(
                'Currency conversion amount cannot be negative.'
            );
        }
        // No conversion required.
        if ($fromCurrency === $toCurrency) {
            return [
                'original_amount' => round($amount, 2),
                'original_currency' => $fromCurrency,
                'converted_amount' => round($amount, 2),
                'converted_currency' => $toCurrency,
                'exchange_rate' => 1.000000,
            ];
        }
        $rate = $this->getExchangeRate($fromCurrency, $toCurrency);
        $convertedAmount = round($amount * $rate, 2);
        return [
            'original_amount' => round($amount, 2),
            'original_currency' => $fromCurrency,
            'converted_amount' => $convertedAmount,
            'converted_currency' => $toCurrency,
            'exchange_rate' => $rate,
        ];
    }

    /**
     * Convert an amount from one currency to another, applying a buffer percentage.
     * This is useful for payment gateways where you want to account for potential
     * fluctuations in exchange rates.
     */

    public function convertForGateway(float $amount, string $from, string $to): array {
        $conversion = $this->convert($amount, $from, $to);

        $bufferPercent = (float) config('services.currency.fx_buffer_percent', 1.0 );
        $bufferMultiplier = 1 + ($bufferPercent / 100);
        $baseRate = $conversion['exchange_rate'];
        $adjustedRate = $baseRate * $bufferMultiplier;

        return [
            'original_amount' => $amount,
            'from_currency' => strtoupper($from),
            'to_currency' => strtoupper($to),
            'rate' => round($adjustedRate, 6),
            'converted' => round($amount * $adjustedRate, 2),
            'base_rate' => round($baseRate, 6),
            'buffer_percent' => $bufferPercent,
        ];
    }

    /**
     * Determine the configured exchange rate for a currency pair.
     * MVP implementation:
     * USD -> NPR uses the value configured in config/services.php.
     * This method is intentionally isolated so that a live exchange-rate
     * API can replace it later.
     */
    // private function getExchangeRate(string $fromCurrency, string $toCurrency): float {
       
    //     $pair = "{$fromCurrency}_TO_{$toCurrency}";
    //     $rate = config("services.currency.rates.{$pair}");        
        
    //     if (!$rate || !is_numeric($rate) || (float) $rate <= 0) {
    //         throw new InvalidArgumentException(
    //             "Exchange rate for {$fromCurrency} to {$toCurrency} is not configured."
    //         );
    //     }
    //     return (float) $rate;
    // }

    /**
     * Fetch exchange rate from ExchangeRate-API, with fallback to config.
     * Only successful live API rates are cached. Fallback rates are never cached.
     */
    private function getExchangeRate(string $fromCurrency, string $toCurrency): float
    {
        $cacheKey = "currency_rate_{$fromCurrency}_{$toCurrency}";
        $ttlSeconds = (int) config('services.currency.cache_ttl_seconds', 86400);

         // Check if a cached rate already exists.
        $cachedRate = Cache::get($cacheKey);

        if ($cachedRate !== null) {
            return (float) $cachedRate;
        }

        // No cached rate → try the live API.
        $liveRate = $this->fetchLiveRate($fromCurrency, $toCurrency);

        if ($liveRate !== null) {
            // Cache ONLY the successful live rate.
            Cache::put($cacheKey, $liveRate, now()->addSeconds($ttlSeconds));
            return $liveRate;
        }

        // API failed → use fallback, but DO NOT cache it.
        return $this->getFallbackRate($fromCurrency, $toCurrency);
    }

    /**
     * Call ExchangeRate-API pair conversion endpoint.
     * Endpoint: GET {base_url}/{api_key}/pair/{from}/{to}
     */
    private function fetchLiveRate(string $fromCurrency, string $toCurrency): ?float
    {
        $apiKey  = config('services.currency.api_key');
        $baseUrl = config('services.currency.base_url');
        $timeout = (int) config('services.currency.timeout', 5);

        if (!$apiKey) {
            Log::warning('Currency API key is missing in configuration. Relying on fallback rates.');
            return null;
        }

        try {
            $url = sprintf('%s/%s/pair/%s/%s', rtrim($baseUrl, '/'), $apiKey, $fromCurrency, $toCurrency);

            $response = Http::timeout($timeout)
                ->acceptJson()
                ->get($url);

            if ($response->successful() && $response->json('result') === 'success') {
                $rate = $response->json('conversion_rate');

                if (is_numeric($rate) && (float) $rate > 0) {
                    return (float) $rate;
                }
            }
            // Log status code and error-type safely (never logging full URL or body to protect API key)
            Log::warning("ExchangeRate-API failed or returned invalid data for {$fromCurrency}->{$toCurrency}", [
                'status' => $response->status(),
                'body'   => $response->json(),
            ]);
        } catch (\Throwable $e) {
            Log::error("HTTP error while calling ExchangeRate-API: " . $e->getMessage());
        }

        return null;
    }

    /**
     * Get fallback exchange rate configured in config/services.php.
     */
    private function getFallbackRate(string $fromCurrency, string $toCurrency): float
    {
        $pair = "{$fromCurrency}_TO_{$toCurrency}";
        $rate = config("services.currency.rates.{$pair}");

        if (!$rate || !is_numeric($rate) || (float) $rate <= 0) {
            throw new InvalidArgumentException(
                "Exchange rate for {$fromCurrency} to {$toCurrency} is not configured and live fetch failed."
            );
        }
        Log::info("Using fallback config exchange rate for {$pair}: {$rate}");

        return (float) $rate;
    }
}

