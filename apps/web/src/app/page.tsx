import { redirect } from "next/navigation";

// Sprint 1 (T-008, Louay): redirect to /login when the user is not authenticated.
export default function HomePage() {
  redirect("/dashboard");
}
