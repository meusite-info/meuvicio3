// Lógica de Operações do Cardápio Virtual - Meu Vício Fruit

// Estado Global do Carrinho de Compras
let cart = [];

// Configuração de Preços Base e Custos Fixos
const FONDUE_PRICE = 18.90;
const EXTRA_COP_BASE_PRICE = 9.00;
const EXTRA_CREME_COST = 1.50;
const EXTRA_TOPPING_COST = 1.00;

// Inicializador
window.addEventListener('DOMContentLoaded', () => {
    updateSaladaRules();
    calculateExtraPrice();
    renderCart();
});

// Atualiza regras dinamicamente ao alternar o tamanho do copo de salada
function updateSaladaRules() {
    const activeRadio = document.querySelector('input[name="salada-tamanho"]:checked');
    const maxFrutas = parseInt(activeRadio.getAttribute('data-max-frutas'));
    const maxToppings = parseInt(activeRadio.getAttribute('data-max-toppings'));

    document.getElementById('label-size-300').classList.remove('active');
    document.getElementById('label-size-400').classList.remove('active');
    activeRadio.parentElement.classList.add('active');

    document.getElementById('fruta-rule-text').innerText = `(Selecione até ${maxFrutas} opções)`;
    document.getElementById('topping-rule-text').innerText = `(Selecione até ${maxToppings} opções)`;

    // Reseta as seleções antigas para evitar fraudar limites ao trocar o tamanho
    resetCheckboxGroup('salada-frutas');
    resetCheckboxGroup('salada-toppings');
    resetCheckboxGroup('salada-cremes');

    recalculateSaladaPrice();
}

function resetCheckboxGroup(name) {
    document.querySelectorAll(`input[name="${name}"]`).forEach(cb => cb.checked = false);
}

// Bloqueia seleções acima do limite permitido (Validação inteligente e intuitiva)
function checkLimits(name) {
    const activeRadio = document.querySelector('input[name="salada-tamanho"]:checked');
    let maxAllowed = name === 'salada-frutas' ?
        parseInt(activeRadio.getAttribute('data-max-frutas')) :
        parseInt(activeRadio.getAttribute('data-max-toppings'));

    const checkedBoxes = document.querySelectorAll(`input[name="${name}"]:checked`);

    if (checkedBoxes.length > maxAllowed) {
        alert(`Fidelidade às regras: Para este copo você pode selecionar no máximo ${maxAllowed} itens.`);
        (window.event ? window.event.target : checkedBoxes[checkedBoxes.length - 1]).checked = false;
    }
    recalculateSaladaPrice();
}

// Preço dinâmico caso o cliente inclua cremes (+R$ 2,00 cada)
function recalculateSaladaPrice() {
    const activeRadio = document.querySelector('input[name="salada-tamanho"]:checked');
    let basePrice = parseFloat(activeRadio.getAttribute('data-price'));
    const checkedCremes = document.querySelectorAll('input[name="salada-cremes"]:checked');
    basePrice += (checkedCremes.length * 2.00);

    document.getElementById('salada-dynamic-price').innerText = `R$ ${basePrice.toFixed(2).replace('.', ',')}`;
}

// Calcula preço em tempo real para os copos extras de Eventos
function calculateExtraPrice() {
    const qtyInput = document.getElementById('extra-quantity');
    let qty = parseInt(qtyInput.value);
    if (isNaN(qty) || qty < 0) qty = 0;

    let unitPrice = EXTRA_COP_BASE_PRICE;
    if (document.getElementById('extra-creme').checked) unitPrice += EXTRA_CREME_COST;
    if (document.getElementById('extra-topping').checked) unitPrice += EXTRA_TOPPING_COST;

    const totalExtras = unitPrice * qty;
    document.getElementById('extra-unit-price-text').innerText = `R$ ${unitPrice.toFixed(2).replace('.', ',')}`;
    document.getElementById('extra-total-price-text').innerText = `R$ ${totalExtras.toFixed(2).replace('.', ',')}`;
}

// FUNÇÃO PARA GARANTIR APENAS UMA SELEÇÃO NOS CHECKBOXES DO FONDUE
function limitarUmCheckbox(checkboxPressionado) {
    const checkboxes = document.getElementsByName(checkboxPressionado.name);
    checkboxes.forEach((item) => {
        if (item !== checkboxPressionado) {
            item.checked = false;
        }
    });
}

