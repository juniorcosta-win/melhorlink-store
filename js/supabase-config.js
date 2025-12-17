/**
 * CicloPet - Supabase Configuration & Image Upload
 * Complete integration with Supabase Storage
 */

// ============================================
// SUPABASE CONFIGURATION
// ============================================
const SUPABASE_CONFIG = {
    url: 'https://ltafhywhwuociqzpmkef.supabase.co',
    anonKey: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imx0YWZoeXdod3VvY2lxenBta2VmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjU2NjQ2MjcsImV4cCI6MjA4MTI0MDYyN30.LnYKeqTuLj8gsjNPQB8CdUNL_KL3-nZlR2au5L2FcPY',
    storageBucket: 'produtos',
    tables: {
        products: 'produtos',
        categories: 'categorias',
        orders: 'pedidos',
        customers: 'clientes'
    }
};

// ============================================
// SUPABASE CLIENT INITIALIZATION
// ============================================
let supabaseClient = null;

function getSupabaseClient() {
    if (supabaseClient) return supabaseClient;
    
    try {
        if (typeof supabase !== 'undefined' && supabase.createClient) {
            supabaseClient = supabase.createClient(SUPABASE_CONFIG.url, SUPABASE_CONFIG.anonKey);
            console.log('✅ Supabase client initialized');
            return supabaseClient;
        }
    } catch (error) {
        console.error('❌ Failed to initialize Supabase:', error);
    }
    
    return null;
}

function isSupabaseReady() {
    return getSupabaseClient() !== null;
}

function isSupabaseConfigured() {
    // Check if Supabase library is loaded and client can be created
    if (typeof supabase === 'undefined' || !supabase.createClient) {
        return false;
    }
    // Try to get or create the client
    const client = getSupabaseClient();
    return client !== null;
}

// Export for global use
window.isSupabaseConfigured = isSupabaseConfigured;

// ============================================
// UPLOAD TO SUPABASE - EXACT SPEC FUNCTION
// ============================================

/**
 * Upload a file to Supabase Storage (exact spec implementation)
 * @param {File} file - The file to upload
 * @returns {Promise<string|null>} - Public URL or null on error
 */
async function uploadToSupabase(file) {
    console.log('📤 uploadToSupabase called:', file.name);
    
    // Validate file type
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!validTypes.includes(file.type.toLowerCase())) {
        alert('Tipo de arquivo inválido. Use JPG, PNG ou WebP.');
        return null;
    }
    
    // Validate file size (5MB max)
    const maxSize = 5 * 1024 * 1024;
    if (file.size > maxSize) {
        alert('Arquivo muito grande. Máximo 5MB.');
        return null;
    }
    
    // Get supabase client
    const client = getSupabaseClient();
    if (!client) {
        alert('Erro: Supabase não está disponível.');
        return null;
    }
    
    try {
        // Generate path: produtos/{timestamp}_{file.name}
        const timestamp = Date.now();
        const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
        const path = `produtos/${timestamp}_${safeName}`;
        
        console.log('📁 Uploading to path:', path);
        
        // Upload to bucket "produtos"
        const { data, error: uploadError } = await client.storage
            .from('produtos')
            .upload(path, file, {
                cacheControl: '3600',
                upsert: false,
                contentType: file.type
            });
        
        if (uploadError) {
            console.error('❌ Upload error:', uploadError);
            alert('Erro ao enviar imagem: ' + uploadError.message);
            return null;
        }
        
        console.log('✅ Upload successful:', data);
        
        // Get public URL
        const { data: urlData } = client.storage
            .from('produtos')
            .getPublicUrl(path);
        
        const publicUrl = urlData.publicUrl;
        console.log('🔗 Public URL:', publicUrl);
        
        return publicUrl;
        
    } catch (error) {
        console.error('❌ Upload failed:', error);
        alert('Erro ao enviar imagem: ' + error.message);
        return null;
    }
}

// Initialize on load
document.addEventListener('DOMContentLoaded', () => {
    setTimeout(() => {
        const client = getSupabaseClient();
        if (client) {
            console.log('✅ Supabase ready for uploads');
        } else {
            console.warn('⚠️ Supabase not available - using local storage');
        }
    }, 100);
});

