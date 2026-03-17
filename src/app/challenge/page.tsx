import { getDueReviews } from "@/services/db/queries/reviews";
import { getPersonalBests } from "@/services/db/queries/challenges";
import ChallengeClient from "./challenge-client";

export const metadata = {
  title: "Challenge Mode — NEXUS",
  description: "Test your speed",
};

export default function ChallengePage() {
  const items = getDueReviews(50);
  const personalBests = getPersonalBests();

  return <ChallengeClient items={items} personalBests={personalBests} />;
}
