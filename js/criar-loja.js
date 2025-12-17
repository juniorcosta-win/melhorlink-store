/**
 * criar-loja.js
 * Script para criação de novas lojas na plataforma
 */

// =====================================================
// INICIALIZAÇÃO
// =====================================================
let currentStep = 1;
let slugTimeout = null;
let slugValido = false;

document.addEventListener('DOMContentLoaded', () => {
    initSupabase();
    checkAuthStatus();
    setupEventListeners();
    updateSlugPrefix();
});

// =====================================================
// VERIFICAR AUTENTICAÇÃO
// =====================================================
async function checkAuthStatus() {
    try {
        const { data: { user } } = await supabase.auth.getUser();
        
        if (!user) {
            // Usuário não logado - pode criar conta junto com a loja
            console.log('Usuário não autenticado - será solicitado login/registro');
        } else {
            // Verificar se já tem loja
            const { data: lojas } = await supabase
                .from('lojas')
                .select('id, nome_loja, slug')
                .eq('user_id', user.id);
            
            if (lojas && lojas.length > 0) {
                // Já tem loja - perguntar se quer criar outra ou ir para o admin
                const confirmacao = confirm(`Você já possui ${lojas.length} loja(s). Deseja criar uma nova loja?`);
                if (!confirmacao) {
                    // Redirecionar para o admin da primeira loja
                    localStorage.setItem('loja_id', lojas[0].id);
                    window.location.href = 'admin.html';
                }
            }
        }
    } catch (error) {
        console.error('Erro ao verificar autenticação:', error);
    }
}

// =====================================================
// EVENT LISTENERS
// =====================================================
function setupEventListeners() {
    // Input do nome da loja - gera slug automaticamente
    const nomeInput = document.getElementById('nome-loja');
    nomeInput.addEventListener('input', (e) => {
        const nome = e.target.value;
        const slugInput = document.getElementById('slug-loja');
        
        // Se o usuário ainda não editou o slug manualmente, gerar automaticamente
        if (!slugInput.dataset.editedManually) {
            slugInput.value = generateSlug(nome);
            validarSlugDebounced(slugInput.value);
        }
    });

    // Input do slug - validação em tempo real
    const slugInput = document.getElementById('slug-loja');
    slugInput.addEventListener('input', (e) => {
        e.target.dataset.editedManually = 'true';
        let slug = e.target.value
            .toLowerCase()
            .replace(/[^a-z0-9-]/g, '')
            .replace(/--+/g, '-')
            .replace(/^-|-$/g, '');
        
        e.target.value = slug;
        validarSlugDebounced(slug);
    });

    // Contador de caracteres da descrição
    const descricaoInput = document.getElementById('descricao-loja');
    descricaoInput.addEventListener('input', (e) => {
        document.getElementById('descricao-count').textContent = e.target.value.length;
    });

    // Cor personalizada
    const corCustom = document.getElementById('cor-custom');
    corCustom.addEventListener('input', () => {
        document.getElementById('cor-custom-radio').checked = true;
    });

    // WhatsApp - apenas números
    const whatsappInput = document.getElementById('whatsapp-loja');
    whatsappInput.addEventListener('input', (e) => {
        e.target.value = e.target.value.replace(/\D/g, '');
    });

    // Submit do formulário
    document.getElementById('form-criar-loja').addEventListener('submit', criarLoja);
}

// =====================================================
// GERAÇÃO DE SLUG
// =====================================================
function generateSlug(text) {
    return text
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '') // Remove acentos
        .replace(/[^a-z0-9\s-]/g, '') // Remove caracteres especiais
        .trim()
        .replace(/\s+/g, '-') // Espaços viram hífens
        .replace(/--+/g, '-') // Remove hífens duplicados
        .substring(0, 50); // Limita tamanho
}

// =====================================================
// VALIDAÇÃO DE SLUG
// =====================================================
function validarSlugDebounced(slug) {
    clearTimeout(slugTimeout);
    
    const statusEl = document.getElementById('slug-status');
    
    if (!slug || slug.length < 3) {
        statusEl.innerHTML = '<i class="fas fa-exclamation-circle"></i> Mínimo 3 caracteres';
        statusEl.className = 'slug-status warning';
        slugValido = false;
        return;
    }

    statusEl.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Verificando disponibilidade...';
    statusEl.className = 'slug-status checking';
    
    slugTimeout = setTimeout(() => validarSlug(slug), 500);
}

