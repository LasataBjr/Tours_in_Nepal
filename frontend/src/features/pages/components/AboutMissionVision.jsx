import Container from '../../../components/common/Container';

function MissionIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7l1.8 3.6L17.5 12l-3.7 1.4L12 17l-1.8-3.6L6.5 12l3.7-1.4L12 7z" strokeLinejoin="round" />
    </svg>
  );
}

function VisionIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z" strokeLinejoin="round" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

function MissionVisionCard({ icon, label, text }) {
  return (
    <div className="group relative overflow-hidden rounded-2xl border border-border bg-surface p-7 transition-all duration-300 hover:-translate-y-1 hover:border-brand-blue/50 hover:shadow-lg">
      <div className="absolute -right-8 -top-8 h-24 w-24 rounded-full bg-light-accent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

      <div className="relative">
        {/* Rectangular (not square) badge — solid blue at rest, inverts to
            white with a blue border + blue icon on hover */}
        <div className="mb-5 flex h-12 w-16 items-center justify-center rounded-lg border-2 border-primary-btn bg-primary-btn text-white transition-colors duration-300 group-hover:bg-white group-hover:text-primary-btn">
          {icon}
        </div>
        <p className="mb-2 text-xs font-bold uppercase tracking-widest text-brand-blue">{label}</p>
        <p className="text-base leading-relaxed text-text-secondary">{text}</p>
      </div>
    </div>
  );
}

export default function AboutMissionVision({ mission, vision }) {
  return (
    <section className="py-16">
      <Container className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <MissionVisionCard icon={<MissionIcon />} label="Mission" text={mission} />
        <MissionVisionCard icon={<VisionIcon />} label="Vision" text={vision} />
      </Container>
    </section>
  );
}