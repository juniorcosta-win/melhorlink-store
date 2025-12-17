/**
 * loja-helper.js
 * Helper para gerenciar o loja_id nas queries do admin
 * Deve ser carregado ANTES do admin.js
 */

// =====================================================
// VARIÁVEIS GLOBAIS
// =====================================================
let LOJA_ATUAL = null;
let LOJA_INFO = null;

// =====================================================
// INICIALIZAÇÃO
// =====================================================
document.addEventListener('DOMContentLoaded', async function() {
    await initLojaHelper();
});

async function initLojaHelper() {
    // Obter loja_id
    const lojaId = window.LOJA_ID || localStorage.getItem('loja_id');
    
    if (!lojaId) {
        console.warn('⚠️ Nenhuma loja selecionada');
        return;
    }
    
    LOJA_ATUAL = lojaId;
    
    // Carregar informações da loja
    await carregarInfoLoja(lojaId);
    
    // Configurar link para loja pública
    configurarLinkLojaPublica();
    
    // Atualizar título do painel
    atualizarTituloPainel();
}

// =====================================================
// CARREGAR INFORMAÇÕES DA LOJA
// =====================================================
async function carregarInfoLoja(lojaId) {
    if (typeof getSupabaseClient !== 'function') {
        console.warn('⚠️ Supabase não disponível');
        return;
    }
    
    const client = getSupabaseClient();
    if (!client) return;
    
    try {
        const { data, error } = await client
            .from('lojas')
            .select('*')
            .eq('id', lojaId)
            .single();
        
        if (error) {
            console.error('❌ Erro ao carregar loja:', error);
            return;
        }
        
        if (data) {
            LOJA_INFO = data;
            console.log('🏪 Loja carregada:', data.nome_loja);
        }
    } catch (err) {
        console.error('❌ Erro ao carregar loja:', err);
    }
}

// =====================================================
// OBTER LOJA_ID
// =====================================================
function getLojaId() {
    return LOJA_ATUAL || window.LOJA_ID || localStorage.getItem('loja_id');
}

// =====================================================
// CONFIGURAR LINK LOJA PÚBLICA
// =====================================================
function configurarLinkLojaPublica() {
    const btnVerLoja = document.getElementById('btn-ver-loja-publica');
    if (!btnVerLoja || !LOJA_INFO) return;
    
    const slug = LOJA_INFO.slug;
    if (slug) {
        btnVerLoja.href = `loja-publica.html?slug=${slug}`;
        btnVerLoja.title = `Visualizar ${LOJA_INFO.nome_loja}`;
    }
}

// =====================================================
// ATUALIZAR TÍTULO DO PAINEL
// =====================================================
function atualizarTituloPainel() {
    if (!LOJA_INFO) return;
    
    // Atualizar logo text
    const logoText = document.querySelector('.logo-text');
    if (logoText) {
        logoText.textContent = LOJA_INFO.nome_loja || 'Admin';
    }
    
    // Atualizar título da página
    document.title = `${LOJA_INFO.nome_loja} - Admin`;
}

// =====================================================
// QUERIES COM LOJA_ID
// =====================================================

/**
 * Adiciona filtro de loja_id a uma query do Supabase
 * @param {Object} query - Query builder do Supabase
 * @returns {Object} Query com filtro aplicado
 */
function addLojaFilter(query) {
    const lojaId = getLojaId();
    if (lojaId) {
        return query.eq('loja_id', lojaId);
    }
    return query;
}

/**
 * Adiciona loja_id a um objeto de dados antes de inserir
 * @param {Object} data - Dados a serem inseridos
 * @returns {Object} Dados com loja_id
 */
function addLojaIdToData(data) {
    const lojaId = getLojaId();
    if (lojaId) {
        return { ...data, loja_id: lojaId };
    }
    return data;
}

// =====================================================
// OVERRIDE DAS FUNÇÕES DE SUPABASE
// =====================================================

// Guardar referências originais quando carregadas
let originalLoadCategories = null;
let originalLoadProducts = null;
let originalLoadCustomers = null;
let originalLoadPedidos = null;

