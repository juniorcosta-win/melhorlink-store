/**
 * loja-publica.js
 * Script para exibição da loja pública acessível via slug
 */

// =====================================================
// VARIÁVEIS GLOBAIS
// =====================================================
let lojaAtual = null;
let categoriasLoja = [];
let produtosLoja = [];
let carrinho = [];

// =====================================================
// INICIALIZAÇÃO
// =====================================================
document.addEventListener('DOMContentLoaded', async () => {
    initSupabase();
    await carregarLoja();
    setupEventListeners();
    carregarCarrinhoLocal();
});

// =====================================================
// CARREGAR LOJA PELO SLUG
// =====================================================
async function carregarLoja() {
    try {
        // Obter slug da URL
        const slug = obterSlugDaURL();
        
        if (!slug) {
            mostrarLojaInvalida();
            return;
        }
        
        console.log('Carregando loja com slug:', slug);
        
        // Buscar loja pelo slug
        const { data: loja, error } = await supabase
            .from('lojas')
            .select('*')
            .eq('slug', slug)
            .eq('status', 'publicada')
            .single();
        
        if (error || !loja) {
            console.error('Loja não encontrada:', error);
            mostrarLojaInvalida();
            return;
        }
        
        lojaAtual = loja;
        
        // Aplicar configurações visuais
        aplicarConfiguracoesVisuais(loja);
        
        // Carregar dados da loja
        await Promise.all([
            carregarCategorias(loja.id),
            carregarProdutos(loja.id)
        ]);
        
        // Renderizar componentes
        renderizarHeader(loja);
        renderizarBanner(loja);
        renderizarCategorias();
        renderizarProdutos();
        renderizarContato(loja);
        renderizarFooter(loja);
        
        // Mostrar loja
        document.getElementById('loading-overlay').style.display = 'none';
        document.getElementById('loja-container').style.display = 'block';
        
    } catch (error) {
        console.error('Erro ao carregar loja:', error);
        mostrarLojaInvalida();
    }
}

// =====================================================
// OBTER SLUG DA URL
// =====================================================
function obterSlugDaURL() {
    // Tentar obter de diferentes formatos de URL
    const pathname = window.location.pathname;
    const searchParams = new URLSearchParams(window.location.search);
    
    // Formato: /loja/meu-slug
    const match = pathname.match(/\/loja\/([^\/]+)/);
    if (match) {
        return match[1];
    }
    
    // Formato: ?slug=meu-slug
    if (searchParams.has('slug')) {
        return searchParams.get('slug');
    }
    
    // Formato: /pages/loja-publica.html?slug=meu-slug
    if (searchParams.has('slug')) {
        return searchParams.get('slug');
    }
    
    return null;
}

// =====================================================
// APLICAR CONFIGURAÇÕES VISUAIS
// =====================================================
function aplicarConfiguracoesVisuais(loja) {
    // Atualizar título da página
    document.title = loja.nome_loja;
    
    // Atualizar meta description
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc && loja.descricao_loja) {
        metaDesc.content = loja.descricao_loja;
    }
    
    // Atualizar theme-color
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme && loja.cor_primaria) {
        metaTheme.content = loja.cor_primaria;
    }
    
    // Atualizar favicon
    if (loja.favicon_url) {
        document.getElementById('favicon').href = loja.favicon_url;
    }
    
    // Atualizar variáveis CSS
    const dynamicStyles = document.getElementById('dynamic-styles');
    dynamicStyles.textContent = `
        :root {
            --cor-primaria: ${loja.cor_primaria || '#4CAF50'};
            --cor-secundaria: ${loja.cor_secundaria || '#667eea'};
            --cor-destaque: ${loja.cor_destaque || '#ff6b6b'};
            --cor-fundo: ${loja.cor_fundo || '#ffffff'};
        }
    `;
    
    // Aplicar cor de fundo
    document.body.style.backgroundColor = loja.cor_fundo || '#ffffff';
}