async function validarSlug(slug) {
    const statusEl = document.getElementById('slug-status');
    
    try {
        // Verificar se slug já existe
        const { data, error } = await supabase
            .from('lojas')
            .select('id')
            .eq('slug', slug)
            .maybeSingle();

        if (error) throw error;

        if (data) {
            statusEl.innerHTML = '<i class="fas fa-times-circle"></i> Este endereço já está em uso';
            statusEl.className = 'slug-status error';
            slugValido = false;
        } else {
            statusEl.innerHTML = '<i class="fas fa-check-circle"></i> Endereço disponível!';
            statusEl.className = 'slug-status success';
            slugValido = true;
        }
    } catch (error) {
        console.error('Erro ao validar slug:', error);
        statusEl.innerHTML = '<i class="fas fa-exclamation-triangle"></i> Erro ao verificar';
        statusEl.className = 'slug-status error';
        slugValido = false;
    }
}

// =====================================================
// NAVEGAÇÃO ENTRE STEPS
// =====================================================
function nextStep(step) {
    // Validar step atual antes de avançar
    if (!validateCurrentStep()) return;
    
    // Atualizar steps
    document.querySelectorAll('.form-step').forEach(el => el.classList.remove('active'));
    document.getElementById(`step-${step}`).classList.add('active');
    
    // Atualizar indicadores
    document.querySelectorAll('.step').forEach(el => {
        const stepNum = parseInt(el.dataset.step);
        el.classList.remove('active', 'completed');
        if (stepNum < step) el.classList.add('completed');
        if (stepNum === step) el.classList.add('active');
    });
    
    currentStep = step;
    
    // Se for o último step, atualizar resumo
    if (step === 3) {
        updateSummary();
    }
}

function prevStep(step) {
    document.querySelectorAll('.form-step').forEach(el => el.classList.remove('active'));
    document.getElementById(`step-${step}`).classList.add('active');
    
    document.querySelectorAll('.step').forEach(el => {
        const stepNum = parseInt(el.dataset.step);
        el.classList.remove('active', 'completed');
        if (stepNum < step) el.classList.add('completed');
        if (stepNum === step) el.classList.add('active');
    });
    
    currentStep = step;
}

function validateCurrentStep() {
    if (currentStep === 1) {
        const nome = document.getElementById('nome-loja').value.trim();
        const slug = document.getElementById('slug-loja').value.trim();
        
        if (!nome) {
            showToast('Por favor, insira o nome da loja', 'error');
            document.getElementById('nome-loja').focus();
            return false;
        }
        
        if (!slug || slug.length < 3) {
            showToast('O endereço da loja deve ter pelo menos 3 caracteres', 'error');
            document.getElementById('slug-loja').focus();
            return false;
        }
        
        if (!slugValido) {
            showToast('O endereço da loja não está disponível', 'error');
            return false;
        }
        
        return true;
    }
    
    return true;
}

// =====================================================
// ATUALIZAR RESUMO
// =====================================================
function updateSummary() {
    const nome = document.getElementById('nome-loja').value.trim();
    const slug = document.getElementById('slug-loja').value.trim();
    const descricao = document.getElementById('descricao-loja').value.trim();
    const corSelecionada = document.querySelector('input[name="cor-primaria"]:checked');
    
    document.getElementById('summary-nome').textContent = nome || '-';
    document.getElementById('summary-slug').textContent = slug ? `seusite.com/loja/${slug}` : '-';
    document.getElementById('summary-descricao').textContent = descricao || 'Não informada';
    
    let cor = '#4CAF50';
    if (corSelecionada) {
        cor = corSelecionada.value === 'custom' 
            ? document.getElementById('cor-custom').value 
            : corSelecionada.value;
    }
    
    const corPreview = document.querySelector('#summary-cor .color-preview');
    if (corPreview) {
        corPreview.style.backgroundColor = cor;
    } else {
        document.getElementById('summary-cor').innerHTML = `<span class="color-preview" style="background-color: ${cor};"></span> ${cor}`;
    }
}

