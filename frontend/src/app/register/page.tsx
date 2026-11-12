import { redirect } from "next/navigation";

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const resolved = await searchParams;
  const params = new URLSearchParams();
  params.set("mode", "register");
  
  if (typeof resolved.redirect === "string") {
    params.set("redirect", resolved.redirect);
  }
  if (typeof resolved.role === "string") {
    params.set("role", resolved.role);
  }

  redirect(`/login?${params.toString()}`);
}