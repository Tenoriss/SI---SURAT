import { redirect } from "next/navigation";
import { getCurrentUser, roleHome } from "@/lib/auth";

/** Halaman utama: arahkan sesuai sesi login */
export default async function Beranda() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  redirect(roleHome(user.role));
}
