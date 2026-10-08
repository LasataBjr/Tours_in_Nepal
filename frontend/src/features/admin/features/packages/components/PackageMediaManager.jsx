import { useState, useEffect } from "react";
import MediaLibraryModal from "../../media/components/MediaLibraryModal";

export default function PackageMediaManager({
    featuredMediaId,
    galleryMediaIds = [],
    initialMedia,
    onChange,
}) {
    const [media, setMedia] = useState(
        Array.isArray(initialMedia)
            ? initialMedia
            : []
    );

    const [localFeaturedMediaId, setLocalFeaturedMediaId] =
        useState(
            featuredMediaId || null
        );

    const [isModalOpen, setIsModalOpen] =
        useState(false);

    /*
    |--------------------------------------------------------------------------
    | Sync Initial Media
    |--------------------------------------------------------------------------
    */

    useEffect(() => {
        if (Array.isArray(initialMedia)) {
            setMedia(initialMedia);
        }
    }, [initialMedia]);

    /*
    |--------------------------------------------------------------------------
    | Sync Featured ID From Parent
    |--------------------------------------------------------------------------
    */

    useEffect(() => {
        setLocalFeaturedMediaId(
            featuredMediaId || null
        );
    }, [featuredMediaId]);

    /*
    |--------------------------------------------------------------------------
    | Notify Parent
    |--------------------------------------------------------------------------
    */

    function notifyParent(
        updatedMedia,
        featuredId
    ) {
        if (!onChange) {
            return;
        }

        const normalizedFeaturedId =
            featuredId
                ? Number(featuredId)
                : null;

        const galleryIds = updatedMedia
            .map((item) => Number(item.id))
            .filter(
                (id) =>
                    id !== normalizedFeaturedId
            );

        onChange({
            featured_media_id:
                normalizedFeaturedId,

            gallery_media_ids:
                galleryIds,
        });
    }

    /*
    |--------------------------------------------------------------------------
    | Add Media
    |--------------------------------------------------------------------------
    */

    function handleMediaSelected(
        selectedItems
    ) {
        const updatedMedia = [...media];

        selectedItems.forEach((item) => {
            const alreadyExists =
                updatedMedia.some(
                    (mediaItem) =>
                        Number(mediaItem.id) ===
                        Number(item.id)
                );

            if (!alreadyExists) {
                updatedMedia.push(item);
            }
        });

        setMedia(updatedMedia);

        /*
         * IMPORTANT:
         *
         * Adding media does NOT create
         * a featured image.
         */

        notifyParent(
            updatedMedia,
            localFeaturedMediaId
        );

        setIsModalOpen(false);
    }

    /*
    |--------------------------------------------------------------------------
    | Remove Media
    |--------------------------------------------------------------------------
    */

    function handleRemoveMedia(id) {
        const normalizedId = Number(id);

        const updatedMedia =
            media.filter(
                (item) =>
                    Number(item.id) !==
                    normalizedId
            );

        setMedia(updatedMedia);

        /*
         * If the removed image was featured,
         * remove featured status.
         */

        const updatedFeaturedId =
            Number(localFeaturedMediaId) ===
            normalizedId
                ? null
                : localFeaturedMediaId;

        setLocalFeaturedMediaId(
            updatedFeaturedId
        );

        notifyParent(
            updatedMedia,
            updatedFeaturedId
        );
    }

    /*
    |--------------------------------------------------------------------------
    | Set Featured
    |--------------------------------------------------------------------------
    */

    function handleSetFeatured(id) {
        const normalizedId = Number(id);

        const exists = media.some(
            (item) =>
                Number(item.id) ===
                normalizedId
        );

        if (!exists) {
            console.warn(
                "Cannot set featured media. Media does not exist:",
                id
            );

            return;
        }

        /*
         * Update local state immediately.
         */

        setLocalFeaturedMediaId(
            normalizedId
        );

        /*
         * Tell parent.
         */

        notifyParent(
            media,
            normalizedId
        );
    }

    /*
    |--------------------------------------------------------------------------
    | Remove Featured
    |--------------------------------------------------------------------------
    */

    function handleRemoveFeatured() {
        setLocalFeaturedMediaId(null);

        notifyParent(
            media,
            null
        );
    }

    /*
    |--------------------------------------------------------------------------
    | Render
    |--------------------------------------------------------------------------
    */

    return (
        <div className="space-y-4">

            {/* Header */}

            <div className="flex items-center justify-between">

                <div>
                    <h3 className="text-sm font-semibold text-slate-900">
                        Manage Media Files
                    </h3>

                    <p className="mt-1 text-xs text-slate-500">
                        Select images and choose one as the package cover.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={() =>
                        setIsModalOpen(true)
                    }
                    className="rounded-xl bg-brand-blue px-4 py-2 text-xs font-bold text-white shadow-xs transition hover:opacity-90"
                >
                    + Add Media
                </button>

            </div>

            {/* Media */}

            {media.length === 0 ? (

                <div className="rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50/50 p-8 text-center">

                    <p className="text-xs font-medium text-slate-500">
                        No images selected yet
                    </p>

                    <button
                        type="button"
                        onClick={() =>
                            setIsModalOpen(true)
                        }
                        className="mt-2 text-xs font-bold text-brand-blue hover:underline"
                    >
                        Browse media library
                    </button>

                </div>

            ) : (

                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">

                    {media.map((item) => {

                        /*
                         * ONLY this determines featured status.
                         */

                        const isFeatured =
                            Number(item.id) ===
                            Number(
                                localFeaturedMediaId
                            );

                        console.log(
                            "MEDIA DEBUG:",
                            {
                                itemId: item.id,
                                itemFile:
                                    item.file_name,
                                localFeaturedMediaId:
                                    localFeaturedMediaId,
                                parentFeaturedMediaId:
                                    featuredMediaId,
                                isFeatured:
                                    isFeatured,
                            }
                        );

                        return (

                            <div
                                key={item.id}
                                className={`group relative overflow-hidden rounded-xl border bg-slate-100 ${
                                    isFeatured
                                        ? "border-brand-blue ring-2 ring-brand-blue"
                                        : "border-slate-200"
                                }`}
                            >

                                {/* Image */}

                                <img
                                    src={
                                        item.url ||
                                        item.path
                                    }
                                    alt={
                                        item.alt_text ||
                                        "Package media"
                                    }
                                    className="h-32 w-full object-cover"
                                />

                                {/* Featured Badge */}

                                {isFeatured && (
                                    <span className="absolute left-2 top-2 rounded-md bg-brand-blue px-2 py-0.5 text-[10px] font-bold text-white shadow-xs">
                                        ★ Cover / Featured
                                    </span>
                                )}

                                {/* Remove */}

                                <button
                                    type="button"
                                    onClick={() =>
                                        handleRemoveMedia(
                                            item.id
                                        )
                                    }
                                    className="absolute right-2 top-2 rounded-full bg-red-600 p-1.5 text-white opacity-0 shadow-md transition group-hover:opacity-100"
                                    title="Remove image"
                                >
                                    <svg
                                        className="h-3.5 w-3.5"
                                        fill="none"
                                        stroke="currentColor"
                                        viewBox="0 0 24 24"
                                    >
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth="2"
                                            d="M6 18L18 6M6 6l12 12"
                                        />
                                    </svg>
                                </button>

                                {/* Featured Controls */}

                                <div className="absolute bottom-0 left-0 right-0 border-t border-slate-200 bg-white/95 p-2">

                                    {isFeatured ? (

                                        <button
                                            type="button"
                                            onClick={
                                                handleRemoveFeatured
                                            }
                                            className="w-full rounded-lg px-2 py-1.5 text-[10px] font-bold text-slate-600 transition hover:bg-slate-100"
                                        >
                                            Remove Featured
                                        </button>

                                    ) : (

                                        <button
                                            type="button"
                                            onClick={() =>
                                                handleSetFeatured(
                                                    item.id
                                                )
                                            }
                                            className="w-full rounded-lg px-2 py-1.5 text-[10px] font-bold text-brand-blue transition hover:bg-blue-50"
                                        >
                                            ★ Set as Featured
                                        </button>

                                    )}

                                </div>

                            </div>

                        );
                    })}

                </div>

            )}

            {/* Media Library */}

            {isModalOpen && (

                <MediaLibraryModal
                    isOpen={isModalOpen}
                    onClose={() =>
                        setIsModalOpen(false)
                    }
                    onSelect={(selectedItems) => {

                        const itemsArray =
                            Array.isArray(
                                selectedItems
                            )
                                ? selectedItems
                                : [
                                      selectedItems,
                                  ];

                        handleMediaSelected(
                            itemsArray
                        );

                    }}
                    multiSelect={true}
                />

            )}

        </div>
    );
}