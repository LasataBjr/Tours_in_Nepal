import React, { useState, useEffect, useCallback } from "react";
import { mediaService } from "../services/mediaService";

export default function MediaLibraryPage() {
    const [mediaList, setMediaList] = useState([]);
    const [loading, setLoading] = useState(true);
    const [uploading, setUploading] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    const [selectedMedia, setSelectedMedia] = useState(null);
    const [pagination, setPagination] = useState({ current_page: 1, last_page: 1, total: 0 });
    const [copySuccess, setCopySuccess] = useState(false);
    const [isLightboxOpen, setIsLightboxOpen] = useState(false); // For bigger preview modal

    const API_BASE = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000/api";
    const STORAGE_URL = API_BASE.replace(/\/api(\/v1)?\/?$/, "/storage");

    const fetchMedia = useCallback(async (page = 1, search = "") => {
        try {
            setLoading(true);
            const response = await mediaService.getAll({ page, search, per_page: 24 });
            const paginatedData = response?.data?.data;
            
            if (paginatedData && typeof paginatedData === "object") {
                setMediaList(paginatedData.data || []);
                setPagination({
                    current_page: paginatedData.current_page || 1,
                    last_page: paginatedData.last_page || 1,
                    total: paginatedData.total || 0,
                });
            } else if (Array.isArray(response?.data)) {
                setMediaList(response.data);
            }
        } catch (err) {
            console.error("Failed to fetch media library:", err);
            setMediaList([]);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        const timer = setTimeout(() => {
            fetchMedia(1, searchQuery);
        }, 300);
        return () => clearTimeout(timer);
    }, [searchQuery, fetchMedia]);

    // Fetch full single media details (including attachments list) when selected
    async function handleSelectMedia(mediaItem) {
        try {
            const response = await mediaService.getById(mediaItem.id);
            const detailedMedia = response?.data?.data || response?.data || mediaItem;
            setSelectedMedia(detailedMedia);
        } catch (err) {
            console.error("Failed to fetch media details:", err);
            setSelectedMedia(mediaItem);
        }
    }

    async function handleFileUpload(e) {
        const files = e.target.files;
        if (!files.length) return;

        try {
            setUploading(true);
            for (let i = 0; i < files.length; i++) {
                const formData = new FormData();
                formData.append("file", files[i]);
                await mediaService.upload(formData);
            }
            await fetchMedia(pagination.current_page, searchQuery);
        } catch (err) {
            console.error("Upload failed:", err.response?.data || err);
            alert(err.response?.data?.message || "Failed to upload file.");
        } finally {
            setUploading(false);
            e.target.value = "";
        }
    }

    async function handleDelete(id) {
        if (!window.confirm("Are you sure you want to delete this asset?")) return;

        try {
            await mediaService.delete(id);
            setSelectedMedia(null);
            await fetchMedia(pagination.current_page, searchQuery);
        } catch (err) {
            console.error("Delete failed:", err);
            alert("Failed to delete media asset.");
        }
    }

    function copyUrl(path) {
        const fullUrl = `${STORAGE_URL}/${path}`;
        navigator.clipboard.writeText(fullUrl);
        setCopySuccess(true);
        setTimeout(() => setCopySuccess(false), 2000);
    }

    function formatBytes(bytes, decimals = 2) {
        if (!bytes) return "0 Bytes";
        const k = 1024;
        const dm = decimals < 0 ? 0 : decimals;
        const sizes = ["Bytes", "KB", "MB", "GB"];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + " " + sizes[i];
    }

    return (
        <div className="p-6 max-w-7xl mx-auto">
            {/* Header & Upload Action */}
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Media Library</h1>
                    <p className="text-sm text-gray-500">Manage all uploaded images, banners, and travel assets ({pagination.total} total)</p>
                </div>

                <div className="flex items-center gap-3">
                    <label className={`cursor-pointer inline-flex items-center px-4 py-2 bg-brand-blue text-white font-medium text-sm rounded-lg shadow hover:bg-brand-blue/90 active:scale-[0.98] transition ${uploading ? "opacity-50 cursor-not-allowed" : ""}`}>
                        {uploading ? "Uploading..." : "+ Upload New Media"}
                        <input type="file" className="hidden" multiple accept="image/*" onChange={handleFileUpload} disabled={uploading} />
                    </label>
                </div>
            </div>

            {/* Search Bar */}
            <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 mb-6 max-w-xl">
                <input
                    type="text"
                    placeholder="Search media by file name, alt text, or caption..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-blue text-sm"
                />
            </div>

            {/* Content Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                {/* Media Grid */}
                <div className="lg:col-span-3">
                    {loading ? (
                        <div className="text-center py-20 text-gray-400">Loading media library...</div>
                    ) : mediaList.length === 0 ? (
                        <div className="bg-white rounded-xl border border-dashed border-gray-300 p-12 text-center text-gray-500">
                            <p className="text-lg font-medium">No media files found.</p>
                            <p className="text-sm mt-1">Upload images to get started.</p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                            {mediaList.map((media) => (
                                <div
                                    key={media.id}
                                    onClick={() => handleSelectMedia(media)}
                                    className={`group relative bg-white rounded-lg border overflow-hidden cursor-pointer shadow-sm hover:shadow-md transition ${selectedMedia?.id === media.id ? "ring-2 ring-brand-blue border-brand-blue" : "border-gray-200"}`}
                                >
                                    <div className="aspect-square bg-gray-100 overflow-hidden flex items-center justify-center">
                                        <img
                                            src={`${STORAGE_URL}/${media.file_path}`}
                                            alt={media.alt_text || media.file_name}
                                            className="w-full h-full object-cover group-hover:scale-105 transition duration-200"
                                            loading="lazy"
                                        />
                                    </div>
                                    <div className="p-2">
                                        <p className="text-xs font-medium text-gray-800 truncate">{media.file_name}</p>
                                        <div className="flex justify-between items-center mt-1">
                                            <span className="text-[10px] text-gray-400">{formatBytes(media.file_size)}</span>
                                            {media.attachments_count > 0 && (
                                                <span className="bg-blue-50 text-brand-blue text-[10px] px-1.5 py-0.5 rounded font-medium">
                                                    {media.attachments_count} attached
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    {/* Pagination */}
                    {pagination.last_page > 1 && (
                        <div className="flex justify-center items-center gap-2 mt-6">
                            <button
                                onClick={() => fetchMedia(pagination.current_page - 1, searchQuery)}
                                disabled={pagination.current_page === 1}
                                className="px-3 py-1.5 border rounded text-sm disabled:opacity-40"
                            >
                                Previous
                            </button>
                            <span className="text-sm text-gray-600">
                                Page {pagination.current_page} of {pagination.last_page}
                            </span>
                            <button
                                onClick={() => fetchMedia(pagination.current_page + 1, searchQuery)}
                                disabled={pagination.current_page === pagination.last_page}
                                className="px-3 py-1.5 border rounded text-sm disabled:opacity-40"
                            >
                                Next
                            </button>
                        </div>
                    )}
                </div>

                {/* Sidebar Details Panel */}
                <div className="lg:col-span-1">
                    <div className="bg-white rounded-xl border border-gray-200 p-4 sticky top-6">
                        <h3 className="text-md font-semibold text-gray-800 mb-3">Asset Details</h3>
                        {selectedMedia ? (
                            <div className="space-y-4">
                                {/* Clickable thumbnail to open bigger lightbox preview */}
                                <div 
                                    onClick={() => setIsLightboxOpen(true)}
                                    className="aspect-video bg-gray-100 rounded-lg overflow-hidden border flex items-center justify-center cursor-pointer relative group"
                                    title="Click to view larger preview"
                                >
                                    <img
                                        src={`${STORAGE_URL}/${selectedMedia.file_path}`}
                                        alt={selectedMedia.file_name}
                                        className="w-full h-full object-contain group-hover:scale-105 transition"
                                    />
                                    <div className="absolute inset-black/20 opacity-0 group-hover:opacity-100 transition flex items-center justify-center bg-black/30 text-white text-xs font-medium">
                                        Click to Zoom
                                    </div>
                                </div>

                                <div className="text-xs space-y-2">
                                    <div>
                                        <span className="font-semibold text-gray-500 block">File Name:</span>
                                        <span className="text-gray-800 break-all">{selectedMedia.file_name}</span>
                                    </div>
                                    <div>
                                        <span className="font-semibold text-gray-500 block">Type & Size:</span>
                                        <span className="text-gray-800">{selectedMedia.mime_type} ({formatBytes(selectedMedia.file_size)})</span>
                                    </div>
                                    <div>
                                        <span className="font-semibold text-gray-500 block">Alt Text:</span>
                                        <span className="text-gray-800">{selectedMedia.alt_text || "None"}</span>
                                    </div>
                                    <div>
                                        <span className="font-semibold text-gray-500 block">Caption:</span>
                                        <span className="text-gray-800">{selectedMedia.caption || "None"}</span>
                                    </div>

                                    {/* Where it's attached list */}
                                    <div className="pt-2 border-t">
                                        <span className="font-semibold text-gray-500 block mb-1">Attached To:</span>
                                        {selectedMedia.attachments && selectedMedia.attachments.length > 0 ? (
                                            <ul className="space-y-1 max-h-32 overflow-y-auto">
                                                {selectedMedia.attachments.map((att) => (
                                                    <li key={att.id} className="bg-gray-50 p-1.5 rounded border text-[11px]">
                                                        <span className="font-bold text-brand-blue uppercase">{att.attachable_type}</span>:{" "}
                                                        <span className="text-gray-700">
                                                            {att.attachable?.title || att.attachable?.name || `#${att.attachable_id}`}
                                                        </span>
                                                        <span className="text-gray-400 block text-[9px]">Collection: {att.collection}</span>
                                                    </li>
                                                ))}
                                            </ul>
                                        ) : (
                                            <span className="text-gray-400 italic">Not attached to any content yet.</span>
                                        )}
                                    </div>
                                </div>

                                <div className="pt-2 border-t space-y-2">
                                    <button
                                        onClick={() => copyUrl(selectedMedia.file_path)}
                                        className="w-full py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-medium rounded transition"
                                    >
                                        {copySuccess ? "Copied URL!" : "Copy Public URL"}
                                    </button>
                                    <button
                                        onClick={() => handleDelete(selectedMedia.id)}
                                        className="w-full py-1.5 bg-red-50 hover:bg-red-100 text-red-600 text-xs font-medium rounded transition"
                                    >
                                        Delete Asset
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <p className="text-xs text-gray-400 py-12 text-center">Select an image from the grid to view details and options.</p>
                        )}
                    </div>
                </div>
            </div>

            {/* Lightbox / Bigger Image Modal */}
            {isLightboxOpen && selectedMedia && (
                <div 
                    onClick={() => setIsLightboxOpen(false)}
                    className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4 cursor-pointer"
                >
                    <div className="relative max-w-5xl max-h-[90vh] overflow-hidden" onClick={(e) => e.stopPropagation()}>
                        <button
                            onClick={() => setIsLightboxOpen(false)}
                            className="absolute top-3 right-3 bg-black/60 text-white w-8 h-8 rounded-full flex items-center justify-center text-sm hover:bg-black transition z-10"
                        >
                            ✕
                        </button>
                        <img
                            src={`${STORAGE_URL}/${selectedMedia.file_path}`}
                            alt={selectedMedia.file_name}
                            className="max-w-full max-h-[85vh] object-contain rounded-lg shadow-2xl bg-black"
                        />
                        <div className="bg-white/90 backdrop-blur px-4 py-2 mt-2 rounded-lg text-center text-xs text-gray-800 font-medium">
                            {selectedMedia.file_name} — {formatBytes(selectedMedia.file_size)}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}