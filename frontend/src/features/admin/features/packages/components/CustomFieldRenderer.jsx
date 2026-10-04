import RichTextEditor from "../../../../../components/common/RichTextEditor";

export default function CustomFieldRenderer({
    field,
    value,
    onChange,
    error,
}) {
    const fieldId = `custom-field-${field.id}`;

    function handleChange(newValue) {
        onChange(field.key, newValue);
    }

    function renderInput() {
        switch (field.field_type) {
            case "text":
                return (
                    <input
                        id={fieldId}
                        type="text"
                        value={value ?? ""}
                        onChange={(event) =>
                            handleChange(event.target.value)
                        }
                        className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
                    />
                );

            case "textarea":
                return (
                    <textarea
                        id={fieldId}
                        value={value ?? ""}
                        onChange={(event) =>
                            handleChange(event.target.value)
                        }
                        rows={5}
                        className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
                    />
                );

            case "richtext":
                return (
                    <RichTextEditor
                        value={value ?? ""}
                        onChange={(newValue) =>
                            handleChange(newValue)
                        }
                    />
                );

            case "number":
                return (
                    <input
                        id={fieldId}
                        type="number"
                        value={value ?? ""}
                        onChange={(event) =>
                            handleChange(event.target.value)
                        }
                        className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
                    />
                );

            case "boolean":
                return (
                    <label className="flex cursor-pointer items-center gap-3">
                        <input
                            id={fieldId}
                            type="checkbox"
                            checked={
                                value === true ||
                                value === 1 ||
                                value === "1"
                            }
                            onChange={(event) =>
                                handleChange(
                                    event.target.checked
                                )
                            }
                            className="h-4 w-4 rounded border-gray-300"
                        />

                        <span className="text-sm text-gray-700">
                            Yes
                        </span>
                    </label>
                );

            case "select":
                return (
                    <select
                        id={fieldId}
                        value={value ?? ""}
                        onChange={(event) =>
                            handleChange(event.target.value)
                        }
                        className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
                    >
                        <option value="">
                            Select an option
                        </option>

                        {(field.options || []).map(
                            (option, index) => (
                                <option
                                    key={index}
                                    value={option}
                                >
                                    {option}
                                </option>
                            )
                        )}
                    </select>
                );

            case "date":
                return (
                    <input
                        id={fieldId}
                        type="date"
                        value={value ?? ""}
                        onChange={(event) =>
                            handleChange(event.target.value)
                        }
                        className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
                    />
                );

            case "repeater":
                return (
                    <RepeaterField
                        value={value}
                        onChange={handleChange}
                    />
                );

            default:
                return (
                    <div className="rounded-lg border border-yellow-200 bg-yellow-50 p-3 text-sm text-yellow-700">
                        Unsupported field type:{" "}
                        <strong>{field.field_type}</strong>
                    </div>
                );
        }
    }

    return (
        <div>
            <label
                htmlFor={fieldId}
                className="mb-1 block text-sm font-medium text-gray-700"
            >
                {field.name}

                {field.is_required && (
                    <span className="ml-1 text-red-500">
                        *
                    </span>
                )}
            </label>

            {field.description && (
                <p className="mb-2 text-xs text-gray-500">
                    {field.description}
                </p>
            )}

            {renderInput()}

            {error && (
                <p className="mt-1 text-sm text-red-600">
                    {Array.isArray(error)
                        ? error[0]
                        : error}
                </p>
            )}
        </div>
    );
}

function RepeaterField({
    value,
    onChange,
}) {
    const items = Array.isArray(value)
        ? value
        : [""];

    function updateItem(index, newValue) {
        const updatedItems = [...items];

        updatedItems[index] = newValue;

        onChange(updatedItems);
    }

    function addItem() {
        onChange([...items, ""]);
    }

    function removeItem(index) {
        const updatedItems = items.filter(
            (_, itemIndex) => itemIndex !== index
        );

        onChange(
            updatedItems.length > 0
                ? updatedItems
                : [""]
        );
    }

    return (
        <div className="space-y-2">
            {items.map((item, index) => (
                <div
                    key={index}
                    className="flex gap-2"
                >
                    <input
                        type="text"
                        value={item ?? ""}
                        onChange={(event) =>
                            updateItem(
                                index,
                                event.target.value
                            )
                        }
                        placeholder={`Item ${index + 1}`}
                        className="flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
                    />

                    <button
                        type="button"
                        onClick={() =>
                            removeItem(index)
                        }
                        className="rounded-lg border border-red-200 px-3 py-2 text-sm text-red-600 hover:bg-red-50"
                    >
                        Remove
                    </button>
                </div>
            ))}

            <button
                type="button"
                onClick={addItem}
                className="rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
                + Add Item
            </button>
        </div>
    );
}