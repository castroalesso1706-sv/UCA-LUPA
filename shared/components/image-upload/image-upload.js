const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const DRAGGING_CLASS = 'is-dragging';
const FILLED_CLASS = 'is-filled';

let instanceCount = 0;

function createElement(tag, className, text) {
  const element = document.createElement(tag);
  element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

export class ImageUpload {
  #root;
  #maxFiles;
  #onChange;
  #input;
  #zone;
  #empty;
  #filled;
  #previews;
  #status;
  #addMore;
  #entries = [];

  constructor(root, { name, maxFiles = 5, onChange } = {}) {
    instanceCount += 1;

    this.#root = root;
    this.#maxFiles = maxFiles;
    this.#onChange = onChange;

    this.#render(name, `image-upload-${instanceCount}`);
    this.#bindEvents();
  }

  get files() {
    return this.#entries.map(({ file }) => file);
  }

  focus() {
    this.#input.focus();
  }

  reset() {
    this.#entries.forEach(({ url }) => URL.revokeObjectURL(url));
    this.#entries = [];
    this.#update({ notify: false });
  }

  #render(name, id) {
    this.#root.classList.add('image-upload');

    this.#input = createElement('input', 'visually-hidden image-upload__input');
    this.#input.type = 'file';
    this.#input.id = `${id}-input`;
    this.#input.name = name;
    this.#input.accept = ACCEPTED_TYPES.join(',');
    this.#input.multiple = true;

    this.#zone = createElement('div', 'image-upload__zone');

    this.#empty = createElement('label', 'image-upload__empty');
    this.#empty.htmlFor = this.#input.id;
    this.#empty.append(
      createElement('span', 'image-upload__camera'),
      createElement('span', 'image-upload__title', 'Tocar para adjuntar una fotografía'),
      createElement('span', 'image-upload__hint', 'Soporta JPG, PNG o captura directa'),
      createElement('span', 'image-upload__button', 'Adjuntar archivo'),
    );

    this.#filled = createElement('div', 'image-upload__filled');
    this.#filled.hidden = true;
    this.#previews = createElement('ul', 'image-upload__previews');
    this.#status = createElement('p', 'image-upload__status', 'Imagen capturada correctamente');
    this.#status.setAttribute('role', 'status');
    this.#addMore = createElement('label', 'image-upload__add', 'Agregar otra foto');
    this.#addMore.htmlFor = this.#input.id;
    this.#filled.append(this.#previews, this.#status, this.#addMore);

    this.#zone.append(this.#empty, this.#filled);
    this.#root.replaceChildren(this.#input, this.#zone);
  }

  #bindEvents() {
    this.#input.addEventListener('change', () => {
      this.#addFiles(this.#input.files);
      this.#input.value = '';
    });

    this.#previews.addEventListener('click', (event) => {
      const button = event.target.closest('[data-remove]');
      if (button) this.#remove(Number(button.dataset.remove));
    });

    ['dragenter', 'dragover'].forEach((type) => {
      this.#zone.addEventListener(type, (event) => {
        event.preventDefault();
        this.#zone.classList.add(DRAGGING_CLASS);
      });
    });

    ['dragleave', 'drop'].forEach((type) => {
      this.#zone.addEventListener(type, (event) => {
        event.preventDefault();
        this.#zone.classList.remove(DRAGGING_CLASS);
      });
    });

    this.#zone.addEventListener('drop', (event) => this.#addFiles(event.dataTransfer.files));
  }

  #addFiles(fileList) {
    const available = this.#maxFiles - this.#entries.length;
    const images = [...fileList].filter((file) => ACCEPTED_TYPES.includes(file.type)).slice(0, available);

    if (!images.length) return;

    this.#entries.push(...images.map((file) => ({ file, url: URL.createObjectURL(file) })));
    this.#update();
  }

  #remove(index) {
    const [removed] = this.#entries.splice(index, 1);
    if (removed) URL.revokeObjectURL(removed.url);
    this.#update();
    this.#input.focus();
  }

  #createPreview({ file, url }, index) {
    const item = createElement('li', 'image-upload__preview');
    const image = createElement('img', 'image-upload__image');
    const remove = createElement('button', 'image-upload__remove');

    image.src = url;
    image.alt = `Foto ${index + 1}: ${file.name}`;
    remove.type = 'button';
    remove.dataset.remove = String(index);
    remove.setAttribute('aria-label', `Quitar foto ${index + 1}`);

    item.append(image, remove);
    return item;
  }

  #update({ notify = true } = {}) {
    const count = this.#entries.length;
    const isFilled = count > 0;

    this.#previews.replaceChildren(...this.#entries.map((entry, index) => this.#createPreview(entry, index)));
    this.#status.textContent = count > 1 ? `${count} imágenes capturadas correctamente` : 'Imagen capturada correctamente';
    this.#addMore.hidden = count >= this.#maxFiles;
    this.#empty.hidden = isFilled;
    this.#filled.hidden = !isFilled;
    this.#zone.classList.toggle(FILLED_CLASS, isFilled);

    if (notify) this.#onChange?.(this.files);
  }
}