// ============================================
// IMAGE UPLOAD TO SUPABASE STORAGE
// ============================================

/**
 * Upload an image file to Supabase Storage
 * @param {File} file - The image file to upload
 * @param {string} productId - Optional product ID for filename
 * @param {function} onProgress - Optional progress callback
 * @returns {Promise<{success: boolean, url?: string, error?: string}>}
 */
async function uploadImagemToSupabase(file, productId = null, onProgress = null) {
    console.log('📤 Starting image upload...', { fileName: file.name, size: file.size, type: file.type });
    
    // Validate file type
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!validTypes.includes(file.type.toLowerCase())) {
        const error = 'Tipo de arquivo inválido. Use JPG, PNG ou WebP.';
        console.error('❌ ' + error);
        return { success: false, error };
    }
    
    // Validate file size (5MB max)
    const maxSize = 5 * 1024 * 1024;
    if (file.size > maxSize) {
        const error = 'Arquivo muito grande. Máximo 5MB.';
        console.error('❌ ' + error);
        return { success: false, error };
    }
    
    // Generate unique filename
    const timestamp = Date.now();
    const random = Math.random().toString(36).substring(2, 8);
    const extension = file.name.split('.').pop().toLowerCase();
    const prefix = productId ? `produto_${productId}` : 'img';
    const filename = `${prefix}_${timestamp}_${random}.${extension}`;
    
    console.log('📁 Generated filename:', filename);
    
    // Check if Supabase is ready
    const client = getSupabaseClient();
    if (!client) {
        console.warn('⚠️ Supabase not available, using DataURL fallback');
        try {
            const dataUrl = await fileToDataUrl(file);
            return { success: true, url: dataUrl, isLocal: true };
        } catch (err) {
            return { success: false, error: 'Erro ao processar imagem localmente' };
        }
    }
    
    try {
        // Report progress start
        if (onProgress) onProgress(10);
        
        // Upload to Supabase Storage
        console.log('📤 Uploading to Supabase Storage bucket:', SUPABASE_CONFIG.storageBucket);
        
        const { data, error: uploadError } = await client.storage
            .from(SUPABASE_CONFIG.storageBucket)
            .upload(filename, file, {
                cacheControl: '3600',
                upsert: false,
                contentType: file.type
            });
        
        if (onProgress) onProgress(70);
        
        if (uploadError) {
            console.error('❌ Supabase upload error:', uploadError);
            throw uploadError;
        }
        
        console.log('✅ Upload successful:', data);
        
        // Get public URL
        const { data: urlData } = client.storage
            .from(SUPABASE_CONFIG.storageBucket)
            .getPublicUrl(filename);
        
        if (onProgress) onProgress(100);
        
        const publicUrl = urlData.publicUrl;
        console.log('🔗 Public URL:', publicUrl);
        
        return { success: true, url: publicUrl, filename };
        
    } catch (error) {
        console.error('❌ Upload failed:', error);
        
        // Try fallback to DataURL
        console.warn('⚠️ Falling back to DataURL...');
        try {
            const dataUrl = await fileToDataUrl(file);
            return { success: true, url: dataUrl, isLocal: true, warning: 'Usando armazenamento local' };
        } catch (fallbackError) {
            return { success: false, error: error.message || 'Erro ao enviar imagem' };
        }
    }
}

/**
 * Upload multiple images to Supabase Storage
 * @param {FileList|File[]} files - Array of files to upload
 * @param {string} productId - Optional product ID for filenames
 * @param {function} onProgress - Optional progress callback (receives total progress)
 * @returns {Promise<{success: boolean, urls: string[], errors: string[]}>}
 */
async function uploadMultipleImages(files, productId = null, onProgress = null) {
    const results = { success: true, urls: [], errors: [] };
    const totalFiles = files.length;
    
    for (let i = 0; i < totalFiles; i++) {
        const file = files[i];
        const result = await uploadImagemToSupabase(file, productId);
        
        if (result.success) {
            results.urls.push(result.url);
        } else {
            results.errors.push(`${file.name}: ${result.error}`);
            results.success = false;
        }
        
        if (onProgress) {
            onProgress(Math.round(((i + 1) / totalFiles) * 100));
        }
    }
    
    return results;
}

