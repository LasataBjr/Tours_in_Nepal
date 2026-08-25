<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Models\CustomFieldDefinition;
use App\Models\CustomFieldValue;
use App\Models\Package;
use App\Models\Destination;
use App\Models\Page;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\ValidationException;
use Illuminate\Support\Str;

class CustomFieldController extends Controller
{
    /**
     * Display all custom field definitions.
     *
     * GET /api/v1/admin/custom-fields
     */
    public function index(Request $request): JsonResponse
    {
        $query = CustomFieldDefinition::query();

        // Search by name, key, or entity type.
        if ($request->filled('search')) {
            $search = $request->query('search');

            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('key', 'like', "%{$search}%")
                    ->orWhere('entity_type', 'like', "%{$search}%");
            });
        }

        // Filter by entity.
        if ($request->filled('entity_type')) {
            $query->where(
                'entity_type',
                $request->query('entity_type')
            );
        }

        // Filter active/inactive fields.
        if ($request->has('is_active')) {
            $isActive = filter_var(
                $request->query('is_active'),
                FILTER_VALIDATE_BOOLEAN,
                FILTER_NULL_ON_FAILURE
            );

            if ($isActive !== null) {
                $query->where('is_active', $isActive);
            }
        }

        $definitions = $query
            ->orderBy('entity_type')
            ->orderBy('sort_order')
            ->orderBy('name')
            ->get();

        return response()->json([
            'success' => true,
            'data' => $definitions,
        ]);
    }

    /**
     * Display a single custom field definition.
     *
     * GET /api/v1/admin/custom-fields/{id}
     */
    public function show(int $id): JsonResponse
    {
        $definition = CustomFieldDefinition::withCount('values')
            ->find($id);

        if (!$definition) {
            return response()->json([
                'success' => false,
                'message' => 'Custom field definition not found.',
            ], 404);
        }

        return response()->json([
            'success' => true,
            'data' => $definition,
        ]);
    }

    /**
     * Create a new custom field definition.
     *
     * POST /api/v1/admin/custom-fields
     *
     * Super Admin only.
     */
    public function store(Request $request): JsonResponse
    {
        if ($request->user()->role !== 'super_admin') {
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized action. Only Super Admins can create custom field definitions.',
            ], 403);
        }

        $data = $request->all();

        // Normalize key before uniqueness validation.
        if (isset($data['key'])) {
            $data['key'] = Str::slug($data['key'], '_');
        }

        $validator = Validator::make($data, [
            'name' => 'required|string|max:255',

            'key' => [
                'required',
                'string',
                'max:100',
                'regex:/^[a-z][a-z0-9_]*$/',
                'unique:custom_field_definitions,key',
            ],

            'entity_type' => [
                'required',
                'string',
                'in:package,destination,page',
            ],

            'field_type' => [
                'required',
                'string',
                'in:text,textarea,number,boolean,select,date',
            ],

            'description' => 'nullable|string|max:1000',

            'options' => 'nullable|array',

            'is_required' => 'sometimes|boolean',

            'is_active' => 'sometimes|boolean',

            'sort_order' => 'sometimes|integer|min:0',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Custom field definition validation failed.',
                'errors' => $validator->errors(),
            ], 422);
        }

        $validated = $validator->validated();

        // Only select fields should contain options.
        if (
            $validated['field_type'] === 'select' &&
            empty($validated['options'])
        ) {
            return response()->json([
                'success' => false,
                'message' => 'Select fields must contain at least one option.',
                'errors' => [
                    'options' => [
                        'The options field is required for select fields.',
                    ],
                ],
            ], 422);
        }

        // Remove options for field types that don't use them.
        if ($validated['field_type'] !== 'select') {
            $validated['options'] = null;
        }

        $validated['is_required'] = $validated['is_required'] ?? false;
        $validated['is_active'] = $validated['is_active'] ?? true;
        $validated['sort_order'] = $validated['sort_order'] ?? 0;

        $definition = CustomFieldDefinition::create($validated);

        return response()->json([
            'success' => true,
            'message' => 'Custom field definition created successfully.',
            'data' => $definition,
        ], 201);
    }

    /**
     * Update an existing custom field definition.
     *
     * PUT/PATCH /api/v1/admin/custom-fields/{id}
     *
     * Super Admin only.
     */
    public function update(Request $request, int $id): JsonResponse
    {
        if ($request->user()->role !== 'super_admin') {
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized action. Only Super Admins can update custom field definitions.',
            ], 403);
        }

        $definition = CustomFieldDefinition::find($id);

        if (!$definition) {
            return response()->json([
                'success' => false,
                'message' => 'Custom field definition not found.',
            ], 404);
        }

        $data = $request->all();

        if (isset($data['key'])) {
            $data['key'] = Str::slug($data['key'], '_');
        }

        $validator = Validator::make($data, [
            'name' => 'required|string|max:255',

            'key' => [
                'required',
                'string',
                'max:100',
                'regex:/^[a-z][a-z0-9_]*$/',
                'unique:custom_field_definitions,key,' . $definition->id,
            ],

            'entity_type' => [
                'required',
                'string',
                'in:package,destination,page',
            ],

            'field_type' => [
                'required',
                'string',
                'in:text,textarea,number,boolean,select,date',
            ],

            'description' => 'nullable|string|max:1000',

            'options' => 'nullable|array',

            'is_required' => 'sometimes|boolean',

            'is_active' => 'sometimes|boolean',

            'sort_order' => 'sometimes|integer|min:0',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Custom field update validation failed.',
                'errors' => $validator->errors(),
            ], 422);
        }

        $validated = $validator->validated();

        if (
            $validated['field_type'] === 'select' &&
            empty($validated['options'])
        ) {
            return response()->json([
                'success' => false,
                'message' => 'Select fields must contain at least one option.',
                'errors' => [
                    'options' => [
                        'The options field is required for select fields.',
                    ],
                ],
            ], 422);
        }

        if ($validated['field_type'] !== 'select') {
            $validated['options'] = null;
        }

        $definition->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'Custom field definition updated successfully.',
            'data' => $definition->fresh(),
        ]);
    }

    /**
     * Synchronize custom field values against a package,
     * destination, or page.
     *
     * POST /api/v1/admin/custom-fields/sync-values
     */
    public function syncValues(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'entity_type' => [
                'required',
                'string',
                'in:package,destination,page',
            ],

            'entity_id' => [
                'required',
                'integer',
                'min:1',
            ],

            'fields' => [
                'required',
                'array',
            ],
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Custom field value synchronization validation failed.',
                'errors' => $validator->errors(),
            ], 422);
        }

        $entityType = $request->input('entity_type');
        $entityId = $request->input('entity_id');
        $fieldsPayload = $request->input('fields');

        /*
        |--------------------------------------------------------------------------
        | Resolve target model
        |--------------------------------------------------------------------------
        */

        $modelMapping = [
            'package' => Package::class,
            'destination' => Destination::class,
            'page' => Page::class,
        ];

        $targetModel = $modelMapping[$entityType];

        $targetRecord = $targetModel::find($entityId);

        if (!$targetRecord) {
            return response()->json([
                'success' => false,
                'message' => "Target {$entityType} with ID {$entityId} was not found.",
            ], 404);
        }

        /*
        |--------------------------------------------------------------------------
        | Synchronize values transactionally
        |--------------------------------------------------------------------------
        */

        return DB::transaction(function () use (
            $fieldsPayload,
            $targetRecord,
            $entityType
        ) {
            $updatedValuesCount = 0;

            foreach ($fieldsPayload as $key => $rawValue) {

                $definition = CustomFieldDefinition::query()
                    ->where('key', $key)
                    ->where('entity_type', $entityType)
                    ->where('is_active', true)
                    ->first();

                /*
                |--------------------------------------------------------------------------
                | Unknown field
                |--------------------------------------------------------------------------
                */

                if (!$definition) {
                    throw ValidationException::withMessages([
                        "fields.{$key}" => [
                            "The custom field '{$key}' does not exist or is inactive for {$entityType}.",
                        ],
                    ]);
                }

                /*
                |--------------------------------------------------------------------------
                | Required field
                |--------------------------------------------------------------------------
                */

                if (
                    $definition->is_required &&
                    ($rawValue === null || $rawValue === '')
                ) {
                    throw ValidationException::withMessages([
                        "fields.{$key}" => [
                            "The {$key} field is required.",
                        ],
                    ]);
                }

                /*
                |--------------------------------------------------------------------------
                | Number validation
                |--------------------------------------------------------------------------
                */

                if (
                    $definition->field_type === 'number' &&
                    $rawValue !== null &&
                    !is_numeric($rawValue)
                ) {
                    throw ValidationException::withMessages([
                        "fields.{$key}" => [
                            "The {$key} field must contain a numeric value.",
                        ],
                    ]);
                }

                /*
                |--------------------------------------------------------------------------
                | Boolean validation
                |--------------------------------------------------------------------------
                */

                if (
                    $definition->field_type === 'boolean' &&
                    !in_array(
                        $rawValue,
                        [true, false, 0, 1, '0', '1'],
                        true
                    )
                ) {
                    throw ValidationException::withMessages([
                        "fields.{$key}" => [
                            "The {$key} field must contain a boolean value.",
                        ],
                    ]);
                }

                /*
                |--------------------------------------------------------------------------
                | Date validation
                |--------------------------------------------------------------------------
                */

                if (
                    $definition->field_type === 'date' &&
                    $rawValue !== null &&
                    !preg_match('/^\d{4}-\d{2}-\d{2}$/', (string) $rawValue)
                ) {
                    throw ValidationException::withMessages([
                        "fields.{$key}" => [
                            "The {$key} field must be a valid date in YYYY-MM-DD format.",
                        ],
                    ]);
                }

                /*
                |--------------------------------------------------------------------------
                | Select validation
                |--------------------------------------------------------------------------
                */

                if (
                    $definition->field_type === 'select' &&
                    $rawValue !== null &&
                    !in_array(
                        $rawValue,
                        $definition->options ?? [],
                        true
                    )
                ) {
                    throw ValidationException::withMessages([
                        "fields.{$key}" => [
                            "The selected value for {$key} is invalid.",
                        ],
                    ]);
                }

                /*
                |--------------------------------------------------------------------------
                | Normalize value for database
                |--------------------------------------------------------------------------
                */

                if (is_bool($rawValue)) {
                    $valueToSave = $rawValue ? '1' : '0';
                } elseif (is_array($rawValue)) {
                    $valueToSave = json_encode($rawValue);
                } elseif (is_null($rawValue)) {
                    $valueToSave = '';
                } else {
                    $valueToSave = (string) $rawValue;
                }

                /*
                |--------------------------------------------------------------------------
                | Create or update value
                |--------------------------------------------------------------------------
                */

                $targetRecord->customFieldValues()->updateOrCreate(
                    [
                        'custom_field_definition_id' => $definition->id,
                    ],
                    [
                        'value' => $valueToSave,
                    ]
                );

                $updatedValuesCount++;
            }

            return response()->json([
                'success' => true,
                'message' => "Successfully synchronized {$updatedValuesCount} custom field value(s).",
                'data' => $targetRecord->load(
                    'customFieldValues.definition'
                ),
            ]);
        });
    }

    /**
     * Delete a custom field definition.
     *
     * DELETE /api/v1/admin/custom-fields/{id}
     *
     * Super Admin only.
     */
    public function destroy(Request $request, int $id): JsonResponse
    {
        if ($request->user()->role !== 'super_admin') {
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized action. Only Super Admins can delete custom field definitions.',
            ], 403);
        }

        $definition = CustomFieldDefinition::find($id);

        if (!$definition) {
            return response()->json([
                'success' => false,
                'message' => 'Custom field definition not found.',
            ], 404);
        }

        return DB::transaction(function () use ($definition) {

            $definitionKey = $definition->key;

            /*
            |--------------------------------------------------------------------------
            | Delete related values
            |--------------------------------------------------------------------------
            |
            | The migration also has cascadeOnDelete(), but deleting explicitly
            | makes the controller's business operation obvious.
            |
            */

            CustomFieldValue::where(
                'custom_field_definition_id',
                $definition->id
            )->delete();

            $definition->delete();

            Log::warning(
                "Super Admin deleted Custom Field Definition [{$definitionKey}] and its associated values."
            );

            return response()->json([
                'success' => true,
                'message' => 'Custom field definition and all associated values deleted successfully.',
            ]);
        });
    }
}