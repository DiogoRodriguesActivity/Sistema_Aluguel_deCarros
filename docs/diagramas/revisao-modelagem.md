# Revisão da modelagem

O repositório já continha [`Diagrama_Carro.jpeg`](../documentação/Diagrama_Carro.jpeg), mantido como referência da modelagem inicial. Os diagramas PlantUML desta pasta registram a versão alinhada ao código final; não foram encontrados outros arquivos de versões UML anteriores no repositório.

## Alterações em relação ao diagrama inicial

- **Cliente:** incluído RG, exigido pelo requisito; CPF e e-mail são únicos no banco. Rendimentos continuam limitados a três, agora com valor decimal.
- **Pedido:** data representada como data/hora e status como enum (`CRIADO`, `EM_ANALISE`, `APROVADO`, `REPROVADO`, `CANCELADO`). O pedido liga explicitamente cliente e automóvel, pode ter agente responsável e permite alteração/cancelamento conforme o status.
- **Análise financeira:** formalizada em `AvaliacaoFinanceira`, com parecer, agente, data e observação, em vez de uma operação sem dados persistidos no pedido.
- **Crédito:** formalizado em `ContratoCredito`, associado opcionalmente a um pedido aprovado e concedido por um `Banco`.
- **Proprietário do automóvel:** generalizado para `Usuario`, de forma que cliente ou agente institucional possa ser proprietário.
- **Autenticação e arquitetura:** as operações são expostas por controllers REST, regras ficam nos services, persistência nos repositories e o front-end usa JWT. O diagrama de pacotes mostra essa divisão.
- **Casos de uso:** acrescentados cadastro, login, gestão de perfil, acompanhamento de status, início de análise e geração de contrato para representar o fluxo implementado.

O fluxo do protótipo distingue assumir a análise (`EM_ANALISE`) de registrar o parecer. Uma decisão encerra a avaliação em `APROVADO` ou `REPROVADO`; contrato de crédito é opcional.
