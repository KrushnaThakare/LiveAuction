const TERMINAL_STATUSES = new Set(['SOLD', 'UNSOLD', 'UNDONE']);

export function getBidRevision(auction) {
  const revision = Number(auction?.bidRevision);
  return Number.isFinite(revision) ? revision : null;
}

export function isOlderAuctionUpdate(currentAuction, incomingAuction) {
  if (!currentAuction || !incomingAuction) return false;
  if (String(currentAuction.sessionId || '') !== String(incomingAuction.sessionId || '')) return false;
  const currentRevision = getBidRevision(currentAuction);
  const incomingRevision = getBidRevision(incomingAuction);
  return currentRevision != null && incomingRevision != null && incomingRevision < currentRevision;
}

/**
 * Whether an incoming auction frame should replace the current one (overlay + audience).
 * Prevents stale in-flight bid pushes from rewinding SOLD/UNSOLD to ACTIVE on the same session.
 */
export function shouldAcceptAuctionUpdate(currentAuction, incomingAuction) {
  if (!incomingAuction) return false;
  if (!currentAuction) return true;

  const sameSession = String(currentAuction.sessionId || '') === String(incomingAuction.sessionId || '');
  if (!sameSession) return true;

  if (currentAuction.status === 'ACTIVE' && TERMINAL_STATUSES.has(incomingAuction.status)) {
    return true;
  }

  if (TERMINAL_STATUSES.has(currentAuction.status) && incomingAuction.status === 'ACTIVE') {
    const currentRevision = getBidRevision(currentAuction);
    const incomingRevision = getBidRevision(incomingAuction);
    if (incomingRevision == null || currentRevision == null || incomingRevision <= currentRevision) {
      return false;
    }
  }

  if (isOlderAuctionUpdate(currentAuction, incomingAuction)) {
    return false;
  }

  if (currentAuction.status === 'ACTIVE' && incomingAuction.status === 'ACTIVE') {
    const sameRevision = getBidRevision(currentAuction) != null
      && getBidRevision(currentAuction) === getBidRevision(incomingAuction);
    if (sameRevision && Number(incomingAuction.currentBid) < Number(currentAuction.currentBid)) {
      return false;
    }
  }

  return true;
}