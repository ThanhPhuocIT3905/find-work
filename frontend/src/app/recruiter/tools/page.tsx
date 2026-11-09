import { redirect } from "next/navigation";

export const instant = false;

export default function RecruiterToolsIndexPage() {
  redirect("/recruiter/ai-tools");
}
