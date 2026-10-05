import React from "react";

const STATUS_OPTIONS = [
    {
        value: "scheduled",
        label: "Scheduled",
        description: "Departure is planned and available.",
    },
    {
        value: "confirmed",
        label: "Confirmed",
        description: "Departure has been confirmed.",
    },
    {
        value: "completed",
        label: "Completed",
        description: "Departure has already taken place.",
    },
    {
        value: "cancelled",
        label: "Cancelled",
        description: "Departure is no longer operating.",
    },
];

function getTodayDate() {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

export default function PackageDepartureBuilder({
    departures,
    setDepartures,
    errors = {},
}) {
    function addDeparture() {
        setDepartures((current) => [
            ...current,
            {
                start_date: "",
                end_date: "",
                max_travellers: "15",
                status: "scheduled",
            },
        ]);
    }

    function updateDeparture(index, field, value) {
        setDepartures((current) =>
            current.map((departure, departureIndex) =>
                departureIndex === index
                    ? {
                          ...departure,
                          [field]: value,
                      }
                    : departure
            )
        );
    }

    function removeDeparture(index) {
        setDepartures((current) =>
            current.filter(
                (_, departureIndex) => departureIndex !== index
            )
        );
    }

    function formatDatePreview(date) {
        if (!date) {
            return "Not selected";
        }

        const parsedDate = new Date(`${date}T00:00:00`);

        if (Number.isNaN(parsedDate.getTime())) {
            return date;
        }

        return parsedDate.toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
        });
    }

    return (
        <div className="rounded-2xl border border-slate-200 bg-white shadow-xs">
            {/* Header */}
            <div className="flex flex-col gap-4 border-b border-slate-100 p-6 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h2 className="text-sm font-bold uppercase tracking-wider text-slate-900">
                        Package Departures
                    </h2>

                    <p className="mt-1 max-w-2xl text-xs leading-5 text-slate-500">
                        Schedule fixed departure dates for this tour.
                        Each departure can have its own traveller capacity
                        and booking status.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={addDeparture}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-emerald-500"
                >
                    <span className="text-base leading-none">+</span>
                    Add Departure
                </button>
            </div>

            {/* General error */}
            {errors.general && (
                <div className="mx-6 mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
                    {errors.general}
                </div>
            )}

            {/* Empty state */}
            {departures.length === 0 ? (
                <div className="p-8">
                    <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 px-6 py-10 text-center">
                        <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-white text-lg shadow-sm ring-1 ring-slate-200">
                            📅
                        </div>

                        <h3 className="mt-4 text-sm font-bold text-slate-800">
                            No departures scheduled
                        </h3>

                        <p className="mx-auto mt-1 max-w-md text-xs leading-5 text-slate-500">
                            Add fixed departure dates if customers should be
                            able to choose from scheduled group departures.
                        </p>

                        <button
                            type="button"
                            onClick={addDeparture}
                            className="mt-4 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-700 transition hover:bg-slate-100"
                        >
                            Add First Departure
                        </button>
                    </div>
                </div>
            ) : (
                <div className="space-y-4 p-6">
                    {departures.map((departure, index) => {
                        const startDate = departure.start_date;
                        const endDate = departure.end_date;

                        return (
                            <div
                                key={index}
                                className="rounded-2xl border border-slate-200 bg-slate-50/60 p-5"
                            >
                                {/* Departure heading */}
                                <div className="mb-5 flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-100 text-xs font-bold text-emerald-700">
                                            {index + 1}
                                        </div>

                                        <div>
                                            <h3 className="text-sm font-bold text-slate-800">
                                                Departure #{index + 1}
                                            </h3>

                                            <p className="text-[11px] text-slate-500">
                                                {startDate
                                                    ? `${formatDatePreview(
                                                          startDate
                                                      )}${
                                                          endDate
                                                              ? ` → ${formatDatePreview(
                                                                    endDate
                                                                )}`
                                                              : ""
                                                      }`
                                                    : "Choose departure dates"}
                                            </p>
                                        </div>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={() =>
                                            removeDeparture(index)
                                        }
                                        className="rounded-lg px-3 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-50"
                                    >
                                        Remove
                                    </button>
                                </div>

                                {/* Fields */}
                                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
                                    {/* Start date */}
                                    <div>
                                        <label className="mb-1.5 block text-xs font-bold text-slate-700">
                                            Start Date
                                        </label>

                                        <input
                                            type="date"
                                            min={getTodayDate()}
                                            value={departure.start_date}
                                            onChange={(event) =>
                                                updateDeparture(
                                                    index,
                                                    "start_date",
                                                    event.target.value
                                                )
                                            }
                                            className={`w-full rounded-xl border bg-white px-3 py-2.5 text-xs text-slate-800 outline-none transition focus:ring-2 ${
                                                errors[`departure_${index}_start_date`]
                                                    ? "border-red-300 focus:border-red-400 focus:ring-red-100"
                                                    : "border-slate-300 focus:border-emerald-500 focus:ring-emerald-100"
                                            }`}
                                        />

                                        {errors[
                                            `departure_${index}_start_date`
                                        ] && (
                                            <p className="mt-1 text-[11px] font-medium text-red-600">
                                                {
                                                    errors[
                                                        `departure_${index}_start_date`
                                                    ]
                                                }
                                            </p>
                                        )}
                                    </div>

                                    {/* End date */}
                                    <div>
                                        <label className="mb-1.5 block text-xs font-bold text-slate-700">
                                            End Date
                                        </label>

                                        <input
                                            type="date"
                                            min={
                                                departure.start_date ||
                                                getTodayDate()
                                            }
                                            value={departure.end_date}
                                            onChange={(event) =>
                                                updateDeparture(
                                                    index,
                                                    "end_date",
                                                    event.target.value
                                                )
                                            }
                                            className={`w-full rounded-xl border bg-white px-3 py-2.5 text-xs text-slate-800 outline-none transition focus:ring-2 ${
                                                errors[`departure_${index}_end_date`]
                                                    ? "border-red-300 focus:border-red-400 focus:ring-red-100"
                                                    : "border-slate-300 focus:border-emerald-500 focus:ring-emerald-100"
                                            }`}
                                        />

                                        {errors[
                                            `departure_${index}_end_date`
                                        ] && (
                                            <p className="mt-1 text-[11px] font-medium text-red-600">
                                                {
                                                    errors[
                                                        `departure_${index}_end_date`
                                                    ]
                                                }
                                            </p>
                                        )}
                                    </div>

                                    {/* Capacity */}
                                    <div>
                                        <label className="mb-1.5 block text-xs font-bold text-slate-700">
                                            Maximum Travellers
                                        </label>

                                        <input
                                            type="number"
                                            min="1"
                                            value={
                                                departure.max_travellers
                                            }
                                            onChange={(event) =>
                                                updateDeparture(
                                                    index,
                                                    "max_travellers",
                                                    event.target.value
                                                )
                                            }
                                            placeholder="15"
                                            className={`w-full rounded-xl border bg-white px-3 py-2.5 text-xs text-slate-800 outline-none transition focus:ring-2 ${
                                                errors[
                                                    `departure_${index}_max_travellers`
                                                ]
                                                    ? "border-red-300 focus:border-red-400 focus:ring-red-100"
                                                    : "border-slate-300 focus:border-emerald-500 focus:ring-emerald-100"
                                            }`}
                                        />

                                        {errors[
                                            `departure_${index}_max_travellers`
                                        ] && (
                                            <p className="mt-1 text-[11px] font-medium text-red-600">
                                                {
                                                    errors[
                                                        `departure_${index}_max_travellers`
                                                    ]
                                                }
                                            </p>
                                        )}
                                    </div>

                                    {/* Status */}
                                    <div>
                                        <label className="mb-1.5 block text-xs font-bold text-slate-700">
                                            Status
                                        </label>

                                        <select
                                            value={departure.status}
                                            onChange={(event) =>
                                                updateDeparture(
                                                    index,
                                                    "status",
                                                    event.target.value
                                                )
                                            }
                                            className={`w-full rounded-xl border bg-white px-3 py-2.5 text-xs text-slate-800 outline-none transition focus:ring-2 ${
                                                errors[
                                                    `departure_${index}_status`
                                                ]
                                                    ? "border-red-300 focus:border-red-400 focus:ring-red-100"
                                                    : "border-slate-300 focus:border-emerald-500 focus:ring-emerald-100"
                                            }`}
                                        >
                                            {STATUS_OPTIONS.map(
                                                (status) => (
                                                    <option
                                                        key={status.value}
                                                        value={status.value}
                                                    >
                                                        {status.label}
                                                    </option>
                                                )
                                            )}
                                        </select>

                                        <p className="mt-1 text-[10px] text-slate-400">
                                            {
                                                STATUS_OPTIONS.find(
                                                    (item) =>
                                                        item.value ===
                                                        departure.status
                                                )?.description
                                            }
                                        </p>

                                        {errors[
                                            `departure_${index}_status`
                                        ] && (
                                            <p className="mt-1 text-[11px] font-medium text-red-600">
                                                {
                                                    errors[
                                                        `departure_${index}_status`
                                                    ]
                                                }
                                            </p>
                                        )}
                                    </div>
                                </div>
                            </div>
                        );
                    })}

                    {/* Bottom add button */}
                    <button
                        type="button"
                        onClick={addDeparture}
                        className="w-full rounded-xl border border-dashed border-slate-300 bg-white px-4 py-3 text-xs font-bold text-slate-600 transition hover:border-emerald-400 hover:bg-emerald-50 hover:text-emerald-700"
                    >
                        + Add Another Departure
                    </button>
                </div>
            )}
        </div>
    );
}