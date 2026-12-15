# Cenários de Uso — EyeVisitant

## Cenário 1: Fluxo Completo Válido
1. Convite criado para **Ana Silva** (`visitorDocumentMask: "***.123.456-**"`) com anfitrião **Carlos Mendes**, área `Andar 4 - Sala de Reuniões B`, válido das `14:00` às `16:00`.
2. Check-in às `14:05` pela portaria (`operatorId: "PORTARIA-01"`):
   - Resultado: `allowed: true`, status muda para `CHECKED_IN`, `checkedInAt` registrado.
3. Check-out às `15:20`:
   - Resultado: `allowed: true`, status muda para `CHECKED_OUT`, `checkedOutAt` registrado.

## Cenário 2: Tentativa Fora da Janela de Horário
1. Convite válido das `09:00` às `11:00`.
2. Tentativa de check-in às `11:15`:
   - Resultado: `allowed: false`, `reason: "OUTSIDE_VALID_WINDOW"`, status atualizado para `EXPIRED` e log `DENIED` registrado.

## Cenário 3: Check-out Sem Check-in Prévio
1. Convite ainda em `SCHEDULED`.
2. Tentativa direta de check-out:
   - Resultado: `allowed: false`, `reason: "INVALID_STATUS_TRANSITION"`, estado permanece `SCHEDULED` e tentativa fica registrada na auditoria.