// =====================================================
// CARREGAR CATEGORIAS
// =====================================================
async function carregarCategorias(lojaId) {
    try {
        const { data, error } = await supabase
            .from('categorias')
            .select('*')
            .eq('loja_id', lojaId)
            .eq('ativo', true)
            .order('ordem', { ascending: true });
        
        if (error) throw error;
        categoriasLoja = data || [];
    } catch (error) {
        console.error('Erro ao carregar categorias:', error);
        categoriasLoja = [];
    }
}

// =====================================================
// CARREGAR PRODUTOS
// =====================================================
async function carregarProdutos(lojaId) {
    try {
        const { data, error } = await supabase
            .from('produtos')
            .select('*, categorias(nome, icone)')
            .eq('loja_id', lojaId)
            .eq('ativo', true)
            .order('created_at', { ascending: false });
        
        if (error) throw error;
        produtosLoja = data || [];
    } catch (error) {
        console.error('Erro ao carregar produtos:', error);
        produtosLoja = [];
    }
}

// =====================================================
// RENDERIZAR HEADER
// =====================================================
function renderizarHeader(loja) {
    const logoEl = document.getElementById('loja-logo');
    const nomeEl = document.getElementById('loja-nome');
    
    if (loja.logo_url) {
        logoEl.src = loja.logo_url;
        logoEl.style.display = 'block';
    } else {
        logoEl.style.display = 'none';
    }
    
    nomeEl.textContent = loja.nome_loja;
}

// =====================================================
// RENDERIZAR BANNER
// =====================================================
function renderizarBanner(loja) {
    const bannerSection = document.getElementById('loja-banner');
    const bannerImg = document.getElementById('banner-img');
    const bannerTitulo = document.getElementById('banner-titulo');
    const bannerDescricao = document.getElementById('banner-descricao');
    
    if (loja.banner_principal_url) {
        bannerImg.src = loja.banner_principal_url;
        bannerImg.style.height = `${loja.banner_altura || 400}px`;
        bannerTitulo.textContent = loja.nome_loja;
        bannerDescricao.textContent = loja.descricao_loja || '';
        bannerSection.style.display = 'block';
    } else {
        bannerSection.style.display = 'none';
    }
}

// =====================================================
// RENDERIZAR CATEGORIAS
// =====================================================
function renderizarCategorias() {
    const container = document.getElementById('categorias-grid');
    const section = document.getElementById('loja-categorias');
    
    if (categoriasLoja.length === 0) {
        section.style.display = 'none';
        return;
    }
    
    section.style.display = 'block';
    
    container.innerHTML = categoriasLoja.map(cat => `
        <div class="categoria-card" data-categoria="${cat.id}" onclick="filtrarPorCategoria('${cat.id}')">
            <span class="categoria-icone">${cat.icone || '📦'}</span>
            <span class="categoria-nome">${cat.nome}</span>
            <span class="categoria-qtd">${contarProdutosCategoria(cat.id)} produtos</span>
        </div>
    `).join('');
    
    // Adicionar filtros dinâmicos na seção de produtos
    const filtrosContainer = document.querySelector('.produtos-filter');
    filtrosContainer.innerHTML = `
        <button class="filter-btn active" data-filter="todos">Todos</button>
        ${categoriasLoja.map(cat => `
            <button class="filter-btn" data-filter="${cat.id}">${cat.icone || ''} ${cat.nome}</button>
        `).join('')}
    `;
    
    // Event listeners para filtros
    filtrosContainer.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            filtrosContainer.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            const filtro = btn.dataset.filter;
            if (filtro === 'todos') {
                renderizarProdutos();
            } else {
                renderizarProdutos(filtro);
            }
        });
    });
}

function contarProdutosCategoria(categoriaId) {
    return produtosLoja.filter(p => p.categoria_id === categoriaId).length;
}

