import getDados from "./getDados.js";

const params = new URLSearchParams(window.location.search);
const serieId = params.get('id');

const listaTemporadas = document.getElementById('temporadas-select');
const fichaSerie = document.getElementById('temporadas-episodios');
const fichaDescricao = document.getElementById('ficha-descricao');

/* ==============================
   CARREGAR INFORMAÇÕES DA SÉRIE
================================ */
function carregarInfoSerie() {
    getDados(`/series/${serieId}`)
        .then(data => {
            fichaDescricao.innerHTML = `
                <img src="${data.poster}" alt="${data.titulo}" />
                <div>
                    <h2>${data.titulo}</h2>
                    <div class="descricao-texto">
                        <p><b>Média de avaliações:</b> ${data.avaliacao}</p>
                        <p>${data.sinopse}</p>
                        <p><b>Estrelando:</b> ${data.elenco}</p>
                    </div>
                </div>
            `;
        })
        .catch(error => {
            console.error('Erro ao obter informações da série:', error);
        });
}

/* ==============================
   CARREGAR TEMPORADAS (SELECT)
================================ */
function carregarTemporadas() {
    getDados(`/series/${serieId}/temporadas/todas`)
        .then(data => {
            const temporadasUnicas = [...new Set(
                data.map(item => item.temporada)
            )];

            listaTemporadas.innerHTML = '';

            const optionDefault = document.createElement('option');
            optionDefault.value = '';
            optionDefault.textContent = 'Selecione uma opção';
            listaTemporadas.appendChild(optionDefault);

            temporadasUnicas.forEach(temporada => {
                const option = document.createElement('option');
                option.value = temporada;
                option.textContent = `Temporada ${temporada}`;
                listaTemporadas.appendChild(option);
            });

            const optionTodas = document.createElement('option');
            optionTodas.value = 'todas';
            optionTodas.textContent = 'Todas as temporadas';
            listaTemporadas.appendChild(optionTodas);

            const optionTop = document.createElement('option');
            optionTop.value = 'top';
            optionTop.textContent = '⭐ Top 5 episódios';
            listaTemporadas.appendChild(optionTop);
        })
        .catch(error => {
            console.error('Erro ao obter temporadas:', error);
        });
}

/* ==============================
   EPISÓDIOS POR TEMPORADA / TODAS
================================ */
function carregarEpisodios() {
    const valorSelecionado = listaTemporadas.value;

    if (!valorSelecionado) {
        fichaSerie.innerHTML = '';
        return;
    }

    getDados(`/series/${serieId}/temporadas/${valorSelecionado}`)
        .then(data => {
            fichaSerie.innerHTML = '';

            const temporadasUnicas = [...new Set(
                data.map(item => item.temporada)
            )];

            temporadasUnicas.forEach(temporada => {
                const tituloTemporada = document.createElement('p');
                tituloTemporada.innerHTML = `<b>Temporada ${temporada}</b>`;
                fichaSerie.appendChild(tituloTemporada);

                const ul = document.createElement('ul');
                ul.className = 'episodios-lista';

                ul.innerHTML = data
                    .filter(ep => ep.temporada === temporada)
                    .map(ep => `
                        <li>
                            ${ep.numeroEpisodio} - ${ep.titulo}
                        </li>
                    `)
                    .join('');

                fichaSerie.appendChild(ul);
            });
        })
        .catch(error => {
            console.error('Erro ao obter episódios:', error);
        });
}

/* ==============================
   TOP 5 EPISÓDIOS
================================ */
function carregarTopEpisodios() {
    getDados(`/series/${serieId}/temporadas/top`)
        .then(data => {
            fichaSerie.innerHTML = '';

            const titulo = document.createElement('p');
            titulo.innerHTML = '<b>⭐ Top 5 episódios</b>';
            fichaSerie.appendChild(titulo);

            const ul = document.createElement('ul');
            ul.className = 'episodios-lista';

            ul.innerHTML = data.map(ep => `
                <li>
                    T${ep.temporada}E${ep.numeroEpisodio} - ${ep.titulo}
                </li>
            `).join('');

            fichaSerie.appendChild(ul);
        })
        .catch(error => {
            console.error('Erro ao obter top episódios:', error);
        });
}

/* ==============================
   EVENTO DO SELECT
================================ */
listaTemporadas.addEventListener('change', () => {
    if (listaTemporadas.value === 'top') {
        carregarTopEpisodios();
    } else {
        carregarEpisodios();
    }
});

/* ==============================
   INIT
================================ */
carregarInfoSerie();
carregarTemporadas();
