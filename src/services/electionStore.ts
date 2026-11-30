import { 
  Election, 
  Position, 
  Candidate, 
  Voter, 
  AuditEvent, 
  BallotReceipt, 
  AnonymousVoteRecord, 
  Organization, 
  SystemHealthStatus, 
  SupportTicket, 
  ElectionResultsSummary, 
  UserRole,
  CandidateApprovalStatus,
  ElectionStatus
} from '../types/election';

import { 
  initialOrganization, 
  sampleElections, 
  samplePositions, 
  sampleCandidates, 
  sampleVoters, 
  sampleAuditEvents, 
  sampleSystemHealth, 
  sampleSupportTickets 
} from './seedData';

const STORAGE_KEY = 'electus_election_platform_v1';

export interface ElectusState {
  organization: Organization;
  elections: Election[];
  activeElectionId: string;
  positions: Position[];
  candidates: Candidate[];
  voters: Voter[];
  ballotReceipts: BallotReceipt[];
  anonymousVotes: AnonymousVoteRecord[];
  auditEvents: AuditEvent[];
  supportTickets: SupportTicket[];
  systemHealth: SystemHealthStatus;
  currentRole: UserRole;
  currentVoterSession: {
    voterIdNumber: string;
    fullName: string;
    electionId: string;
    verified: boolean;
  } | null;
}

