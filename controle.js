const formReceita = document.getElementById('form-receita');
const formDespesa = document.getElementById('form-despesa');

const descReceita = document.querySelector('#descricao-receita');
const valorReceita = document.querySelector('#valor-receita');

const descDespesa = document.querySelector('#descricao-despesa');
const valorDespesa = document.querySelector('#valor-despesa');

const balancoH1 = document.querySelector('#balanco');
const receitaP = document.querySelector('#din-positivo');
const despesaP = document.querySelector('#din-negativo');
const transacoesUl = document.querySelector('#transacoes');


// Vamos usar o WebStorage para persistir as transações
const chave_transacoes_ls = 'transacoes';
let transacoesSalvas;
let proximoId = 0; // NOVO: Controla o próximo ID incremental

// Inicializa transacoes salvas
try{
    transacoesSalvas = JSON.parse(localStorage.getItem(chave_transacoes_ls));
} catch (error){
    transacoesSalvas = [];
}

if(transacoesSalvas == null){
    transacoesSalvas = [];
}

// NOVO: Calcula próximo ID baseado nas transações existentes
if(transacoesSalvas.length > 0){
    proximoId = Math.max(...transacoesSalvas.map(t => t.id)) + 1;
}

formReceita.addEventListener("submit", (event) => {
    event.preventDefault();

    const descricao = descReceita.value.trim();
    const valor = parseFloat(valorReceita.value);

    if(descricao === "" || valorReceita.value === ""){
        alert("Preencha todos os campos");
        return;
    }

    const transacao = {
        id: proximoId++,
        descricao: descricao,
        valor: valor // positivo
    };

    processarTransacao(transacao);

    descReceita.value = "";
    valorReceita.value = "";
});

formDespesa.addEventListener("submit", (event) => {
    event.preventDefault();

    const descricao = descDespesa.value.trim();
    const valor = parseFloat(valorDespesa.value);

    if(descricao === "" || valorDespesa.value === ""){
        alert("Preencha todos os campos");
        return;
    }

    const transacao = {
        id: proximoId++,
        descricao: descricao,
        valor: -valor // negativo automático
    };

    processarTransacao(transacao);

    descDespesa.value = "";
    valorDespesa.value = "";
});

function processarTransacao(transacao){

    somaAoSaldo(transacao);
    somaReceitaDespesa(transacao);
    addTransacaoAoDOM(transacao);

    transacoesSalvas.push(transacao);

    localStorage.setItem(chave_transacoes_ls, JSON.stringify(transacoesSalvas));
    localStorage.setItem('proximoId', proximoId.toString());
}
function somaAoSaldo(transacao){
    const valorTransacao = transacao.valor;
    let total = balancoH1.innerHTML.replace("R$", "");
    total = parseFloat(total);
    total += valorTransacao;
    balancoH1.innerHTML = `R$${total.toFixed(2)}`;
}

function somaReceitaDespesa(transacao){
    const elementoAlterado = transacao.valor > 0 ? receitaP : despesaP;
    const substituir = transacao.valor > 0 ? "+ R$" : "- R$";
    let valor = elementoAlterado.innerHTML.replace(substituir, "");
    valor = parseFloat(valor);
    const valorTransacao = transacao.valor;
    valor += Math.abs(valorTransacao);
    elementoAlterado.innerHTML = `${substituir}${valor.toFixed(2)}`;
}

function addTransacaoAoDOM(transacao){
    const sinal = transacao.valor < 0 ? "-" : "";
    const classeCSS = transacao.valor < 0 ? "negativo" : "positivo";
    let valorTransacao = Math.abs(transacao.valor);

    const li = document.createElement('li');
    li.classList.add(classeCSS);
    li.innerHTML = `${transacao.descricao} 
                    <span>${sinal}R$${valorTransacao.toFixed(2)}</span>
                    <button class="delete-btn" data-id="${transacao.id}">X</button>`;
    transacoesUl.append(li);
    
    // EVENT LISTENER DIRETO (melhor prática)
    li.querySelector('.delete-btn').addEventListener('click', () => {
        deletaTransacao(transacao.id);
    });
}

function carregarDados(){
    transacoesUl.innerHTML = "";
    balancoH1.innerHTML = "R$0.00";
    receitaP.innerHTML = "+ R$0.00";
    despesaP.innerHTML = "- R$0.00";

    // Carrega próximo ID do LocalStorage
    const idSalvo = localStorage.getItem('proximoId');
    proximoId = idSalvo ? parseInt(idSalvo) : 0;

    for(let i = 0; i < transacoesSalvas.length; i++){
        somaAoSaldo(transacoesSalvas[i]);
        somaReceitaDespesa(transacoesSalvas[i]);
        addTransacaoAoDOM(transacoesSalvas[i]);
    }
}

function deletaTransacao(idTransacacao){
    // Remove direto o LI pai do botão clicado
    const botaoClicado = event.target;
    const liElemento = botaoClicado.closest('li');
    liElemento.remove();

    // Resto igual...
    const transacaoIndex = transacoesSalvas.findIndex(t => t.id == idTransacacao);
    if(transacaoIndex !== -1) {
        const transacaoDeletada = transacoesSalvas.splice(transacaoIndex, 1)[0];
        localStorage.setItem(chave_transacoes_ls, JSON.stringify(transacoesSalvas));
        atualizarSaldos(transacaoDeletada);
    }
}

function atualizarSaldos(transacao) {
    const valor = transacao.valor;

    let saldoAtual = parseFloat(balancoH1.innerHTML.replace("R$", ""));
    saldoAtual -= valor;
    balancoH1.innerHTML = `R$${saldoAtual.toFixed(2)}`;
    
    const elemento = valor > 0 ? receitaP : despesaP;
    const prefixo = valor > 0 ? "+ R$" : "- R$";
    let valorAtual = parseFloat(elemento.innerHTML.replace(prefixo, ""));
    valorAtual -= Math.abs(valor);
    elemento.innerHTML = `${prefixo}${Math.max(0, valorAtual).toFixed(2)}`;
}

carregarDados();
