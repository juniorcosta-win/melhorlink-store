/**
 * CicloPet - Admin Loja Customization
 * Gerencia a personalização completa da loja virtual
 */

// Supabase config
const SUPABASE_URL = 'https://ltafhywhwuociqzpmkef.supabase.co';
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imx0YWZoeXdod3VvY2lxenBta2VmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjU2NjQ2MjcsImV4cCI6MjA4MTI0MDYyN30.LnYKeqTuLj8gsjNPQB8CdUNL_KL3-nZlR2au5L2FcPY';

let supabaseClient = null;

// Initialize Supabase client
function getSupabase() {
    if (supabaseClient) return supabaseClient;
    
    if (typeof supabase !== 'undefined' && supabase.createClient) {
        supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
        console.log('✅ Supabase client initialized');
        return supabaseClient;
    }
    
    console.error('❌ Supabase library not loaded');
    return null;
}

// Current config ID (for updates)
let currentConfigId = null;

// Image URLs stored temporarily before save
let pendingImages = {
    logo: null,
    favicon: null,
    banner: null
};

// Default colors
const DEFAULT_COLORS = {
    primaria: '#4CAF50',
    secundaria: '#667eea',
    destaque: '#ff6b6b',
    fundo: '#ffffff'
};

// ============================================
// LOAD CONFIG
// ============================================

async function carregarConfigLoja() {
    console.log('📥 Carregando configurações da loja...');
    
    try {
        const client = getSupabase();
        if (!client) {
            showStatus('Erro: Supabase não disponível', 'error');
            loadFromLocalStorage();
            return;
        }
        
        const { data, error } = await client
            .from('loja_config')
            .select('*')
            .limit(1)
            .single();
        
        if (error) {
            if (error.code === 'PGRST116') {
                // No rows - this is OK, use defaults
                console.log('ℹ️ Nenhuma configuração encontrada, usando padrões');
                loadFromLocalStorage();
            } else {
                console.error('❌ Erro ao carregar config:', error);
                showStatus('Erro ao carregar configurações: ' + error.message, 'error');
                loadFromLocalStorage();
            }
            return;
        }
        
        if (data) {
            currentConfigId = data.id;
            populateForm(data);
            // Save to localStorage as backup
            localStorage.setItem('loja_config', JSON.stringify(data));
            console.log('✅ Configurações carregadas do Supabase');
        }
        
    } catch (error) {
        console.error('❌ Erro:', error);
        loadFromLocalStorage();
    }
}

function loadFromLocalStorage() {
    const saved = localStorage.getItem('loja_config');
    if (saved) {
        try {
            const data = JSON.parse(saved);
            populateForm(data);
            console.log('✅ Configurações carregadas do localStorage');
        } catch (e) {
            console.error('Erro ao parsear localStorage:', e);
        }
    }
}

function populateForm(data) {
    // Informações básicas
    setValue('nome-loja', data.nome_loja);
    setValue('descricao-loja', data.descricao_loja);
    setValue('banner-altura', data.banner_altura || 400);
    
    // Contato
    setValue('email-contato', data.email_contato);
    setValue('telefone-contato', data.telefone_contato);
    setValue('endereco', data.endereco);
    
    // Redes sociais
    setValue('facebook-url', data.facebook_url);
    setValue('instagram-url', data.instagram_url);
    setValue('whatsapp-url', data.whatsapp_url);
    setValue('twitter-url', data.twitter_url);
    setValue('youtube-url', data.youtube_url);
    
    // Footer
    setValue('texto-footer', data.texto_footer);
    
    // Cores
    setColor('cor-primaria', data.cor_primaria || DEFAULT_COLORS.primaria);
    setColor('cor-secundaria', data.cor_secundaria || DEFAULT_COLORS.secundaria);
    setColor('cor-destaque', data.cor_destaque || DEFAULT_COLORS.destaque);
    setColor('cor-fundo', data.cor_fundo || DEFAULT_COLORS.fundo);
    
    // Imagens
    if (data.logo_url) {
        showImagePreview('logo', data.logo_url);
        pendingImages.logo = data.logo_url;
    }
    if (data.favicon_url) {
        showImagePreview('favicon', data.favicon_url);
        pendingImages.favicon = data.favicon_url;
    }
    if (data.banner_principal_url) {
        showImagePreview('banner', data.banner_principal_url);
        pendingImages.banner = data.banner_principal_url;
    }
    
    // Update preview
    updateColorPreview();
    updateFooterPreview();
    updateNamePreview();
}

