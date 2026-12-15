Cypress.on('uncaught:exception', (err) => {
  if (err.message.includes('ResizeObserver loop')) {
    return false;
  }
});

describe('Fluxos principais do MaisArtesão (Login e Vitrine)', () => {
  const emailCliente = 'joao@cliente.com';
  const senhaCliente = '123456';

  const fazerLoginCliente = () => {

    cy.intercept('POST', '**/auth/login', {
      statusCode: 200,
      body: {
        access_token: 'token-jwt-e2e',
        user: {
          id_usuario: 1,
          nome: 'João Cliente',
          email: emailCliente,
          tipo_usuario: 'CLIENTE',
        },
      },
    }).as('loginApi');

    cy.intercept('GET', '**/produtos*', {
      statusCode: 200,
      body: [
        {
          id_produto: 1,
          nome: 'Cerâmica Artesanal',
          descricao: 'Peça de Currais Novos',
          preco: 45.0,
          quantidade_estoque: 5,
          categoria: 'Cerâmica',
          status: 'ativo',
        },
      ],
    }).as('listarProdutos');

    cy.clearLocalStorage();
    cy.visit('/login');

    cy.get('input').eq(0).clear().type(emailCliente);
    cy.get('input').eq(1).clear().type(senhaCliente);
    cy.contains('button', 'Entrar').click();

    cy.wait('@loginApi');
    cy.url({ timeout: 10000 }).should('include', '/vitrine');
    cy.contains('Vitrine de Artesanato').should('be.visible');
  };

  it('deve autenticar cliente e redirecionar para /vitrine', () => {
    fazerLoginCliente();
  });

  it('deve adicionar produto ao carrinho e abrir a gaveta do carrinho', () => {
    fazerLoginCliente();

    cy.contains('button', 'Adicionar ao carrinho', { timeout: 10000 })
      .first()
      .click();

    cy.contains('button', 'Carrinho (1)').click();
    cy.contains('Meu carrinho').should('be.visible');
  });
});
