export type OrganizationType = 
  | 'University' 
  | 'Company' 
  | 'Association' 
  | 'Union' 
  | 'Church' 
  | 'NGO' 
  | 'Club' 
  | 'Professional Body' 
  | 'Other';

export interface Organization {
  id: string;
  name: string;
  slug: string;
  type: OrganizationType;
  logoUrl?: string;
  country: string;
  city: string;
  contactEmail: string;
  contactPhone: string;
  verified: boolean;
  createdAt: string;
}

export type UserRole = 
  | 'owner' 
  | 'admin' 
  | 'returning_officer' 
  | 'auditor' 
  | 'candidate' 
  | 'voter' 
  | 'support_agent';

export interface User {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  organizationId: string;
  avatarUrl?: string;
}

export type ElectionStatus = 
  | 'draft' 
  | 'scheduled' 
  | 'live' 
  | 'closed' 
  | 'results_pending' 
  | 'results_finalized' 
  | 'published' 
  | 'archived';

export type AuthMethod = 
  | 'email_otp' 
  | 'phone_otp' 
  | 'org_id_otp' 
  | 'sso';

export type CandidateOrdering = 
  | 'alphabetical' 
  | 'randomized' 
  | 'manual';

export interface Election {
  id: string;
  organizationId: string;
  code: string; // e.g., "EL-2026-00482"
  title: string;
  description: string;
  electionType: string;
  status: ElectionStatus;
  startDate: string; // ISO
  endDate: string; // ISO
  timezone: string;
  authMethod: AuthMethod;
  candidateOrdering: CandidateOrdering;
  allowAbstain: boolean;
  requireAllPositions: boolean;
  resultsVisibility: 'immediate' | 'manual' | 'scheduled';
  logoUrl?: string;
  bannerUrl?: string;
  
  // Stats
  totalEligibleVoters: number;
  totalBallotsCast: number;
  
  // Verification & Publication
  finalizedAt?: string;
  finalizedBy?: string;
  publishedAt?: string;
  verificationHash?: string;
  
  createdAt: string;
  updatedAt: string;
}

export interface Position {
  id: string;
  electionId: string;
  title: string;
  description: string;
  maxSelections: number; // 1 = Single-choice, >1 = Multiple-choice
  minSelections?: number;
  isRequired: boolean;
  order: number;
}

export type CandidateApprovalStatus = 'pending' | 'approved' | 'rejected';

export interface Candidate {
  id: string;
  electionId: string;
  positionId: string;
  fullName: string;
  photoUrl: string;
  department?: string;
  biography: string;
  manifesto: string;
  priorities: string[];
  approvalStatus: CandidateApprovalStatus;
  socialLinks?: {
    twitter?: string;
    linkedin?: string;
    website?: string;
  };
  rejectionReason?: string;
  order: number;
}

export type VoterStatus = 'registered' | 'verified' | 'voted' | 'ineligible';

export interface Voter {
  id: string;
  electionId: string;
  voterIdNumber: string; // Student ID, Staff ID, Membership ID
  fullName: string;
  email: string;
  phone: string;
  department: string;
  level: string; // Level 100, Level 400, Staff, Senior Member
  membershipType: string;
  status: VoterStatus;
  votedAt?: string;
  ballotReceiptReference?: string; // EBX-7F92-XXXX
  verificationCode?: string; // Simulation OTP
}

export interface VoterEligibilityRule {
  id: string;
  electionId: string;
  targetType: 'all' | 'department' | 'level' | 'membership' | 'composite';
  departmentMatch?: string[];
  levelMatch?: string[];
  membershipMatch?: string[];
  description: string;
}

/**
 * CORE PRODUCT PRINCIPLE:
 * HARD separation between Identity ("Who is this voter?")
 * and Ballot ("What did this voter vote for?")
 * 
 * The BallotReceipt proves that voter with hash V participated,
 * yielding receipt EBX-7F92-••••.
 * The selections are tallied anonymously in VoteTally/AnonymousVote records
 * with NO FK link to the voter's identity.
 */
export interface BallotReceipt {
  id: string;
  electionId: string;
  receiptReference: string; // EBX-7F92-XXXX
  voterHash: string; // One-way hash for duplicate prevention
  timestamp: string;
  ipHash?: string;
}

export interface AnonymousVoteRecord {
  id: string;
  electionId: string;
  positionId: string;
  candidateId: string; // or 'abstain'
  castTimestamp: string;
}

export interface BallotSubmission {
  electionId: string;
  voterIdNumber: string;
  verificationCode: string;
  selections: Record<string, string[]>; // positionId -> candidateId[]
}

export interface PositionResult {
  positionId: string;
  positionTitle: string;
  maxSelections: number;
  totalVotesCast: number;
  abstentions: number;
  candidates: {
    candidateId: string;
    fullName: string;
    photoUrl: string;
    department?: string;
    votes: number;
    percentage: number;
    isWinner: boolean;
  }[];
}

export interface ElectionResultsSummary {
  electionId: string;
  electionCode: string;
  electionTitle: string;
  organizationName: string;
  totalEligibleVoters: number;
  totalBallotsSubmitted: number;
  turnoutPercentage: number;
  finalizedAt?: string;
  finalizedBy?: string;
  publishedAt?: string;
  verificationHash: string;
  integrityStatus: 'verified' | 'tampered' | 'unverified';
  positions: PositionResult[];
}

export interface AuditEvent {
  id: string;
  electionId?: string;
  actorId: string;
  actorName: string;
  actorRole: UserRole;
  action: string;
  affectedResource: string;
  details: string;
  timestamp: string;
  metadata?: Record<string, any>;
}

export interface SystemHealthStatus {
  votingService: 'operational' | 'degraded' | 'offline';
  authenticationService: 'operational' | 'degraded' | 'offline';
  databaseService: 'operational' | 'degraded' | 'offline';
  voteRecordingService: 'operational' | 'degraded' | 'offline';
  securityMonitoring: 'normal' | 'alert';
  activeAlertsCount: number;
}

export interface SupportTicket {
  id: string;
  electionId: string;
  ticketNumber: string;
  voterReference: string;
  category: 'login_issues' | 'otp_problem' | 'eligibility' | 'technical_glitch' | 'other';
  status: 'open' | 'in_progress' | 'resolved';
  subject: string;
  description: string;
  createdAt: string;
}
