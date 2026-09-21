import { Link } from 'react-router-dom';
import Container from '../../../components/common/Container';

export default function AboutCTA({ heading, description, buttonText, buttonUrl }) {
  return (
    <section className="bg-primary-btn py-14 text-center">
      <Container>
        <h2 className="mb-2 text-xl font-bold text-white md:text-2xl">{heading}</h2>
        {description && (
          <p className="mx-auto mb-6 max-w-md text-sm text-white/85">{description}</p>
        )}
        <Link
          to={buttonUrl || '/packages'}
          className="inline-block rounded-xl bg-white px-6 py-3 text-sm font-semibold text-primary-btn transition hover:bg-light-accent"
        >
          {buttonText || 'Browse our treks'}
        </Link>
      </Container>
    </section>
  );
}