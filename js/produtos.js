/**
 * CicloPet - Product Database
 * Complete product catalog for the pet e-commerce
 * Version: 2.0 - Fully functional, no exports, no duplicates
 */

// ============================================
// GLOBAL PRODUCTS ARRAY
// ============================================

const produtos = [
    // ============================================
    // CACHORROS (Dogs)
    // ============================================
    {
        id: 1,
        nome: "Ração Premium Golden Special Cães Adultos 15kg",
        categoria: "cachorros",
        preco: 189.90,
        precoAntigo: 229.90,
        imagem: "https://placehold.co/300x300/4CAF50/FFFFFF?text=Racao+Golden",
        descricao: "Ração super premium para cães adultos de porte médio e grande. Formulada com proteínas de alta qualidade, ômega 3 e 6 para pelagem brilhante, e probióticos para saúde digestiva. Não contém corantes artificiais.",
        avaliacoes: 4.8,
        numAvaliacoes: 342,
        estoque: 45,
        especificacoes: {
            peso: "15kg",
            marca: "Golden",
            sabor: "Frango e Arroz",
            idade: "Adultos (1-7 anos)",
            porte: "Médio e Grande",
            origem: "Brasil"
        }
    },
    {
        id: 2,
        nome: "Cama Ortopédica para Cães Grandes",
        categoria: "cachorros",
        preco: 249.90,
        precoAntigo: 329.90,
        imagem: "https://placehold.co/300x300/8B4513/FFFFFF?text=Cama+Ortopedica",
        descricao: "Cama ortopédica com espuma viscoelástica de alta densidade, ideal para cães idosos ou com problemas articulares. Capa removível e lavável em tecido impermeável. Proporciona conforto e suporte para articulações.",
        avaliacoes: 4.9,
        numAvaliacoes: 187,
        estoque: 23,
        especificacoes: {
            tamanho: "Grande (90x70x15cm)",
            material: "Espuma Viscoelástica",
            capa: "Tecido Oxford Impermeável",
            lavavel: "Sim - Capa removível",
            peso: "3.5kg",
            cor: "Cinza"
        }
    },
    {
        id: 3,
        nome: "Kit 5 Brinquedos Interativos para Cães",
        categoria: "cachorros",
        preco: 79.90,
        precoAntigo: 99.90,
        imagem: "https://placehold.co/300x300/FF5722/FFFFFF?text=Kit+Brinquedos",
        descricao: "Kit completo com 5 brinquedos variados: bola com apito, corda para cabo de guerra, osso de borracha, frisbee e brinquedo dispensador de petiscos. Materiais atóxicos e resistentes à mordida.",
        avaliacoes: 4.6,
        numAvaliacoes: 523,
        estoque: 67,
        especificacoes: {
            quantidade: "5 peças",
            material: "Borracha Atóxica e Algodão",
            indicado: "Cães de todos os portes",
            resistencia: "Alta - Mordida intensa",
            lavavel: "Sim",
            marca: "PetPlay"
        }
    },
    {
        id: 4,
        nome: "Coleira Antipulgas e Carrapatos 8 Meses",
        categoria: "cachorros",
        preco: 89.90,
        precoAntigo: 119.90,
        imagem: "https://placehold.co/300x300/2196F3/FFFFFF?text=Coleira+Antipulgas",
        descricao: "Coleira de longa duração com proteção de até 8 meses contra pulgas, carrapatos e piolhos. À prova d'água, ideal para cães que gostam de banho. Liberação gradual de ativos para proteção contínua.",
        avaliacoes: 4.7,
        numAvaliacoes: 891,
        estoque: 156,
        especificacoes: {
            duracao: "8 meses",
            tamanho: "Ajustável até 70cm",
            resistente: "À prova d'água",
            principioAtivo: "Deltametrina 4%",
            peso: "Para cães acima de 8kg",
            marca: "Seresto"
        }
    },
    {
        id: 5,
        nome: "Shampoo Neutro Hipoalergênico 500ml",
        categoria: "cachorros",
        preco: 34.90,
        precoAntigo: 44.90,
        imagem: "https://placehold.co/300x300/9C27B0/FFFFFF?text=Shampoo+Pet",
        descricao: "Shampoo neutro pH balanceado especialmente formulado para peles sensíveis. Enriquecido com aloe vera e aveia coloidal. Limpa suavemente sem ressecar a pele ou pelos. Fragrância suave e duradoura.",
        avaliacoes: 4.5,
        numAvaliacoes: 267,
        estoque: 89,
        especificacoes: {
            volume: "500ml",
            tipo: "Neutro Hipoalergênico",
            indicado: "Peles sensíveis",
            ingredientes: "Aloe Vera, Aveia Coloidal",
            pH: "Balanceado para pets",
            marca: "Pet Society"
        }
    },
    {
        id: 6,
        nome: "Guia Retrátil Premium 5 Metros",
        categoria: "cachorros",
        preco: 69.90,
        precoAntigo: 89.90,
        imagem: "https://placehold.co/300x300/607D8B/FFFFFF?text=Guia+Retratil",
        descricao: "Guia retrátil com cabo de 5 metros em fita resistente. Sistema de travamento com um botão, design ergonômico antiderrapante. Ideal para passeios em parques e áreas abertas. Suporta cães de até 30kg.",
        avaliacoes: 4.4,
        numAvaliacoes: 445,
        estoque: 34,
        especificacoes: {
            comprimento: "5 metros",
            tipo: "Fita Retrátil",
            capacidade: "Até 30kg",
            material: "ABS e Nylon",
            trava: "Sistema de um botão",
            cor: "Preto/Vermelho"
        }
    },

    // ============================================
    // GATOS (Cats)
    // ============================================
    {
        id: 7,
        nome: "Ração Royal Canin Indoor Gatos Adultos 7.5kg",
        categoria: "gatos",
        preco: 219.90,
        precoAntigo: 269.90,
        imagem: "https://placehold.co/300x300/FF9800/FFFFFF?text=Royal+Canin",
        descricao: "Ração super premium especialmente desenvolvida para gatos que vivem em ambientes internos. Reduz o odor das fezes em até 52%, controla bolas de pelo e ajuda a manter o peso ideal. Alta digestibilidade.",
        avaliacoes: 4.9,
        numAvaliacoes: 678,
        estoque: 52,
        especificacoes: {
            peso: "7.5kg",
            marca: "Royal Canin",
            linha: "Indoor",
            idade: "Adultos (1-7 anos)",
            beneficios: "Controle de peso e bolas de pelo",
            origem: "França"
        }
    },
    {
        id: 8,
        nome: "Arranhador Torre com Rede 3 Níveis",
        categoria: "gatos",
        preco: 299.90,
        precoAntigo: 399.90,
        imagem: "https://placehold.co/300x300/795548/FFFFFF?text=Arranhador+Torre",
        descricao: "Arranhador torre com 3 níveis de plataformas, rede de descanso, toca aconchegante e postes revestidos em sisal natural. Base estável e estrutura robusta. Perfeito para gatos que adoram escalar e arranhar.",
        avaliacoes: 4.7,
        numAvaliacoes: 234,
        estoque: 18,
        especificacoes: {
            altura: "120cm",
            base: "50x50cm",
            niveis: "3 plataformas + rede + toca",
            revestimento: "Sisal Natural e Pelúcia",
            cor: "Bege/Marrom",
            pesoSuporte: "Até 15kg por plataforma"
        }
    },
    {
        id: 9,
        nome: "Areia Higiênica Premium Grãos Finos 4kg",
        categoria: "gatos",
        preco: 32.90,
        precoAntigo: 39.90,
        imagem: "https://placehold.co/300x300/BDBDBD/333333?text=Areia+Higienica",
        descricao: "Areia higiênica de alta absorção com grãos finos que formam torrões firmes para fácil remoção. Neutraliza odores por até 7 dias. Baixa produção de poeira, segura para gatos e tutores.",
        avaliacoes: 4.6,
        numAvaliacoes: 1245,
        estoque: 234,
        especificacoes: {
            peso: "4kg",
            tipo: "Aglomerante - Grãos Finos",
            duracao: "Até 30 dias (1 gato)",
            absorção: "Alta - 400% do peso",
            poeira: "Baixa produção",
            marca: "Pipicat"
        }
    },
    {
        id: 10,
        nome: "Brinquedo Varinha com Penas Interativo",
        categoria: "gatos",
        preco: 24.90,
        precoAntigo: 34.90,
        imagem: "https://placehold.co/300x300/E91E63/FFFFFF?text=Varinha+Penas",
        descricao: "Brinquedo interativo com varinha flexível e penas coloridas que estimulam o instinto de caça do gato. Inclui 3 ponteiras intercambiáveis: penas, sino e pompom. Ótimo para exercício e vínculo com o tutor.",
        avaliacoes: 4.8,
        numAvaliacoes: 567,
        estoque: 123,
        especificacoes: {
            comprimento: "60cm (varinha + cordão)",
            ponteiras: "3 unidades inclusas",
            material: "Fibra de vidro e penas sintéticas",
            indicado: "Gatos de todas as idades",
            interativo: "Sim - Necessita tutor",
            marca: "CatFun"
        }
    },
    {
        id: 11,
        nome: "Fonte Bebedouro Automático 2 Litros",
        categoria: "gatos",
        preco: 149.90,
        precoAntigo: 189.90,
        imagem: "https://placehold.co/300x300/00BCD4/FFFFFF?text=Fonte+Bebedouro",
        descricao: "Fonte bebedouro com filtro de carvão ativado que mantém a água sempre fresca e filtrada. Fluxo contínuo que incentiva o gato a beber mais água. Motor silencioso, fácil limpeza e desmontagem.",
        avaliacoes: 4.5,
        numAvaliacoes: 389,
        estoque: 45,
        especificacoes: {
            capacidade: "2 litros",
            filtro: "Carvão Ativado (incluso)",
            motor: "Silencioso - 30dB",
            material: "Plástico BPA Free",
            voltagem: "Bivolt",
            marca: "PetSafe"
        }
    },

    // ============================================
    // PÁSSAROS (Birds)
    // ============================================
    {
        id: 12,
        nome: "Gaiola Criadeira Calopsita Grande",
        categoria: "passaros",
        preco: 289.90,
        precoAntigo: 349.90,
        imagem: "https://placehold.co/300x300/4DD0E1/333333?text=Gaiola+Calopsita",
        descricao: "Gaiola espaçosa ideal para calopsitas e periquitos. Inclui 2 poleiros de madeira natural, 2 comedouros e 1 bebedouro. Bandeja removível para fácil limpeza. Grade com espaçamento seguro de 1cm.",
        avaliacoes: 4.6,
        numAvaliacoes: 156,
        estoque: 22,
        especificacoes: {
            dimensoes: "60x40x80cm (LxPxA)",
            material: "Arame Galvanizado Epóxi",
            espacamento: "1cm entre grades",
            acessorios: "2 poleiros, 2 comedouros, 1 bebedouro",
            bandeja: "Removível - Plástico",
            cor: "Branco"
        }
    },
    {
        id: 13,
        nome: "Mistura de Sementes Premium Calopsita 1kg",
        categoria: "passaros",
        preco: 29.90,
        precoAntigo: 36.90,
        imagem: "https://placehold.co/300x300/8BC34A/FFFFFF?text=Sementes+Premium",
        descricao: "Mistura balanceada de sementes selecionadas para calopsitas. Contém painço, alpiste, aveia, girassol e niger. Enriquecida com vitaminas e minerais essenciais. Embalagem com fechamento hermético.",
        avaliacoes: 4.7,
        numAvaliacoes: 234,
        estoque: 78,
        especificacoes: {
            peso: "1kg",
            composicao: "Painço, Alpiste, Aveia, Girassol, Niger",
            vitaminas: "A, D3, E, K",
            indicado: "Calopsitas e Periquitos Australianos",
            embalagem: "Zip Lock Hermético",
            marca: "Nutripássaros"
        }
    },
    {
        id: 14,
        nome: "Brinquedo Escada Colorida com Sino",
        categoria: "passaros",
        preco: 19.90,
        precoAntigo: 27.90,
        imagem: "https://placehold.co/300x300/FFEB3B/333333?text=Escada+Passaros",
        descricao: "Escada de madeira natural com 7 degraus e sino na ponta. Pintada com corantes atóxicos em cores vibrantes. Estimula exercício físico e mental das aves. Fácil instalação com gancho metálico.",
        avaliacoes: 4.4,
        numAvaliacoes: 189,
        estoque: 95,
        especificacoes: {
            comprimento: "35cm",
            degraus: "7 unidades",
            material: "Madeira Natural",
            corantes: "Atóxicos para aves",
            acessorios: "Sino metálico",
            instalacao: "Gancho de metal incluso"
        }
    },

    // ============================================
    // PEIXES (Fish)
    // ============================================
    {
        id: 15,
        nome: "Aquário Completo com LED 50 Litros",
        categoria: "peixes",
        preco: 399.90,
        precoAntigo: 499.90,
        imagem: "https://placehold.co/300x300/1565C0/FFFFFF?text=Aquario+50L",
        descricao: "Kit aquário completo com iluminação LED, filtro interno, termostato e tampa. Vidro de 4mm temperado com bordas polidas. Ideal para iniciantes e peixes de água doce. Inclui manual de montagem.",
        avaliacoes: 4.5,
        numAvaliacoes: 278,
        estoque: 15,
        especificacoes: {
            capacidade: "50 litros",
            dimensoes: "60x30x35cm",
            vidro: "4mm Temperado",
            iluminacao: "LED 8W Branco/Azul",
            filtro: "Interno 300L/h",
            termostato: "50W - Ajustável"
        }
    },
    {
        id: 16,
        nome: "Ração Tetra ColorBits Peixes Tropicais 75g",
        categoria: "peixes",
        preco: 42.90,
        precoAntigo: 52.90,
        imagem: "https://placehold.co/300x300/FF7043/FFFFFF?text=Racao+Tetra",
        descricao: "Ração premium em grânulos para peixes tropicais ornamentais. Fórmula que realça as cores naturais dos peixes. Alta digestibilidade que mantém a água limpa por mais tempo. Vitamina C estabilizada.",
        avaliacoes: 4.8,
        numAvaliacoes: 456,
        estoque: 134,
        especificacoes: {
            peso: "75g",
            tipo: "Grânulos flutuantes",
            indicado: "Peixes tropicais ornamentais",
            beneficios: "Realça cores naturais",
            frequencia: "2-3x ao dia",
            marca: "Tetra"
        }
    },
    {
        id: 17,
        nome: "Planta Artificial Decorativa Aquário 25cm",
        categoria: "peixes",
        preco: 18.90,
        precoAntigo: 24.90,
        imagem: "https://placehold.co/300x300/66BB6A/FFFFFF?text=Planta+Aquario",
        descricao: "Planta artificial decorativa em plástico atóxico, segura para todos os tipos de aquário. Base pesada com cascalho que mantém a planta fixa. Folhas flexíveis que balançam com a correnteza.",
        avaliacoes: 4.3,
        numAvaliacoes: 312,
        estoque: 89,
        especificacoes: {
            altura: "25cm",
            material: "Plástico Atóxico",
            base: "Cerâmica com cascalho",
            tipo: "Folhas verdes flexíveis",
            aquario: "Água doce e salgada",
            lavavel: "Sim"
        }
    },

    // ============================================
    // OUTROS (Others/General)
    // ============================================
    {
        id: 18,
        nome: "Transportador Caixa de Transporte Pet Médio",
        categoria: "outros",
        preco: 129.90,
        precoAntigo: 159.90,
        imagem: "https://placehold.co/300x300/78909C/FFFFFF?text=Caixa+Transporte",
        descricao: "Caixa de transporte aprovada para viagens aéreas e terrestres. Porta metálica com trava de segurança, aberturas laterais para ventilação. Ideal para cães e gatos de até 10kg. Desmontável para armazenamento.",
        avaliacoes: 4.7,
        numAvaliacoes: 534,
        estoque: 67,
        especificacoes: {
            dimensoes: "56x36x33cm",
            capacidade: "Pets até 10kg",
            aprovacao: "IATA - Viagens aéreas",
            material: "Polipropileno resistente",
            porta: "Metal com trava dupla",
            cor: "Cinza/Preto"
        }
    },
    {
        id: 19,
        nome: "Tapete Higiênico Descartável 60x60cm 30un",
        categoria: "outros",
        preco: 54.90,
        precoAntigo: 69.90,
        imagem: "https://placehold.co/300x300/B0BEC5/333333?text=Tapete+Higienico",
        descricao: "Tapetes higiênicos super absorventes com 5 camadas de proteção. Gel que transforma líquido em gel, evitando vazamentos. Adesivos nas bordas para fixação no chão. Ideal para filhotes em treinamento.",
        avaliacoes: 4.5,
        numAvaliacoes: 1876,
        estoque: 456,
        especificacoes: {
            quantidade: "30 unidades",
            tamanho: "60x60cm",
            camadas: "5 camadas de proteção",
            absorção: "1 litro por tapete",
            adesivo: "Bordas adesivas",
            marca: "PetLike"
        }
    },
    {
        id: 20,
        nome: "Kit Higiene Pet Completo 6 Peças",
        categoria: "outros",
        preco: 89.90,
        precoAntigo: 119.90,
        imagem: "https://placehold.co/300x300/AB47BC/FFFFFF?text=Kit+Higiene",
        descricao: "Kit completo para higiene do seu pet contendo: escova dupla face, pente desembaraçador, cortador de unhas com proteção, lixa de unhas, escova de dentes e pasta dental sabor carne. Estojo organizador incluso.",
        avaliacoes: 4.6,
        numAvaliacoes: 423,
        estoque: 78,
        especificacoes: {
            pecas: "6 itens + estojo",
            conteudo: "Escova, pente, cortador, lixa, escova dental, pasta",
            material: "Aço inox e plástico ABS",
            indicado: "Cães e gatos",
            estojo: "Organizador com zíper",
            marca: "PetCare Pro"
        }
    }
];

