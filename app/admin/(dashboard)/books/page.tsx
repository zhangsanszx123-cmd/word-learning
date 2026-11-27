import { Suspense } from "react";
import { PageLoading } from "@/components/admin/page-loading";
import { requireUser } from "@/lib/admin/auth";
import { db } from "@/lib/admin/db";
import { books, words } from "@/lib/admin/db/schema";
import { count, desc, eq } from "drizzle-orm";
import { Books } from "@/components/admin/books";
async function BooksPageContent() {
  await requireUser();
  const rows = await db
    .select({
      id: books.id,
      title: books.title,
      wordCount: books.wordCount,
      coverUrl: books.coverUrl,
      bookId: books.bookId,
      tags: books.tags,
      updatedAt: books.updatedAt,
      linkedWordCount: count(words.id),
    })
    .from(books)
    .leftJoin(words, eq(words.bookId, books.bookId))
    .groupBy(books.id)
    .orderBy(desc(books.createdAt), books.id);
  return (
    <Books
      books={rows.map((book) => ({
        ...book,
        updatedAt: book.updatedAt.toISOString(),
      }))}
    />
  );
}

export default function BooksPage() {
  return (
    <Suspense fallback={<PageLoading label="正在加载单词书…" />}>
      <BooksPageContent />
    </Suspense>
  );
}