/**
 * Delete an image from Supabase Storage
 * @param {string} url - The public URL or filename of the image
 * @returns {Promise<{success: boolean, error?: string}>}
 */
async function deleteImageFromSupabase(url) {
    const client = getSupabaseClient();
    if (!client) {
        return { success: false, error: 'Supabase not available' };
    }
    
    try {
        // Extract filename from URL
        const filename = url.split('/').pop();
        
        const { error } = await client.storage
            .from(SUPABASE_CONFIG.storageBucket)
            .remove([filename]);
        
        if (error) throw error;
        
        console.log('🗑️ Image deleted:', filename);
        return { success: true };
    } catch (error) {
        console.error('❌ Delete failed:', error);
        return { success: false, error: error.message };
    }
}

/**
 * Convert a file to DataURL (fallback when Supabase is unavailable)
 */
function fileToDataUrl(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(new Error('Erro ao ler arquivo'));
        reader.readAsDataURL(file);
    });
}

// ============================================
// UI HELPERS FOR IMAGE UPLOAD
// ============================================

/**
 * Show upload progress in the UI
 */
function showUploadProgress(containerId, progress) {
    const container = document.getElementById(containerId);
    if (!container) return;
    
    container.style.display = 'block';
    const fill = container.querySelector('.progress-fill');
    if (fill) {
        fill.style.width = progress + '%';
    }
    const text = container.querySelector('.progress-text');
    if (text) {
        text.textContent = progress < 100 ? `Enviando... ${progress}%` : 'Concluído!';
    }
}

/**
 * Hide upload progress
 */
function hideUploadProgress(containerId) {
    const container = document.getElementById(containerId);
    if (container) {
        container.style.display = 'none';
    }
}

/**
 * Show image preview
 */
function showImagePreview(previewId, imageUrl) {
    const preview = document.getElementById(previewId);
    if (!preview) return;
    
    preview.style.display = 'block';
    const img = preview.querySelector('img');
    if (img) {
        img.src = imageUrl;
        img.onload = () => console.log('✅ Preview loaded');
        img.onerror = () => {
            console.error('❌ Preview failed to load');
            img.src = 'https://placehold.co/400x300/e0e0e0/666?text=Erro';
        };
    }
}

/**
 * Hide image preview
 */
function hideImagePreview(previewId) {
    const preview = document.getElementById(previewId);
    if (preview) {
        preview.style.display = 'none';
    }
}

// ============================================
// SUPABASE DATABASE OPERATIONS
// ============================================

async function saveProductToSupabase(product) {
    const client = getSupabaseClient();
    if (!client) {
        console.warn('⚠️ Supabase client not available');
        return { success: false, fallback: true };
    }
    
    try {
        let result;
        
        // Check if product has a valid UUID (Supabase) ID for update
        const isUUID = product.id && typeof product.id === 'string' && 
                       /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(product.id);
        
        if (isUUID) {
            // Update existing product with UUID
            console.log('🔄 Updating product in Supabase, UUID:', product.id);
            result = await client
                .from(SUPABASE_CONFIG.tables.products)
                .update(product)
                .eq('id', product.id)
                .select();
        } else {
            // Insert new product (remove id to let Supabase auto-generate UUID)
            const { id, ...productWithoutId } = product;
            console.log('➕ Inserting new product in Supabase:', productWithoutId.nome);
            result = await client
                .from(SUPABASE_CONFIG.tables.products)
                .insert(productWithoutId)
                .select();
        }
        
        const { data, error } = result;
        
        if (error) {
            console.error('❌ Supabase error:', error);
            throw error;
        }
        
        console.log('✅ Product saved to Supabase:', data);
        return { success: true, data };
    } catch (error) {
        console.error('❌ Error saving product:', error);
        return { success: false, error: error.message || error };
    }
}

