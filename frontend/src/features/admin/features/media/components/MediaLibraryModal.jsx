import { useState, useEffect } from "react";
import { mediaService } from "../services/mediaService";

export default function MediaLibraryModal({ isOpen, onClose, onSelect, multiSelect = false }) {
    const [mediaList, setMediaList] = useState([]);
    const [loading, setLoading] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [selectedIds, setSelectedIds] = useState([]);
    const [searchQuery, setSearchQuery] = useState("");

    useEffect(() => {
        if (isOpen) {
            fetchMedia();
        }
    }, [isOpen]);

    async function fetchMedia() {
        try {
            setLoading(true);
            const response = await mediaService.getAll();
            
            // Laravel pagination structure: response.data.data.data
            // Direct array or fallback: response.data.data or response.data
            const responseData = response?.data;
            const mediaArray = responseData?.data?.data || responseData?.data || responseData;
            
            setMediaList(Array.isArray(mediaArray) ? mediaArray : []);
        } catch (err) {
            console.error("Failed to fetch media library:", err);
            setMediaList([]);
        } finally {
            setLoading(false);
        }
    }

    async function handleFileUpload(e) {
        const files = e.target.files;
        if (!files.length) return;

        try {
            setUploading(true);

            // Upload files sequentially or concurrently using the 'file' key
            for (let i = 0; i < files.length; i++) {
                const formData = new FormData();
                formData.append("file", files[i]); // Must match Laravel's validation key 'file'

                await mediaService.upload(formData);
            }

            // Refresh the library list after successful uploads
            await fetchMedia();
        } catch (err) {
            console.error("Upload failed:", err.response?.data || err);
            const errorMsg = err.response?.data?.errors 
                ? Object.values(err.response.data.errors).flat().join(" ") 
                : (err.response?.data?.message || "Failed to upload image.");
            alert(errorMsg);
        } finally {
            setUploading(false);
            // Reset the input value so selecting the same file again works if needed
            e.target.value = "";
        }
    }

    function toggleSelect(media) {
        if (multiSelect) {
            setSelectedIds((prev) =>
                prev.includes(media.id) ? prev.filter((id) => id !== media.id) : [...prev, media.id]
            );
        } else {
            setSelectedIds([media.id]);
        }
    }

    function handleConfirm() {
        const selectedMediaObjects = mediaList.filter((m) => selectedIds.includes(m.id));
        onSelect(multiSelect ? selectedMediaObjects : selectedMediaObjects[0]);
        setSelectedIds([]);
        onClose();
    }

    if (!isOpen) return null;

    const filteredMedia = mediaList.filter((m) =>
        m.file_name.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/50 backdrop-blur-xs p-4">
            <div className="w-full max-w-4xl h-[85vh] rounded-2xl border border-gray-200 bg-white shadow-xl flex flex-col overflow-hidden">
                {/* Header */}
                <div className="flex items-center justify-between border-b border-gray-100 px-6 py-4">
                    <div>
                        <h3 className="text-sm font-bold tracking-wider text-gray-900 uppercase">
                            Media Library
                        </h3>
                        <p className="text-xs text-gray-500">Select images from your library or upload new ones</p>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        className="text-gray-400 hover:text-gray-600 text-sm font-bold"
                    >
                        ✕
                    </button>
                </div>

                {/* Toolbar */}
                <div className="flex items-center justify-between border-b border-gray-100 px-6 py-3 bg-gray-50">
                    <input
                        type="text"
                        placeholder="Search media by filename..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-64 rounded-xl border border-gray-300 bg-white px-3 py-1.5 text-xs text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
                    />

                    <label className="cursor-pointer rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white hover:bg-blue-500 transition flex items-center gap-2 shadow-xs">
                        {uploading ? "Uploading..." : "+ Upload New Image"}
                        <input type="file" multiple onChange={handleFileUpload} className="hidden" />
                    </label>
                </div>

                {/* Gallery Grid */}
                <div className="flex-1 overflow-y-auto p-6">
                    {loading ? (
                        <div className="flex items-center justify-center h-full text-xs text-gray-500">
                            Loading media library...
                        </div>
                    ) : filteredMedia.length === 0 ? (
                        <div className="flex flex-col items-center justify-center h-full text-gray-400 text-xs">
                            <p>No media files found in library.</p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                            {filteredMedia.map((media) => {
                                const isSelected = selectedIds.includes(media.id);
                                return (
                                    <div
                                        key={media.id}
                                        onClick={() => toggleSelect(media)}
                                        className={`group relative rounded-xl border-2 overflow-hidden cursor-pointer bg-gray-100 aspect-square transition ${
                                            isSelected ? "border-blue-600 ring-2 ring-blue-100" : "border-transparent hover:border-gray-300"
                                        }`}
                                    >
                                        <img
                                            src={media.url}
                                            alt={media.alt_text || media.file_name}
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

                {/* Footer Controls */}
                <div className="flex items-center justify-between px-6 py-4 border-t border-gray-100 bg-white">
                    <span className="text-xs text-gray-500 font-medium">
                        {selectedIds.length} item(s) selected
                    </span>
                    <div className="flex items-center gap-3">
                        <button
                            type="button"
                            onClick={onClose}
                            className="rounded-xl border border-gray-300 bg-white px-4 py-2 text-xs font-bold text-gray-700 hover:bg-gray-50 transition"
                        >
                            Cancel
                        </button>
                        <button
                            type="button"
                            onClick={handleConfirm}
                            disabled={selectedIds.length === 0}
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