// Função para fazer override das funções após o carregamento
function overrideSupabaseFunctions() {
    // Override loadCategoriesFromSupabase
    if (typeof window.loadCategoriesFromSupabase === 'function') {
        originalLoadCategories = window.loadCategoriesFromSupabase;
        window.loadCategoriesFromSupabase = async function() {
            const client = getSupabaseClient();
            if (!client) return;
            
            const lojaId = getLojaId();
            console.log('📋 Carregando categorias da loja:', lojaId);
            
            try {
                let query = client
                    .from('categorias')
                    .select('*')
                    .order('nome', { ascending: true });
                
                // Filtrar por loja_id se existir
                if (lojaId) {
                    query = query.or(`loja_id.eq.${lojaId},loja_id.is.null`);
                }
                
                const { data, error } = await query;
                
                if (error) {
                    console.error('❌ Erro ao carregar categorias:', error);
                    return;
                }
                
                if (data && data.length > 0) {
                    console.log('✅ Categorias carregadas:', data.length);
                    
                    adminCategories = data.map(c => ({
                        id: c.id,
                        name: c.nome || 'Sem nome',
                        slug: c.slug || '',
                        icon: c.icone || '📁',
                        description: c.descricao || '',
                        active: c.ativo !== false,
                        parentId: c.categoria_pai_id || null,
                        loja_id: c.loja_id
                    }));
                    
                    saveCategories();
                    renderCategories();
                    populateCategoryDropdowns();
                }
            } catch (err) {
                console.error('❌ Erro:', err);
            }
        };
    }
    
    // Override loadCustomersFromSupabase
    if (typeof window.loadCustomersFromSupabase === 'function') {
        originalLoadCustomers = window.loadCustomersFromSupabase;
        window.loadCustomersFromSupabase = async function() {
            const client = getSupabaseClient();
            if (!client) return;
            
            const lojaId = getLojaId();
            console.log('👥 Carregando clientes da loja:', lojaId);
            
            try {
                let query = client
                    .from('clientes')
                    .select('*')
                    .order('created_at', { ascending: false });
                
                if (lojaId) {
                    query = query.or(`loja_id.eq.${lojaId},loja_id.is.null`);
                }
                
                const { data, error } = await query;
                
                if (error) {
                    console.error('❌ Erro ao carregar clientes:', error);
                    return;
                }
                
                if (data) {
                    console.log('✅ Clientes carregados:', data.length);
                    
                    adminCustomers = data.map(c => ({
                        id: c.id,
                        name: c.nome || '',
                        email: c.email || '',
                        phone: c.telefone || '',
                        cpf: c.cpf || '',
                        address: c.endereco || '',
                        city: c.cidade || '',
                        state: c.estado || '',
                        zipcode: c.cep || '',
                        orders: c.total_pedidos || 0,
                        totalSpent: c.total_gasto || 0,
                        createdAt: c.created_at,
                        loja_id: c.loja_id
                    }));
                    
                    saveCustomers();
                    renderCustomers();
                }
            } catch (err) {
                console.error('❌ Erro:', err);
            }
        };
    }
}

// Executar override após um delay para garantir que admin.js carregou
setTimeout(overrideSupabaseFunctions, 500);

// =====================================================
// FUNÇÕES DE INSERÇÃO COM LOJA_ID
// =====================================================

/**
 * Salvar categoria com loja_id
 */
async function salvarCategoriaComLojaId(categoria) {
    const client = getSupabaseClient();
    if (!client) return null;
    
    const lojaId = getLojaId();
    
    const dados = {
        nome: categoria.name,
        slug: categoria.slug,
        icone: categoria.icon,
        descricao: categoria.description,
        ativo: categoria.active,
        categoria_pai_id: categoria.parentId || null,
        loja_id: lojaId
    };
    
    if (categoria.id && typeof categoria.id === 'string' && categoria.id.includes('-')) {
        // É um UUID - atualizar
        const { data, error } = await client
            .from('categorias')
            .update(dados)
            .eq('id', categoria.id)
            .select()
            .single();
        
        return { data, error };
    } else {
        // Nova categoria - inserir
        const { data, error } = await client
            .from('categorias')
            .insert([dados])
            .select()
            .single();
        
        return { data, error };
    }
}

