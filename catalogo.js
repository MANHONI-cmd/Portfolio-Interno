document.addEventListener("DOMContentLoaded", () => {

  const grid = document.getElementById("catGrid");
  const searchInput = document.querySelector(".cat-search");
  const filterSelect = document.querySelector(".cat-filter");
  const authorSelect = document.querySelector(".cat-author");

  let modelos = [];

  fetch("modelos.json")
    .then(res => res.json())
    .then(data => {
      modelos = data;
      renderCards(modelos);
    });

  function renderCards(lista) {
    grid.innerHTML = "";

    lista.forEach(m => {
      const col = document.createElement("div");
      col.className = "col-xl-4 col-lg-4 col-md-6 mb-4";

      col.innerHTML = `
        <article class="cat-card cat-${m.categoria}">
          <div class="cat-card-thumb">
            <img src="${m.thumb}" alt="${m.nome}">
          </div>

          <div class="cat-card-body">
            <h2 class="cat-card-nome">${m.nome}</h2>

            <div class="cat-card-meta">
              <span class="cat-card-categoria cat-cat-${m.categoria}">
                ${formatCategoria(m.categoria)}
              </span>

              ${renderTags(m.tags)}
            </div>

            <p class="cat-card-descricao">
              ${m.descricao}
            </p>

            <a href="${m.link}" class="cat-card-link" target="_blank">
              Acessar modelo
            </a>
          </div>
        </article>
      `;

      grid.appendChild(col);
    });
  }

  function renderTags(tags) {
    return tags.map(tag => {
      const classe = tag.toLowerCase();
      return `<span class="cat-tag cat-tag-${classe}">${tag}</span>`;
    }).join("");
  }

  function formatCategoria(cat) {
    return {
      institucional: "Institucional",
      landing: "Landing Page",
      loja: "Loja Virtual"
    }[cat];
  }

function filtrar() {
  const termo = searchInput.value.toLowerCase();
  const categoria = filterSelect.value;
  const autor = authorSelect.value;

  const filtrados = modelos.filter(m => {

    const matchTexto =
      m.nome.toLowerCase().includes(termo) ||
      m.descricao.toLowerCase().includes(termo);

    const matchCategoria =
      !categoria || m.categoria === categoria;

    const matchAutor =
      !autor || m.tags.includes(autor);

    return matchTexto && matchCategoria && matchAutor;
  });

  renderCards(filtrados);
}

  searchInput.addEventListener("input", filtrar);
  filterSelect.addEventListener("change", filtrar);
  authorSelect.addEventListener("change", filtrar);

});
