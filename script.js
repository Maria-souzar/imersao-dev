// ...existing code...
let cardContainer;
let campoBusca;
let dados = [];
let debounceTimer;

// Ao carregar a página, busca os dados uma vez e renderiza todos os itens
document.addEventListener("DOMContentLoaded", async () => {
    cardContainer = document.querySelector(".card-container");
    campoBusca = document.querySelector("header input");

    // Carrega dados e exibe todos ao abrir a página
    await loadData();
    renderizarCards(dados);

    // Debounce para busca enquanto digita
    if (campoBusca) {
        campoBusca.addEventListener("input", () => {
            clearTimeout(debounceTimer);
            debounceTimer = setTimeout(iniciarBusca, 250);
        });
    }
});

async function loadData() {
    if (dados.length) return dados; // evita fetch duplicado
    try {
        const resposta = await fetch("data.json");
        if (!resposta.ok) throw new Error(`HTTP ${resposta.status}`);
        dados = await resposta.json();

        // Normaliza a propriedade 'numero' caso exista variação no JSON
        dados = dados.map(item => ({
            ...item,
            numero: item.numero ?? item.Numero ?? item['Número'] ?? ""
        }));

        return dados;
    } catch (error) {
        console.error("Erro ao carregar data.json:", error);
        dados = [];
        return dados;
    }
}

// Executa a busca com base no input; campo vazio => mostra todos os dados
async function iniciarBusca() {
    const termo = (campoBusca?.value || "").trim();
    await loadData();

    if (!termo) {
        // mostra todos quando o campo estiver vazio
        renderizarCards(dados);
        return;
    }

    const termoMinus = termo.toLowerCase();

    const dadosFiltrados = dados.filter(dado =>
        (dado.nome || "").toLowerCase().includes(termoMinus) ||
        (dado.equipe || "").toLowerCase().includes(termoMinus)
    );

    renderizarCards(dadosFiltrados);
}

// Renderiza lista de cards; recebe a lista a exibir
function renderizarCards(lista) {
    if (!cardContainer) return;
    cardContainer.innerHTML = ""; // limpa antes de renderizar

    if (!lista || lista.length === 0) {
        cardContainer.innerHTML = "<p>Nenhum resultado encontrado.</p>";
        return;
    }

    for (let dado of lista) {
        let article = document.createElement("article");
        article.classList.add("card");
        article.innerHTML = `
        <h2>${dado.nome || ""}</h2>
        <p>Equipe: ${dado.equipe || ""}</p>
        <p>País: ${dado.pais || ""}</p>
        <p>Número: ${dado.numero || ""}</p>
        `;
        cardContainer.appendChild(article);
    }
}
// ...existing code...