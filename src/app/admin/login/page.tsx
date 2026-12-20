import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";

// Signed-out visitors see the login form from the admin layout.
// Signed-in visitors are sent straight to the article list.
export default async function AdminLoginPage() {
  if (await getAdminSession()) redirect("/admin/articles");
  return null;
}
