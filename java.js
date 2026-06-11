// Gerenciamento de dados
let abastecimentos = [];
let idAtual = 1;
let idParaExcluir = null;

// Carregar dados do localStorage
function carregarDados() {
    const dadosSalvos = localStorage.getItem('abastecimentos');
    if (dadosSalvos) {
        abastecimentos = JSON.parse(dadosSalvos);
        idAtual = abastecimentos.length > 0 ? Math.max(...abastecimentos.map(a => a.id)) + 1 : 1;
    }
}

// Salvar dados no localStorage
function salvarDados() {
    localStorage.setItem('abastecimentos', JSON.stringify(abastecimentos));
}

// Formatar moeda
function formatarMoeda(valor) {
    return new Intl.NumberFormat('pt-BR', {
        style: 'currency',
        currency: 'BRL'
    }).format(valor);
}

// Formatar número
function formatarNumero(valor) {
    return new Intl.NumberFormat('pt-BR', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    }).format(valor);
}

// Calcular preço por litro
function calcularPrecoLitro() {
    const litros = parseFloat(document.getElementById('litros').value) || 0;
    const valor = parseFloat(document.getElementById('valor').value) || 0;
    
    if (litros > 0 && valor > 0) {
        const preco = valor / litros;
        document.getElementById('precoLitro').textContent = formatarMoeda(preco);
    } else {
        document.getElementById('precoLitro').textContent = 'R$ 0,00';
    }
}

// Adicionar abastecimento
document.getElementById('abastecimentoForm')?.addEventListener('submit', function(e) {
    e.preventDefault();
    
    const abastecimento = {
        id: idAtual++,
        local: document.getElementById('local').value,
        data: document.getElementById('data').value,
        hora: document.getElementById('hora').value,
        litros: parseFloat(document.getElementById('litros').value),
        valor: parseFloat(document.getElementById('valor').value),
        preco_por_litro: 0
    };
    
    abastecimento.preco_por_litro = abastecimento.valor / abastecimento.litros;
    abastecimentos.unshift(abastecimento);
    
    salvarDados();
    atualizarTabela();
    atualizarResumo();
    limparCampos();
    
    alert('Abastecimento registrado com sucesso! ✅');
});

