// Database-backed content is resolved per request; render blocking so metadata stays in <head>.
export const instant = false;

import { Suspense } from "react";
import NewsList from "@/components/NewsList";
import { getNewsSummaries } from "@/lib/cms";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "News",
  description: "News, guides and stories from the world of Ajrak and global trade.",
  path: "/news",
});

export const newsArticles = [
  {
    slug: "ajrak-impex-owner-visits-iccces-2026",
    title: "Ajrak Impex Owner Attends International Conference on Climate Change & Sustainable Development",
    date: "28 Nov 2026",
    tag: "Company News",
    text: "A visit to the international conference highlighting research, innovation, sustainability and global academic collaboration.",
    images: [
      {
        src: "/images/articles/blog1-image1.jpeg",
        alt: "Ajrak Impex owner and attendees at the ICCCES conference",
        width: 1536,
        height: 864,
        type: "image/jpeg",
      },
      {
        src: "/images/articles/blog1-image2.jpeg",
        alt: "Attendees gathered for a session at the ICCCES conference",
      },
      {
        src: "/images/articles/blog1-image3.jpeg",
        alt: "Conference attendees gathered outside the venue",
      },
    ],
    sections: [
      {
        heading: "Visit to an international conference",
        paragraphs: [
          "On November 28, 2026, the owner of Ajrak Impex International visited the 3rd International Conference on Climate Change and Environmental Sustainability (ICCCES'26), associated with the international collaboration between Benazir Bhutto Shaheed University of Technology and Skill Development (BBS-UTECH), Pakistan, and the University of Technology Sydney (UTS), Australia.",
          "The event brought together academic and research communities to highlight the importance of international cooperation, innovation and sustainable development.",
        ],
      },
      {
        heading: "A milestone in Pakistan-Australia collaboration",
        paragraphs: [
          "During the conference, BBS-UTECH and the Institute for Sustainable Futures at UTS officially signed a Memorandum of Understanding (MoU) on November 28, 2026.",
          "The agreement focuses on collaborative research in climate change, renewable energy, water resource management, artificial intelligence for sustainable development and the circular economy.",
        ],
      },
      {
        heading: "Learning and exploring new opportunities",
        paragraphs: [
          "The visit provided an opportunity to observe developments in research, technology and sustainability while gaining insights into international academic and professional collaboration.",
          "Ajrak Impex International values opportunities to stay connected with developments in innovation, business and sustainable practices that contribute to a better future.",
        ],
      },
    ],
  },
];

export default async function NewsPage() {
  // Send only what the list needs; full article bodies stay on the server.
  const articles = (await getNewsSummaries()).map(({ slug, title, date, publishedAt, tag, text, image, isDb, id }) => ({
    slug,
    title,
    date,
    publishedAt,
    tag,
    text,
    image,
    isDb,
    id,
  }));
  return (
    <Suspense fallback={null}>
      <NewsList articles={articles} />
    </Suspense>
  );
}
