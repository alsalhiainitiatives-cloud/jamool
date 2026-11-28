import { redirect } from "next/navigation";

type Props = { params: Promise<{ slug: string }> };

/** The book now lives at the story's own address. */
export default async function ReadPage({ params }: Props) {
  redirect(`/stories/${(await params).slug}`);
}
