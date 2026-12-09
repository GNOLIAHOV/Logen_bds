import { ArticleAdminManager } from "@/components/admin/ArticleAdminManager";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function AdminArticlesPage() {
  const items = await prisma.article.findMany({ orderBy: { createdAt: "desc" } });
  return <ArticleAdminManager initialItems={items} />;
}
