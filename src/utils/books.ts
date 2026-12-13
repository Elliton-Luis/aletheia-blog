import type { CollectionEntry } from 'astro:content';

export type Book = CollectionEntry<'books'>;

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
