const pageTemplate = Handlebars.compile(`
  <header class="intro">
    <div>
      <p class="eyebrow"><img src="/resource/book.png" alt="" width="18" height="18">Книжный магазин</p>
      <h1>Поступления книг</h1>
    </div>
    <img src="/resource/books.jpg" alt="Книги на полках" width="290" height="130">
  </header>
  <div class="layout">
    <section class="panel" aria-labelledby="form-title">
      <h2 id="form-title">Новая книга</h2>
      <form id="book-form">
        <div class="fields">
          <label>ID книги<input name="id" type="number" min="1" max="9007199254740991" step="1" required></label>
          <label>Количество страниц<input name="pages" type="number" min="1" max="9007199254740991" step="1" required></label>
          <label class="wide">ФИО автора<input name="author" maxlength="100" required></label>
          <label class="wide">Название книги<input name="title" maxlength="120" required></label>
          <label class="wide">Издательство<input name="publisher" maxlength="100" required></label>
        </div>
        <div class="actions">
          <button type="submit" class="primary">Ввести данные</button>
          <button type="reset">Очистить форму</button>
        </div>
      </form>
    </section>
    <section class="panel" aria-labelledby="catalog-title">
      <h2 id="catalog-title">Каталог поступлений</h2>
      <label>Книга по ID<select id="book-id"></select></label>
      <div class="actions">
        <button type="button" id="show-all">Показать все</button>
        <button type="button" id="show-one">Показать по ID</button>
        <button type="button" id="delete-book" class="danger">Удалить по ID</button>
      </div>
      <p id="status" role="status"></p>
      <div id="books"></div>
    </section>
  </div>
`);

const optionsTemplate = Handlebars.compile(`
  <option value="">Выберите книгу</option>
  {{#each books}}
    <option value="{{id}}">ID {{id}} · {{title}}</option>
  {{/each}}
`);

const booksTemplate = Handlebars.compile(`
  {{#if books}}
    <ol class="books">
      {{#each books}}
        <li>
          <h3>{{title}}</h3>
          <p>{{author}}</p>
          <p>{{publisher}} · {{pages}} стр.</p>
          <small>ID {{id}}</small>
        </li>
      {{/each}}
    </ol>
  {{else}}
    <p class="empty">В каталоге пока нет книг.</p>
  {{/if}}
`);