function setValue(id, value) {
    const el = document.getElementById(id);
    if (el && value !== null && value !== undefined) {
        el.value = value;
    }
}

function setColor(id, value) {
    const colorInput = document.getElementById(id);
    const textInput = document.getElementById(id + '-text');
    
    if (colorInput) colorInput.value = value;
    if (textInput) textInput.value = value.toUpperCase();
    
    // Update CSS variable for preview
    document.documentElement.style.setProperty(`--preview-${id.replace('cor-', '')}`, value);
}

// ============================================
// IMAGE UPLOAD
// ============================================

function setupImageUpload(inputId, uploadAreaId, previewId, bucketPath) {
    const input = document.getElementById(inputId);
    const uploadArea = document.getElementById(uploadAreaId);
    const preview = document.getElementById(previewId);
    
    if (!uploadArea || !input) return;
    
    // Click to upload
    uploadArea.addEventListener('click', () => input.click());
    
    // Drag and drop
    uploadArea.addEventListener('dragover', (e) => {
        e.preventDefault();
        uploadArea.classList.add('drag-over');
    });
    
    uploadArea.addEventListener('dragleave', () => {
        uploadArea.classList.remove('drag-over');
    });
    
    uploadArea.addEventListener('drop', (e) => {
        e.preventDefault();
        uploadArea.classList.remove('drag-over');
        const files = e.dataTransfer.files;
        if (files.length) {
            handleImageSelect(files[0], inputId, previewId, bucketPath);
        }
    });
    
    // File input change
    input.addEventListener('change', (e) => {
        if (e.target.files.length) {
            handleImageSelect(e.target.files[0], inputId, previewId, bucketPath);
        }
    });
}

async function handleImageSelect(file, inputId, previewId, bucketPath) {
    // Validate file
    const maxSize = bucketPath === 'banners' ? 5 * 1024 * 1024 : 2 * 1024 * 1024;
    if (file.size > maxSize) {
        showStatus(`Arquivo muito grande. Máximo: ${maxSize / 1024 / 1024}MB`, 'error');
        return;
    }
    
    if (!file.type.startsWith('image/')) {
        showStatus('Por favor, selecione uma imagem válida', 'error');
        return;
    }
    
    // Show local preview first
    const reader = new FileReader();
    reader.onload = (e) => {
        showImagePreview(previewId.replace('preview-', ''), e.target.result);
    };
    reader.readAsDataURL(file);
    
    // Upload to Supabase
    try {
        showStatus('Enviando imagem...', 'info');
        const url = await uploadToSupabase(file, bucketPath);
        
        // Store URL for save
        const type = inputId.replace('input-', '');
        pendingImages[type] = url;
        
        showStatus('Imagem enviada com sucesso!', 'success');
        
    } catch (error) {
        console.error('Erro no upload:', error);
        // Keep local preview but warn user
        showStatus('Aviso: imagem salva localmente. Erro no upload: ' + error.message, 'warning');
        
        // Store as data URL for localStorage fallback
        const reader = new FileReader();
        reader.onload = (e) => {
            const type = inputId.replace('input-', '');
            pendingImages[type] = e.target.result;
        };
        reader.readAsDataURL(file);
    }
}

