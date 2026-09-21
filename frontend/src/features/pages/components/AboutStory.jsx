import Container from '../../../components/common/Container';

export default function AboutStory({ heading, content }) {
  return (
    <section className="py-16">
      <Container className="mx-auto max-w-3xl">
        <h2 className="mb-4 text-xl font-semibold text-deep-navy md:text-2xl">{heading}</h2>
        <p className="whitespace-pre-line leading-relaxed text-text-secondary">{content}</p>
      </Container>
    </section>
  );
}