// =====================================================
// CRIAR LOJA
// =====================================================
async function criarLoja(e) {
    e.preventDefault();
    
    // Validar termos
    const termos = document.getElementById('termos-loja').checked;
    if (!termos) {
        showToast('Você precisa aceitar os termos de serviço', 'error');
        return;
    }
    
    // Coletar dados
    const nome = document.getElementById('nome-loja').value.trim();
    const slug = document.getElementById('slug-loja').value.trim();
    const descricao = document.getElementById('descricao-loja').value.trim();
    const segmento = document.getElementById('segmento-loja').value;
    const email = document.getElementById('email-loja').value.trim();
    const whatsapp = document.getElementById('whatsapp-loja').value.trim();
    
    // Cor
    const corSelecionada = document.querySelector('input[name="cor-primaria"]:checked');
    let corPrimaria = '#4CAF50';
    if (corSelecionada) {
        corPrimaria = corSelecionada.value === 'custom' 
            ? document.getElementById('cor-custom').value 
            : corSelecionada.value;
    }
    
    // Verificar autenticação
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
        // Salvar dados temporariamente e redirecionar para login/registro
        localStorage.setItem('loja_pendente', JSON.stringify({
            nome, slug, descricao, segmento, email, whatsapp, corPrimaria
        }));
        showToast('Você precisa fazer login para criar uma loja', 'warning');
        setTimeout(() => {
            window.location.href = 'login.html?redirect=criar-loja';
        }, 1500);
        return;
    }
    
    // Mostrar loading
    const btn = document.getElementById('btn-criar-loja');
    const btnText = btn.querySelector('.btn-text');
    const btnLoading = btn.querySelector('.btn-loading');
    btn.disabled = true;
    btnText.style.display = 'none';
    btnLoading.style.display = 'inline-flex';
    
    try {
        // Validar slug novamente
        const { data: slugCheck } = await supabase
            .from('lojas')
            .select('id')
            .eq('slug', slug)
            .maybeSingle();
        
        if (slugCheck) {
            throw new Error('Este endereço já está em uso. Por favor, escolha outro.');
        }
        
        // Criar loja
        const { data: loja, error } = await supabase
            .from('lojas')
            .insert([{
                user_id: user.id,
                nome_loja: nome,
                slug: slug,
                descricao_loja: descricao,
                cor_primaria: corPrimaria,
                email_contato: email,
                whatsapp_url: whatsapp ? `https://wa.me/55${whatsapp}` : null,
                status: 'rascunho'
            }])
            .select()
            .single();
        
        if (error) throw error;
        
        // Salvar ID da loja no localStorage
        localStorage.setItem('loja_id', loja.id);
        localStorage.removeItem('loja_pendente');
        
        showToast('🎉 Loja criada com sucesso!', 'success');
        
        // Redirecionar para o painel admin
        setTimeout(() => {
            window.location.href = `admin.html?loja=${loja.id}`;
        }, 2000);
        
    } catch (error) {
        console.error('Erro ao criar loja:', error);
        showToast(error.message || 'Erro ao criar loja. Tente novamente.', 'error');
        
        // Restaurar botão
        btn.disabled = false;
        btnText.style.display = 'inline-flex';
        btnLoading.style.display = 'none';
    }
}

// =====================================================
// UTILITÁRIOS
// =====================================================
function updateSlugPrefix() {
    const prefix = document.getElementById('slug-prefix');
    if (prefix) {
        prefix.textContent = `${window.location.host}/loja/`;
    }
}

function showToast(message, type = 'info') {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.className = `toast show ${type}`;
    
    setTimeout(() => {
        toast.className = 'toast';
    }, 4000);
}

// Verificar se há loja pendente após login
async function checkPendingStore() {
    const pendingData = localStorage.getItem('loja_pendente');
    if (pendingData) {
        const dados = JSON.parse(pendingData);
        
        // Preencher formulário
        document.getElementById('nome-loja').value = dados.nome || '';
        document.getElementById('slug-loja').value = dados.slug || '';
        document.getElementById('descricao-loja').value = dados.descricao || '';
        document.getElementById('segmento-loja').value = dados.segmento || '';
        document.getElementById('email-loja').value = dados.email || '';
        document.getElementById('whatsapp-loja').value = dados.whatsapp || '';
        
        // Ir para o último step
        nextStep(3);
        
        showToast('Seus dados foram recuperados. Confirme a criação da loja.', 'info');
    }
}

// Chamar no carregamento se houver dados pendentes
document.addEventListener('DOMContentLoaded', checkPendingStore);
