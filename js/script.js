// ================= ESTADO GLOBAL =================
let carrinho = [];
let total = 0;

document.addEventListener('DOMContentLoaded', () => {

    // ================= MENU LATERAL (HAMBURGUER) =================
    const btnAbrirMenu = document.getElementById('hamburger');
    const btnFecharMenu = document.getElementById('closeMenu');
    const menuLateral = document.getElementById('menuLateral');

    btnAbrirMenu.onclick = () => menuLateral.classList.add('active');
    btnFecharMenu.onclick = () => menuLateral.classList.remove('active');

    // Fechar menu ao clicar em um link (bom para mobile)
    document.querySelectorAll('.sidebar-links a').forEach(link => {
        link.onclick = () => menuLateral.classList.remove('active');
    });

    // ================= CARRINHO LATERAL =================
    const btnAbrirCart = document.getElementById('openCart');
    const btnFecharCart = document.getElementById('closeCart');
    const carrinhoLateral = document.getElementById('carrinhoLateral');

    btnAbrirCart.onclick = () => {
        carrinhoLateral.classList.add('active');
        atualizarCarrinho(); // Garante que esteja atualizado ao abrir
    };

    btnFecharCart.onclick = () => carrinhoLateral.classList.remove('active');

    // ================= EVENTO ADICIONAR PRATOS =================
    document.querySelectorAll('.btn-add').forEach(botao => {
        botao.addEventListener('click', function () {
            const nome = this.dataset.nome;
            const img = this.dataset.img;
            addCart(nome, this, null, img);

            // Feedback visual no botão
            this.innerHTML = '<i class="fas fa-check"></i> Adicionado';
            setTimeout(() => {
                this.innerHTML = 'Adicionar';
            }, 1000);
        });
    });

    // ================= EVENTO ADICIONAR BEBIDAS =================
    document.querySelectorAll('.btn-add-bebida').forEach(botao => {
        botao.addEventListener('click', function () {
            const nome = this.dataset.nome;
            const preco = parseFloat(this.dataset.preco);
            const img = this.dataset.img;

            addCart(nome, this, preco, img);
        });
    });

    // ================= BOTÃO SALVAR CADASTRO =================
    document.getElementById('btnSalvarCadastro').addEventListener('click', salvarCadastro);

    // ================= BOTÃO FINALIZAR NO CHECKOUT =================
    document.getElementById('btnIrCheckout').addEventListener('click', () => {
        carrinhoLateral.classList.remove('active');
        const checkoutSecao = document.getElementById('checkout');
        checkoutSecao.scrollIntoView({ behavior: 'smooth' });
    });

    // ================= FINALIZAR WHATSAPP =================
    document.getElementById('btnFinalizarZap').addEventListener('click', finalizarPedido);

    // ================= SUGESTÃO AO CHEF =================
    document.getElementById('btnEnviarSugestao').addEventListener('click', enviarSugestao);

});

// ================= FUNÇÃO ADICIONAR AO CARRINHO =================
function addCart(nomePrato, elementoBotao, precoFixo = null, imagem) {
    let preco;
    let tamanhoTexto = "";

    if (precoFixo) {
        preco = precoFixo;
    } else {
        const card = elementoBotao.closest('.card');
        const select = card.querySelector('select');
        preco = parseFloat(select.value);
        tamanhoTexto = ` (${select.options[select.selectedIndex].text.split(' - ')[0]})`;
    }

    // Adiciona objeto único com ID para poder remover individualmente
    carrinho.push({
        id: Date.now() + Math.random(),
        nome: nomePrato + tamanhoTexto,
        valor: preco,
        img: imagem
    });

    atualizarCarrinho();

    // Abre o carrinho lateral automaticamente ao adicionar
    document.getElementById('carrinhoLateral').classList.add('active');
}

