import { AboutForm, HomeForm } from "@/components/admin/ContentForms";
import { getAboutContent, getHomeContent } from "@/lib/content";

export const dynamic = "force-dynamic";

export default async function AdminPages() {
  const [home, about] = await Promise.all([getHomeContent(), getAboutContent()]);
  return (
    <div className="admin-pages">
      <div className="admin-list-head">
        <div>
          <p className="label">páginas</p>
          <h1>Textos do site</h1>
        </div>
      </div>
      <HomeForm initial={home} />
      <AboutForm initial={about} />
    </div>
  );
}