// Atualizar tabela
function atualizarTabela() {
    const tbody = document.getElementById('tabelaBody');
    const mensagemVazio = document.getElementById('mensagemVazio');
    
    if (!tbody) return; // Não está na página index
    
    tbody.innerHTML = '';
    
    if (abastecimentos.length === 0) {
        mensagemVazio.style.display = 'block';
        document.querySelector('table').style.display = 'none';
    } else {
        mensagemVazio.style.display = 'none';
        document.querySelector('table').style.display = 'table';
        
        abastecimentos.forEach(abastecimento => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td><strong>#${abastecimento.id}</strong></td>
                <td>📍 ${abastecimento.local}</td>
                <td>📅 ${abastecimento.data}</td>
                <td>🕐 ${abastecimento.hora}</td>
                <td>${formatarNumero(abastecimento.litros)} L</td>
                <td>${formatarMoeda(abastecimento.valor)}</td>
                <td>${formatarMoeda(abastecimento.preco_por_litro)}</td>
                <td>
                    <button class="btn btn-danger btn-sm" 
                            data-bs-toggle="modal" 
                            data-bs-target="#modalExcluir"
                            onclick="prepararExclusao(${abastecimento.id})">
                        <i class="bi bi-trash"></i>
                    </button>
                </td>
            `;
            tbody.appendChild(tr);
        });
    }
}

// Atualizar resumo
function atualizarResumo() {
    const totalAbastecimentos = document.getElementById('totalAbastecimentos');
    const totalLitros = document.getElementById('totalLitros');
    const totalValor = document.getElementById('totalValor');
    const precoMedio = document.getElementById('precoMedio');
    
    if (!totalAbastecimentos) return; // Não está na página index
    
    const qtd = abastecimentos.length;
    const litros = abastecimentos.reduce((sum, a) => sum + a.litros, 0);
    const valor = abastecimentos.reduce((sum, a) => sum + a.valor, 0);
    const media = litros > 0 ? valor / litros : 0;
    
    totalAbastecimentos.textContent = qtd;
    totalLitros.textContent = `${formatarNumero(litros)} L`;
    totalValor.textContent = formatarMoeda(valor);
    precoMedio.textContent = formatarMoeda(media);
}

// Preparar exclusão
function prepararExclusao(id) {
    idParaExcluir = id;
}

// Confirmar exclusão
document.getElementById('confirmarExclusao')?.addEventListener('click', function() {
    if (idParaExcluir) {
        abastecimentos = abastecimentos.filter(a => a.id !== idParaExcluir);
        salvarDados();
        atualizarTabela();
        atualizarResumo();
        
        // Fechar modal
        const modal = bootstrap.Modal.getInstance(document.getElementById('modalExcluir'));
        modal.hide();
        
        idParaExcluir = null;
    }
});

// Excluir todos
function excluirTodos() {
    if (abastecimentos.length === 0) {
        alert('Não há abastecimentos para excluir!');
        return;
    }
    
    abastecimentos = [];
    idAtual = 1;
    salvarDados();
    atualizarTabela();
    atualizarResumo();
    
    // Fechar modal
    const modal = bootstrap.Modal.getInstance(document.getElementById('modalLimparTudo'));
    modal.hide();
}

// Limpar campos
function limparCampos() {
    document.getElementById('abastecimentoForm')?.reset();
    document.getElementById('precoLitro').textContent = 'R$ 0,00';
    definirDataHoraAtual();
}

// Definir data/hora atual
function definirDataHoraAtual() {
    const agora = new Date();
    const dataInput = document.getElementById('data');
    const horaInput = document.getElementById('hora');
    
    if (dataInput) {
        dataInput.value = agora.toISOString().split('T')[0];
    }
    if (horaInput) {
        horaInput.value = agora.toTimeString().split(' ')[0].substring(0, 5);
    }
}

// Exportar dados
function exportarDados() {
    if (abastecimentos.length === 0) {
        alert('Não há dados para exportar!');
        return;
    }
    
    let conteudo = 'RELATÓRIO DE ABASTECIMENTOS\n';
    conteudo += '='.repeat(60) + '\n\n';
    
    abastecimentos.forEach(abastecimento => {
        conteudo += `ID: ${abastecimento.id}\n`;
        conteudo += `Local: ${abastecimento.local}\n`;
        conteudo += `Data: ${abastecimento.data}\n`;
        conteudo += `Hora: ${abastecimento.hora}\n`;
        conteudo += `Litros: ${formatarNumero(abastecimento.litros)} L\n`;
        conteudo += `Valor: ${formatarMoeda(abastecimento.valor)}\n`;
        conteudo += `Preço/L: ${formatarMoeda(abastecimento.preco_por_litro)}\n`;
        conteudo += '-'.repeat(40) + '\n';
    });
    
    const blob = new Blob([conteudo], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `abastecimentos_${new Date().toISOString().split('T')[0]}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    
    alert('Relatório exportado com sucesso! 📥');
}

// Contato form
document.getElementById('contatoForm')?.addEventListener('submit', function(e) {
    e.preventDefault();
    alert('Mensagem enviada com sucesso! Entraremos em contato em breve. ✅');
    this.reset();
});

// Event listeners para cálculo
document.getElementById('litros')?.addEventListener('input', calcularPrecoLitro);
document.getElementById('valor')?.addEventListener('input', calcularPrecoLitro);

// Inicialização
document.addEventListener('DOMContentLoaded', function() {
    carregarDados();
    definirDataHoraAtual();
    atualizarTabela();
    atualizarResumo();
});