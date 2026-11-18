import TravellerForm from "./TravellerForm";

export default function TravellerList({ travellers, onChange }) {
  return (
    <section className="space-y-4">
      <div>
        <h2 className="text-lg font-bold text-deep-navy">
          Traveller Details
        </h2>

        <p className="mt-1 text-sm text-text-secondary">
          Enter the details for everyone included in this booking.
        </p>
      </div>

      {travellers.map((traveller, index) => (
        <TravellerForm
          key={traveller.id}
          traveller={traveller}
          index={index}
          onChange={onChange}
        />
      ))}
    </section>
  );
}