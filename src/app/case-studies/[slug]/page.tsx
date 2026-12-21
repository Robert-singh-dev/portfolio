import type { Metadata } from "next";
import { notFound } from "next/navigation";
import CaseStudyArticle from "@/components/CaseStudyArticle";
import { CASE_STUDY_POSTS, getCaseStudyPost } from "@/data/caseStudies";

interface CaseStudyRouteProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return CASE_STUDY_POSTS.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({
  params,
}: CaseStudyRouteProps): Promise<Metadata> {
  const { slug } = await params;
  const post = getCaseStudyPost(slug);
  if (!post) {
    return { title: "Case Study Not Found — Robert Singh" };
  }
  return {
    title: `${post.title} — Robert Singh`,
    description: post.excerpt,
  };
}

export default async function CaseStudyPostPage({
  params,
}: CaseStudyRouteProps) {
  const { slug } = await params;
  const post = getCaseStudyPost(slug);

  if (!post) {
    notFound();
  }

  return <CaseStudyArticle post={post} />;
}