async function uploadToSupabase(file, bucketPath) {
    const client = getSupabase();
    if (!client) throw new Error('Supabase não disponível');
    
    const fileName = `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9.-]/g, '_')}`;
    const filePath = `${bucketPath}/${fileName}`;
    
    const { data, error } = await client.storage
        .from('loja-config')
        .upload(filePath, file, {
            cacheControl: '3600',
            upsert: true
        });
    
    if (error) throw error;
    
    // Get public URL
    const { data: { publicUrl } } = client.storage
        .from('loja-config')
        .getPublicUrl(filePath);
    
    return publicUrl;
}

function showImagePreview(type, url) {
    const preview = document.getElementById(`preview-${type}`);
    const removeBtn = document.getElementById(`btn-remove-${type}`);
    
    if (preview) {
        preview.innerHTML = `<img src="${url}" alt="Preview ${type}">`;
    }
    if (removeBtn) {
        removeBtn.style.display = 'inline-flex';
    }
}

function removeImage(type) {
    const preview = document.getElementById(`preview-${type}`);
    const removeBtn = document.getElementById(`btn-remove-${type}`);
    const input = document.getElementById(`input-${type}`);
    
    const placeholders = {
        logo: '<div class="preview-placeholder"><i class="fas fa-image"></i><span>Nenhuma logo selecionada</span></div>',
        favicon: '<div class="preview-placeholder"><i class="fas fa-bookmark"></i><span>Nenhum favicon</span></div>',
        banner: '<div class="preview-placeholder"><i class="fas fa-panorama"></i><span>Nenhum banner selecionado</span></div>'
    };
    
    if (preview) {
        preview.innerHTML = placeholders[type] || '';
    }
    if (removeBtn) {
        removeBtn.style.display = 'none';
    }
    if (input) {
        input.value = '';
    }
    
    pendingImages[type] = null;
}

// ============================================
// COLOR HANDLING
// ============================================

function setupColorInputs() {
    const colorInputs = ['cor-primaria', 'cor-secundaria', 'cor-destaque', 'cor-fundo'];
    
    colorInputs.forEach(id => {
        const colorInput = document.getElementById(id);
        const textInput = document.getElementById(id + '-text');
        
        if (colorInput) {
            colorInput.addEventListener('input', (e) => {
                const value = e.target.value;
                if (textInput) textInput.value = value.toUpperCase();
                document.documentElement.style.setProperty(`--preview-${id.replace('cor-', '')}`, value);
                updateColorPreview();
            });
        }
        
        if (textInput) {
            textInput.addEventListener('input', (e) => {
                let value = e.target.value;
                if (!value.startsWith('#')) value = '#' + value;
                
                if (/^#[0-9A-Fa-f]{6}$/.test(value)) {
                    if (colorInput) colorInput.value = value;
                    document.documentElement.style.setProperty(`--preview-${id.replace('cor-', '')}`, value);
                    updateColorPreview();
                }
            });
            
            textInput.addEventListener('blur', (e) => {
                let value = e.target.value.toUpperCase();
                if (!value.startsWith('#')) value = '#' + value;
                e.target.value = value;
            });
        }
    });
}

function updateColorPreview() {
    const primaria = document.getElementById('cor-primaria')?.value || DEFAULT_COLORS.primaria;
    const secundaria = document.getElementById('cor-secundaria')?.value || DEFAULT_COLORS.secundaria;
    const destaque = document.getElementById('cor-destaque')?.value || DEFAULT_COLORS.destaque;
    const fundo = document.getElementById('cor-fundo')?.value || DEFAULT_COLORS.fundo;
    
    // Update preview buttons
    const btnPrimary = document.getElementById('btn-preview-primary');
    const btnSecondary = document.getElementById('btn-preview-secondary');
    const badgeDestaque = document.getElementById('badge-preview-destaque');
    const previewCores = document.getElementById('preview-cores');
    
    if (btnPrimary) btnPrimary.style.backgroundColor = primaria;
    if (btnSecondary) btnSecondary.style.backgroundColor = secundaria;
    if (badgeDestaque) badgeDestaque.style.backgroundColor = destaque;
    if (previewCores) {
        const content = previewCores.querySelector('.preview-content');
        if (content) content.style.backgroundColor = fundo;
    }
    
    // Update header preview
    const previewHeader = document.querySelector('.preview-header-sample');
    if (previewHeader) {
        previewHeader.style.backgroundColor = primaria;
    }
}