async function loadProductsFromSupabase() {
    const client = getSupabaseClient();
    if (!client) {
        return { success: false, fallback: true };
    }
    
    try {
        const { data, error } = await client
            .from(SUPABASE_CONFIG.tables.products)
            .select('*')
            .order('created_at', { ascending: false });
        
        if (error) throw error;
        return { success: true, data };
    } catch (error) {
        console.error('❌ Error loading products:', error);
        return { success: false, error };
    }
}

async function deleteProductFromSupabase(id) {
    const client = getSupabaseClient();
    if (!client) {
        return { success: false, fallback: true };
    }
    
    try {
        const { error } = await client
            .from(SUPABASE_CONFIG.tables.products)
            .delete()
            .eq('id', id);
        
        if (error) throw error;
        return { success: true };
    } catch (error) {
        console.error('❌ Error deleting product:', error);
        return { success: false, error };
    }
}

async function saveCategoryToSupabase(category) {
    const client = getSupabaseClient();
    if (!client) {
        return { success: false, fallback: true };
    }
    
    try {
        const { data, error } = await client
            .from(SUPABASE_CONFIG.tables.categories)
            .upsert(category)
            .select();
        
        if (error) throw error;
        return { success: true, data };
    } catch (error) {
        console.error('❌ Error saving category:', error);
        return { success: false, error };
    }
}

async function loadCategoriesFromSupabase() {
    const client = getSupabaseClient();
    if (!client) {
        return { success: false, fallback: true };
    }
    
    try {
        const { data, error } = await client
            .from(SUPABASE_CONFIG.tables.categories)
            .select('*')
            .order('name', { ascending: true });
        
        if (error) throw error;
        return { success: true, data };
    } catch (error) {
        console.error('❌ Error loading categories:', error);
        return { success: false, error };
    }
}

// ============================================
// FREIGHT CALCULATION HELPERS
// ============================================

function formatForCorreios(product) {
    return {
        nCdServico: '',
        sCepOrigem: '',
        sCepDestino: '',
        nVlPeso: (product.peso || 0) / 1000,
        nCdFormato: 1,
        nVlComprimento: product.comprimento || 16,
        nVlAltura: product.altura || 2,
        nVlLargura: product.largura || 11,
        nVlDiametro: 0,
        sCdMaoPropria: 'N',
        nVlValorDeclarado: product.preco || 0,
        sCdAvisoRecebimento: 'N'
    };
}

function formatForJadlog(product) {
    return {
        peso: (product.peso || 0) / 1000,
        altura: product.altura || 2,
        largura: product.largura || 11,
        comprimento: product.comprimento || 16,
        valor_declarado: product.preco || 0
    };
}

function formatForMelhorEnvio(product) {
    return {
        weight: (product.peso || 0) / 1000,
        height: product.altura || 2,
        width: product.largura || 11,
        length: product.comprimento || 16,
        insurance_value: product.preco || 0
    };
}

// ============================================
// FRONTEND STORE FUNCTIONS - LOAD PRODUCTS
// ============================================

/**
 * Load all active products from Supabase
 * @returns {Promise<Array>} Array of products
 */
async function carregarProdutosDoSupabase() {
    console.log('🔄 Carregando produtos do Supabase...');
    
    const client = getSupabaseClient();
    if (!client) {
        console.error('❌ Supabase client não disponível');
        return null;
    }
    
    try {
        const { data, error } = await client
            .from('produtos')
            .select('*')
            .eq('ativo', true)
            .order('created_at', { ascending: false });
        
        if (error) {
            console.error('❌ Erro ao carregar produtos:', error);
            return null;
        }
        
        console.log('✅ Produtos carregados do Supabase:', data?.length || 0);
        return data || [];
        
    } catch (error) {
        console.error('❌ Erro ao carregar produtos:', error);
        return null;
    }
}

/**
 * Load featured products from Supabase
 * @param {number} limit - Maximum number of products to return
 * @returns {Promise<Array>} Array of featured products
 */
