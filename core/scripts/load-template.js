const RESOLVABLE_ATTRIBUTES = ['src', 'href'];

function resolveRelativeAttributes(content, baseUrl) {
  RESOLVABLE_ATTRIBUTES.forEach((attribute) => {
    const dataAttribute = `data-resolve-${attribute}`;

    content.querySelectorAll(`[${dataAttribute}]`).forEach((element) => {
      const relativePath = element.getAttribute(dataAttribute);
      element.setAttribute(attribute, new URL(relativePath, baseUrl).href);
      element.removeAttribute(dataAttribute);
    });
  });
}

export async function loadTemplate(url) {
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`No se pudo cargar la plantilla: ${url}`);
  }

  const template = document.createElement('template');
  template.innerHTML = (await response.text()).trim();
  resolveRelativeAttributes(template.content, url);

  return template.content;
}