function resetColors() {
    if (!confirm('Restaurar as cores para o padrão?')) return;
    
    setColor('cor-primaria', DEFAULT_COLORS.primaria);
    setColor('cor-secundaria', DEFAULT_COLORS.secundaria);
    setColor('cor-destaque', DEFAULT_COLORS.destaque);
    setColor('cor-fundo', DEFAULT_COLORS.fundo);
    
    updateColorPreview();
    showStatus('Cores restauradas para o padrão', 'info');
}

// ============================================
// PREVIEW UPDATES
// ============================================

function updateFooterPreview() {
    const texto = document.getElementById('texto-footer')?.value || '';
    const preview = document.getElementById('footer-preview-text');
    
    if (preview) {
        // Replace {ano} with current year
        const textoFormatado = texto.replace('{ano}', new Date().getFullYear());
        preview.textContent = textoFormatado || '© ' + new Date().getFullYear() + ' Sua Loja - Todos os direitos reservados';
    }
}

function updateNamePreview() {
    const nome = document.getElementById('nome-loja')?.value || 'CicloPet';
    const previewNome = document.getElementById('preview-nome');
    
    if (previewNome) {
        previewNome.textContent = nome;
    }
}

// ============================================
// SAVE CONFIG
// ============================================

async function salvarConfigLoja() {
    console.log('💾 Salvando configurações...');
    showLoading(true);
    
    try {
        const configData = {
            nome_loja: document.getElementById('nome-loja')?.value || 'CicloPet',
            descricao_loja: document.getElementById('descricao-loja')?.value || '',
            banner_altura: parseInt(document.getElementById('banner-altura')?.value) || 400,
            cor_primaria: document.getElementById('cor-primaria')?.value || DEFAULT_COLORS.primaria,
            cor_secundaria: document.getElementById('cor-secundaria')?.value || DEFAULT_COLORS.secundaria,
            cor_destaque: document.getElementById('cor-destaque')?.value || DEFAULT_COLORS.destaque,
            cor_fundo: document.getElementById('cor-fundo')?.value || DEFAULT_COLORS.fundo,
            email_contato: document.getElementById('email-contato')?.value || '',
            telefone_contato: document.getElementById('telefone-contato')?.value || '',
            endereco: document.getElementById('endereco')?.value || '',
            facebook_url: document.getElementById('facebook-url')?.value || '',
            instagram_url: document.getElementById('instagram-url')?.value || '',
            whatsapp_url: document.getElementById('whatsapp-url')?.value || '',
            twitter_url: document.getElementById('twitter-url')?.value || '',
            youtube_url: document.getElementById('youtube-url')?.value || '',
            texto_footer: document.getElementById('texto-footer')?.value || '',
            logo_url: pendingImages.logo || null,
            favicon_url: pendingImages.favicon || null,
            banner_principal_url: pendingImages.banner || null,
            updated_at: new Date().toISOString()
        };
        
        // Validate required fields
        if (!configData.nome_loja.trim()) {
            showStatus('O nome da loja é obrigatório', 'error');
            showLoading(false);
            return;
        }
        
        const client = getSupabase();
        let savedToSupabase = false;
        
        if (client) {
            try {
                if (currentConfigId) {
                    // Update existing
                    const { error } = await client
                        .from('loja_config')
                        .update(configData)
                        .eq('id', currentConfigId);
                    
                    if (error) throw error;
                } else {
                    // Insert new
                    const { data, error } = await client
                        .from('loja_config')
                        .insert([configData])
                        .select()
                        .single();
                    
                    if (error) throw error;
                    if (data) currentConfigId = data.id;
                }
                
                savedToSupabase = true;
                console.log('✅ Salvo no Supabase');
                
            } catch (supabaseError) {
                console.error('❌ Erro Supabase:', supabaseError);
            }
        }
        
        // Always save to localStorage as backup
        localStorage.setItem('loja_config', JSON.stringify({ ...configData, id: currentConfigId }));
        console.log('✅ Salvo no localStorage');
        
        showLoading(false);
        
        if (savedToSupabase) {
            showStatus('Configurações salvas com sucesso!', 'success');
        } else {
            showStatus('Configurações salvas localmente. Sincronize com o Supabase quando disponível.', 'warning');
        }
        
    } catch (error) {
        console.error('❌ Erro ao salvar:', error);
        showLoading(false);
        showStatus('Erro ao salvar: ' + error.message, 'error');
    }
}

