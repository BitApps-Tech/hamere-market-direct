<?php

namespace App\Support;

class PhoneNormalizer
{
    /**
     * Normalize phone for public/admin consistency: strip spaces, default +251 prefix.
     */
    public static function normalize(string $phone): string
    {
        $phone = preg_replace('/\s+/', '', $phone);
        if (! str_starts_with($phone, '+')) {
            $phone = '+251'.ltrim($phone, '0');
        }

        return $phone;
    }
}
