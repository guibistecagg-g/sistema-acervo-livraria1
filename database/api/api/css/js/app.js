const API_URL = 'api/livros.php';

const formLivro = document.getElementById('form-livro');
const formTitulo = document.getElementById('form-titulo');
const btnCancelar = document.getElementById('btn-cancelar');
const campoBusca = document.getElementById('campo-busca');
const tabelaLivros = document.getElementById('tabela-livros');
const feedbackEl = document.getElementById('feedback');

let debounceTimer = null;

document.addEventListener('DOMContentLoaded', () => {
    carregarAcervo();
});

// Busca dinâmica com debounce (300ms)
campoBusca.addEventListener('input', (e) => {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => {
        carregarAcervo(e.target.value.trim());
    }, 300);
});

// Submissão do formulário (Criar ou Atualizar)
formLivro.addEventListener('submit', async (e) => {
    e.preventDefault();

    const id = document.getElementById('livro-id').value;
    const payload = {
        titulo: document.getElementById('titulo').value.trim(),
        autor: document.getElementById('autor').value.trim(),
        isbn: document.getElementById('isbn').value.trim(),
        categoria: document.getElementById('categoria').value,
        preco: parseFloat(document.getElementById('preco').value),
        quantidade: parseInt(document.getElementById('quantidade').value, 10)
    };

    const method = id ? 'PUT' : 'POST';
    if (id) payload.id = parseInt(id, 10);

    try {
        const response = await fetch(API_URL, {
            method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        const result = await response.json();

        if (!response.ok) {
            mostrarFeedback(result.message || 'Erro ao processar solicitação.', 'error');
            return;
        }

        mostrarFeedback(result.message, 'success');
        resetarFormulario();
        carregarAcervo(campoBusca.value.trim());
    } catch (error) {
        mostrarFeedback('Erro de comunicação com o servidor.', 'error');
    }
});

btnCancelar.addEventListener('click', resetarFormulario);

async function carregarAcervo(busca = '') {
    try {
        const url = busca ? `${API_URL}?busca=${encodeURIComponent(busca)}` : API_URL;
        const response = await fetch(url);
        const result = await response.json();

        if (!response.ok) {
            mostrarFeedback(result.message || 'Erro ao carregar dados.', 'error');
            return;
        }

        atualizarDashboard(result.indicadores);
        renderizarTabela(result.data);
    } catch (error) {
        tabelaLivros.innerHTML = `<tr><td colspan="8" class="empty-msg">Não foi possível conectar à API. Verifique se o servidor PHP/MySQL está ativo.</td></tr>`;
    }
}

function atualizarDashboard(ind) {
    if (!ind) return;
    document.getElementById('ind-titulos').textContent = ind.total_titulos;
    document.getElementById('ind-exemplares').textContent = ind.total_exemplares;
    document.getElementById('ind-valor').textContent = formatarMoeda(ind.valor_total_acervo);
    document.getElementById('ind-baixo').textContent = ind.estoque_baixo;
}

function renderizarTabela(livros) {
    if (!livros || livros.length === 0) {
        tabelaLivros.innerHTML = `<tr><td colspan="8" class="empty-msg">Nenhum livro encontrado no acervo.</td></tr>`;
        return;
    }

    tabelaLivros.innerHTML = livros.map(livro => {
        const estoqueClass = Number(livro.quantidade) <= 5 ? 'badge-low' : 'badge-ok';
        return `
            <tr>
                <td>#${livro.id}</td>
                <td><strong>${escapeHTML(livro.titulo)}</strong></td>
                <td>${escapeHTML(livro.autor)}</td>
                <td>${escapeHTML(livro.isbn)}</td>
                <td>${escapeHTML(livro.categoria)}</td>
                <td>${formatarMoeda(livro.preco)}</td>
                <td><span class="${estoqueClass}">${livro.quantidade} un.</span></td>
                <td class="actions-cell">
                    <button class="btn btn-sm btn-edit" onclick="editarLivro(${livro.id})">Editar</button>
                    <button class="btn btn-sm btn-delete" onclick="excluirLivro(${livro.id}, '${escapeHTML(livro.titulo).replace(/'/g, "\\'")}')">Excluir</button>
                </td>
            </tr>
        `;
    }).join('');
}

async function editarLivro(id) {
    try {
        const response = await fetch(`${API_URL}?id=${id}`);
        const result = await response.json();

        if (!response.ok) {
            mostrarFeedback(result.message, 'error');
            return;
        }

        const livro = result.data;
        document.getElementById('livro-id').value = livro.id;
        document.getElementById('titulo').value = livro.titulo;
        document.getElementById('autor').value = livro.autor;
        document.getElementById('isbn').value = livro.isbn;
        document.getElementById('categoria').value = livro.categoria;
        document.getElementById('preco').value = livro.preco;
        document.getElementById('quantidade').value = livro.quantidade;

        formTitulo.textContent = `Editando Livro #${livro.id}`;
        document.getElementById('btn-salvar').textContent = 'Atualizar Livro';
        btnCancelar.classList.remove('hidden');
        window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (error) {
        mostrarFeedback('Erro ao buscar dados do livro.', 'error');
    }
}

async function excluirLivro(id, titulo) {
    if (!confirm(`Deseja realmente remover "${titulo}" do acervo?`)) return;

    try {
        const response = await fetch(`${API_URL}?id=${id}`, { method: 'DELETE' });
        const result = await response.json();

        if (!response.ok) {
            mostrarFeedback(result.message, 'error');
            return;
        }

        mostrarFeedback(result.message, 'success');
        carregarAcervo(campoBusca.value.trim());
    } catch (error) {
        mostrarFeedback('Erro ao excluir o livro.', 'error');
    }
}

function resetarFormulario() {
    formLivro.reset();
    document.getElementById('livro-id').value = '';
    formTitulo.textContent = 'Cadastrar Novo Livro';
    document.getElementById('btn-salvar').textContent = 'Salvar Livro';
    btnCancelar.classList.add('hidden');
}

function mostrarFeedback(mensagem, tipo) {
    feedbackEl.textContent = mensagem;
    feedbackEl.className = `feedback ${tipo}`;
    setTimeout(() => {
        feedbackEl.classList.add('hidden');
    }, 4500);
}

function formatarMoeda(valor) {
    return Number(valor).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

function escapeHTML(str) {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}