// ============================================
// UI HELPERS
// ============================================

function showStatus(message, type = 'info') {
    const statusEl = document.getElementById('status-message');
    if (!statusEl) return;
    
    const icons = {
        success: 'fa-check-circle',
        error: 'fa-exclamation-circle',
        warning: 'fa-exclamation-triangle',
        info: 'fa-info-circle'
    };
    
    statusEl.innerHTML = `<i class="fas ${icons[type]}"></i> ${message}`;
    statusEl.className = `status-message status-${type}`;
    statusEl.style.display = 'flex';
    
    // Auto hide after 5 seconds for success/info
    if (type === 'success' || type === 'info') {
        setTimeout(() => {
            statusEl.style.display = 'none';
        }, 5000);
    }
}

function showLoading(show) {
    const overlay = document.getElementById('loading-overlay');
    if (overlay) {
        overlay.style.display = show ? 'flex' : 'none';
    }
}

function setupTabs() {
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            // Remove active from all tabs
            document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
            document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
            
            // Add active to clicked tab
            btn.classList.add('active');
            const tabId = `tab-${btn.dataset.tab}`;
            const tabContent = document.getElementById(tabId);
            if (tabContent) {
                tabContent.classList.add('active');
            }
        });
    });
}

function openPreview() {
    // Open store in new tab
    window.open('../index.html', '_blank');
}

// ============================================
// INITIALIZATION
// ============================================

document.addEventListener('DOMContentLoaded', function() {
    console.log('🚀 Inicializando Admin Loja...');
    
    // Setup tabs
    setupTabs();
    
    // Setup color inputs
    setupColorInputs();
    
    // Setup image uploads
    setupImageUpload('input-logo', 'upload-logo', 'preview-logo', 'logos');
    setupImageUpload('input-favicon', 'upload-favicon', 'preview-favicon', 'favicons');
    setupImageUpload('input-banner', 'upload-banner', 'preview-banner', 'banners');
    
    // Setup remove buttons
    document.getElementById('btn-remove-logo')?.addEventListener('click', () => removeImage('logo'));
    document.getElementById('btn-remove-favicon')?.addEventListener('click', () => removeImage('favicon'));
    document.getElementById('btn-remove-banner')?.addEventListener('click', () => removeImage('banner'));
    
    // Setup save button
    document.getElementById('btn-salvar-loja')?.addEventListener('click', salvarConfigLoja);
    
    // Setup preview button
    document.getElementById('btn-preview-loja')?.addEventListener('click', openPreview);
    
    // Setup reset colors button
    document.getElementById('btn-reset-cores')?.addEventListener('click', resetColors);
    
    // Setup footer preview update
    document.getElementById('texto-footer')?.addEventListener('input', updateFooterPreview);
    
    // Setup name preview update
    document.getElementById('nome-loja')?.addEventListener('input', updateNamePreview);
    
    // Load config
    setTimeout(carregarConfigLoja, 300);
});

// Export functions
window.carregarConfigLoja = carregarConfigLoja;
window.salvarConfigLoja = salvarConfigLoja;
window.removeImage = removeImage;
window.resetColors = resetColors;
