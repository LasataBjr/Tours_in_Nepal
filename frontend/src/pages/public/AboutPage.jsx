import Loading from '../../components/feedback/Loading';
import ErrorMessage from '../../components/feedback/ErrorMessage';
import { usePage } from '../../features/pages/hooks/usePage';
import PageHero from '../../features/pages/components/PageHero';
import AboutIntroduction from '../../features/pages/components/AboutIntroduction';
import AboutStory from '../../features/pages/components/AboutStory';
import AboutMissionVision from '../../features/pages/components/AboutMissionVision';
import AboutWhyChooseUs from '../../features/pages/components/AboutWhyChooseUs';
import AboutStatistics from '../../features/pages/components/AboutStatistics';
import AboutLegalDocuments from '../../features/pages/components/AboutLegalDocuments';
import AboutAffiliations from '../../features/pages/components/AboutAffiliations';
import AboutCTA from '../../features/pages/components/AboutCTA';

export default function AboutPage() {
  const { pageData, loading, error } = usePage('about-us');

  if (loading) {
    return (
      <div className="py-32 text-center">
        <Loading message="Loading page..." size="lg" />
      </div>
    );
  }

  if (error || !pageData) {
    return (
      <div className="py-20 text-center">
        <ErrorMessage message={error || 'This page could not be loaded.'} />
      </div>
    );
  }

  const fields = pageData.custom_fields || {};
  const media = pageData.media || {};

  return (
    <main className="min-h-screen bg-page-bg">
      <PageHero
        title={fields.hero_title || pageData.title}
        subtitle={fields.hero_subtitle}
        banner={media.banner}
      />

      <AboutIntroduction
        heading={fields.intro_heading}
        description={fields.intro_description}
        images={media.introduction || []}
      />

      <AboutStory heading={fields.story_heading} content={fields.story_content} />

      <AboutMissionVision mission={fields.mission} vision={fields.vision} />

      <AboutWhyChooseUs
        heading={fields.why_choose_heading}
        description={fields.why_choose_description}
        items={fields.why_choose_items}
      />

      <AboutStatistics
        yearsExperience={fields.years_experience}
        travelersServed={fields.travelers_served}
        destinationsCovered={fields.destinations_covered}
        localGuides={fields.local_guides}
        averageRating={fields.average_rating}
      />

      <AboutLegalDocuments />

      <AboutAffiliations />

      <AboutCTA
        heading={fields.cta_heading}
        description={fields.cta_description}
        buttonText={fields.cta_button_text}
        buttonUrl={fields.cta_button_url}
      />
    </main>
  );
}