async function carregarProdutosDestaque(limit = 8) {
    console.log('🔄 Carregando produtos em destaque...');
    
    const client = getSupabaseClient();
    if (!client) {
        console.error('❌ Supabase client não disponível');
        return null;
    }
    
    try {
        const { data, error } = await client
            .from('produtos')
            .select('*')
            .eq('ativo', true)
            .eq('destaque', true)
            .order('avaliacao', { ascending: false })
            .limit(limit);
        
        if (error) {
            console.error('❌ Erro ao carregar produtos em destaque:', error);
            return null;
        }
        
        // If not enough featured products, get top rated
        if (!data || data.length < limit) {
            const { data: topRated, error: topError } = await client
                .from('produtos')
                .select('*')
                .eq('ativo', true)
                .order('avaliacao', { ascending: false })
                .limit(limit);
            
            if (!topError && topRated) {
                console.log('✅ Produtos em destaque (top rated):', topRated.length);
                return topRated;
            }
        }
        
        console.log('✅ Produtos em destaque:', data?.length || 0);
        return data || [];
        
    } catch (error) {
        console.error('❌ Erro ao carregar produtos em destaque:', error);
        return null;
    }
}

/**
 * Load products by category from Supabase
 * @param {string} categoriaId - Category ID or slug
 * @returns {Promise<Array>} Array of products
 */
async function carregarProdutosPorCategoria(categoriaId) {
    console.log('🔄 Carregando produtos da categoria:', categoriaId);
    
    const client = getSupabaseClient();
    if (!client) {
        console.error('❌ Supabase client não disponível');
        return null;
    }
    
    try {
        const { data, error } = await client
            .from('produtos')
            .select('*')
            .eq('ativo', true)
            .eq('categoria', categoriaId)
            .order('created_at', { ascending: false });
        
        if (error) {
            console.error('❌ Erro ao carregar produtos da categoria:', error);
            return null;
        }
        
        console.log('✅ Produtos da categoria carregados:', data?.length || 0);
        return data || [];
        
    } catch (error) {
        console.error('❌ Erro ao carregar produtos da categoria:', error);
        return null;
    }
}

/**
 * Load a single product by ID from Supabase
 * @param {number|string} productId - Product ID
 * @returns {Promise<Object|null>} Product object or null
 */
async function carregarProdutoPorId(productId) {
    console.log('🔄 Carregando produto ID:', productId);
    
    const client = getSupabaseClient();
    if (!client) {
        console.error('❌ Supabase client não disponível');
        return null;
    }
    
    try {
        const { data, error } = await client
            .from('produtos')
            .select('*')
            .eq('id', productId)
            .single();
        
        if (error) {
            console.error('❌ Erro ao carregar produto:', error);
            return null;
        }
        
        console.log('✅ Produto carregado:', data?.nome);
        return data;
        
    } catch (error) {
        console.error('❌ Erro ao carregar produto:', error);
        return null;
    }
}

/**
 * Search products in Supabase
 * @param {string} query - Search term
 * @returns {Promise<Array>} Array of matching products
 */
async function buscarProdutos(query) {
    console.log('🔍 Buscando produtos:', query);
    
    const client = getSupabaseClient();
    if (!client) {
        console.error('❌ Supabase client não disponível');
        return null;
    }
    
    try {
        const { data, error } = await client
            .from('produtos')
            .select('*')
            .eq('ativo', true)
            .or(`nome.ilike.%${query}%,descricao.ilike.%${query}%,marca.ilike.%${query}%`)
            .order('avaliacao', { ascending: false });
        
        if (error) {
            console.error('❌ Erro na busca:', error);
            return null;
        }
        
        console.log('✅ Resultados encontrados:', data?.length || 0);
        return data || [];
        
    } catch (error) {
        console.error('❌ Erro na busca:', error);
        return null;
    }
}

/**
 * Load categories from Supabase
 * @returns {Promise<Array>} Array of categories
 */
async function carregarCategoriasDoSupabase() {
    console.log('🔄 Carregando categorias...');
    
    const client = getSupabaseClient();
    if (!client) {
        console.error('❌ Supabase client não disponível');
        return null;
    }
    
    try {
        const { data, error } = await client
            .from('categorias')
            .select('*')
            .eq('ativo', true)
            .order('ordem', { ascending: true });
        
        if (error) {
            console.error('❌ Erro ao carregar categorias:', error);
            return null;
        }
        
        console.log('✅ Categorias carregadas:', data?.length || 0);
        return data || [];
        
    } catch (error) {
        console.error('❌ Erro ao carregar categorias:', error);
        return null;
    }
}

