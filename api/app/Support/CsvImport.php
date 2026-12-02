<?php

namespace App\Support;

final class CsvImport
{
    /**
     * Read a CSV file into associative rows (first row = headers).
     *
     * @return list<array<string, string>>
     */
    public static function readAssocRows(string $path): array
    {
        $handle = fopen($path, 'r');
        if ($handle === false) {
            return [];
        }

        $rows = [];

        try {
            $headerRow = fgetcsv($handle);
            if (! is_array($headerRow) || $headerRow === [null] || (count($headerRow) === 1 && trim((string) ($headerRow[0] ?? '')) === '')) {
                return [];
            }

            $headers = [];
            foreach ($headerRow as $i => $h) {
                $key = strtolower(trim((string) $h));
                $key = preg_replace('/^\x{FEFF}/u', '', $key);
                $key = str_replace([' ', '-'], '_', $key);
                if ($key === '') {
                    $key = 'column_'.$i;
                }
                $headers[$i] = $key;
            }

            while (($data = fgetcsv($handle)) !== false) {
                if (! is_array($data)) {
                    continue;
                }

                $allEmpty = true;
                foreach ($data as $cell) {
                    if (trim((string) $cell) !== '') {
                        $allEmpty = false;
                        break;
                    }
                }
                if ($allEmpty) {
                    continue;
                }

                $assoc = [];
                foreach ($headers as $i => $key) {
                    $assoc[$key] = isset($data[$i]) ? trim((string) $data[$i]) : '';
                }
                $rows[] = $assoc;
            }
        } finally {
            fclose($handle);
        }

        return $rows;
    }

    /**
     * @param  array<int, string>  $keys
     */
    public static function cell(array $row, array $keys): string
    {
        foreach ($keys as $key) {
            if (array_key_exists($key, $row)) {
                $v = trim((string) $row[$key]);
                if ($v !== '') {
                    return $v;
                }
            }
        }

        return '';
    }

    public static function parseBool(?string $value, bool $default): bool
    {
        if ($value === null || $value === '') {
            return $default;
        }
        $v = strtolower(trim($value));
        if (in_array($v, ['1', 'true', 'yes', 'y', 'on'], true)) {
            return true;
        }
        if (in_array($v, ['0', 'false', 'no', 'n', 'off'], true)) {
            return false;
        }

        return $default;
    }

    public static function parseInt(?string $value, int $default): int
    {
        if ($value === null || $value === '') {
            return $default;
        }
        if (! is_numeric($value)) {
            return $default;
        }

        return (int) $value;
    }
}
