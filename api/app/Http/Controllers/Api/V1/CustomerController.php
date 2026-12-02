<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Customer;
use App\Support\PhoneNormalizer;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CustomerController extends Controller
{
    /**
     * Display a listing of the resource.
     *
     * @return \Illuminate\Http\Response
     */
    public function index(Request $request)
    {
        $perPage = (int) $request->input('per_page', 10);
        $search = $request->input('search');

        $query = Customer::query();

        if ($search) {
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('phone', 'like', "%{$search}%");
            });
        }

        $customers = $query->orderBy('created_at', 'desc')->paginate($perPage);

        return response()->json($customers);
    }

    /**
     * Store a newly created resource in storage.
     *
     * @param  \Illuminate\Http\Request  $request
     * @return \Illuminate\Http\Response
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'nullable|string|max:255',
            'phone' => 'required|string|unique:customers,phone',
        ]);

        $customer = Customer::create($validated);

        return response()->json([
            'success' => true,
            'message' => 'Customer created successfully.',
            'data' => $customer,
        ], 201);
    }

    /**
     * Display the specified resource.
     *
     * @param  int  $id
     * @return \Illuminate\Http\Response
     */
    public function show($id)
    {
        $customer = Customer::findOrFail($id);
        return response()->json($customer);
    }

    /**
     * Update the specified resource in storage.
     *
     * @param  \Illuminate\Http\Request  $request
     * @param  int  $id
     * @return \Illuminate\Http\Response
     */
    public function update(Request $request, $id)
    {
        $customer = Customer::findOrFail($id);

        $validated = $request->validate([
            'name' => 'nullable|string|max:255',
            'phone' => 'required|string|unique:customers,phone,' . $id,
        ]);

        $customer->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'Customer updated successfully.',
            'data' => $customer,
        ]);
    }

    /**
     * Remove the specified resource from storage.
     *
     * @param  int  $id
     * @return \Illuminate\Http\Response
     */
    public function destroy($id)
    {
        $customer = Customer::findOrFail($id);
        $customer->delete(); // Soft delete with cascade

        return response()->json([
            'success' => true,
            'message' => 'Customer deleted successfully.',
        ]);
    }

    /**
     * Import phone numbers from a CSV file (first column = phone; optional header row "phone").
     */
    public function import(Request $request): JsonResponse
    {
        $request->validate([
            'file' => 'required|file|mimes:csv,txt|max:5120',
        ]);

        $uploaded = $request->file('file');
        $path = $uploaded ? $uploaded->getRealPath() : false;
        if ($path === false || ! is_readable($path)) {
            return response()->json([
                'success' => false,
                'message' => 'Could not read the uploaded file.',
            ], 422);
        }

        $handle = fopen($path, 'r');
        if ($handle === false) {
            return response()->json([
                'success' => false,
                'message' => 'Could not open the uploaded file.',
            ], 422);
        }

        $created = 0;
        $skippedExisting = 0;
        $skippedInvalid = 0;
        $restored = 0;
        $seenInFile = [];
        $isFirstDataRow = true;

        try {
            while (($row = fgetcsv($handle)) !== false) {
                if (! is_array($row) || (count($row) === 1 && ($row[0] === null || trim((string) $row[0]) === ''))) {
                    continue;
                }

                $cell = isset($row[0]) ? trim((string) $row[0]) : '';
                if ($cell === '') {
                    continue;
                }

                if ($isFirstDataRow && preg_match('/^(phone|mobile|tel|telephone)$/i', $cell)) {
                    $isFirstDataRow = false;

                    continue;
                }
                $isFirstDataRow = false;

                $normalized = PhoneNormalizer::normalize($cell);
                if ($normalized === '+251' || strlen($normalized) < 11) {
                    $skippedInvalid++;

                    continue;
                }

                if (isset($seenInFile[$normalized])) {
                    continue;
                }
                $seenInFile[$normalized] = true;

                $customer = Customer::withTrashed()->where('phone', $normalized)->first();
                if ($customer === null) {
                    Customer::create([
                        'phone' => $normalized,
                        'name' => null,
                    ]);
                    $created++;
                } elseif ($customer->trashed()) {
                    $customer->restore();
                    $restored++;
                } else {
                    $skippedExisting++;
                }
            }
        } finally {
            fclose($handle);
        }

        return response()->json([
            'success' => true,
            'message' => "Import complete: {$created} created, {$restored} restored, {$skippedExisting} already existed, {$skippedInvalid} invalid rows skipped.",
            'data' => [
                'created' => $created,
                'restored' => $restored,
                'skipped_existing' => $skippedExisting,
                'skipped_invalid' => $skippedInvalid,
            ],
        ]);
    }
}