/**
 * Normalize product data from Supabase to match frontend format
 * @param {Object} produto - Product from Supabase
 * @returns {Object} Normalized product
 */
function normalizarProduto(produto) {
    if (!produto) return null;
    
    return {
        id: produto.id,
        nome: produto.nome,
        categoria: produto.categoria,
        subcategoria: produto.subcategoria,
        preco: produto.preco,
        precoAntigo: produto.precoAntigo || produto.preco_antigo,
        // Support multiple image field names
        imagem: produto.imagem_principal || produto.imagem || (produto.imagens && produto.imagens[0]) || 'https://placehold.co/300x300/4CAF50/FFFFFF?text=Produto',
        galeria: produto.imagens || produto.galeria || [],
        descricao: produto.descricao,
        avaliacoes: produto.avaliacao || produto.avaliacoes || 5,
        numAvaliacoes: produto.numAvaliacoes || produto.num_avaliacoes || 0,
        estoque: produto.estoque,
        marca: produto.marca,
        tags: produto.tags || [],
        variacoes: produto.variacoes || [],
        ativo: produto.ativo,
        destaque: produto.destaque,
        // Shipping dimensions
        peso: produto.peso,
        altura: produto.altura,
        largura: produto.largura,
        comprimento: produto.comprimento,
        // Specifications
        especificacoes: produto.especificacoes || {
            peso: produto.peso ? `${produto.peso}g` : null,
            altura: produto.altura ? `${produto.altura}cm` : null,
            largura: produto.largura ? `${produto.largura}cm` : null,
            comprimento: produto.comprimento ? `${produto.comprimento}cm` : null,
            marca: produto.marca
        }
    };
}

/**
 * Normalize array of products
 * @param {Array} produtos - Products from Supabase
 * @returns {Array} Normalized products
 */
function normalizarProdutos(produtos) {
    if (!Array.isArray(produtos)) return [];
    return produtos.map(normalizarProduto).filter(p => p !== null);
}

// ============================================
// EXPORT FUNCTIONS TO WINDOW
// ============================================
window.SUPABASE_CONFIG = SUPABASE_CONFIG;
window.getSupabaseClient = getSupabaseClient;
window.isSupabaseReady = isSupabaseReady;
window.uploadToSupabase = uploadToSupabase;
window.uploadImagemToSupabase = uploadImagemToSupabase;
window.uploadMultipleImages = uploadMultipleImages;
window.deleteImageFromSupabase = deleteImageFromSupabase;
window.fileToDataUrl = fileToDataUrl;
window.showUploadProgress = showUploadProgress;
window.hideUploadProgress = hideUploadProgress;
window.showImagePreview = showImagePreview;
window.hideImagePreview = hideImagePreview;
window.saveProductToSupabase = saveProductToSupabase;
window.loadProductsFromSupabase = loadProductsFromSupabase;
window.deleteProductFromSupabase = deleteProductFromSupabase;
window.saveCategoryToSupabase = saveCategoryToSupabase;
window.loadCategoriesFromSupabase = loadCategoriesFromSupabase;
window.formatForCorreios = formatForCorreios;
window.formatForJadlog = formatForJadlog;
window.formatForMelhorEnvio = formatForMelhorEnvio;
// Frontend store functions
window.carregarProdutosDoSupabase = carregarProdutosDoSupabase;
window.carregarProdutosDestaque = carregarProdutosDestaque;
window.carregarProdutosPorCategoria = carregarProdutosPorCategoria;
window.carregarProdutoPorId = carregarProdutoPorId;
window.buscarProdutos = buscarProdutos;
window.carregarCategoriasDoSupabase = carregarCategoriasDoSupabase;
window.normalizarProduto = normalizarProduto;
window.normalizarProdutos = normalizarProdutos;
