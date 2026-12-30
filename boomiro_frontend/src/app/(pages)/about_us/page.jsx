import http from '@/app/api/axiosInstance';
import { ReusableHero } from '@components/ui/hero';
//CHANGE

import { OurStory, TeamMembers } from '@components/layout/about_us';
import FAQ from '@components/ui/faq';
import Reviews from '@components/layout/about_us/Reviews';
import { generateStaticPageMetadata } from '@/lib/seo/metadata';
import { PAGE_TYPES } from '@/lib/seo/constants';
import { fetchComments } from '@/lib/server/actions/comments';

export const metadata = generateStaticPageMetadata(PAGE_TYPES.ABOUT);

export default async function AboutUsPage() {
  let heroBanners = [];
  let faqs = [];
  let story = [];
  //CHANGE GET FROM API
  let members = [];
  let reviews = [];

  try {
    const response = await http({
      url: 'about-us',
      method: 'GET',
    });

    if (response.data) {
      console.log('RESPONSE :', response.data.data);
      heroBanners = {
        data: [
          {
            image_desktop: response.data.data.main_banner,
            image_mobile: response.data.data.main_banner,
          },
        ],
      };
      story = response.data.data.section_banner;
      members = response.data.data.team_members;
      reviews = response.data.data.companion_reviews;
      faqs = response.data.data.faqs;
    }
  } catch (err) {
    console.log('Error fetching about us data :', err);
  }
  console.log('HERO BANNERS :', heroBanners);

  return (
    <section className="w-full">
      <div className="text-shade-black mb-13 w-full">
        <ReusableHero heroBanners={heroBanners} />
      </div>
      <div className="border-y-input mb-12 w-full border-y lg:border-0">
        <OurStory content={story.content} image={story.banner_image} />
      </div>
      <div className="border-b-input mb-12 w-full border-b lg:border-0">
        <TeamMembers members={members} />
      </div>
      <div className="mb-12 w-full">
        <Reviews reviews={reviews} />
      </div>
      <FAQ faqs={faqs} />
    </section>
  );
}
