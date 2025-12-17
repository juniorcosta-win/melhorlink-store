/**
 * CicloPet - Cadastro de Clientes
 * Integração com Supabase Auth
 */

// ============================================
// SUPABASE CLIENT
// ============================================
const CADASTRO_SUPABASE_URL = 'https://ltafhywhwuociqzpmkef.supabase.co';
const CADASTRO_SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imx0YWZoeXdod3VvY2lxenBta2VmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjU2NjQ2MjcsImV4cCI6MjA4MTI0MDYyN30.LnYKeqTuLj8gsjNPQB8CdUNL_KL3-nZlR2au5L2FcPY';

let _cadastroClient = null;

function getCadastroSupabase() {
    if (_cadastroClient) return _cadastroClient;
    
    if (typeof supabase !== 'undefined' && supabase.createClient) {
        _cadastroClient = supabase.createClient(CADASTRO_SUPABASE_URL, CADASTRO_SUPABASE_KEY);
        console.log('✅ Supabase client para cadastro inicializado');
        return _cadastroClient;
    }
    
    console.error('❌ Supabase library não carregada');
    return null;
}

// ============================================
// MÁSCARAS DE INPUT
// ============================================

// Máscara para CPF: 000.000.000-00
document.getElementById('cpf')?.addEventListener('input', function(e) {
    let value = e.target.value.replace(/\D/g, '');
    
    if (value.length <= 11) {
        value = value.replace(/(\d{3})(\d)/, '$1.$2');
        value = value.replace(/(\d{3})(\d)/, '$1.$2');
        value = value.replace(/(\d{3})(\d{1,2})$/, '$1-$2');
    }
    
    e.target.value = value;
});

// Máscara para telefone: (00) 00000-0000
document.getElementById('telefone')?.addEventListener('input', function(e) {
    let value = e.target.value.replace(/\D/g, '');
    
    if (value.length <= 11) {
        value = value.replace(/^(\d{2})(\d)/g, '($1) $2');
        value = value.replace(/(\d)(\d{4})$/, '$1-$2');
    }
    
    e.target.value = value;
});

// ============================================
// TOGGLE MOSTRAR/OCULTAR SENHA
// ============================================
document.querySelectorAll('.toggle-password').forEach(button => {
    button.addEventListener('click', function() {
        const targetId = this.getAttribute('data-target');
        const input = document.getElementById(targetId);
        const icon = this.querySelector('i');
        
        if (input.type === 'password') {
            input.type = 'text';
            icon.classList.remove('fa-eye');
            icon.classList.add('fa-eye-slash');
        } else {
            input.type = 'password';
            icon.classList.remove('fa-eye-slash');
            icon.classList.add('fa-eye');
        }
    });
});

