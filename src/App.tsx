import { useState, useEffect } from 'react';
import { electionStore, ElectusState } from './services/electionStore';
import { Header, ActiveView } from './components/Header';
import { Footer } from './components/Footer';
import { PublicWebsiteView } from './views/PublicWebsiteView';
import { OrganizationConsoleView } from './views/OrganizationConsoleView';
import { ElectionManagerView } from './views/ElectionManagerView';
import { VoterPortalView } from './views/VoterPortalView';
import { PublicResultsView } from './views/PublicResultsView';
import { UserRole } from './types/election';

export function App() {
  const [state, setState] = useState<ElectusState>(electionStore.getState());
  const [currentView, setCurrentView] = useState<ActiveView>('public_web');
  const [wizardLaunchToken, setWizardLaunchToken] = useState(0);

  useEffect(() => {
    const unsubscribe = electionStore.subscribe(() => {
      setState(electionStore.getState());
    });
    return () => unsubscribe();
  }, []);

  const activeElection = state.elections.find(e => e.id === state.activeElectionId) || state.elections[0];

  const handleRoleChange = (role: UserRole) => {
    electionStore.setRole(role);
    if (role === 'voter') {
      const liveElection = state.elections.find(e => e.status === 'live');
      if (liveElection && activeElection.status !== 'live') {
        electionStore.setActiveElection(liveElection.id);
      }
      setCurrentView('voter_portal');
    } else if (role === 'auditor') {
      setCurrentView('public_results');
    } else if (role === 'returning_officer') {
      setCurrentView('election_manager');
    } else if (role === 'admin' || role === 'owner') {
      setCurrentView('org_console');
    } else if (role === 'support_agent') {
      setCurrentView('election_manager');
    }
  };

  const handleNavigate = (view: ActiveView) => {
    setCurrentView(view);
    if (view === 'voter_portal') {
      electionStore.setRole('voter');
      const liveElection = state.elections.find(e => e.status === 'live');
      if (liveElection && activeElection.status !== 'live') {
        electionStore.setActiveElection(liveElection.id);
      }
    } else if (view === 'public_results') {
      electionStore.setRole('auditor');
    } else if (view === 'org_console') {
      if (state.currentRole === 'voter' || state.currentRole === 'auditor') {
        electionStore.setRole('admin');
      }
    } else if (view === 'election_manager') {
      if (state.currentRole === 'voter') {
        electionStore.setRole('returning_officer');
      }
    }
  };

  const handleElectionChange = (electionId: string) => {
    electionStore.setActiveElection(electionId);
  };

  const handleResetData = () => {
    if (window.confirm('Reset all election data and voter registers to fresh initial demo state?')) {
      electionStore.resetToDefault();
      setCurrentView('public_web');
    }
  };

  const handleStartElectionWizard = () => {
    // Open the existing configuration wizard at step 1
    electionStore.setRole('returning_officer');
    setWizardLaunchToken(token => token + 1);
    setCurrentView('election_manager');
  };

  return (
    <div className="app-container">
      {/* Universal Header with Navigation & Role Switcher */}
      <Header 
        currentView={currentView}
        onNavigate={handleNavigate}
        state={state}
        onRoleChange={handleRoleChange}
        onElectionChange={handleElectionChange}
        onResetData={handleResetData}
      />

      {/* Main Experience View */}
      <main className="main-content">
        {currentView === 'public_web' && (
          <PublicWebsiteView 
            activeElection={activeElection}
            onNavigateToConsole={() => handleNavigate('org_console')}
            onNavigateToVote={() => handleNavigate('voter_portal')}
            onNavigateToResults={() => handleNavigate('public_results')}
            onStartElectionWizard={handleStartElectionWizard}
          />
        )}

        {currentView === 'org_console' && (
          <OrganizationConsoleView 
            state={state}
            onSelectElection={(id) => {
              electionStore.setActiveElection(id);
              setCurrentView('election_manager');
            }}
            onNavigateToManager={() => setCurrentView('election_manager')}
            onNavigateToVote={(id) => {
              electionStore.setActiveElection(id);
              setCurrentView('voter_portal');
            }}
            onNavigateToResults={(id) => {
              electionStore.setActiveElection(id);
              setCurrentView('public_results');
            }}
            onStartElectionWizard={handleStartElectionWizard}
          />
        )}

        {currentView === 'election_manager' && (
          <ElectionManagerView 
            key={wizardLaunchToken}
            state={state}
            onNavigateToVote={() => setCurrentView('voter_portal')}
            onNavigateToResults={() => setCurrentView('public_results')}
            wizardLaunchToken={wizardLaunchToken}
          />
        )}

        {currentView === 'voter_portal' && (
          <VoterPortalView 
            state={state}
            onNavigateToResults={() => setCurrentView('public_results')}
          />
        )}

        {currentView === 'public_results' && (
          <PublicResultsView 
            state={state}
          />
        )}
      </main>

      {/* Civic Infrastructure Footer */}
      <Footer systemHealth={state.systemHealth} />
    </div>
  );
}

export default App;
