class Book {
  constructor(id, author, title, publisher, pages) {
    this.id = id;
    this.author = author;
    this.title = title;
    this.publisher = publisher;
    this.pages = pages;
  }
}

class BookCatalog {
  constructor() {
    this.books = new Map();
  }

  add(book) {
    if (this.books.has(book.id)) {
      return false;
    }
    this.books.set(book.id, book);
    return true;
  }

  remove(id) {
    return this.books.delete(id);
  }

  find(id) {
    return this.books.get(id);
  }

  all() {
    return [...this.books.values()];
  }
}