function filtrarPorCategoria(categoriaId) {
    // Scroll até a seção de produtos
    document.getElementById('loja-produtos').scrollIntoView({ behavior: 'smooth' });
    
    // Ativar o filtro correspondente
    const filtrosContainer = document.querySelector('.produtos-filter');
    filtrosContainer.querySelectorAll('.filter-btn').forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.filter === categoriaId) {
            btn.classList.add('active');
        }
    });
    
    // Filtrar produtos
    renderizarProdutos(categoriaId);
}

// =====================================================
// RENDERIZAR PRODUTOS
// =====================================================
function renderizarProdutos(categoriaId = null) {
    const container = document.getElementById('produtos-grid');
    
    let produtos = produtosLoja;
    if (categoriaId) {
        produtos = produtosLoja.filter(p => p.categoria_id === categoriaId);
    }
    
    if (produtos.length === 0) {
        container.innerHTML = `
            <div class="sem-produtos">
                <i class="fas fa-box-open"></i>
                <p>Nenhum produto encontrado</p>
            </div>
        `;
        return;
    }
    
    container.innerHTML = produtos.map(produto => {
        const precoOriginal = produto.preco_original || produto.preco;
        const precoAtual = produto.preco;
        const temDesconto = precoOriginal > precoAtual;
        const percentDesconto = temDesconto ? Math.round((1 - precoAtual / precoOriginal) * 100) : 0;
        
        return `
            <div class="produto-card" data-produto="${produto.id}">
                ${temDesconto ? `<span class="produto-desconto">-${percentDesconto}%</span>` : ''}
                ${produto.destaque ? '<span class="produto-destaque"><i class="fas fa-fire"></i></span>' : ''}
                
                <div class="produto-imagem" onclick="abrirProduto('${produto.id}')">
                    <img src="${produto.imagem_principal || 'https://via.placeholder.com/300x300?text=Sem+Imagem'}" alt="${produto.nome}">
                </div>
                
                <div class="produto-info">
                    <span class="produto-categoria">${produto.categorias?.icone || ''} ${produto.categorias?.nome || ''}</span>
                    <h3 class="produto-nome" onclick="abrirProduto('${produto.id}')">${produto.nome}</h3>
                    
                    <div class="produto-precos">
                        ${temDesconto ? `<span class="preco-original">R$ ${formatarPreco(precoOriginal)}</span>` : ''}
                        <span class="preco-atual">R$ ${formatarPreco(precoAtual)}</span>
                    </div>
                    
                    <button class="btn-adicionar" onclick="adicionarAoCarrinho('${produto.id}')">
                        <i class="fas fa-cart-plus"></i> Adicionar
                    </button>
                </div>
            </div>
        `;
    }).join('');
}

// =====================================================
// RENDERIZAR CONTATO
// =====================================================
function renderizarContato(loja) {
    const container = document.getElementById('contato-content');
    const section = document.getElementById('loja-contato');
    
    const temContato = loja.email_contato || loja.telefone_contato || loja.endereco || loja.whatsapp_url;
    
    if (!temContato) {
        section.style.display = 'none';
        return;
    }
    
    section.style.display = 'block';
    
    container.innerHTML = `
        <div class="contato-grid">
            ${loja.email_contato ? `
                <div class="contato-item">
                    <i class="fas fa-envelope"></i>
                    <span>Email</span>
                    <a href="mailto:${loja.email_contato}">${loja.email_contato}</a>
                </div>
            ` : ''}
            
            ${loja.telefone_contato ? `
                <div class="contato-item">
                    <i class="fas fa-phone"></i>
                    <span>Telefone</span>
                    <a href="tel:${loja.telefone_contato}">${loja.telefone_contato}</a>
                </div>
            ` : ''}
            
            ${loja.whatsapp_url ? `
                <div class="contato-item whatsapp">
                    <i class="fab fa-whatsapp"></i>
                    <span>WhatsApp</span>
                    <a href="${loja.whatsapp_url}" target="_blank">Clique para conversar</a>
                </div>
            ` : ''}
            
            ${loja.endereco ? `
                <div class="contato-item">
                    <i class="fas fa-map-marker-alt"></i>
                    <span>Endereço</span>
                    <p>${loja.endereco}</p>
                </div>
            ` : ''}
        </div>
    `;
}

