import React from "react";

function createEmptyItinerary(dayNumber) {
    return {
        day_number: dayNumber,
        title: "",
        description: "",
        accommodation: "",
        breakfast_included: false,
        lunch_included: false,
        dinner_included: false,
    };
}

export default function PackageItineraryBuilder({
    itineraries,
    setItineraries,
    errors = {},
}) {
    function getNextDayNumber() {
        if (itineraries.length === 0) {
            return 1;
        }

        const dayNumbers = itineraries
            .map((item) => Number(item.day_number))
            .filter((number) => Number.isInteger(number));

        if (dayNumbers.length === 0) {
            return 1;
        }

        return Math.max(...dayNumbers) + 1;
    }

    function addItineraryDay() {
        const nextDayNumber = getNextDayNumber();

        setItineraries((current) => [
            ...current,
            createEmptyItinerary(nextDayNumber),
        ]);
    }

    function updateItinerary(index, field, value) {
        setItineraries((current) =>
            current.map((itinerary, itineraryIndex) =>
                itineraryIndex === index
                    ? {
                          ...itinerary,
                          [field]: value,
                      }
                    : itinerary
            )
        );
    }

    function removeItinerary(index) {
        setItineraries((current) =>
            current.filter(
                (_, itineraryIndex) =>
                    itineraryIndex !== index
            )
        );
    }

    function moveItinerary(index, direction) {
        setItineraries((current) => {
            const newItems = [...current];

            const targetIndex =
                direction === "up"
                    ? index - 1
                    : index + 1;

            if (
                targetIndex < 0 ||
                targetIndex >= newItems.length
            ) {
                return current;
            }

            [newItems[index], newItems[targetIndex]] = [
                newItems[targetIndex],
                newItems[index],
            ];

            return newItems;
        });
    }

    function renumberItineraries() {
        setItineraries((current) =>
            current.map((itinerary, index) => ({
                ...itinerary,
                day_number: index + 1,
            }))
        );
    }

    return (
        <div className="rounded-2xl border border-slate-200 bg-white shadow-xs">
            {/* Header */}
            <div className="flex flex-col gap-4 border-b border-slate-100 p-6 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h2 className="text-sm font-bold uppercase tracking-wider text-slate-900">
                        Package Itinerary
                    </h2>

                    <p className="mt-1 max-w-2xl text-xs leading-5 text-slate-500">
                        Build the day-by-day itinerary for
                        this package. Each day can include
                        activities, accommodation, and meal
                        information.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={addItineraryDay}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-emerald-500"
                >
                    <span className="text-base leading-none">
                        +
                    </span>

                    Add Day
                </button>
            </div>

            {/* General error */}
            {errors.general && (
                <div className="mx-6 mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
                    {errors.general}
                </div>
            )}

            {/* Empty State */}
            {itineraries.length === 0 ? (
                <div className="p-8">
                    <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 px-6 py-10 text-center">
                        <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-white text-lg shadow-sm ring-1 ring-slate-200">
                            🗓️
                        </div>

                        <h3 className="mt-4 text-sm font-bold text-slate-800">
                            No itinerary days added
                        </h3>

                        <p className="mx-auto mt-1 max-w-md text-xs leading-5 text-slate-500">
                            Start building the package
                            itinerary by adding the first
                            day.
                        </p>

                        <button
                            type="button"
                            onClick={addItineraryDay}
                            className="mt-4 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-700 transition hover:bg-slate-100"
                        >
                            Add Day 1
                        </button>
                    </div>
                </div>
            ) : (
                <div className="space-y-4 p-6">
                    {/* Toolbar */}
                    <div className="flex flex-col gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3 sm:flex-row sm:items-center sm:justify-between">
                        <p className="text-xs text-slate-500">
                            {itineraries.length}{" "}
                            {itineraries.length === 1
                                ? "day"
                                : "days"}{" "}
                            added
                        </p>

                        <button
                            type="button"
                            onClick={renumberItineraries}
                            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-[11px] font-bold text-slate-600 transition hover:bg-slate-100"
                        >
                            Renumber Days
                        </button>
                    </div>

                    {/* Itinerary Cards */}
                    {itineraries.map(
                        (itinerary, index) => (
                            <div
                                key={index}
                                className="rounded-2xl border border-slate-200 bg-slate-50/60 p-5"
                            >
                                {/* Day Header */}
                                <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                                    <div className="flex items-center gap-3">
                                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-xs font-bold text-emerald-700">
                                            {itinerary.day_number ||
                                                index + 1}
                                        </div>

                                        <div>
                                            <h3 className="text-sm font-bold text-slate-800">
                                                Day{" "}
                                                {itinerary.day_number ||
                                                    index + 1}
                                            </h3>

                                            <p className="text-[11px] text-slate-500">
                                                {
                                                    itinerary.title ||
                                                    "Untitled itinerary day"
                                                }
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-1">
                                        <button
                                            type="button"
                                            onClick={() =>
                                                moveItinerary(
                                                    index,
                                                    "up"
                                                )
                                            }
                                            disabled={
                                                index ===
                                                0
                                            }
                                            className="rounded-lg px-2.5 py-2 text-xs font-bold text-slate-500 transition hover:bg-white hover:text-slate-800 disabled:cursor-not-allowed disabled:opacity-30"
                                            title="Move up"
                                        >
                                            ↑
                                        </button>

                                        <button
                                            type="button"
                                            onClick={() =>
                                                moveItinerary(
                                                    index,
                                                    "down"
                                                )
                                            }
                                            disabled={
                                                index ===
                                                itineraries.length -
                                                    1
                                            }
                                            className="rounded-lg px-2.5 py-2 text-xs font-bold text-slate-500 transition hover:bg-white hover:text-slate-800 disabled:cursor-not-allowed disabled:opacity-30"
                                            title="Move down"
                                        >
                                            ↓
                                        </button>

                                        <button
                                            type="button"
                                            onClick={() =>
                                                removeItinerary(
                                                    index
                                                )
                                            }
                                            className="ml-1 rounded-lg px-3 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-50"
                                        >
                                            Remove
                                        </button>
                                    </div>
                                </div>

                                {/* Main Fields */}
                                <div className="space-y-4">
                                    <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
                                        {/* Day Number */}
                                        <div>
                                            <label className="mb-1.5 block text-xs font-bold text-slate-700">
                                                Day Number
                                            </label>

                                            <input
                                                type="number"
                                                min="1"
                                                value={
                                                    itinerary.day_number
                                                }
                                                onChange={(
                                                    event
                                                ) =>
                                                    updateItinerary(
                                                        index,
                                                        "day_number",
                                                        event
                                                            .target
                                                            .value
                                                    )
                                                }
                                                className={`w-full rounded-xl border bg-white px-3 py-2.5 text-xs text-slate-800 outline-none transition focus:ring-2 ${
                                                    errors[
                                                        `itinerary_${index}_day_number`
                                                    ]
                                                        ? "border-red-300 focus:border-red-400 focus:ring-red-100"
                                                        : "border-slate-300 focus:border-emerald-500 focus:ring-emerald-100"
                                                }`}
                                            />

                                            {errors[
                                                `itinerary_${index}_day_number`
                                            ] && (
                                                <p className="mt-1 text-[11px] font-medium text-red-600">
                                                    {
                                                        errors[
                                                            `itinerary_${index}_day_number`
                                                        ]
                                                    }
                                                </p>
                                            )}
                                        </div>

                                        {/* Title */}
                                        <div className="md:col-span-3">
                                            <label className="mb-1.5 block text-xs font-bold text-slate-700">
                                                Day Title
                                            </label>

                                            <input
                                                type="text"
                                                value={
                                                    itinerary.title
                                                }
                                                onChange={(
                                                    event
                                                ) =>
                                                    updateItinerary(
                                                        index,
                                                        "title",
                                                        event
                                                            .target
                                                            .value
                                                    )
                                                }
                                                placeholder="Arrival in Kathmandu"
                                                className={`w-full rounded-xl border bg-white px-3 py-2.5 text-xs text-slate-800 outline-none transition focus:ring-2 ${
                                                    errors[
                                                        `itinerary_${index}_title`
                                                    ]
                                                        ? "border-red-300 focus:border-red-400 focus:ring-red-100"
                                                        : "border-slate-300 focus:border-emerald-500 focus:ring-emerald-100"
                                                }`}
                                            />

                                            {errors[
                                                `itinerary_${index}_title`
                                            ] && (
                                                <p className="mt-1 text-[11px] font-medium text-red-600">
                                                    {
                                                        errors[
                                                            `itinerary_${index}_title`
                                                        ]
                                                    }
                                                </p>
                                            )}
                                        </div>
                                    </div>

                                    {/* Description */}
                                    <div>
                                        <label className="mb-1.5 block text-xs font-bold text-slate-700">
                                            Description
                                        </label>

                                        <textarea
                                            rows="4"
                                            value={
                                                itinerary.description
                                            }
                                            onChange={(
                                                event
                                            ) =>
                                                updateItinerary(
                                                    index,
                                                    "description",
                                                    event
                                                        .target
                                                        .value
                                                )
                                            }
                                            placeholder="Describe the activities, route, highlights, travel time, and important information for this day..."
                                            className="w-full resize-y rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-xs leading-5 text-slate-800 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                                        />
                                    </div>

                                    {/* Accommodation */}
                                    <div>
                                        <label className="mb-1.5 block text-xs font-bold text-slate-700">
                                            Accommodation
                                        </label>

                                        <input
                                            type="text"
                                            value={
                                                itinerary.accommodation
                                            }
                                            onChange={(
                                                event
                                            ) =>
                                                updateItinerary(
                                                    index,
                                                    "accommodation",
                                                    event
                                                        .target
                                                        .value
                                                )
                                            }
                                            placeholder="Hotel / Lodge / Guesthouse"
                                            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-xs text-slate-800 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                                        />
                                    </div>

                                    {/* Meals */}
                                    <div>
                                        <label className="mb-2 block text-xs font-bold text-slate-700">
                                            Meals Included
                                        </label>

                                        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                                            {/* Breakfast */}
                                            <label
                                                className={`flex cursor-pointer items-center gap-3 rounded-xl border bg-white px-4 py-3 transition ${
                                                    itinerary.breakfast_included
                                                        ? "border-emerald-300 bg-emerald-50"
                                                        : "border-slate-200 hover:border-slate-300"
                                                }`}
                                            >
                                                <input
                                                    type="checkbox"
                                                    checked={
                                                        itinerary.breakfast_included
                                                    }
                                                    onChange={(
                                                        event
                                                    ) =>
                                                        updateItinerary(
                                                            index,
                                                            "breakfast_included",
                                                            event
                                                                .target
                                                                .checked
                                                        )
                                                    }
                                                    className="h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                                                />

                                                <div>
                                                    <span className="block text-xs font-bold text-slate-700">
                                                        Breakfast
                                                    </span>

                                                    <span className="block text-[10px] text-slate-400">
                                                        Morning
                                                        meal
                                                    </span>
                                                </div>
                                            </label>

                                            {/* Lunch */}
                                            <label
                                                className={`flex cursor-pointer items-center gap-3 rounded-xl border bg-white px-4 py-3 transition ${
                                                    itinerary.lunch_included
                                                        ? "border-emerald-300 bg-emerald-50"
                                                        : "border-slate-200 hover:border-slate-300"
                                                }`}
                                            >
                                                <input
                                                    type="checkbox"
                                                    checked={
                                                        itinerary.lunch_included
                                                    }
                                                    onChange={(
                                                        event
                                                    ) =>
                                                        updateItinerary(
                                                            index,
                                                            "lunch_included",
                                                            event
                                                                .target
                                                                .checked
                                                        )
                                                    }
                                                    className="h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                                                />

                                                <div>
                                                    <span className="block text-xs font-bold text-slate-700">
                                                        Lunch
                                                    </span>

                                                    <span className="block text-[10px] text-slate-400">
                                                        Midday
                                                        meal
                                                    </span>
                                                </div>
                                            </label>

                                            {/* Dinner */}
                                            <label
                                                className={`flex cursor-pointer items-center gap-3 rounded-xl border bg-white px-4 py-3 transition ${
                                                    itinerary.dinner_included
                                                        ? "border-emerald-300 bg-emerald-50"
                                                        : "border-slate-200 hover:border-slate-300"
                                                }`}
                                            >
                                                <input
                                                    type="checkbox"
                                                    checked={
                                                        itinerary.dinner_included
                                                    }
                                                    onChange={(
                                                        event
                                                    ) =>
                                                        updateItinerary(
                                                            index,
                                                            "dinner_included",
                                                            event
                                                                .target
                                                                .checked
                                                        )
                                                    }
                                                    className="h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                                                />

                                                <div>
                                                    <span className="block text-xs font-bold text-slate-700">
                                                        Dinner
                                                    </span>

                                                    <span className="block text-[10px] text-slate-400">
                                                        Evening
                                                        meal
                                                    </span>
                                                </div>
                                            </label>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )
                    )}

                    {/* Bottom Action */}
                    <button
                        type="button"
                        onClick={addItineraryDay}
                        className="w-full rounded-xl border border-dashed border-slate-300 bg-white px-4 py-3 text-xs font-bold text-slate-600 transition hover:border-emerald-400 hover:bg-emerald-50 hover:text-emerald-700"
                    >
                        + Add Another Day
                    </button>
                </div>
            )}
        </div>
    );
}