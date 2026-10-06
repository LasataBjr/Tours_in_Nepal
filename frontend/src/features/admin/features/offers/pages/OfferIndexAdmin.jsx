import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import OfferTable from "../components/OfferTable";
import { offerService } from "../services/offerService";
import { usePageTitle } from "../../../context/PageTitleContext";

export default function OfferIndexAdmin() {
    usePageTitle("Offers", "Promotional offers and discount codes for travel packages");
    const navigate = useNavigate();

    const [offers, setOffers] = useState([]);
    const [search, setSearch] = useState("");
    const [currentPage, setCurrentPage] = useState(1);

    const [pagination, setPagination] = useState(null);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    async function fetchOffers() {
        try {
            setLoading(true);
            setError("");

            const response = await offerService.getOffers({
                search: search || undefined,
                page: currentPage,
                per_page: 10,
            });

            setOffers(response.data || []);

            setPagination(
                response.meta ||
                response.pagination ||
                null
            );
        } catch (err) {
            console.error("Fetch offers error:", err);

            setError(
                err.response?.data?.message ||
                "Failed to load offers."
            );
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        fetchOffers();
    }, [currentPage]);

    function handleSearch(event) {
        event.preventDefault();

        setCurrentPage(1);
        fetchOffers();
    }

    function handleEdit(id) {
        navigate(`/admin/offers/edit/${id}`);
    }

    async function handleDeactivate(id) {
        const confirmed = window.confirm(
            "Are you sure you want to deactivate this offer?"
        );

        if (!confirmed) return;

        try {
            await offerService.deactivateOffer(id);

            await fetchOffers();
        } catch (err) {
            console.error(
                "Deactivate offer error:",
                err
            );

            alert(
                err.response?.data?.message ||
                "Failed to deactivate offer."
            );
        }
    }

    function getLastPage() {
        return (
            pagination?.last_page ||
            pagination?.lastPage ||
            1
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">
                        Offers
                    </h1>

                    <p className="mt-1 text-sm text-gray-500">
                        Manage promotional offers and discount codes.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={() =>
                        navigate("/admin/offers/create")
                    }
                    className="rounded-md bg px-4 py-2 text-sm font-medium text-white bg-brand-blue hover:bg-brand-blue/90"
                >
                    + Create Offer
                </button>
            </div>

            {/* Search */}
            <form
                onSubmit={handleSearch}
                className="flex gap-3"
            >
                <input
                    type="text"
                    value={search}
                    onChange={(event) =>
                        setSearch(event.target.value)
                    }
                    placeholder="Search offers..."
                    className="flex-1 rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                />

                <button
                    type="submit"
                    className="rounded-md border bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                >
                    Search
                </button>
            </form>

            {/* Error */}
            {error && (
                <div className="rounded-md bg-red-50 p-4 text-sm text-red-700">
                    {error}
                </div>
            )}

            {/* Loading */}
            {loading ? (
                 <div className="flex min-h-[400px] items-center justify-center">
                    <div className="flex items-center gap-3 text-sm text-slate-500">
                        <div className="h-5 w-5 animate-spin rounded-full border-2 border-slate-200 border-t-blue-600" />
                        Loading Offers...
                    </div>
                </div>
            ) : (
                <OfferTable
                    offers={offers}
                    onEdit={handleEdit}
                    onDeactivate={handleDeactivate}
                />
            )}

            {/* Pagination */}
            {!loading &&
                pagination &&
                getLastPage() > 1 && (
                    <div className="flex items-center justify-between rounded-lg border bg-white px-4 py-3">
                        <button
                            type="button"
                            disabled={currentPage === 1}
                            onClick={() =>
                                setCurrentPage(
                                    (page) => page - 1
                                )
                            }
                            className="rounded-md border px-3 py-1.5 text-sm disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            Previous
                        </button>

                        <span className="text-sm text-gray-600">
                            Page {currentPage} of{" "}
                            {getLastPage()}
                        </span>

                        <button
                            type="button"
                            disabled={
                                currentPage >=
                                getLastPage()
                            }
                            onClick={() =>
                                setCurrentPage(
                                    (page) => page + 1
                                )
                            }
                            className="rounded-md border px-3 py-1.5 text-sm disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            Next
                        </button>
                    </div>
                )}
        </div>
    );
}