// =====================================================
// RENDERIZAR FOOTER
// =====================================================
function renderizarFooter(loja) {
    document.getElementById('footer-nome').textContent = loja.nome_loja;
    document.getElementById('footer-texto').textContent = loja.texto_footer || '';
    document.getElementById('ano-atual').textContent = new Date().getFullYear();
    document.getElementById('copy-nome').textContent = loja.nome_loja;
    
    // Redes sociais
    const redesContainer = document.getElementById('footer-redes');
    let redesHTML = '';
    
    if (loja.facebook_url) {
        redesHTML += `<a href="${loja.facebook_url}" target="_blank" class="rede-social facebook"><i class="fab fa-facebook-f"></i></a>`;
    }
    if (loja.instagram_url) {
        redesHTML += `<a href="${loja.instagram_url}" target="_blank" class="rede-social instagram"><i class="fab fa-instagram"></i></a>`;
    }
    if (loja.whatsapp_url) {
        redesHTML += `<a href="${loja.whatsapp_url}" target="_blank" class="rede-social whatsapp"><i class="fab fa-whatsapp"></i></a>`;
    }
    if (loja.twitter_url) {
        redesHTML += `<a href="${loja.twitter_url}" target="_blank" class="rede-social twitter"><i class="fab fa-twitter"></i></a>`;
    }
    if (loja.youtube_url) {
        redesHTML += `<a href="${loja.youtube_url}" target="_blank" class="rede-social youtube"><i class="fab fa-youtube"></i></a>`;
    }
    
    redesContainer.innerHTML = redesHTML;
}

// =====================================================
// MOSTRAR LOJA INVÁLIDA
// =====================================================
function mostrarLojaInvalida() {
    document.getElementById('loading-overlay').style.display = 'none';
    document.getElementById('loja-container').style.display = 'none';
    document.getElementById('loja-nao-encontrada').style.display = 'flex';
}

// =====================================================
// CARRINHO
// =====================================================
function carregarCarrinhoLocal() {
    const carrinhoSalvo = localStorage.getItem(`carrinho_${lojaAtual?.id}`);
    if (carrinhoSalvo) {
        carrinho = JSON.parse(carrinhoSalvo);
        atualizarContadorCarrinho();
    }
}

function salvarCarrinhoLocal() {
    if (lojaAtual) {
        localStorage.setItem(`carrinho_${lojaAtual.id}`, JSON.stringify(carrinho));
    }
}

function adicionarAoCarrinho(produtoId) {
    const produto = produtosLoja.find(p => p.id === produtoId);
    if (!produto) return;
    
    const itemExistente = carrinho.find(item => item.id === produtoId);
    
    if (itemExistente) {
        itemExistente.quantidade += 1;
    } else {
        carrinho.push({
            id: produto.id,
            nome: produto.nome,
            preco: produto.preco,
            imagem: produto.imagem_principal,
            quantidade: 1
        });
    }
    
    salvarCarrinhoLocal();
    atualizarContadorCarrinho();
    mostrarToast('Produto adicionado ao carrinho!');
}

function removerDoCarrinho(produtoId) {
    carrinho = carrinho.filter(item => item.id !== produtoId);
    salvarCarrinhoLocal();
    atualizarContadorCarrinho();
    renderizarCarrinho();
}

function alterarQuantidade(produtoId, delta) {
    const item = carrinho.find(i => i.id === produtoId);
    if (!item) return;
    
    item.quantidade += delta;
    
    if (item.quantidade <= 0) {
        removerDoCarrinho(produtoId);
        return;
    }
    
    salvarCarrinhoLocal();
    renderizarCarrinho();
}

function atualizarContadorCarrinho() {
    const total = carrinho.reduce((sum, item) => sum + item.quantidade, 0);
    document.getElementById('cart-count').textContent = total;
}

