class BookView {
  constructor() {
    document.querySelector('#app').innerHTML = pageTemplate();
    this.select = document.querySelector('#book-id');
    this.output = document.querySelector('#books');
    this.status = document.querySelector('#status');
  }

  showOptions(books, selectedId = '') {
    this.select.innerHTML = optionsTemplate({ books });
    this.select.value = String(selectedId);
  }

  showBooks(books) {
    this.output.innerHTML = booksTemplate({ books });
  }

  notify(message) {
    this.status.textContent = message;
  }
}

const catalog = new BookCatalog();
const view = new BookView();
const form = document.querySelector('#book-form');

view.showOptions(catalog.all());
view.showBooks(catalog.all());

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const fields = new FormData(form);
  const id = Number(fields.get('id'));
  const author = fields.get('author').trim();
  const title = fields.get('title').trim();
  const publisher = fields.get('publisher').trim();
  const pages = Number(fields.get('pages'));

  if (!author || !title || !publisher) {
    view.notify('Заполните автора, название и издательство.');
    return;
  }
  if (!catalog.add(new Book(id, author, title, publisher, pages))) {
    view.notify('Книга с таким ID уже есть.');
    return;
  }

  form.reset();
  view.showOptions(catalog.all(), id);
  view.showBooks(catalog.all());
  view.notify('Книга добавлена.');
});

form.addEventListener('reset', () => view.notify(''));

document.querySelector('#show-all').addEventListener('click', () => {
  view.showBooks(catalog.all());
  view.notify('');
});

document.querySelector('#show-one').addEventListener('click', () => {
  const book = catalog.find(Number(view.select.value));
  if (!book) {
    view.notify('Выберите книгу в списке.');
    return;
  }
  view.showBooks([book]);
  view.notify('');
});

document.querySelector('#delete-book').addEventListener('click', () => {
  if (!catalog.remove(Number(view.select.value))) {
    view.notify('Выберите книгу в списке.');
    return;
  }
  view.showOptions(catalog.all());
  view.showBooks(catalog.all());
  view.notify('Книга удалена.');
});
