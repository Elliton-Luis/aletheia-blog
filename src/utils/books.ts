import type { CollectionEntry } from 'astro:content';

export type Book = CollectionEntry<'books'>;

export interface BookProgress {
  currentPage?: number;
  totalPages?: number;
  percent?: number;
  pagesLabel?: string;
  percentLabel?: string;
}

const dateFormatter = new Intl.DateTimeFormat('pt-BR', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
});

export function formatBookDate(date?: Date): string | null {
  if (!date) return null;
  return dateFormatter.format(date).replace(/\s+de\s+/g, ' ').replace('.', '');
}

export function bookPath(book: Book): string {
  return `/leituras/${book.id}/`;
}

export function getBookProgress(book: Book): BookProgress {
  const { currentPage, totalPages, progress } = book.data;

  if (typeof currentPage === 'number' && typeof totalPages === 'number' && totalPages > 0) {
    const percent = Math.min(100, Math.max(0, Math.round((currentPage / totalPages) * 100)));
    return {
      currentPage,
      totalPages,
      percent,
      pagesLabel: `p. ${currentPage} de ${totalPages}`,
      percentLabel: `${percent}%`,
    };
  }

  if (progress) {
    const parsed = Number.parseInt(progress.replace(/[^0-9]/g, ''), 10);
    const percent = Number.isFinite(parsed) ? Math.min(100, Math.max(0, parsed)) : undefined;
    return {
      percent,
      percentLabel: progress,
    };
  }

  return {};
}

function bookSortTimestamp(book: Book): number {
  const ref = book.data.status === 'lido'
    ? (book.data.finishedAt ?? book.data.startedAt)
    : book.data.startedAt;
  return ref ? ref.valueOf() : 0;
}

export function splitBooksByStatus(books: Book[]): { reading: Book[]; read: Book[] } {
  const reading: Book[] = [];
  const read: Book[] = [];

  for (const book of books) {
    if (book.data.status === 'lendo') {
      reading.push(book);
    } else {
      read.push(book);
    }
  }

  const byNewest = (a: Book, b: Book) => {
    const diff = bookSortTimestamp(b) - bookSortTimestamp(a);
    if (diff !== 0) return diff;
    return a.data.title.localeCompare(b.data.title, 'pt-BR');
  };

  reading.sort(byNewest);
  read.sort(byNewest);

  return { reading, read };
}