// ============================================
// HELPER FUNCTIONS (NO EXPORTS - GLOBAL SCOPE)
// ============================================

/**
 * Get all products
 */
function getAllProdutos() {
    return produtos;
}

/**
 * Get product by ID
 */
function getProdutoById(id) {
    return produtos.find(p => p.id == id);
}

/**
 * Get products by category
 */
function getProdutosByCategoria(categoria) {
    return produtos.filter(p => p.categoria === categoria);
}

/**
 * Search products by name or description
 */
function buscarProdutos(termo) {
    const termoLower = termo.toLowerCase();
    return produtos.filter(p => 
        p.nome.toLowerCase().includes(termoLower) ||
        p.descricao.toLowerCase().includes(termoLower) ||
        p.categoria.toLowerCase().includes(termoLower)
    );
}

/**
 * Calculate discount percentage
 */
function calcularDesconto(preco, precoAntigo) {
    if (!precoAntigo || precoAntigo <= preco) return 0;
    return Math.round(((precoAntigo - preco) / precoAntigo) * 100);
}

/**
 * Sort products by price
 */
function ordenarPorPreco(produtosArray, crescente = true) {
    return [...produtosArray].sort((a, b) => 
        crescente ? a.preco - b.preco : b.preco - a.preco
    );
}

/**
 * Sort products by rating
 */