// ================= ATUALIZAR INTERFACE DO CARRINHO =================
function atualizarCarrinho() {
    const contador = document.getElementById('cart-count');
    const lista = document.getElementById('itensCarrinhoLateral');
    const resumoCheckout = document.getElementById('resumoCarrinho');
    const totalBox = document.getElementById('valorTotalLateral');

    contador.innerText = carrinho.length;
    total = 0;
    let html = "";

    carrinho.forEach(item => {
        total += item.valor;
        html += `
            <div class="cart-item-box">
                <img src="${item.img}" alt="${item.nome}" class="cart-img-mini">
                <div class="cart-item-info">
                    <span class="cart-item-name">${item.nome}</span>
                    <span class="cart-item-price">R$ ${item.valor.toFixed(2)}</span>
                </div>
                <button class="btn-remove" onclick="removerItem(${item.id})">
                    <i class="fas fa-trash-can"></i>
                </button>
            </div>
        `;
    });

    if (carrinho.length === 0) {
        lista.innerHTML = '<p class="carrinho-vazio">Seu carrinho está vazio.</p>';
        resumoCheckout.innerHTML = '<h4>Seu carrinho está vazio</h4>';
    } else {
        lista.innerHTML = html;
        resumoCheckout.innerHTML = `<h4>Total do Pedido: R$ ${total.toFixed(2)}</h4>`;
    }

    totalBox.innerText = `R$ ${total.toFixed(2)}`;
}

// ================= REMOVER ITEM INDIVIDUAL =================
// Usei Window. para garantir que o HTML encontre a função globalmente
window.removerItem = function (id) {
    carrinho = carrinho.filter(item => item.id !== id);
    atualizarCarrinho();
};

// ================= LÓGICA DE CADASTRO E TRANSIÇÃO =================
function salvarCadastro() {
    const nome = document.getElementById('nomeUser').value;
    const endereco = document.getElementById('enderecoUser').value;
    const comida = document.getElementById('comidaFav').value;

    if (nome === "" || endereco === "") {
        alert("Por favor, preencha seu nome e endereço para continuar.");
        return;
    }

    // Salva no Navegador
    localStorage.setItem('nomeCliente', nome);
    localStorage.setItem('enderecoCliente', endereco);

    // Atualiza Header
    document.getElementById('boasVindas').innerHTML = `<i class="fas fa-circle-user"></i> Olá, ${nome.split(' ')[0]}!`;

    // EFEITO DE SUBIDA: Faz a tela de cadastro subir e o cardápio aparecer
    const secaoCadastro = document.getElementById('secaoCadastro');
    const conteudoPrincipal = document.getElementById('conteudoPrincipal');

    secaoCadastro.style.transition = "transform 0.8s ease-in-out, opacity 0.5s";
    secaoCadastro.style.transform = "translateY(-100%)";
    secaoCadastro.style.opacity = "0";

    setTimeout(() => {
        secaoCadastro.style.display = "none";
        conteudoPrincipal.classList.add('show-content'); // Classe que vamos criar no CSS
        window.scrollTo(0, 0);
    }, 800);
}

// ================= FINALIZAR E ENVIAR WHATSAPP =================
function finalizarPedido() {
    if (carrinho.length === 0) {
        alert("Seu carrinho está vazio!");
        return;
    }

    const nome = localStorage.getItem('nomeCliente') || "Cliente";
    const enderecoOriginal = localStorage.getItem('enderecoCliente');
    const enderecoConfirmado = document.getElementById('enderecoFinal').value;
    const enderecoFinal = enderecoConfirmado || enderecoOriginal;

    const pagamento = document.getElementById('pagamento').value;
    const entrega = document.getElementById('opcaoEntrega').value;

    // Montagem da mensagem organizada
    let mensagem = `*NOVO PEDIDO - SABOR BRASILEIRO*%0A%0A`;
    mensagem += `*Cliente:* ${nome}%0A`;
    mensagem += `*Tipo:* ${entrega}%0A`;
    mensagem += `*Endereço:* ${enderecoFinal}%0A%0A`;
    mensagem += `*ITENS DO PEDIDO:*%0A`;

    carrinho.forEach(item => {
        mensagem += `• ${item.nome} - R$ ${item.valor.toFixed(2)}%0A`;
    });

    mensagem += `%0A*TOTAL: R$ ${total.toFixed(2)}*%0A`;
    mensagem += `*PAGAMENTO:* ${pagamento}%0A%0A`;
    mensagem += `_Entrega Grátis Garantida_`;

    const meuNumero = "5511999999999"; // COLOQUE SEU NÚMERO AQUI (DDD + NÚMERO)

    window.open(`https://wa.me/${meuNumero}?text=${mensagem}`, '_blank');
}

// ================= ENVIAR SUGESTÃO =================
function enviarSugestao() {
    const texto = document.getElementById('sugestaoTexto').value;
    if (!texto) {
        alert("Escreva sua sugestão antes de enviar.");
        return;
    }
    alert("Obrigado! Sua sugestão foi enviada ao nosso Chef.");
    document.getElementById('sugestaoTexto').value = "";
    document.getElementById('menuLateral').classList.remove('active');
}