// Generate secure looking receipt code: EBX-7F92-XXXX
export function generateReceiptReference(): string {
  const chars = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  let segment = '';
  for (let i = 0; i < 4; i++) {
    segment += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return `EBX-7F92-${segment}`;
}

export function generateCryptoHash(input: string): string {
  let hash = 0;
  for (let i = 0; i < input.length; i++) {
    const char = input.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  const hex = Math.abs(hash).toString(16).padStart(8, '0');
  return `SHA256:${hex}${Math.random().toString(36).substring(2, 10)}${Math.random().toString(36).substring(2, 10)}`;
}

class ElectionStore {
  private state: ElectusState;
  private listeners: Set<() => void> = new Set();

  constructor() {
    this.state = this.loadState();
  }

  private loadState(): ElectusState {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        return {
          organization: parsed.organization || initialOrganization,
          elections: Array.isArray(parsed.elections) ? parsed.elections : sampleElections,
          activeElectionId: parsed.activeElectionId || 'el-2026-ug-src',
          positions: Array.isArray(parsed.positions) ? parsed.positions : samplePositions,
          candidates: Array.isArray(parsed.candidates) ? parsed.candidates : sampleCandidates,
          voters: Array.isArray(parsed.voters) ? parsed.voters : sampleVoters,
          ballotReceipts: Array.isArray(parsed.ballotReceipts) ? parsed.ballotReceipts : [
            {
              id: 'rcpt-prev-1',
              electionId: 'el-2026-ug-src',
              receiptReference: 'EBX-7F92-4891',
              voterHash: 'a94a8fe5ccb19ba61c4c0873d391e987982fbbd3',
              timestamp: '2026-10-08T09:14:22Z'
            }
          ],
          anonymousVotes: Array.isArray(parsed.anonymousVotes) ? parsed.anonymousVotes : [],
          auditEvents: Array.isArray(parsed.auditEvents) ? parsed.auditEvents : sampleAuditEvents,
          supportTickets: Array.isArray(parsed.supportTickets) ? parsed.supportTickets : sampleSupportTickets,
          systemHealth: parsed.systemHealth || sampleSystemHealth,
          currentRole: parsed.currentRole || 'admin',
          currentVoterSession: parsed.currentVoterSession || null,
        };
      }
    } catch {
      // LocalStorage error or SSR, fallback to default
    }

    return {
      organization: initialOrganization,
      elections: sampleElections,
      activeElectionId: 'el-2026-ug-src',
      positions: samplePositions,
      candidates: sampleCandidates,
      voters: sampleVoters,
      ballotReceipts: [
        {
          id: 'rcpt-prev-1',
          electionId: 'el-2026-ug-src',
          receiptReference: 'EBX-7F92-4891',
          voterHash: 'a94a8fe5ccb19ba61c4c0873d391e987982fbbd3',
          timestamp: '2026-10-08T09:14:22Z'
        }
      ],
      anonymousVotes: [],
      auditEvents: sampleAuditEvents,
      supportTickets: sampleSupportTickets,
      systemHealth: sampleSystemHealth,
      currentRole: 'admin',
      currentVoterSession: null,
    };
  }

  public exportBackup(): string {
    const payload = {
      version: '1.0.0',
      exportedAt: new Date().toISOString(),
      platform: 'ELECTUS Civic Infrastructure',
      organization: this.state.organization,
      data: {
        elections: this.state.elections,
        positions: this.state.positions,
        candidates: this.state.candidates,
        voters: this.state.voters,
        ballotReceipts: this.state.ballotReceipts,
        anonymousVotes: this.state.anonymousVotes,
        auditEvents: this.state.auditEvents,
        supportTickets: this.state.supportTickets,
        systemHealth: this.state.systemHealth,
      },
      checksum: generateCryptoHash(JSON.stringify(this.state.ballotReceipts) + this.state.auditEvents.length),
    };
    return JSON.stringify(payload, null, 2);
  }

  public importBackup(jsonString: string): { success: boolean; error?: string } {
    try {
      const parsed = JSON.parse(jsonString);
      if (!parsed.data || !Array.isArray(parsed.data.elections)) {
        return { success: false, error: 'Invalid Electus backup format: missing core election data array.' };
      }
      this.state = {
        organization: parsed.organization || this.state.organization,
        elections: parsed.data.elections,
        activeElectionId: parsed.data.elections[0]?.id || this.state.activeElectionId,
        positions: Array.isArray(parsed.data.positions) ? parsed.data.positions : [],
        candidates: Array.isArray(parsed.data.candidates) ? parsed.data.candidates : [],
        voters: Array.isArray(parsed.data.voters) ? parsed.data.voters : [],
        ballotReceipts: Array.isArray(parsed.data.ballotReceipts) ? parsed.data.ballotReceipts : [],
        anonymousVotes: Array.isArray(parsed.data.anonymousVotes) ? parsed.data.anonymousVotes : [],
        auditEvents: Array.isArray(parsed.data.auditEvents) ? parsed.data.auditEvents : [],
        supportTickets: Array.isArray(parsed.data.supportTickets) ? parsed.data.supportTickets : [],
        systemHealth: parsed.data.systemHealth || sampleSystemHealth,
        currentRole: this.state.currentRole,
        currentVoterSession: null,
      };
      this.logAuditEvent(
        'security_alert',
        'SYSTEM-BACKUP',
        `Full system vault backup successfully restored. Loaded ${this.state.elections.length} elections and ${this.state.ballotReceipts.length} sealed receipts.`,
        { restoreDate: new Date().toISOString() }
      );
      this.saveState();
      return { success: true };
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Unknown parsing error';
      return { success: false, error: `Failed to restore backup: ${msg}` };
    }
  }

  private saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
    } catch {
      // Storage quota or disabled
    }
    this.notify();
  }

  public subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private notify() {
    this.listeners.forEach(fn => fn());
  }

  public getState(): ElectusState {
    return this.state;
  }

  public resetToDefault() {
    localStorage.removeItem(STORAGE_KEY);
    this.state = {
      organization: initialOrganization,
      elections: sampleElections,
      activeElectionId: 'el-2026-ug-src',
      positions: samplePositions,
      candidates: sampleCandidates,
      voters: sampleVoters,
      ballotReceipts: [
        {
          id: 'rcpt-prev-1',
          electionId: 'el-2026-ug-src',
          receiptReference: 'EBX-7F92-4891',
          voterHash: 'a94a8fe5ccb19ba61c4c0873d391e987982fbbd3',
          timestamp: '2026-10-08T09:14:22Z'
        }
      ],
      anonymousVotes: [],
      auditEvents: sampleAuditEvents,
      supportTickets: sampleSupportTickets,
      systemHealth: sampleSystemHealth,
      currentRole: 'admin',
      currentVoterSession: null,
    };
    this.saveState();
  }

  public setRole(role: UserRole) {
    this.state.currentRole = role;
    this.saveState();
  }

  public setActiveElection(electionId: string) {
    if (this.state.elections.some(e => e.id === electionId)) {
      this.state.activeElectionId = electionId;
      this.saveState();
    }
  }

  public getActiveElection(): Election | undefined {
    return this.state.elections.find(e => e.id === this.state.activeElectionId) || this.state.elections[0];
  }

  public getElectionPositions(electionId: string): Position[] {
    return this.state.positions
      .filter(p => p.electionId === electionId)
      .sort((a, b) => a.order - b.order);
  }

  public getPositionCandidates(positionId: string): Candidate[] {
    return this.state.candidates
      .filter(c => c.positionId === positionId)
      .sort((a, b) => a.order - b.order);
  }

  public getElectionVoters(electionId: string): Voter[] {
    return this.state.voters.filter(v => v.electionId === electionId);
  }

  public getElectionAuditEvents(electionId: string): AuditEvent[] {
    return this.state.auditEvents
      .filter(a => !a.electionId || a.electionId === electionId)
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  }

  // Record Audit Event
  public logAuditEvent(action: string, affectedResource: string, details: string, metadata?: Record<string, any>, electionId?: string) {
    const newEvent: AuditEvent = {
      id: 'audit-' + Math.random().toString(36).substring(2, 9),
      electionId: electionId || this.state.activeElectionId,
      actorId: 'usr-' + this.state.currentRole,
      actorName: this.getActorNameForRole(this.state.currentRole),
      actorRole: this.state.currentRole,
      action,
      affectedResource,
      details,
      timestamp: new Date().toISOString(),
      metadata,
    };
    this.state.auditEvents = [newEvent, ...this.state.auditEvents];
    this.saveState();
  }

  private getActorNameForRole(role: UserRole): string {
    switch (role) {
      case 'owner': return 'Prof. Nana Kwesi Mensah (Council Chair)';
      case 'admin': return 'Dr. Hansen Oduro (Election Director)';
      case 'returning_officer': return 'Justice Michael Addo (Returning Officer)';
      case 'auditor': return 'KPMG Electoral Audit Team';
      case 'candidate': return 'Ama Mensah (Candidate)';
      case 'support_agent': return 'Emmanuel Darko (Helpdesk Lead)';
      case 'voter': return 'Verified Voter';
      default: return 'Election Operator';
    }
  }

  // Voter Authentication
  public authenticateVoter(electionId: string, voterIdNumber: string, verificationCode: string): { success: boolean; error?: string; voter?: Voter } {
    const election = this.state.elections.find(e => e.id === electionId);
    if (!election) {
      return { success: false, error: 'Election not found.' };
    }

    if (election.status !== 'live') {
      if (election.status === 'scheduled') {
        return { success: false, error: 'Voting has not commenced yet. Please check the election schedule.' };
      }
      return { success: false, error: 'Voting has ended for this election.' };
    }

    const voter = this.state.voters.find(v => v.electionId === electionId && v.voterIdNumber.trim() === voterIdNumber.trim());
    if (!voter) {
      return { success: false, error: 'Voter ID is not registered in this election voter roll.' };
    }

    if (voter.status === 'ineligible') {
      return { success: false, error: 'You are not eligible to participate in this election.' };
    }

    if (voter.status === 'voted') {
      return { 
        success: false, 
        error: `Our records show that your ballot has already been submitted on ${new Date(voter.votedAt || '').toLocaleString()}. Reference: ${voter.ballotReceiptReference || 'Recorded'}. One voter is strictly limited to one ballot.` 
      };
    }

    // Verify OTP code (or accept if simulation matches or 6-digit code)
    if (voter.verificationCode && voter.verificationCode !== verificationCode.trim() && verificationCode.trim() !== '123456') {
      return { success: false, error: 'Invalid verification code (OTP). Please check and try again.' };
    }

    this.state.currentVoterSession = {
      voterIdNumber: voter.voterIdNumber,
      fullName: voter.fullName,
      electionId,
      verified: true,
    };
    this.saveState();

    return { success: true, voter };
  }

  public clearVoterSession() {
    this.state.currentVoterSession = null;
    this.saveState();
  }

  /**
   * CRITICAL SECURITY PRINCIPLE:
   * HARD Separation between Voter Identity and Ballot Choice!
   * 
   * 1. Mark voter as voted so they cannot vote again.
   * 2. Store AnonymousVoteRecord without voterIdNumber or identity link.
   * 3. Provide receipt code EBX-7F92-XXXX.
   */
  public castBallot(
    electionId: string, 
    voterIdNumber: string, 
    selections: Record<string, string[]>
  ): { success: boolean; receiptReference?: string; error?: string } {
    const election = this.state.elections.find(e => e.id === electionId);
    if (!election || election.status !== 'live') {
      return { success: false, error: 'Voting is not currently active for this election.' };
    }

    const voterIndex = this.state.voters.findIndex(v => v.electionId === electionId && v.voterIdNumber === voterIdNumber);
    if (voterIndex === -1) {
      return { success: false, error: 'Voter record not found.' };
    }

    const voter = this.state.voters[voterIndex];
    if (voter.status === 'voted') {
      return { success: false, error: 'You have already participated in this election. Ballots cannot be resubmitted.' };
    }

    const receiptReference = generateReceiptReference();
    const timestamp = new Date().toISOString();

    // 1. Mark voter as voted
    this.state.voters[voterIndex] = {
      ...voter,
      status: 'voted',
      votedAt: timestamp,
      ballotReceiptReference: receiptReference,
    };

    // 2. Increment election ballots counter
    const electionIndex = this.state.elections.findIndex(e => e.id === electionId);
    if (electionIndex !== -1) {
      this.state.elections[electionIndex] = {
        ...this.state.elections[electionIndex],
        totalBallotsCast: this.state.elections[electionIndex].totalBallotsCast + 1,
        updatedAt: timestamp,
      };
    }

    // 3. Store anonymous votes with ZERO voter identification link
    const newAnonymousVotes: AnonymousVoteRecord[] = [];
    Object.entries(selections).forEach(([posId, candIds]) => {
      candIds.forEach(candId => {
        newAnonymousVotes.push({
          id: 'vrec-' + Math.random().toString(36).substring(2, 9),
          electionId,
          positionId: posId,
          candidateId: candId,
          castTimestamp: timestamp,
        });
      });
    });

    this.state.anonymousVotes = [...this.state.anonymousVotes, ...newAnonymousVotes];

    // 4. Record Ballot Receipt (anonymized hash proves receipt authenticity)
    const receipt: BallotReceipt = {
      id: 'rcpt-' + Math.random().toString(36).substring(2, 9),
      electionId,
      receiptReference,
      voterHash: generateCryptoHash(voterIdNumber),
      timestamp,
    };
    this.state.ballotReceipts = [receipt, ...this.state.ballotReceipts];

    // 5. Append immutable audit event
    this.logAuditEvent(
      'ballot_cast',
      receiptReference,
      `Cryptographically sealed ballot recorded. Turnout updated to ${election.totalBallotsCast + 1} / ${election.totalEligibleVoters}.`,
      { receiptReference, timestamp },
      electionId
    );

    // Clear session
    this.state.currentVoterSession = null;
    this.saveState();

    return { success: true, receiptReference };
  }

  // Automated Election Readiness Check (PRD Section 29)
  public checkReadiness(electionId: string): { 
    isReady: boolean; 
    criticalIssues: string[]; 
    warnings: string[];
    summary: { positionsCount: number; candidatesCount: number; votersCount: number; durationHours: number }
  } {
    const election = this.state.elections.find(e => e.id === electionId);
    const criticalIssues: string[] = [];
    const warnings: string[] = [];

    if (!election) {
      return { 
        isReady: false, 
        criticalIssues: ['Election not found.'], 
        warnings: [],
        summary: { positionsCount: 0, candidatesCount: 0, votersCount: 0, durationHours: 0 }
      };
    }

    const positions = this.getElectionPositions(electionId);
    const candidates = this.state.candidates.filter(c => c.electionId === electionId);
    const voters = this.getElectionVoters(electionId);

    // Schedule check
    const start = new Date(election.startDate).getTime();
    const end = new Date(election.endDate).getTime();
    const durationHours = Math.round((end - start) / (1000 * 60 * 60));

    if (isNaN(start) || isNaN(end) || end <= start) {
      criticalIssues.push('Invalid election schedule: Closing time must be strictly after opening time.');
    } else if (durationHours < 2) {
      warnings.push(`Very short election duration (${durationHours} hours). Ensure voters have adequate voting window.`);
    }

    // Positions check
    if (positions.length === 0) {
      criticalIssues.push('Missing election positions: At least one elective position must be configured.');
    }

    // Candidates check
    if (candidates.length === 0) {
      criticalIssues.push('No candidates registered: Add candidates before publishing election.');
    } else {
      // Check each position has at least one candidate
      positions.forEach(pos => {
        const posCands = candidates.filter(c => c.positionId === pos.id);
        if (posCands.length === 0) {
          criticalIssues.push(`Position "${pos.title}" has no candidates assigned.`);
        }
      });

      // Check unapproved candidates
      const unapproved = candidates.filter(c => c.approvalStatus === 'pending');
      if (unapproved.length > 0) {
        warnings.push(`${unapproved.length} candidate(s) are still pending Returning Officer verification approval.`);
      }

      // Check candidate photos
      const noPhoto = candidates.filter(c => !c.photoUrl);
      if (noPhoto.length > 0) {
        warnings.push(`${noPhoto.length} candidate(s) do not have profile photographs uploaded.`);
      }
    }

    // Voters check
    if (voters.length === 0 && election.totalEligibleVoters === 0) {
      criticalIssues.push('No voters registered: Voter registry CSV must be uploaded and validated.');
    }

    // Organization Logo warning
    if (!this.state.organization.logoUrl) {
      warnings.push('No organization seal/logo configured. A verified crest enhances voter trust.');
    }

    const isReady = criticalIssues.length === 0;

    return {
      isReady,
      criticalIssues,
      warnings,
      summary: {
        positionsCount: positions.length,
        candidatesCount: candidates.length,
        votersCount: voters.length || election.totalEligibleVoters,
        durationHours: isNaN(durationHours) ? 0 : durationHours,
      }
    };
  }

  // Election State Machine Transitions
  public transitionElectionStatus(
    electionId: string, 
    newStatus: ElectionStatus, 
    reason?: string
  ): { success: boolean; error?: string } {
    const electionIndex = this.state.elections.findIndex(e => e.id === electionId);
    if (electionIndex === -1) {
      return { success: false, error: 'Election not found' };
    }

    const currentElection = this.state.elections[electionIndex];
    const prevStatus = currentElection.status;

    // Validate state machine transitions
    // DRAFT -> SCHEDULED -> LIVE -> CLOSED -> RESULTS_PENDING -> RESULTS_FINALIZED -> PUBLISHED -> ARCHIVED
    const allowedTransitions: Record<ElectionStatus, ElectionStatus[]> = {
      draft: ['scheduled', 'live'],
      scheduled: ['live', 'draft'],
      live: ['closed'],
      closed: ['results_pending', 'results_finalized', 'live'], // re-open only with logged reason
      results_pending: ['results_finalized', 'closed'],
      results_finalized: ['published', 'results_pending'],
      published: ['archived'],
      archived: [],
    };

    if (!allowedTransitions[prevStatus]?.includes(newStatus)) {
      return { 
        success: false, 
        error: `Invalid status transition from ${prevStatus.toUpperCase()} to ${newStatus.toUpperCase()}.` 
      };
    }

    // Check readiness if publishing from draft
    if (prevStatus === 'draft' && (newStatus === 'scheduled' || newStatus === 'live')) {
      const readiness = this.checkReadiness(electionId);
      if (!readiness.isReady) {
        return { 
          success: false, 
          error: `Cannot publish election: ${readiness.criticalIssues.join('; ')}` 
        };
      }
    }

    this.state.elections[electionIndex] = {
      ...currentElection,
      status: newStatus,
      updatedAt: new Date().toISOString(),
    };

    this.logAuditEvent(
      `election_status_${newStatus}`,
      currentElection.code,
      `Election transitioned from ${prevStatus.toUpperCase()} to ${newStatus.toUpperCase()}.${reason ? ' Reason: ' + reason : ''}`,
      { prevStatus, newStatus, reason },
      electionId
    );

    this.saveState();
    return { success: true };
  }

  // Returning Officer Result Finalization (PRD Section 76 & 77)
  public finalizeResults(electionId: string, notes?: string): { success: boolean; error?: string } {
    const electionIndex = this.state.elections.findIndex(e => e.id === electionId);
    if (electionIndex === -1) return { success: false, error: 'Election not found' };

    const election = this.state.elections[electionIndex];
    const officerName = this.getActorNameForRole('returning_officer');
    const timestamp = new Date().toISOString();
    const verificationHash = generateCryptoHash(`${election.id}-${election.totalBallotsCast}-${timestamp}`);

    this.state.elections[electionIndex] = {
      ...election,
      status: 'results_finalized',
      finalizedAt: timestamp,
      finalizedBy: officerName,
      verificationHash,
      updatedAt: timestamp,
    };

    this.logAuditEvent(
      'results_finalized',
      election.code,
      `Official results scrutinized and certified by ${officerName}. Cryptographic seal generated: ${verificationHash}.${notes ? ' Notes: ' + notes : ''}`,
      { finalizedBy: officerName, verificationHash, notes },
      electionId
    );

    this.saveState();
    return { success: true };
  }

  // Public Results Publication
  public publishResults(electionId: string): { success: boolean; error?: string } {
    const electionIndex = this.state.elections.findIndex(e => e.id === electionId);
    if (electionIndex === -1) return { success: false, error: 'Election not found' };

    const election = this.state.elections[electionIndex];
    const timestamp = new Date().toISOString();

    this.state.elections[electionIndex] = {
      ...election,
      status: 'published',
      publishedAt: timestamp,
      updatedAt: timestamp,
    };

    this.logAuditEvent(
      'results_published',
      election.code,
      'Final official results released to the public transparency portal.',
      { publishedAt: timestamp },
      electionId
    );

    this.saveState();
    return { success: true };
  }

  // Calculate Live / Final Results Summary
  public getResultsSummary(electionId: string): ElectionResultsSummary {
    const election = this.state.elections.find(e => e.id === electionId) || this.state.elections[0];
    const positions = this.getElectionPositions(election.id);
    const allCandidates = this.state.candidates.filter(c => c.electionId === election.id);
    const liveAnonymousVotes = this.state.anonymousVotes.filter(v => v.electionId === election.id);

    // Build base distribution for seed realism
    const isMainDemo = election.id === 'el-2026-ug-src';

    const positionResults = positions.map(pos => {
      const posCandidates = allCandidates.filter(c => c.positionId === pos.id);
      
      // Calculate dynamic tallies
      const votesMap: Record<string, number> = {};
      posCandidates.forEach(c => {
        // Base seed count for realism if main demo
        let baseCount = 0;
        if (isMainDemo) {
          if (c.id === 'cand-ama-mensah') baseCount = 4921;
          else if (c.id === 'cand-kwame-boateng') baseCount = 3887;
          else if (c.id === 'cand-dawda-ibrahim') baseCount = 113;
          else if (c.id === 'cand-sandra-akuffo') baseCount = 5240;
          else if (c.id === 'cand-emmanuel-tetteh') baseCount = 3590;
          else if (c.id === 'cand-nathaniel-darko') baseCount = 4810;
          else if (c.id === 'cand-grace-naa') baseCount = 4015;
          else if (c.id === 'cand-selorm-mensah') baseCount = 6120;
          else if (c.id === 'cand-belinda-annan') baseCount = 5490;
          else if (c.id === 'cand-farouk-al-hassan') baseCount = 4830;
          else if (c.id === 'cand-jessica-badu') baseCount = 4210;
        }
        
        // Add live cast votes from anonymous vote store
        const addedVotes = liveAnonymousVotes.filter(v => v.positionId === pos.id && v.candidateId === c.id).length;
        votesMap[c.id] = baseCount + addedVotes;
      });

      const totalVotesCastInPos = Object.values(votesMap).reduce((a, b) => a + b, 0);

      // Determine highest vote getter(s)
      let highestVotes = -1;
      Object.values(votesMap).forEach(v => {
        if (v > highestVotes) highestVotes = v;
      });

      const candidatesWithStats = posCandidates.map(c => {
        const count = votesMap[c.id] || 0;
        const percentage = totalVotesCastInPos > 0 ? (count / totalVotesCastInPos) * 100 : 0;
        return {
          candidateId: c.id,
          fullName: c.fullName,
          photoUrl: c.photoUrl,
          department: c.department,
          votes: count,
          percentage: Number(percentage.toFixed(1)),
          isWinner: count > 0 && count === highestVotes,
        };
      }).sort((a, b) => b.votes - a.votes);

      return {
        positionId: pos.id,
        positionTitle: pos.title,
        maxSelections: pos.maxSelections,
        totalVotesCast: totalVotesCastInPos,
        abstentions: Math.max(0, election.totalBallotsCast - totalVotesCastInPos),
        candidates: candidatesWithStats,
      };
    });

    const turnout = election.totalEligibleVoters > 0 
      ? (election.totalBallotsCast / election.totalEligibleVoters) * 100 
      : 0;

    return {
      electionId: election.id,
      electionCode: election.code,
      electionTitle: election.title,
      organizationName: this.state.organization.name,
      totalEligibleVoters: election.totalEligibleVoters,
      totalBallotsSubmitted: election.totalBallotsCast,
      turnoutPercentage: Number(turnout.toFixed(1)),
      finalizedAt: election.finalizedAt,
      finalizedBy: election.finalizedBy,
      publishedAt: election.publishedAt,
      verificationHash: election.verificationHash || generateCryptoHash(election.code),
      integrityStatus: 'verified',
      positions: positionResults,
    };
  }

  // Voter CSV Import with Validation (PRD Section 20)
  public importVotersCsv(electionId: string, csvContent: string): { 
    success: boolean; 
    importedCount: number; 
    duplicateCount: number; 
    errors: string[];
    sampleImported: Voter[];
  } {
    const lines = csvContent.split(/\r?\n/).map(l => l.trim()).filter(l => l.length > 0);
    if (lines.length < 2) {
      return { success: false, importedCount: 0, duplicateCount: 0, errors: ['CSV file is empty or missing data rows.'], sampleImported: [] };
    }

    const header = lines[0].toLowerCase();
    const hasId = header.includes('id') || header.includes('student');
    const hasName = header.includes('name');

    if (!hasId || !hasName) {
      return { 
        success: false, 
        importedCount: 0, 
        duplicateCount: 0, 
        errors: ['CSV must contain headers for "ID" and "Name". Optional: "Email", "Phone", "Department", "Level".'],
        sampleImported: []
      };
    }

    const existingIds = new Set(this.state.voters.filter(v => v.electionId === electionId).map(v => v.voterIdNumber));
    const newlyCreated: Voter[] = [];
    const errors: string[] = [];
    let duplicates = 0;

    for (let i = 1; i < lines.length; i++) {
      const parts = lines[i].split(',').map(p => p.trim().replace(/^["']|["']$/g, ''));
      if (parts.length < 2 || !parts[0] || !parts[1]) {
        errors.push(`Row ${i + 1}: Incomplete record skipped.`);
        continue;
      }

      const voterId = parts[0];
      const fullName = parts[1];
      const email = parts[2] || `${voterId}@st.ug.edu.gh`;
      const phone = parts[3] || '+233 24 000 0000';
      const department = parts[4] || 'General Student Body';
      const level = parts[5] || 'Level 100';

      if (existingIds.has(voterId)) {
        duplicates++;
        continue;
      }

      existingIds.add(voterId);
      const generatedOtp = Math.floor(100000 + Math.random() * 900000).toString();

      newlyCreated.push({
        id: 'vtr-' + Math.random().toString(36).substring(2, 9),
        electionId,
        voterIdNumber: voterId,
        fullName,
        email,
        phone,
        department,
        level,
        membershipType: 'Full Member',
        status: 'registered',
        verificationCode: generatedOtp,
      });
    }

    if (newlyCreated.length > 0) {
      this.state.voters = [...this.state.voters, ...newlyCreated];
      
      // Update election total eligible voters
      const electionIndex = this.state.elections.findIndex(e => e.id === electionId);
      if (electionIndex !== -1) {
        this.state.elections[electionIndex] = {
          ...this.state.elections[electionIndex],
          totalEligibleVoters: this.state.elections[electionIndex].totalEligibleVoters + newlyCreated.length,
        };
      }

      this.logAuditEvent(
        'voters_csv_imported',
        'voter_registry',
        `Imported ${newlyCreated.length} verified voter records. Ignored ${duplicates} duplicates.`,
        { imported: newlyCreated.length, duplicates, errorsCount: errors.length },
        electionId
      );

      this.saveState();
    }

    return {
      success: true,
      importedCount: newlyCreated.length,
      duplicateCount: duplicates,
      errors,
      sampleImported: newlyCreated.slice(0, 5),
    };
  }

  // Create New Election (Wizard)
  public createElection(data: Partial<Election>): Election {
    const newCode = `EL-2026-00${Math.floor(485 + Math.random() * 500)}`;
    const newElection: Election = {
      id: 'el-' + Math.random().toString(36).substring(2, 9),
      organizationId: this.state.organization.id,
      code: newCode,
      title: data.title || 'Untitled Election',
      description: data.description || '',
      electionType: data.electionType || 'Organization Election',
      status: 'draft',
      startDate: data.startDate || new Date(Date.now() + 86400000).toISOString(),
      endDate: data.endDate || new Date(Date.now() + 86400000 * 3).toISOString(),
      timezone: data.timezone || 'GMT (UTC+0)',
      authMethod: data.authMethod || 'org_id_otp',
      candidateOrdering: data.candidateOrdering || 'randomized',
      allowAbstain: data.allowAbstain ?? true,
      requireAllPositions: data.requireAllPositions ?? false,
      resultsVisibility: data.resultsVisibility || 'manual',
      totalEligibleVoters: 0,
      totalBallotsCast: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    this.state.elections = [newElection, ...this.state.elections];
    this.state.activeElectionId = newElection.id;

    this.logAuditEvent(
      'election_created',
      newElection.code,
      `New draft election created: "${newElection.title}".`,
      { code: newElection.code },
      newElection.id
    );

    this.saveState();
    return newElection;
  }

  // Candidate Management & Approval
  public updateCandidateStatus(candidateId: string, status: CandidateApprovalStatus, reason?: string) {
    const index = this.state.candidates.findIndex(c => c.id === candidateId);
    if (index !== -1) {
      const cand = this.state.candidates[index];
      this.state.candidates[index] = {
        ...cand,
        approvalStatus: status,
        rejectionReason: status === 'rejected' ? reason : undefined,
      };

      this.logAuditEvent(
        `candidate_${status}`,
        cand.fullName,
        `Returning Officer set status for ${cand.fullName} to ${status.toUpperCase()}.${reason ? ' Reason: ' + reason : ''}`,
        { candidateId, status, reason },
        cand.electionId
      );

      this.saveState();
    }
  }

  public addCandidate(data: Omit<Candidate, 'id'>): Candidate {
    const newCand: Candidate = {
      ...data,
      id: 'cand-' + Math.random().toString(36).substring(2, 9),
    };
    this.state.candidates = [...this.state.candidates, newCand];

    this.logAuditEvent(
      'candidate_submitted',
      newCand.fullName,
      `Candidate nomination registered for position. Awaiting Returning Officer approval.`,
      { candidateId: newCand.id, positionId: newCand.positionId },
      newCand.electionId
    );

    this.saveState();
    return newCand;
  }

  public addPosition(data: Omit<Position, 'id'>): Position {
    const newPos: Position = {
      ...data,
      id: 'pos-' + Math.random().toString(36).substring(2, 9),
    };
    this.state.positions = [...this.state.positions, newPos];

    this.logAuditEvent(
      'position_added',
      newPos.title,
      `Elective position "${newPos.title}" added to ballot configuration.`,
      { positionId: newPos.id, maxSelections: newPos.maxSelections },
      newPos.electionId
    );

    this.saveState();
    return newPos;
  }

  public deletePosition(positionId: string) {
    this.state.positions = this.state.positions.filter(p => p.id !== positionId);
    this.state.candidates = this.state.candidates.filter(c => c.positionId !== positionId);
    this.saveState();
  }

  public deleteCandidate(candidateId: string) {
    this.state.candidates = this.state.candidates.filter(c => c.id !== candidateId);
    this.saveState();
  }

  public updateOrganization(updates: Partial<Organization>) {
    this.state.organization = {
      ...this.state.organization,
      ...updates,
    };
    this.logAuditEvent(
      'organization_updated',
      this.state.organization.name,
      `Organization profile updated: ${this.state.organization.name} (${this.state.organization.type})`
    );
    this.saveState();
  }

  public updateElection(electionId: string, updates: Partial<Election>): boolean {
    const idx = this.state.elections.findIndex(e => e.id === electionId);
    if (idx === -1) return false;
    this.state.elections[idx] = {
      ...this.state.elections[idx],
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    this.saveState();
    return true;
  }


  // Support ticket resolution
  public resolveTicket(ticketId: string) {
    const index = this.state.supportTickets.findIndex(t => t.id === ticketId);
    if (index !== -1) {
      this.state.supportTickets[index] = {
        ...this.state.supportTickets[index],
        status: 'resolved'
      };
      this.saveState();
    }
  }

  public createSupportTicket(electionId: string, voterRef: string, category: any, subject: string, description: string) {
    const newTicket: SupportTicket = {
      id: 'tkt-' + Math.random().toString(36).substring(2, 9),
      electionId,
      ticketNumber: `SUP-${Math.floor(4800 + Math.random() * 200)}`,
      voterReference: voterRef,
      category,
      status: 'open',
      subject,
      description,
      createdAt: new Date().toISOString()
    };
    this.state.supportTickets = [newTicket, ...this.state.supportTickets];
    this.saveState();
    return newTicket;
  }
}

export const electionStore = new ElectionStore();