function ordenarPorAvaliacao(produtosArray) {
    return [...produtosArray].sort((a, b) => b.avaliacoes - a.avaliacoes);
}

/**
 * Get featured products (highest rated)
 */
function getProdutosDestaque(limite = 8) {
    return ordenarPorAvaliacao(produtos).slice(0, limite);
}

/**
 * Get all categories
 */
function getCategorias() {
    const categorias = [...new Set(produtos.map(p => p.categoria))];
    const nomesCategorias = {
        'cachorros': 'Cachorros',
        'gatos': 'Gatos',
        'passaros': 'Pássaros',
        'peixes': 'Peixes',
        'outros': 'Outros'
    };
    return categorias.map(cat => ({
        id: cat,
        nome: nomesCategorias[cat] || cat,
        quantidade: produtos.filter(p => p.categoria === cat).length
    }));
}

/**
 * Get products on sale (with discount)
 */
function getProdutosEmPromocao() {
    return produtos.filter(p => p.precoAntigo && p.precoAntigo > p.preco);
}

/**
 * Get recommended products (random selection)
 */
function getProdutosRecomendados(quantidade = 4, excluirId = null) {
    let produtosDisponiveis = excluirId 
        ? produtos.filter(p => p.id !== excluirId)
        : [...produtos];
    
    // Shuffle array
    for (let i = produtosDisponiveis.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [produtosDisponiveis[i], produtosDisponiveis[j]] = [produtosDisponiveis[j], produtosDisponiveis[i]];
    }
    
    return produtosDisponiveis.slice(0, quantidade);
}

