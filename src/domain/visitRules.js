// Regras de domínio do EyeVisitant: ciclo de vida da visita e validação de acesso

const VISIT_STATUS = {
  SCHEDULED: 'SCHEDULED',     // Agendada / convite ativo
  CHECKED_IN: 'CHECKED_IN',   // Visitante entrou / em circulação
  CHECKED_OUT: 'CHECKED_OUT', // Visitante saiu / encerrada
  CANCELLED: 'CANCELLED',     // Cancelada pelo anfitrião ou administração
  EXPIRED: 'EXPIRED'          // Fora da janela válida sem check-in
};

const DENIAL_REASONS = {
  CANCELLED: 'VISIT_CANCELLED',
  EXPIRED: 'OUTSIDE_VALID_WINDOW',
  INVALID_STATUS: 'INVALID_STATUS_TRANSITION',
  ALREADY_CHECKED_IN: 'ALREADY_CHECKED_IN'
};

/**
 * Verifica se um horário (ISO string ou Date) está dentro da janela permitida.
 */
function isWithinAccessWindow(now, validFrom, validUntil) {
  const currentTime = new Date(now).getTime();
  const startTime = new Date(validFrom).getTime();
  const endTime = new Date(validUntil).getTime();

  return currentTime >= startTime && currentTime <= endTime;
}

/**
 * Avalia se o check-in pode ser realizado e retorna o próximo estado ou o motivo da recusa.
 */
function evaluateCheckIn(visit, now) {
  if (!visit) {
    throw new Error('Visit record is required for check-in evaluation.');
  }

  if (visit.status === VISIT_STATUS.CANCELLED) {
    return {
      allowed: false,
      reason: DENIAL_REASONS.CANCELLED,
      nextStatus: VISIT_STATUS.CANCELLED,
      message: 'Convite cancelado. Acesso não autorizado.'
    };
  }

  if (visit.status === VISIT_STATUS.CHECKED_IN) {
    return {
      allowed: false,
      reason: DENIAL_REASONS.ALREADY_CHECKED_IN,
      nextStatus: VISIT_STATUS.CHECKED_IN,
      message: 'Visitante já possui check-in ativo.'
    };
  }

  if (visit.status !== VISIT_STATUS.SCHEDULED) {
    return {
      allowed: false,
      reason: DENIAL_REASONS.INVALID_STATUS,
      nextStatus: visit.status,
      message: `Check-in não permitido a partir do status ${visit.status}.`
    };
  }

  if (!isWithinAccessWindow(now, visit.validFrom, visit.validUntil)) {
    return {
      allowed: false,
      reason: DENIAL_REASONS.EXPIRED,
      nextStatus: VISIT_STATUS.EXPIRED,
      message: 'Acesso fora da janela de horário permitida.'
    };
  }

  return {
    allowed: true,
    reason: null,
    nextStatus: VISIT_STATUS.CHECKED_IN,
    message: 'Check-in autorizado.'
  };
}

/**
 * Avalia se o check-out pode ser realizado.
 */
function evaluateCheckOut(visit) {
  if (!visit) {
    throw new Error('Visit record is required for check-out evaluation.');
  }

  if (visit.status !== VISIT_STATUS.CHECKED_IN) {
    return {
      allowed: false,
      reason: DENIAL_REASONS.INVALID_STATUS,
      nextStatus: visit.status,
      message: `Check-out só é permitido quando o visitante está em ${VISIT_STATUS.CHECKED_IN}.`
    };
  }

  return {
    allowed: true,
    reason: null,
    nextStatus: VISIT_STATUS.CHECKED_OUT,
    message: 'Check-out registrado com sucesso.'
  };
}

module.exports = {
  VISIT_STATUS,
  DENIAL_REASONS,
  isWithinAccessWindow,
  evaluateCheckIn,
  evaluateCheckOut
};