// ============================================
// VERIFICAÇÃO DE FORÇA DA SENHA
// ============================================
document.getElementById('senha')?.addEventListener('input', function(e) {
    const password = e.target.value;
    const strengthEl = document.getElementById('password-strength');
    const strengthText = strengthEl?.querySelector('.strength-text');
    
    if (!strengthEl) return;
    
    // Mostrar barra de força
    if (password.length > 0) {
        strengthEl.classList.add('active');
    } else {
        strengthEl.classList.remove('active');
        return;
    }
    
    // Calcular força da senha
    let strength = 0;
    
    // Comprimento mínimo
    if (password.length >= 6) strength++;
    if (password.length >= 8) strength++;
    
    // Contém números
    if (/\d/.test(password)) strength++;
    
    // Contém letras maiúsculas e minúsculas
    if (/[a-z]/.test(password) && /[A-Z]/.test(password)) strength++;
    
    // Contém caracteres especiais
    if (/[!@#$%^&*(),.?":{}|<>]/.test(password)) strength++;
    
    // Atualizar visual
    strengthEl.classList.remove('weak', 'medium', 'strong');
    
    if (strength <= 2) {
        strengthEl.classList.add('weak');
        strengthText.textContent = 'Senha fraca';
    } else if (strength <= 4) {
        strengthEl.classList.add('medium');
        strengthText.textContent = 'Senha média';
    } else {
        strengthEl.classList.add('strong');
        strengthText.textContent = 'Senha forte';
    }
    
    // Verificar correspondência de senhas
    checkPasswordMatch();
});

// ============================================
// VERIFICAR CORRESPONDÊNCIA DE SENHAS
// ============================================
function checkPasswordMatch() {
    const senha = document.getElementById('senha')?.value || '';
    const confirmarSenha = document.getElementById('confirmar-senha')?.value || '';
    const matchEl = document.getElementById('password-match');
    
    if (!matchEl) return;
    
    if (confirmarSenha.length === 0) {
        matchEl.textContent = '';
        matchEl.classList.remove('match', 'no-match');
        return;
    }
    
    if (senha === confirmarSenha) {
        matchEl.textContent = '✓ As senhas coincidem';
        matchEl.classList.add('match');
        matchEl.classList.remove('no-match');
    } else {
        matchEl.textContent = '✗ As senhas não coincidem';
        matchEl.classList.add('no-match');
        matchEl.classList.remove('match');
    }
}

document.getElementById('confirmar-senha')?.addEventListener('input', checkPasswordMatch);

// ============================================
// VALIDAÇÕES
// ============================================

function validarEmail(email) {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
}

function validarCPF(cpf) {
    // Remove caracteres não numéricos
    cpf = cpf.replace(/\D/g, '');
    
    if (cpf.length !== 11) return true; // CPF é opcional, só valida se foi preenchido completo
    
    // Verifica CPFs inválidos conhecidos
    if (/^(\d)\1+$/.test(cpf)) return false;
    
    // Validação do dígito verificador
    let soma = 0;
    for (let i = 0; i < 9; i++) {
        soma += parseInt(cpf.charAt(i)) * (10 - i);
    }
    let resto = (soma * 10) % 11;
    if (resto === 10 || resto === 11) resto = 0;
    if (resto !== parseInt(cpf.charAt(9))) return false;
    
    soma = 0;
    for (let i = 0; i < 10; i++) {
        soma += parseInt(cpf.charAt(i)) * (11 - i);
    }
    resto = (soma * 10) % 11;
    if (resto === 10 || resto === 11) resto = 0;
    if (resto !== parseInt(cpf.charAt(10))) return false;
    
    return true;
}

// ============================================
// MOSTRAR/ESCONDER MENSAGENS
// ============================================

function showError(message) {
    const errorEl = document.getElementById('error-message');
    const errorText = document.getElementById('error-text');
    const successEl = document.getElementById('success-message');
    
    if (successEl) successEl.style.display = 'none';
    
    if (errorEl && errorText) {
        errorText.textContent = message;
        errorEl.style.display = 'flex';
        errorEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
}

function showSuccess(message) {
    const successEl = document.getElementById('success-message');
    const successText = document.getElementById('success-text');
    const errorEl = document.getElementById('error-message');
    
    if (errorEl) errorEl.style.display = 'none';
    
    if (successEl && successText) {
        successText.textContent = message;
        successEl.style.display = 'flex';
        successEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
}

function hideMessages() {
    const errorEl = document.getElementById('error-message');
    const successEl = document.getElementById('success-message');
    
    if (errorEl) errorEl.style.display = 'none';
    if (successEl) successEl.style.display = 'none';
}

// ============================================
// CONTROLE DO BOTÃO DE LOADING
// ============================================

function setButtonLoading(loading) {
    const btn = document.getElementById('btn-cadastrar');
    const btnText = btn?.querySelector('.btn-text');
    const btnLoading = btn?.querySelector('.btn-loading');
    
    if (!btn || !btnText || !btnLoading) return;
    
    if (loading) {
        btn.disabled = true;
        btnText.style.display = 'none';
        btnLoading.style.display = 'flex';
    } else {
        btn.disabled = false;
        btnText.style.display = 'flex';
        btnLoading.style.display = 'none';
    }
}

// ============================================
// ENVIO DO FORMULÁRIO
// ============================================

document.getElementById('form-cadastro')?.addEventListener('submit', async function(e) {
    e.preventDefault();
    hideMessages();
    
    // Coletar dados do formulário
    const nome = document.getElementById('nome')?.value.trim() || '';
    const email = document.getElementById('email')?.value.trim() || '';
    const telefone = document.getElementById('telefone')?.value.trim() || '';
    const cpf = document.getElementById('cpf')?.value.trim() || '';
    const senha = document.getElementById('senha')?.value || '';
    const confirmarSenha = document.getElementById('confirmar-senha')?.value || '';
    const termos = document.getElementById('termos')?.checked || false;
    const newsletter = document.getElementById('newsletter')?.checked || false;
    
    // ============================================
    // VALIDAÇÕES
    // ============================================
    
    // Campos obrigatórios
    if (!nome) {
        showError('Por favor, informe seu nome completo.');
        document.getElementById('nome')?.focus();
        return;
    }
    
    if (nome.split(' ').length < 2) {
        showError('Por favor, informe seu nome completo (nome e sobrenome).');
        document.getElementById('nome')?.focus();
        return;
    }
    
    if (!email) {
        showError('Por favor, informe seu email.');
        document.getElementById('email')?.focus();
        return;
    }
    
    if (!validarEmail(email)) {
        showError('Por favor, informe um email válido.');
        document.getElementById('email')?.focus();
        return;
    }
    
    if (!senha) {
        showError('Por favor, crie uma senha.');
        document.getElementById('senha')?.focus();
        return;
    }
    
    if (senha.length < 6) {
        showError('A senha deve ter no mínimo 6 caracteres.');
        document.getElementById('senha')?.focus();
        return;
    }
    
    if (!confirmarSenha) {
        showError('Por favor, confirme sua senha.');
        document.getElementById('confirmar-senha')?.focus();
        return;
    }
    
    if (senha !== confirmarSenha) {
        showError('As senhas não coincidem. Por favor, verifique.');
        document.getElementById('confirmar-senha')?.focus();
        return;
    }
    
    // Validar CPF se preenchido
    if (cpf && cpf.replace(/\D/g, '').length > 0) {
        const cpfLimpo = cpf.replace(/\D/g, '');
        if (cpfLimpo.length === 11 && !validarCPF(cpf)) {
            showError('O CPF informado é inválido.');
            document.getElementById('cpf')?.focus();
            return;
        }
    }
    
    if (!termos) {
        showError('Você precisa aceitar os termos de uso para continuar.');
        document.getElementById('termos')?.focus();
        return;
    }
    
    // ============================================
    // CRIAR CONTA
    // ============================================
    
    setButtonLoading(true);
    
    try {
        const client = getCadastroSupabase();
        
        if (!client) {
            throw new Error('Erro de conexão. Tente novamente mais tarde.');
        }
        
        console.log('📝 Iniciando cadastro para:', email);
        
        // 1. Criar usuário no Supabase Auth
        const { data: authData, error: authError } = await client.auth.signUp({
            email: email,
            password: senha,
            options: {
                data: {
                    nome: nome,
                    telefone: telefone || null
                }
            }
        });
        
        if (authError) {
            console.error('❌ Erro no Auth:', authError);
            throw authError;
        }
        
        console.log('✅ Usuário criado no Auth:', authData.user?.id);
        
        // 2. Salvar dados adicionais na tabela clientes
        if (authData.user) {
            // Dados básicos que sempre existem na tabela
            const clienteData = {
                id: authData.user.id,
                nome: nome,
                email: email,
                telefone: telefone || null,
                cpf: cpf ? cpf.replace(/\D/g, '') : null
            };
            
            // Tentar adicionar campos opcionais (podem não existir na tabela)
            // Se der erro, tentamos sem esses campos
            let clienteDataCompleto = {
                ...clienteData,
                newsletter: newsletter,
                ativo: true,
                created_at: new Date().toISOString()
            };
            
            console.log('💾 Salvando dados do cliente:', clienteDataCompleto);
            
            let { error: clienteError } = await client
                .from('clientes')
                .upsert([clienteDataCompleto], { onConflict: 'id' });
            
            // Se falhar por coluna inexistente, tentar com dados básicos
            if (clienteError && clienteError.message && clienteError.message.includes('column')) {
                console.log('⚠️ Tentando salvar apenas dados básicos...');
                const { error: basicError } = await client
                    .from('clientes')
                    .upsert([clienteData], { onConflict: 'id' });
                clienteError = basicError;
            }
            
            if (clienteError) {
                console.warn('⚠️ Erro ao salvar dados do cliente (não crítico):', clienteError);
                // Não lançar erro aqui - o cadastro no Auth foi bem-sucedido
            } else {
                console.log('✅ Dados do cliente salvos');
            }
        }
        
        // 3. Sucesso!
        showSuccess('Conta criada com sucesso! Verifique seu email para confirmar o cadastro.');
        
        // Limpar formulário
        document.getElementById('form-cadastro')?.reset();
        
        // Redirecionar após alguns segundos
        setTimeout(() => {
            // Verificar se precisa confirmar email
            if (authData.user && !authData.user.confirmed_at) {
                alert('Um email de confirmação foi enviado para ' + email + '. Por favor, verifique sua caixa de entrada.');
            }
            window.location.href = '../index.html';
        }, 2500);
        
    } catch (error) {
        console.error('❌ Erro no cadastro:', error);
        
        // Traduzir mensagens de erro comuns
        let mensagem = 'Erro ao criar conta. Tente novamente.';
        
        if (error.message) {
            if (error.message.includes('already registered') || error.message.includes('already exists')) {
                mensagem = 'Este email já está cadastrado. Tente fazer login ou use outro email.';
            } else if (error.message.includes('Password')) {
                mensagem = 'A senha deve ter no mínimo 6 caracteres.';
            } else if (error.message.includes('Invalid email')) {
                mensagem = 'O email informado é inválido.';
            } else if (error.message.includes('rate limit') || error.message.includes('too many')) {
                mensagem = 'Muitas tentativas. Aguarde alguns minutos e tente novamente.';
            } else if (error.message.includes('network') || error.message.includes('fetch')) {
                mensagem = 'Erro de conexão. Verifique sua internet e tente novamente.';
            }
        }
        
        showError(mensagem);
        setButtonLoading(false);
    }
});

// ============================================
// INICIALIZAÇÃO
// ============================================

document.addEventListener('DOMContentLoaded', function() {
    console.log('📋 Página de cadastro carregada');
    
    // Verificar se Supabase está disponível
    setTimeout(() => {
        const client = getCadastroSupabase();
        if (!client) {
            console.error('⚠️ Supabase não disponível');
        }
    }, 1000);
    
    // Focus no primeiro campo
    document.getElementById('nome')?.focus();
});