// FUNÇÕES DE ADICIONAR AO CARRINHO
// 1. Fondue (ATUALIZADA COM VALIDAÇÃO DE SEGURANÇA PARA CAMPOS EM BRANCO)
function addFondueToCart() {
    const frutaMarcada = document.querySelector('input[name="fondue-fruta"]:checked');
    const chocolateMarcado = document.querySelector('input[name="fondue-choco"]:checked');

    // Impede que o carrinho quebre se o usuário deixar em branco
    if (!frutaMarcada || !chocolateMarcado) {
        alert('Ops! Por favor, escolha uma opção de fruta e uma opção de chocolate para montar seu Fondue.');
        return;
    }

    const fruta = frutaMarcada.value;
    const chocolate = chocolateMarcado.value;

    const cartItem = {
        id: 'fondue_' + Date.now(),
        name: 'Fondue no Copo (Monte Seu)',
        details: `Frutas: ${fruta} | Calda: ${chocolate}`,
        price: FONDUE_PRICE
    };

    cart.push(cartItem);
    renderCart();
    notifyAddition(cartItem.name);

    // Reseta as escolhas do fondue após adicionar ao carrinho
    resetCheckboxGroup('fondue-fruta');
    resetCheckboxGroup('fondue-choco');
}

// 2. Salada Customizada
function addSaladaToCart() {
    const activeRadio = document.querySelector('input[name="salada-tamanho"]:checked');
    const tamanho = activeRadio.value;

    const frutasSel = Array.from(document.querySelectorAll('input[name="salada-frutas"]:checked')).map(cb => cb.value);
    const cremesSel = Array.from(document.querySelectorAll('input[name="salada-cremes"]:checked')).map(cb => cb.value);
    const toppingsSel = Array.from(document.querySelectorAll('input[name="salada-toppings"]:checked')).map(cb => cb.value);

    if (frutasSel.length === 0) {
        alert('Momento saúde: Selecione pelo menos 1 opção de fruta para seu copo!');
        return;
    }

    let price = parseFloat(activeRadio.getAttribute('data-price')) + (cremesSel.length * 2.00);
    let detailsStr = `Copo: ${tamanho} | Frutas: ${frutasSel.join(', ')}`;
    if (cremesSel.length > 0) detailsStr += ` | Cremes: ${cremesSel.join(', ')}`;
    if (toppingsSel.length > 0) detailsStr += ` | Toppings: ${toppingsSel.join(', ')}`;

    const cartItem = {
        id: 'salada_' + Date.now(),
        name: 'Salada de Frutas Montada',
        details: detailsStr,
        price: price
    };

    cart.push(cartItem);
    renderCart();
    notifyAddition(cartItem.name);
    updateSaladaRules();
}

// 3. Copos Prontos
function addReadyCup(name, price) {
    const cartItem = {
        id: 'ready_' + Date.now(),
        name: name,
        details: 'Combinação Pronta de Sucesso',
        price: price
    };
    cart.push(cartItem);
    renderCart();
    notifyAddition(cartItem.name);
}

// 4. Kits Fixos para Eventos
function addKit(name, price) {
    const cartItem = {
        id: 'kit_' + Date.now(),
        name: name,
        details: 'Kit de Eventos (Copos 250ml com Tampa Bolha)',
        price: price
    };
    cart.push(cartItem);
    renderCart();
    notifyAddition(cartItem.name);
}

