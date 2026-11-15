# Histórias do usuário

## Cliente

- **Cadastro:** como visitante, quero criar uma conta com meus dados pessoais e até três rendimentos para acessar o sistema.  
  **Aceite:** e-mail e CPF são únicos; a senha atende à política mínima e é armazenada com BCrypt.
- **Autenticação:** como usuário cadastrado, quero entrar com e-mail e senha para acessar somente as funções do meu perfil.  
  **Aceite:** credenciais inválidas são rejeitadas; as rotas privadas exigem JWT.
- **Perfil:** como cliente, quero consultar, editar e excluir meu cadastro, incluindo empregadores e rendimentos.  
  **Aceite:** só posso acessar ou alterar meu próprio perfil; um agente pode consultar clientes.
- **Pedido:** como cliente, quero criar um pedido selecionando um automóvel e acompanhar seu status.  
  **Aceite:** posso alterar o automóvel enquanto o pedido está `CRIADO` e cancelá-lo enquanto está `CRIADO` ou `EM_ANALISE`.

## Agente

- **Gestão:** como agente, quero consultar pedidos e clientes e cadastrar ou remover automóveis para administrar os aluguéis.  
  **Aceite:** as operações de agente exigem autenticação com papel de agente.
- **Avaliação:** como agente, quero registrar parecer positivo ou negativo e uma observação para decidir um pedido.  
  **Aceite:** assumo pedidos `CRIADO` para análise; pedidos em `EM_ANALISE` passam para `APROVADO` ou `REPROVADO` ao registrar o parecer; pedidos já finalizados não aceitam nova avaliação.

## Banco agente

- **Crédito:** como banco agente, quero associar um contrato de crédito a um pedido aprovado.  
  **Aceite:** somente bancos podem conceder o crédito, o pedido deve estar aprovado e cada pedido pode ter no máximo um contrato.