/**
 * Get products by price range
 */
function getProdutosPorFaixa(minPreco, maxPreco) {
    return produtos.filter(p => p.preco >= minPreco && p.preco <= maxPreco);
}

/**
 * Get best sellers (by number of reviews as proxy)
 */
function getMaisVendidos(limite = 5) {
    return [...produtos]
        .sort((a, b) => b.numAvaliacoes - a.numAvaliacoes)
        .slice(0, limite);
}

/**
 * Get products in stock
 */
function getProdutosEmEstoque() {
    return produtos.filter(p => p.estoque > 0);
}

/**
 * Get products with low stock
 */
function getProdutosEstoqueBaixo(limite = 10) {
    return produtos.filter(p => p.estoque > 0 && p.estoque <= limite);
}

/**
 * Get products from multiple categories
 */
function getProdutosPorCategorias(categorias) {
    return produtos.filter(p => categorias.includes(p.categoria));
}

/**
 * Filter products with multiple criteria
 */
function filtrarProdutos(filtros = {}) {
    let resultado = [...produtos];
    
    if (filtros.categoria) {
        resultado = resultado.filter(p => p.categoria === filtros.categoria);
    }
    
    if (filtros.precoMin !== undefined) {
        resultado = resultado.filter(p => p.preco >= filtros.precoMin);
    }
    
    if (filtros.precoMax !== undefined) {
        resultado = resultado.filter(p => p.preco <= filtros.precoMax);
    }
    
    if (filtros.avaliacaoMin !== undefined) {
        resultado = resultado.filter(p => p.avaliacoes >= filtros.avaliacaoMin);
    }
    
    if (filtros.emEstoque) {
        resultado = resultado.filter(p => p.estoque > 0);
    }
    
    if (filtros.emPromocao) {
        resultado = resultado.filter(p => p.precoAntigo && p.precoAntigo > p.preco);
    }
    
    if (filtros.termo) {
        const termoLower = filtros.termo.toLowerCase();
        resultado = resultado.filter(p => 
            p.nome.toLowerCase().includes(termoLower) ||
            p.descricao.toLowerCase().includes(termoLower)
        );
    }
    
    // Sorting
    if (filtros.ordenar) {
        switch (filtros.ordenar) {
            case 'preco-asc':
                resultado.sort((a, b) => a.preco - b.preco);
                break;
            case 'preco-desc':
                resultado.sort((a, b) => b.preco - a.preco);
                break;
            case 'avaliacao':
                resultado.sort((a, b) => b.avaliacoes - a.avaliacoes);
                break;
            case 'nome':
                resultado.sort((a, b) => a.nome.localeCompare(b.nome));
                break;
            case 'mais-vendidos':
                resultado.sort((a, b) => b.numAvaliacoes - a.numAvaliacoes);
                break;
        }
    }
    
    return resultado;
}

// ============================================
// EXPOSE ALL FUNCTIONS GLOBALLY
// ============================================

window.produtos = produtos;
window.getAllProdutos = getAllProdutos;
window.getProdutoById = getProdutoById;
window.getProdutosByCategoria = getProdutosByCategoria;
window.buscarProdutos = buscarProdutos;
window.calcularDesconto = calcularDesconto;
window.ordenarPorPreco = ordenarPorPreco;
window.ordenarPorAvaliacao = ordenarPorAvaliacao;
window.getProdutosDestaque = getProdutosDestaque;
window.getCategorias = getCategorias;
window.getProdutosEmPromocao = getProdutosEmPromocao;
window.getProdutosRecomendados = getProdutosRecomendados;
window.getProdutosPorFaixa = getProdutosPorFaixa;
window.getMaisVendidos = getMaisVendidos;
window.getProdutosEmEstoque = getProdutosEmEstoque;
window.getProdutosEstoqueBaixo = getProdutosEstoqueBaixo;
window.getProdutosPorCategorias = getProdutosPorCategorias;
window.filtrarProdutos = filtrarProdutos;

// Log for debugging
console.log('✅ produtos.js loaded - ' + produtos.length + ' products available');
