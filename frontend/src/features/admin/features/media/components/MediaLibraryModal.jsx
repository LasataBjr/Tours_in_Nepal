import { useState, useEffect } from "react";
import { mediaService } from "../services/mediaService";

export default function MediaLibraryModal({
    isOpen,
    onClose,
    onSelect,
    multiSelect = false,
}) {
    const [mediaList, setMediaList] = useState([]);
    const [loading, setLoading] = useState(false);
    const [uploading, setUploading] = useState(false);

    const [selectedIds, setSelectedIds] = useState([]);
    const [selectedMedia, setSelectedMedia] = useState([]);

    const [searchQuery, setSearchQuery] = useState("");

    // Pagination
    const [pagination, setPagination] = useState({
        current_page: 1,
        last_page: 1,
        per_page: 20,
        total: 0,
    });

    /*
    |--------------------------------------------------------------------------
    | Fetch Media
    |--------------------------------------------------------------------------
    */

    async function fetchMedia(page = 1, search = searchQuery) {
        try {
            setLoading(true);

            const response = await mediaService.getAll({
                page,
                per_page: 20,
                ...(search.trim() && {
                    search: search.trim(),
                }),
            });

            /*
             * Laravel response:
             *
             * response.data
             * └── data
             *     ├── current_page
             *     ├── data
             *     ├── last_page
             *     ├── per_page
             *     └── total
             */

            const responseData = response?.data;

            const paginatedData = responseData?.data;

            const mediaArray = paginatedData?.data || [];

            setMediaList(
                Array.isArray(mediaArray)
                    ? mediaArray
                    : []
            );

            setPagination({
                current_page:
                    paginatedData?.current_page || 1,

                last_page:
                    paginatedData?.last_page || 1,

                per_page:
                    paginatedData?.per_page || 20,

                total:
                    paginatedData?.total || 0,
            });
        } catch (err) {
            console.error(
                "Failed to fetch media library:",
                err
            );

            setMediaList([]);

            setPagination({
                current_page: 1,
                last_page: 1,
                per_page: 20,
                total: 0,
            });
        } finally {
            setLoading(false);
        }
    }

    /*
    |--------------------------------------------------------------------------
    | Load First Page When Modal Opens
    |--------------------------------------------------------------------------
    */

    useEffect(() => {
        if (isOpen) {
            setSearchQuery("");
            setSelectedIds([]);
            setSelectedMedia([]);

            fetchMedia(1, "");
        }
    }, [isOpen]);

    /*
    |--------------------------------------------------------------------------
    | Search
    |--------------------------------------------------------------------------
    */

    function handleSearchChange(e) {
        const value = e.target.value;

        setSearchQuery(value);

        // Search from page 1
        fetchMedia(1, value);
    }

    /*
    |--------------------------------------------------------------------------
    | Pagination
    |--------------------------------------------------------------------------
    */

    function goToPage(page) {
        if (page < 1 || page > pagination.last_page) {
            return;
        }

        fetchMedia(page, searchQuery);
    }

    /*
    |--------------------------------------------------------------------------
    | Select Media
    |--------------------------------------------------------------------------
    */

    function toggleSelect(media) {
        if (multiSelect) {
            setSelectedIds((prev) => {
                if (prev.includes(media.id)) {
                    return prev.filter(
                        (id) => id !== media.id
                    );
                }

                return [...prev, media.id];
            });

            setSelectedMedia((prev) => {
                if (prev.some((item) => item.id === media.id)) {
                    return prev.filter(
                        (item) => item.id !== media.id
                    );
                }

                return [...prev, media];
            });
        } else {
            setSelectedIds([media.id]);
            setSelectedMedia([media]);
        }
    }

    /*
    |--------------------------------------------------------------------------
    | Confirm Selection
    |--------------------------------------------------------------------------
    */

    function handleConfirm() {
        if (multiSelect) {
            onSelect(selectedMedia);
        } else {
            onSelect(selectedMedia[0]);
        }

        setSelectedIds([]);
        setSelectedMedia([]);

        onClose();
    }

    /*
    |--------------------------------------------------------------------------
    | Upload
    |--------------------------------------------------------------------------
    */

    async function handleFileUpload(e) {
        const files = e.target.files;

        if (!files.length) {
            return;
        }

        try {
            setUploading(true);

            for (let i = 0; i < files.length; i++) {
                const formData = new FormData();

                formData.append(
                    "file",
                    files[i]
                );

                await mediaService.upload(formData);
            }

            /*
             * Refresh current page after upload
             */
            await fetchMedia(
                pagination.current_page,
                searchQuery
            );
        } catch (err) {
            console.error(
                "Upload failed:",
                err.response?.data || err
            );

            const errorMsg =
                err.response?.data?.errors
                    ? Object.values(
                          err.response.data.errors
                      )
                          .flat()
                          .join(" ")
                    : (
                          err.response?.data?.message ||
                          "Failed to upload image."
                      );

            alert(errorMsg);
        } finally {
            setUploading(false);

            // Allow selecting same file again
            e.target.value = "";
        }
    }

    /*
    |--------------------------------------------------------------------------
    | Close
    |--------------------------------------------------------------------------
    */

    function handleClose() {
        setSelectedIds([]);
        setSelectedMedia([]);
        onClose();
    }

    if (!isOpen) {
        return null;
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/50 backdrop-blur-xs p-4">
            <div className="w-full max-w-4xl h-[85vh] rounded-2xl border border-gray-200 bg-white shadow-xl flex flex-col overflow-hidden">

                {/* ---------------------------------------------------------
                    Header
                --------------------------------------------------------- */}

                <div className="flex items-center justify-between border-b border-gray-100 px-6 py-4">
                    <div>
                        <h3 className="text-sm font-bold tracking-wider text-gray-900 uppercase">
                            Media Library
                        </h3>

                        <p className="text-xs text-gray-500">
                            Select images from your library or upload new ones
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={handleClose}
                        className="text-gray-400 hover:text-gray-600 text-sm font-bold"
                    >
                        ✕
                    </button>
                </div>

                {/* ---------------------------------------------------------
                    Toolbar
                --------------------------------------------------------- */}

                <div className="flex items-center justify-between border-b border-gray-100 px-6 py-3 bg-gray-50">

                    <input
                        type="text"
                        placeholder="Search media by filename..."
                        value={searchQuery}
                        onChange={handleSearchChange}
                        className="w-64 rounded-xl border border-gray-300 bg-white px-3 py-1.5 text-xs text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
                    />

                    <label className="cursor-pointer rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white hover:bg-blue-500 transition flex items-center gap-2 shadow-xs">
                        {uploading
                            ? "Uploading..."
                            : "+ Upload New Image"}

                        <input
                            type="file"
                            multiple
                            accept="image/*"
                            onChange={handleFileUpload}
                            className="hidden"
                        />
                    </label>
                </div>

                {/* ---------------------------------------------------------
                    Gallery
                --------------------------------------------------------- */}

                <div className="flex-1 overflow-y-auto p-6">

                    {loading ? (
                        <div className="flex items-center justify-center h-full text-xs text-gray-500">
                            Loading media library...
                        </div>
                    ) : mediaList.length === 0 ? (
                        <div className="flex flex-col items-center justify-center h-full text-gray-400 text-xs">
                            <p>
                                No media files found in library.
                            </p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">

                            {mediaList.map((media) => {
                                const isSelected =
                                    selectedIds.includes(
                                        media.id
                                    );

                                return (
                                    <div
                                        key={media.id}
                                        onClick={() =>
                                            toggleSelect(media)
                                        }
                                        className={`group relative rounded-xl border-2 overflow-hidden cursor-pointer bg-gray-100 aspect-square transition ${
                                            isSelected
                                                ? "border-blue-600 ring-2 ring-blue-100"
                                                : "border-transparent hover:border-gray-300"
                                        }`}
                                    >
                                        <img
                                            src={media.url}
                                            alt={
                                                media.alt_text ||
                                                media.file_name
                                            }
                                            className="w-full h-full object-cover"
                                        />

                                        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-2 pt-4">
                                            <p className="text-[10px] text-white truncate font-medium">
                                                {media.file_name}
                                            </p>
                                        </div>

                                        {isSelected && (
                                            <div className="absolute top-2 right-2 h-5 w-5 rounded-full bg-blue-600 text-white flex items-center justify-center text-[10px] font-bold shadow">
                                                ✓
                                            </div>
                                        )}
                                    </div>
                                );
                            })}

                        </div>
                    )}
                </div>

                {/* ---------------------------------------------------------
                    Pagination
                --------------------------------------------------------- */}

                <div className="flex items-center justify-between border-t border-gray-100 bg-gray-50 px-6 py-3">

                    <div className="text-xs text-gray-500">
                        {pagination.total > 0 ? (
                            <>
                                Showing page{" "}
                                <span className="font-semibold text-gray-700">
                                    {pagination.current_page}
                                </span>{" "}
                                of{" "}
                                <span className="font-semibold text-gray-700">
                                    {pagination.last_page}
                                </span>

                                {" · "}

                                <span className="font-semibold text-gray-700">
                                    {pagination.total}
                                </span>{" "}
                                images
                            </>
                        ) : (
                            "No images"
                        )}
                    </div>

                    <div className="flex items-center gap-2">

                        <button
                            type="button"
                            onClick={() =>
                                goToPage(
                                    pagination.current_page - 1
                                )
                            }
                            disabled={
                                loading ||
                                pagination.current_page <= 1
                            }
                            className="rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-xs font-semibold text-gray-700 hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed"
                        >
                            ← Previous
                        </button>

                        <span className="px-2 text-xs font-medium text-gray-500">
                            {pagination.current_page} /{" "}
                            {pagination.last_page}
                        </span>

                        <button
                            type="button"
                            onClick={() =>
                                goToPage(
                                    pagination.current_page + 1
                                )
                            }
                            disabled={
                                loading ||
                                pagination.current_page >=
                                    pagination.last_page
                            }
                            className="rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-xs font-semibold text-gray-700 hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed"
                        >
                            Next →
                        </button>

                    </div>
                </div>

                {/* ---------------------------------------------------------
                    Footer
                --------------------------------------------------------- */}

                <div className="flex items-center justify-between px-6 py-4 border-t border-gray-100 bg-white">

                    <span className="text-xs text-gray-500 font-medium">
                        {selectedMedia.length} item(s) selected
                    </span>

                    <div className="flex items-center gap-3">

                        <button
                            type="button"
                            onClick={handleClose}
                            className="rounded-xl border border-gray-300 bg-white px-4 py-2 text-xs font-bold text-gray-700 hover:bg-gray-50 transition"
                        >
                            Cancel
                        </button>

                        <button
                            type="button"
                            onClick={handleConfirm}
                            disabled={
                                selectedMedia.length === 0
                            }
                            className="rounded-xl bg-blue-600 px-5 py-2 text-xs font-bold text-white hover:bg-blue-500 transition disabled:opacity-50"
                        >
                            Confirm Selection
                        </button>

                    </div>
                </div>

            </div>
        </div>
    );
}