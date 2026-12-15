# Arquitetura — EyeVisitant

## Objetivo Arquitetural
Separar **regras de negócio puras** (`src/domain`) da **orquestração de fluxo e auditoria** (`src/services`), facilitando manutenção, leitura e testes automatizados sem acoplar regras a banco de dados ou frameworks HTTP.

## Camadas do Projeto

- **Domain (`src/domain/visitRules.js`)**
  - Define os estados válidos de uma visita (`SCHEDULED`, `CHECKED_IN`, `CHECKED_OUT`, `CANCELLED`, `EXPIRED`).
  - Valida janelas de acesso (`validFrom` até `validUntil`) e transições de estado.
  - Não depende de rede, banco de dados ou interface visual.

- **Application / Service (`src/services/accessService.js`)**
  - Coordena a criação de convites, tentativas de check-in e check-out.
  - Atualiza o estado da visita e registra eventos de auditoria (`ALLOWED` / `DENIED` com motivo).

- **Examples & Scenarios (`examples/scenarios.md`)**
  - Documenta comportamentos esperados em situações normais e excepcionais.

## Decisões de Engenharia & Evolução Futura
1. **Bloqueio de transições inválidas:** Impede fazer check-out de alguém que nunca entrou ou fazer check-in duplo sem encerrar o anterior.
2. **Trilha de auditoria:** Toda tentativa de acesso gera log com carimbo de data/hora, operador e motivo da decisão.
3. **Privacidade / LGPD:** Uso de máscara de documento (`visitorDocumentMask`) no modelo de visita em vez de expor identificadores completos sem necessidade.
4. **Próximos passos possíveis:** Adicionar persistência em banco relacional (PostgreSQL), exposição via API REST/GraphQL, autenticação por perfil (recepção, anfitrião, segurança) e testes unitários.
