# eyevisitant
🛡️ Backend &amp; software engineering core for digital visitor access control: invitation validation, state machine, check-in/check-out rules, and audit logs.
# 🛡️ EyeVisitant

Núcleo de backend e regras de negócio para **controle digital de acesso de visitantes**, inspirado em sistemas corporativos de portaria e credenciamento, com foco em **consistência de estado, validação de janelas de acesso e auditoria**.

🔗 **[Repositório no GitHub](https://github.com/camillarevilla-dev/eyevisitant)**

---

## 🎯 Problema Resolvido

Em sistemas de controle de acesso, falhas em regras básicas — como permitir entrada fora do horário autorizado, registrar check-out sem check-in ou não rastrear quem liberou ou teve o acesso negado — comprometem a segurança e a confiabilidade operacional.

O **EyeVisitant** modela essas regras de forma explícita e previsível.

---

## ⚙️ Regras de Negócio e Ciclo de Vida

Estados da visita:
- `SCHEDULED`: Convite emitido e aguardando chegada dentro da janela permitida.
- `CHECKED_IN`: Entrada autorizada e visitante em circulação na área permitida.
- `CHECKED_OUT`: Saída registrada e visita encerrada.
- `CANCELLED`: Convite invalidado antes do uso.
- `EXPIRED`: Tentativa de acesso fora da janela de horário válida.

Principais validações:
- Impede check-in em convites cancelados ou fora do intervalo `validFrom` – `validUntil`.
- Evita check-in duplicado para uma visita já ativa.
- Bloqueia check-out caso a visita não esteja em `CHECKED_IN`.
- Registra logs de auditoria para ações permitidas e negadas.

---

## 🗂️ Estrutura do Projeto

- `src/domain/visitRules.js` — Regras puras de validação e transições de estado.
- `src/services/accessService.js` — Serviço de aplicação e registro de auditoria.
- `docs/architecture.md` — Visão arquitetural, decisões de design e próximos passos.
- `examples/scenarios.md` — Exemplos de fluxos válidos e bloqueios esperados.

---

## 📚 Aprendizados em Engenharia de Software

- Separação entre regras de domínio e orquestração de serviços.
- Modelagem de máquina de estados para evitar transições inválidas.
- Pensamento em rastreabilidade (logs de auditoria) e cuidado com dados sensíveis.