// 5. Copos Extras de Eventos
function addExtrasToCart() {
    const qtyInput = document.getElementById('extra-quantity');
    const qty = parseInt(qtyInput.value);

    if (isNaN(qty) || qty <= 0) {
        alert('Por favor, adicione uma quantidade válida para os copos extras.');
        return;
    }

    let unitPrice = EXTRA_COP_BASE_PRICE;
    let extrasLabels = [];

    if (document.getElementById('extra-creme').checked) {
        unitPrice += EXTRA_CREME_COST;
        extrasLabels.push('Com Creme');
    }
    if (document.getElementById('extra-topping').checked) {
        unitPrice += EXTRA_TOPPING_COST;
        extrasLabels.push('Com Topping');
    }

    const totalPrice = unitPrice * qty;
    const detailsStr = `Qtd: ${qty} copos extras (${extrasLabels.length > 0 ? extrasLabels.join(' e ') : 'Salada Pura'})`;

    const cartItem = {
        id: 'extras_' + Date.now(),
        name: 'Copos Extras p/ Evento',
        details: detailsStr,
        price: totalPrice
    };

    cart.push(cartItem);
    renderCart();
    notifyAddition(cartItem.name);

    // Reseta campos do painel de extras
    qtyInput.value = "0";
    document.getElementById('extra-creme').checked = false;
    document.getElementById('extra-topping').checked = false;
    calculateExtraPrice();
}

function notifyAddition(productName) {
    alert(`Adicionado! "${productName}" está no carrinho esperando por você.`);
}

// RENDERIZAÇÃO DO CARRINHO INTERNO
function renderCart() {
    const cartList = document.getElementById('cart-list');
    const emptyMsg = document.getElementById('cart-empty-message');
    const summaryBox = document.getElementById('cart-summary-box');
    const totalVal = document.getElementById('cart-total-value');

    cartList.innerHTML = '';

    if (cart.length === 0) {
        emptyMsg.style.display = 'block';
        summaryBox.style.display = 'none';
        totalVal.innerText = 'R$ 0,00';
        return;
    }

    emptyMsg.style.display = 'none';
    summaryBox.style.display = 'block';

    let totalGeral = 0;

    cart.forEach(item => {
        totalGeral += item.price;
        const li = document.createElement('li');
        li.className = 'cart-item';
        li.innerHTML = `
            <div class="cart-item-details">
                <div class="cart-item-name">${item.name}</div>
                <div class="cart-item-desc">${item.details}</div>
            </div>
            <div class="cart-item-right">
                <span class="cart-item-price">R$ ${item.price.toFixed(2).replace('.', ',')}</span>
                <button type="button" class="btn-remove-item" onclick="removeItemFromCart('${item.id}')">Remover</button>
            </div>
        `;
        cartList.appendChild(li);
    });

    document.getElementById('cart-total-value').innerText = `R$ ${totalGeral.toFixed(2).replace('.', ',')}`;
}

function removeItemFromCart(id) {
    cart = cart.filter(item => item.id !== id);
    renderCart();
}

// INTEGRAÇÃO COMPLETA DE ENVIO VIA API DO WHATSAPP
function sendOrderWhatsApp(event) {
    event.preventDefault();

    if (cart.length === 0) {
        alert('Seu carrinho está vazio. Adicione um item antes de finalizar!');
        return;
    }

    const nome = document.getElementById('client-name').value.trim();
    const telefone = document.getElementById('client-phone').value.trim();
    const endereco = document.getElementById('client-address').value.trim();
    const pagamento = document.querySelector('input[name="payment-method"]:checked').value;

    let totalGeral = 0;

    // Construção profissional do texto
    let msg = `*NOVO PEDIDO - MEU VÍCIO FRUIT*\n\n`;
    msg += `*Cliente:* ${nome}\n`;
    msg += `*WhatsApp:* ${telefone}\n`;
    msg += `*Endereço:* ${endereco}\n`;
    msg += `*Pagamento:* ${pagamento}\n\n`;
    msg += `*ÍTENS SELECIONADOS:*\n`;

    cart.forEach((item, idx) => {
        totalGeral += item.price;
        msg += `\n*${idx + 1}. ${item.name}*\n`;
        msg += `   • _${item.details}_\n`;
        msg += `   • _Subtotal: R$ ${item.price.toFixed(2).replace('.', ',')}_\n`;
    });

    msg += `\n────────────────────\n`;
    msg += `*TOTAL DO PEDIDO: R$ ${totalGeral.toFixed(2).replace('.', ',')}*\n\n`;
    msg += `_Pedido gerado pelo cardápio virtual. Aguardo confirmação!_`;

    // Substitua pelo número do WhatsApp profissional com DDD (Ex: 55 + DDD + Número)
    const whatsappDono = "5561999999999";

    window.open(`https://wa.me/${whatsappDono}?text=${encodeURIComponent(msg)}`, '_blank');
}