function renderizarCarrinho() {
    const container = document.getElementById('carrinho-items');
    
    if (carrinho.length === 0) {
        container.innerHTML = `
            <div class="carrinho-vazio">
                <i class="fas fa-shopping-cart"></i>
                <p>Seu carrinho está vazio</p>
            </div>
        `;
        document.getElementById('carrinho-total-valor').textContent = 'R$ 0,00';
        return;
    }
    
    container.innerHTML = carrinho.map(item => `
        <div class="carrinho-item">
            <img src="${item.imagem || 'https://via.placeholder.com/60'}" alt="${item.nome}">
            <div class="item-info">
                <h4>${item.nome}</h4>
                <span class="item-preco">R$ ${formatarPreco(item.preco)}</span>
            </div>
            <div class="item-quantidade">
                <button onclick="alterarQuantidade('${item.id}', -1)">-</button>
                <span>${item.quantidade}</span>
                <button onclick="alterarQuantidade('${item.id}', 1)">+</button>
            </div>
            <button class="btn-remover" onclick="removerDoCarrinho('${item.id}')">
                <i class="fas fa-trash"></i>
            </button>
        </div>
    `).join('');
    
    const total = carrinho.reduce((sum, item) => sum + (item.preco * item.quantidade), 0);
    document.getElementById('carrinho-total-valor').textContent = `R$ ${formatarPreco(total)}`;
}

function finalizarPedidoWhatsApp() {
    if (carrinho.length === 0) {
        mostrarToast('Seu carrinho está vazio!', 'error');
        return;
    }
    
    if (!lojaAtual.whatsapp_url) {
        mostrarToast('Esta loja não possui WhatsApp configurado', 'error');
        return;
    }
    
    // Montar mensagem
    let mensagem = `🛒 *Novo Pedido - ${lojaAtual.nome_loja}*\n\n`;
    mensagem += `📋 *Itens:*\n`;
    
    carrinho.forEach(item => {
        mensagem += `• ${item.quantidade}x ${item.nome} - R$ ${formatarPreco(item.preco * item.quantidade)}\n`;
    });
    
    const total = carrinho.reduce((sum, item) => sum + (item.preco * item.quantidade), 0);
    mensagem += `\n💰 *Total: R$ ${formatarPreco(total)}*`;
    
    // Extrair número do WhatsApp
    const whatsappUrl = lojaAtual.whatsapp_url;
    const numeroMatch = whatsappUrl.match(/wa\.me\/(\d+)/);
    const numero = numeroMatch ? numeroMatch[1] : whatsappUrl.replace(/\D/g, '');
    
    // Abrir WhatsApp
    const url = `https://wa.me/${numero}?text=${encodeURIComponent(mensagem)}`;
    window.open(url, '_blank');
}

// =====================================================
// MODAL DE PRODUTO
// =====================================================
function abrirProduto(produtoId) {
    const produto = produtosLoja.find(p => p.id === produtoId);
    if (!produto) return;
    
    const precoOriginal = produto.preco_original || produto.preco;
    const precoAtual = produto.preco;
    const temDesconto = precoOriginal > precoAtual;
    
    const container = document.getElementById('produto-modal-body');
    container.innerHTML = `
        <div class="produto-modal-imagem">
            <img src="${produto.imagem_principal || 'https://via.placeholder.com/500'}" alt="${produto.nome}">
        </div>
        <div class="produto-modal-info">
            <span class="produto-categoria">${produto.categorias?.icone || ''} ${produto.categorias?.nome || ''}</span>
            <h2>${produto.nome}</h2>
            <p class="produto-descricao">${produto.descricao || 'Sem descrição disponível'}</p>
            
            <div class="produto-precos">
                ${temDesconto ? `<span class="preco-original">R$ ${formatarPreco(precoOriginal)}</span>` : ''}
                <span class="preco-atual">R$ ${formatarPreco(precoAtual)}</span>
            </div>
            
            ${produto.estoque !== null ? `
                <p class="produto-estoque">
                    <i class="fas fa-box"></i> 
                    ${produto.estoque > 0 ? `${produto.estoque} em estoque` : 'Produto indisponível'}
                </p>
            ` : ''}
            
            <button class="btn-adicionar-grande" onclick="adicionarAoCarrinho('${produto.id}'); fecharModal('modal-produto');">
                <i class="fas fa-cart-plus"></i> Adicionar ao Carrinho
            </button>
        </div>
    `;
    
    document.getElementById('modal-produto').style.display = 'flex';
}