/**
 * Salvar produto com loja_id
 */
async function salvarProdutoComLojaId(produto) {
    const client = getSupabaseClient();
    if (!client) return null;
    
    const lojaId = getLojaId();
    
    const dados = {
        nome: produto.name,
        slug: produto.slug,
        descricao: produto.description,
        preco: produto.price,
        preco_original: produto.originalPrice || produto.price,
        estoque: produto.stock,
        categoria_id: produto.categoryId,
        imagem_principal: produto.image,
        ativo: produto.active !== false,
        destaque: produto.featured || false,
        loja_id: lojaId
    };
    
    if (produto.id && typeof produto.id === 'string' && produto.id.includes('-')) {
        const { data, error } = await client
            .from('produtos')
            .update(dados)
            .eq('id', produto.id)
            .select()
            .single();
        
        return { data, error };
    } else {
        const { data, error } = await client
            .from('produtos')
            .insert([dados])
            .select()
            .single();
        
        return { data, error };
    }
}

/**
 * Salvar cliente com loja_id
 */
async function salvarClienteComLojaId(cliente) {
    const client = getSupabaseClient();
    if (!client) return null;
    
    const lojaId = getLojaId();
    
    const dados = {
        nome: cliente.name,
        email: cliente.email,
        telefone: cliente.phone,
        cpf: cliente.cpf,
        endereco: cliente.address,
        cidade: cliente.city,
        estado: cliente.state,
        cep: cliente.zipcode,
        loja_id: lojaId
    };
    
    if (cliente.id && typeof cliente.id === 'string' && cliente.id.includes('-')) {
        const { data, error } = await client
            .from('clientes')
            .update(dados)
            .eq('id', cliente.id)
            .select()
            .single();
        
        return { data, error };
    } else {
        const { data, error } = await client
            .from('clientes')
            .insert([dados])
            .select()
            .single();
        
        return { data, error };
    }
}

// =====================================================
// EXPORTAR FUNÇÕES GLOBALMENTE
// =====================================================
window.getLojaId = getLojaId;
window.addLojaFilter = addLojaFilter;
window.addLojaIdToData = addLojaIdToData;
window.salvarCategoriaComLojaId = salvarCategoriaComLojaId;
window.salvarProdutoComLojaId = salvarProdutoComLojaId;
window.salvarClienteComLojaId = salvarClienteComLojaId;
window.LOJA_INFO = LOJA_INFO;

// =====================================================
// STATUS PUBLICAÇÃO DA LOJA
// =====================================================
async function publicarLoja() {
    const client = getSupabaseClient();
    if (!client) {
        alert('Erro: Supabase não disponível');
        return false;
    }
    
    const lojaId = getLojaId();
    if (!lojaId) {
        alert('Nenhuma loja selecionada');
        return false;
    }
    
    try {
        const { data, error } = await client
            .from('lojas')
            .update({ status: 'publicada' })
            .eq('id', lojaId)
            .select()
            .single();
        
        if (error) throw error;
        
        LOJA_INFO = data;
        alert('🎉 Loja publicada com sucesso!');
        return true;
        
    } catch (err) {
        console.error('Erro ao publicar loja:', err);
        alert('Erro ao publicar loja: ' + err.message);
        return false;
    }
}

async function despublicarLoja() {
    const client = getSupabaseClient();
    if (!client) return false;
    
    const lojaId = getLojaId();
    if (!lojaId) return false;
    
    try {
        const { data, error } = await client
            .from('lojas')
            .update({ status: 'rascunho' })
            .eq('id', lojaId)
            .select()
            .single();
        
        if (error) throw error;
        
        LOJA_INFO = data;
        alert('Loja despublicada');
        return true;
        
    } catch (err) {
        console.error('Erro ao despublicar loja:', err);
        return false;
    }
}

window.publicarLoja = publicarLoja;
window.despublicarLoja = despublicarLoja;
