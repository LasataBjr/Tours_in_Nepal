export default function ContactMap({ customFields = {} }) {
  const mapUrl = customFields.map_embed_url;

  // Placeholder instead of returning null — an empty gap where a map should
  // be reads as broken, not intentional, especially before the field is set.
  if (!mapUrl) {
    return (
      <div className="flex h-56 items-center justify-center rounded-2xl border border-border bg-light-accent lg:h-72">
        <span className="text-sm text-text-secondary">Map location coming soon</span>
      </div>
    );
  }

  return (
    <div className="h-56 overflow-hidden rounded-2xl border border-border lg:h-72">
      <iframe
        title="Office Location Map"
        src={mapUrl}
        width="100%"
        height="100%"
        style={{ border: 0 }}
        allowFullScreen
        loading="lazy"
      />
    </div>
  );
}