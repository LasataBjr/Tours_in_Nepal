<?php

namespace App\Services\Payments;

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
     * Determine the configured exchange rate for a currency pair.
     * MVP implementation:
     * USD -> NPR uses the value configured in config/services.php.
     * This method is intentionally isolated so that a live exchange-rate
     * API can replace it later.
     */
    private function getExchangeRate(string $fromCurrency, string $toCurrency): float {
       
        $rates = config('services.currency.rates', []);
        $pair = "{$fromCurrency}_TO_{$toCurrency}";
        $rate = $rates[$pair] ?? null;

        if (!$rate || !is_numeric($rate) || (float) $rate <= 0) {
            throw new InvalidArgumentException(
                "Exchange rate for {$fromCurrency} to {$toCurrency} is not configured."
            );
        }
        return (float) $rate;
    }
}