// =====================================================
// BUSCA
// =====================================================
function buscarProdutos(termo) {
    const container = document.getElementById('resultados-busca');
    
    if (!termo || termo.length < 2) {
        container.innerHTML = '<p class="busca-hint">Digite pelo menos 2 caracteres para buscar...</p>';
        return;
    }
    
    const termoLower = termo.toLowerCase();
    const resultados = produtosLoja.filter(p => 
        p.nome.toLowerCase().includes(termoLower) ||
        (p.descricao && p.descricao.toLowerCase().includes(termoLower))
    );
    
    if (resultados.length === 0) {
        container.innerHTML = '<p class="busca-vazia">Nenhum produto encontrado</p>';
        return;
    }
    
    container.innerHTML = resultados.map(p => `
        <div class="busca-item" onclick="abrirProduto('${p.id}'); fecharModal('modal-busca');">
            <img src="${p.imagem_principal || 'https://via.placeholder.com/50'}" alt="${p.nome}">
            <div class="busca-item-info">
                <h4>${p.nome}</h4>
                <span>R$ ${formatarPreco(p.preco)}</span>
            </div>
        </div>
    `).join('');
}

// =====================================================
// EVENT LISTENERS
// =====================================================
function setupEventListeners() {
    // Botão do carrinho
    document.getElementById('btn-cart').addEventListener('click', () => {
        renderizarCarrinho();
        document.getElementById('modal-carrinho').style.display = 'flex';
    });
    
    // Fechar carrinho
    document.getElementById('fechar-carrinho').addEventListener('click', () => {
        fecharModal('modal-carrinho');
    });
    
    // Finalizar pedido
    document.getElementById('btn-finalizar').addEventListener('click', finalizarPedidoWhatsApp);
    
    // Botão de busca
    document.getElementById('btn-search').addEventListener('click', () => {
        document.getElementById('modal-busca').style.display = 'flex';
        document.getElementById('input-busca').focus();
    });
    
    // Fechar busca
    document.getElementById('fechar-busca').addEventListener('click', () => {
        fecharModal('modal-busca');
    });
    
    // Input de busca
    document.getElementById('input-busca').addEventListener('input', (e) => {
        buscarProdutos(e.target.value);
    });
    
    // Fechar produto
    document.getElementById('fechar-produto').addEventListener('click', () => {
        fecharModal('modal-produto');
    });
    
    // Fechar modais ao clicar fora
    document.querySelectorAll('.modal-overlay').forEach(modal => {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.style.display = 'none';
            }
        });
    });
    
    // Tecla ESC fecha modais
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            document.querySelectorAll('.modal-overlay').forEach(modal => {
                modal.style.display = 'none';
            });
        }
    });
}

function fecharModal(modalId) {
    document.getElementById(modalId).style.display = 'none';
}

// =====================================================
// UTILITÁRIOS
// =====================================================
function formatarPreco(valor) {
    return valor.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function mostrarToast(mensagem, tipo = 'success') {
    // Criar toast se não existir
    let toast = document.getElementById('toast-loja');
    if (!toast) {
        toast = document.createElement('div');
        toast.id = 'toast-loja';
        toast.className = 'toast-loja';
        document.body.appendChild(toast);
    }
    
    toast.textContent = mensagem;
    toast.className = `toast-loja show ${tipo}`;
    
    setTimeout(() => {
        toast.className = 'toast-loja';
    }, 3000);
}
