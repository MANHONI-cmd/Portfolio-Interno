document.addEventListener("DOMContentLoaded", () => {

    /* ==========================================================
       ELEMENTOS
    ========================================================== */

    const grid = document.getElementById("catGrid");

    const txtBusca = document.querySelector(".cat-search");
    const selCategoria = document.querySelector(".cat-filter");
    const selSegmento = document.querySelector(".cat-segmento");
    const selAutor = document.querySelector(".cat-author");

    const abaTodos = document.querySelector('[data-tab="todos"]');
    const abaFavoritos = document.querySelector('[data-tab="favoritos"]');

    const contadorTodos = document.getElementById("countTodos");
    const contadorFavoritos = document.getElementById("countFavoritos");

    const resultado = document.querySelector(".cat-resultado");
    const filtros = document.querySelector(".cat-filtros");

    const previewModal = document.getElementById("previewModal");
    const previewImage = document.getElementById("previewImage");

    /* ==========================================================
       CONFIGURAÇÕES
    ========================================================== */

    const STORAGE_KEY = "catalogo-favoritos";

    let modelos = [];

    let abaAtual = "todos";

    /* ==========================================================
       FAVORITOS
    ========================================================== */

    function favoritos() {

        return JSON.parse(

            localStorage.getItem(STORAGE_KEY) || "[]"

        );

    }

    function salvarFavoritos(lista){

        localStorage.setItem(

            STORAGE_KEY,

            JSON.stringify(lista)

        );

    }

    function favorito(id){

        return favoritos().includes(id);

    }

    function alternarFavorito(id){

        let lista = favoritos();

        if(lista.includes(id)){

            lista = lista.filter(item => item !== id);

        }else{

            lista.push(id);

        }

        salvarFavoritos(lista);

        atualizarAbas();

        filtrar();

    }

    /* ==========================================================
       UTILITÁRIOS
    ========================================================== */

    function normalizar(texto=""){

        return texto

            .toLowerCase()

            .normalize("NFD")

            .replace(/[\u0300-\u036f]/g,"");

    }

    function categoriaNome(cat){

        const categorias = {

            institucional:"Institucional",

            landing:"Landing Page",

            loja:"Loja Virtual"

        };

        return categorias[cat] || cat;

    }

    /* ==========================================================
       SEGMENTOS
    ========================================================== */

    function preencherSegmentos(){

        const lista = [

            ...new Set(

                modelos

                .map(item => item.segmento)

                .filter(Boolean)

            )

        ].sort();

        selSegmento.innerHTML =

            '<option value="">Todos os Segmentos</option>';

        lista.forEach(segmento=>{

            const option = document.createElement("option");

            option.value = segmento;

            option.textContent = segmento;

            selSegmento.appendChild(option);

        });

    }

    /* ==========================================================
       ABAS
    ========================================================== */

    function atualizarAbas(){

        contadorTodos.textContent = modelos.length;

        contadorFavoritos.textContent = favoritos().length;

        abaTodos.classList.toggle(

            "active",

            abaAtual === "todos"

        );

        abaFavoritos.classList.toggle(

            "active",

            abaAtual === "favoritos"

        );

    }

    /* ==========================================================
       CARREGAMENTO
    ========================================================== */

    grid.innerHTML = `

        <div class="col-12 text-center py-5">

            Carregando catálogo...

        </div>

    `;

    fetch("modelos.json")

        .then(res => res.json())

        .then(data=>{

            modelos = [...data].reverse();

            preencherSegmentos();

            atualizarAbas();

            filtrar();

        })

        .catch(()=>{

            grid.innerHTML = `

                <div class="col-12 text-center py-5">

                    Erro ao carregar modelos.

                </div>

            `;

        });
    /* ==========================================================
       RENDERIZAÇÃO
    ========================================================== */

    function render(lista){

        grid.innerHTML = "";

        if(lista.length === 0){

            grid.innerHTML = `
                <div class="col-12 text-center py-5">
                    <h5>Nenhum modelo encontrado.</h5>
                </div>
            `;

            resultado.textContent = "0 resultados";

            filtros.textContent = "";

            return;

        }

        resultado.textContent = `${lista.length} resultado(s)`;

        lista.forEach(modelo=>{

            const card = document.createElement("div");

            card.className = "col-xl-4 col-lg-4 col-md-6 mb-4";

            card.innerHTML = `

            <article class="cat-card cat-${modelo.categoria}">

                <div class="cat-card-actions">

                    <button
                        class="cat-favorite-btn ${favorito(modelo.id) ? "active" : ""}"
                        data-id="${modelo.id}"
                        title="Favoritar">

                        ★

                    </button>

                    <button
                        class="cat-preview-btn"
                        data-img="${modelo.thumb}"
                        title="Visualizar">

                        🔍

                    </button>

                </div>

                <div class="cat-card-thumb">

                    <img
                        src="${modelo.thumb}"
                        alt="${modelo.nome}"
                        loading="lazy"
                        onerror="this.src='img/fallback.png';">

                </div>

                <div class="cat-card-body">

                    <h2 class="cat-card-nome">

                        ${modelo.nome}

                    </h2>

                    <div class="cat-card-meta">

                        <span class="cat-card-categoria cat-cat-${modelo.categoria}">

                            ${categoriaNome(modelo.categoria)}

                        </span>

                        <span class="cat-tag cat-tag-segmento">

                            ${modelo.segmento}

                        </span>

                        ${modelo.tags.map(tag=>`

                            <span class="cat-tag cat-tag-${normalizar(tag)}">

                                ${tag}

                            </span>

                        `).join("")}

                    </div>

                    <p class="cat-card-descricao">

                        ${modelo.descricao}

                    </p>

                    <a
                        href="${modelo.link}"
                        target="_blank"
                        class="cat-card-link">

                        Acessar modelo →

                    </a>

                </div>

            </article>

            `;

            grid.appendChild(card);

        });

        bindEventos();

    }

    /* ==========================================================
       EVENTOS DOS CARDS
    ========================================================== */

    function bindEventos(){

        document

        .querySelectorAll(".cat-favorite-btn")

        .forEach(botao=>{

            botao.onclick = e=>{

                e.preventDefault();

                e.stopPropagation();

                alternarFavorito(

                    botao.dataset.id

                );

            };

        });

        document

        .querySelectorAll(".cat-preview-btn")

        .forEach(botao=>{

            botao.onclick = e=>{

                e.preventDefault();

                e.stopPropagation();

                previewImage.src =

                    botao.dataset.img;

                bootstrap.Modal

                    .getOrCreateInstance(previewModal)

                    .show();

            };

        });

    }

    /* ==========================================================
       EVENTOS DAS ABAS
    ========================================================== */

    abaTodos.addEventListener("click",()=>{

        abaAtual = "todos";

        atualizarAbas();

        filtrar();

    });

    abaFavoritos.addEventListener("click",()=>{

        abaAtual = "favoritos";

        atualizarAbas();

        filtrar();

    });
        /* ==========================================================
       FILTROS
    ========================================================== */

    function filtrar(){

        const busca = normalizar(

            txtBusca.value

        );

        const categoria =

            selCategoria.value;

        const segmento =

            selSegmento.value;

        const autor =

            selAutor.value;

        const lista = modelos.filter(modelo=>{

            /* ------------------------
               Busca
            ------------------------ */

            const matchBusca =

                normalizar(modelo.nome)

                .includes(busca)

                ||

                normalizar(modelo.descricao)

                .includes(busca);

            /* ------------------------
               Categoria
            ------------------------ */

            const matchCategoria =

                !categoria ||

                modelo.categoria === categoria;

            /* ------------------------
               Segmento
            ------------------------ */

            const matchSegmento =

                !segmento ||

                modelo.segmento === segmento;

            /* ------------------------
               Autor
            ------------------------ */

            const matchAutor =

                !autor ||

                modelo.tags.includes(autor);

            /* ------------------------
               Favoritos
            ------------------------ */

            const matchFavoritos =

                abaAtual === "todos"

                ||

                favorito(modelo.id);

            return (

                matchBusca &&

                matchCategoria &&

                matchSegmento &&

                matchAutor &&

                matchFavoritos

            );

        });

        render(lista);

        /* ------------------------
           Texto dos filtros
        ------------------------ */

        const filtrosAtivos = [];

        if(categoria){

            filtrosAtivos.push(

                categoriaNome(categoria)

            );

        }

        if(segmento){

            filtrosAtivos.push(

                segmento

            );

        }

        if(autor){

            filtrosAtivos.push(

                autor

            );

        }

        if(abaAtual === "favoritos"){

            filtrosAtivos.push(

                "Favoritos"

            );

        }

        filtros.textContent =

            filtrosAtivos.length

            ?

            filtrosAtivos.join(" • ")

            :

            "";

    }

    /* ==========================================================
       EVENTOS DOS FILTROS
    ========================================================== */

    txtBusca.addEventListener(

        "input",

        filtrar

    );

    selCategoria.addEventListener(

        "change",

        filtrar

    );

    selSegmento.addEventListener(

        "change",

        filtrar

    );

    selAutor.addEventListener(

        "change",

        filtrar

    );

    /* ==========================================================
       ENTER NO CAMPO DE BUSCA
    ========================================================== */

    txtBusca.addEventListener("keydown",e=>{

        if(e.key==="Enter"){

            e.preventDefault();

            filtrar();

        }

    });

});