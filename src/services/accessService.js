const {
  VISIT_STATUS,
  evaluateCheckIn,
  evaluateCheckOut
} = require('../domain/visitRules');

class AccessControlService {
  constructor() {
    this.visits = new Map();
    this.auditLogs = [];
  }

  createVisitInvitation({
    id,
    visitorName,
    visitorDocumentMask, // Ex: "***.456.789-**" para evitar exposição desnecessária de dado sensível
    hostName,
    allowedArea,
    validFrom,
    validUntil
  }) {
    if (this.visits.has(id)) {
      throw new Error(`Visit with id "${id}" already exists.`);
    }

    const visit = {
      id,
      visitorName,
      visitorDocumentMask,
      hostName,
      allowedArea,
      validFrom,
      validUntil,
      status: VISIT_STATUS.SCHEDULED,
      checkedInAt: null,
      checkedOutAt: null
    };

    this.visits.set(id, visit);
    this._recordAudit({
      visitId: id,
      action: 'INVITATION_CREATED',
      outcome: 'SUCCESS',
      timestamp: new Date().toISOString(),
      details: `Área permitida: ${allowedArea}, anfitrião: ${hostName}`
    });

    return visit;
  }

  performCheckIn({ visitId, operatorId, now = new Date().toISOString() }) {
    const visit = this.visits.get(visitId);
    if (!visit) {
      throw new Error(`Visit "${visitId}" not found.`);
    }

    const decision = evaluateCheckIn(visit, now);
    visit.status = decision.nextStatus;

    if (decision.allowed) {
      visit.checkedInAt = now;
    }

    this._recordAudit({
      visitId,
      operatorId,
      action: 'CHECK_IN_ATTEMPT',
      outcome: decision.allowed ? 'ALLOWED' : 'DENIED',
      reason: decision.reason,
      timestamp: now,
      details: decision.message
    });

    return {
      visit,
      decision
    };
  }

  performCheckOut({ visitId, operatorId, now = new Date().toISOString() }) {
    const visit = this.visits.get(visitId);
    if (!visit) {
      throw new Error(`Visit "${visitId}" not found.`);
    }

    const decision = evaluateCheckOut(visit);
    visit.status = decision.nextStatus;

    if (decision.allowed) {
      visit.checkedOutAt = now;
    }

    this._recordAudit({
      visitId,
      operatorId,
      action: 'CHECK_OUT_ATTEMPT',
      outcome: decision.allowed ? 'ALLOWED' : 'DENIED',
      reason: decision.reason,
      timestamp: now,
      details: decision.message
    });

    return {
      visit,
      decision
    };
  }

  getAuditLogsByVisit(visitId) {
    return this.auditLogs.filter(log => log.visitId === visitId);
  }

  _recordAudit(entry) {
    this.auditLogs.push({
      logId: `AUD-${this.auditLogs.length + 1}`,
      ...entry
    });
  }
}

module.exports = { AccessControlService };
