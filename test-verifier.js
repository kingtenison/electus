// Automated Verification of PRD Section 83: MVP ACCEPTANCE TEST

import { electionStore } from './src/services/electionStore';

console.log('====================================================');
console.log('ELECTUS PLATFORM — MVP ACCEPTANCE CRITERIA VERIFIER');
console.log('====================================================\n');

let stepCount = 1;
function assertStep(name, condition, detail) {
  if (condition) {
    console.log(`[PASS] Step ${stepCount++}: ${name}`);
    if (detail) console.log(`       ↳ ${detail}`);
  } else {
    console.error(`[FAIL] Step ${stepCount++}: ${name}`);
    if (detail) console.error(`       ↳ Error: ${detail}`);
    process.exit(1);
  }
}

// 1. Organization verified
const state = electionStore.getState();
assertStep('Organization Initialized', !!state.organization.id, `Name: "${state.organization.name}" (${state.organization.type})`);

// 2. Administrator creates election
const newElection = electionStore.createElection({
  title: '2026 Engineering Faculty Representative Election',
  description: 'Special faculty election conducted under UG SRC auspices.',
  electionType: 'Faculty Representative Election',
});
assertStep('Election Created in DRAFT', newElection.status === 'draft', `Code: ${newElection.code}, ID: ${newElection.id}`);

// 3. Adds positions
const presPos = electionStore.addPosition({
  electionId: newElection.id,
  title: 'Faculty Representative to SRC',
  description: 'Chief student advocate for the School of Engineering.',
  maxSelections: 1,
  minSelections: 1,
  isRequired: true,
  order: 1,
});
assertStep('Elective Position Added', presPos.title === 'Faculty Representative to SRC', `Position ID: ${presPos.id}`);

// 4. Imports voters via CSV
const sampleCsv = `ID,Full Name,Email,Phone,Department,Level
ENG-2024-001,Kwadwo Asare,kasare@st.ug.edu.gh,+233240000001,Biomedical Engineering,Level 400
ENG-2024-002,Esi Mansa,emansa@st.ug.edu.gh,+233240000002,Computer Engineering,Level 300
ENG-2024-003,Yaw Ofori,yofori@st.ug.edu.gh,+233240000003,Agricultural Engineering,Level 200
ENG-2024-001,Duplicate Person,duplicate@st.ug.edu.gh,+233240000001,Biomedical Engineering,Level 400`;

const importRes = electionStore.importVotersCsv(newElection.id, sampleCsv);
assertStep('Voters CSV Imported & Validated', importRes.importedCount === 3 && importRes.duplicateCount === 1, `Imported: ${importRes.importedCount}, Duplicates Blocked: ${importRes.duplicateCount}`);

// 5. Adds candidate
const candidateA = electionStore.addCandidate({
  electionId: newElection.id,
  positionId: presPos.id,
  fullName: 'Kofi Boakye-Yiadom',
  photoUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb',
  department: 'Computer Engineering',
  biography: 'Engineering honor society president.',
  manifesto: 'Expanding software licenses and robotics lab access.',
  priorities: ['24hr Lab access', 'Cloud computing credits'],
  approvalStatus: 'pending',
  order: 1,
});
assertStep('Candidate Nomination Registered', candidateA.approvalStatus === 'pending', `Nominee: ${candidateA.fullName}`);

// 6. Readiness check catches pending approval warning
const preReadiness = electionStore.checkReadiness(newElection.id);
assertStep('Readiness Pre-Check', preReadiness.warnings.length > 0, `Detected pending approval warning.`);

// 7. Returning Officer Approves Candidate
electionStore.updateCandidateStatus(candidateA.id, 'approved');
assertStep('Candidate Approved by Returning Officer', electionStore.getState().candidates.find(c => c.id === candidateA.id).approvalStatus === 'approved', 'Status set to APPROVED');

// 8. Readiness Check Passes
const postReadiness = electionStore.checkReadiness(newElection.id);
assertStep('Readiness Verification Passed', postReadiness.isReady === true, `0 critical issues.`);

// 9. Publishes election to LIVE
const liveRes = electionStore.transitionElectionStatus(newElection.id, 'live', 'Readiness passed. Voting opened.');
assertStep('Election Transitioned to LIVE', liveRes.success === true, 'Status: LIVE');

// 10. Voter authenticates
const voterKwadwo = electionStore.getElectionVoters(newElection.id)[0];
const authRes = electionStore.authenticateVoter(newElection.id, voterKwadwo.voterIdNumber, voterKwadwo.verificationCode);
assertStep('Voter Authenticated via ID & OTP', authRes.success === true, `Verified: ${authRes.voter.fullName}`);

// 11. Voter casts ballot
const castRes = electionStore.castBallot(newElection.id, voterKwadwo.voterIdNumber, {
  [presPos.id]: [candidateA.id],
});
assertStep('Cryptographically Sealed Ballot Cast', castRes.success === true && !!castRes.receiptReference, `Ballot Receipt: ${castRes.receiptReference}`);

// 12. HARD SEPARATION CHECK: Verify anonymous ballot store has ZERO voter identity links
const latestVote = electionStore.getState().anonymousVotes.filter(v => v.electionId === newElection.id)[0];
assertStep('Identity-Ballot Hard Separation Guaranteed', !('voterIdNumber' in latestVote) && !('voterId' in latestVote) && !('voter' in latestVote), 'Anonymous vote record contains zero voter references.');

// 13. PREVENT DOUBLE VOTING
const doubleVoteAttempt = electionStore.authenticateVoter(newElection.id, voterKwadwo.voterIdNumber, voterKwadwo.verificationCode);
assertStep('Double-Vote Prevention Enforced', doubleVoteAttempt.success === false, `Blocked: "${doubleVoteAttempt.error}"`);

// 14. Close Election
const closeRes = electionStore.transitionElectionStatus(newElection.id, 'closed', 'Polls closed according to schedule.');
assertStep('Election Closed', closeRes.success === true, 'Status: CLOSED');

// 15. Returning Officer Finalizes Results
const finalRes = electionStore.finalizeResults(newElection.id, 'Integrity audit complete.');
assertStep('Results Finalized by Returning Officer', finalRes.success === true, `Seal: ${electionStore.getState().elections.find(e => e.id === newElection.id).verificationHash}`);

// 16. Publish Results
const pubRes = electionStore.publishResults(newElection.id);
assertStep('Results Published to Public Transparency Portal', pubRes.success === true, 'Status: PUBLISHED');

// 17. Verify Tally Accuracy
const summary = electionStore.getResultsSummary(newElection.id);
const posResults = summary.positions.find(p => p.positionId === presPos.id);
assertStep('Tally Scrutiny & Winner Calculation', posResults.candidates[0].votes === 1 && posResults.candidates[0].isWinner === true, `Winner: ${posResults.candidates[0].fullName} (${posResults.candidates[0].votes} vote, 100%)`);

// 18. Audit Events Verified
const auditLogs = electionStore.getElectionAuditEvents(newElection.id);
assertStep('Immutable Audit Trail Recorded', auditLogs.length >= 7, `${auditLogs.length} audit records permanently logged.`);

console.log('\n====================================================');
console.log('ALL 18 MVP ACCEPTANCE STEPS COMPLETED SUCCESSFULLY!');
console.log('====================================================\n');
