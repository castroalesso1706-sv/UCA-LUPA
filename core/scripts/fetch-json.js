export async function fetchJson(url) {
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`No se pudo cargar el recurso: ${url}`);
  }

  return response.json();
}
