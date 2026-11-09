import { redirect } from "next/navigation";

export const instant = false;

export default function RecruiterIndexPage() {
  redirect("/recruiter/dashboard");
}
