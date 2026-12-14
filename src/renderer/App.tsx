import React, { useEffect, useMemo, useRef } from 'react';
import { soundEngine } from './audio';
import { UseAppStateOptions, useAppState } from './hooks/useAppState';
import { GameScreen } from './screens/GameScreen';
import { GuideScreen } from './screens/GuideScreen';
import { MenuScreen } from './screens/MenuScreen';
import { PostScreen } from './screens/PostScreen';
import { PreScreen } from './screens/PreScreen';
import { RecordsScreen } from './screens/RecordsScreen';
import { ResultsScreen } from './screens/ResultsScreen';
import { SettingsScreen } from './screens/SettingsScreen';
import { SplashScreen } from './screens/SplashScreen';
import { UserSelectScreen } from './screens/UserSelectScreen';

export interface AppProps {
  stateOptions?: UseAppStateOptions;
}

export function App({ stateOptions }: AppProps): React.ReactElement {
  const state = useAppState(stateOptions);
  const shellRef = useRef<HTMLDivElement | null>(null);

  const gamesCountByUser = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const user of state.usersData.users) {
      if (typeof user.gamesCount === 'number') {
        counts[user.id] = user.gamesCount;
      }
    }
    return counts;
  }, [state.usersData.users]);

  useEffect(() => {
    soundEngine.setConfig({
      enabled: state.settings.audioEnabled,
      volume: state.settings.audioVolume,
    });
  }, [state.settings.audioEnabled, state.settings.audioVolume]);

  useEffect(() => {
    if (state.screen === 'SPLASH') {
      return;
    }
    const main = shellRef.current?.querySelector('main');
    if (!main) {
      return;
    }
    const heading = main.querySelector<HTMLElement>('h1');
    const target = heading ?? main;
    if (!target.hasAttribute('tabindex')) {
      target.setAttribute('tabindex', '-1');
    }
    target.focus();
  }, [state.screen]);

  const renderScreen = () => {
    switch (state.screen) {
      case 'SPLASH':
        return <SplashScreen />;
      case 'USER_SELECT':
        return (
          <UserSelectScreen
            users={state.usersData.users}
            gamesCountByUser={gamesCountByUser}
            serverError={state.errorMessage}
            onClearError={state.clearError}
            onSelectProfile={state.selectProfile}
            onCreateOrEnterProfile={state.createOrEnterProfile}
            onDeleteProfile={state.deleteProfile}
          />
        );
      case 'MENU':
        return (
          <MenuScreen
            activeUser={state.activeUser}
            resumeState={state.resumeState}
            onChangeUser={() => state.navigateTo('USER_SELECT')}
            onContinue={state.continueFromMenu}
            onStart={state.startFromMenu}
            onDiscardAndStartNew={state.discardAndStartNew}
            onOpenRecords={() => state.navigateTo('RECORDS')}
            onOpenSettings={() => state.navigateTo('SETTINGS')}
            onOpenGuide={() => state.openGuide('MENU')}
          />
        );
      case 'GUIDE':
        return (
          <GuideScreen
            origin={state.guideOrigin}
            onBack={state.backFromGuide}
            onFinish={state.finishGuide}
          />
        );
      case 'SETTINGS':
        return (
          <SettingsScreen
            settings={state.settings}
            onBack={() => state.navigateTo('MENU')}
            onUpdateSettings={state.updateSettings}
            onOpenGuide={() => state.openGuide('SETTINGS')}
          />
        );
      case 'RECORDS':
        return (
          <RecordsScreen
            games={state.games}
            onBack={() => state.navigateTo('MENU')}
          />
        );
      case 'PRE':
        return (
          <PreScreen
            onBack={() => state.navigateTo('MENU')}
            onSubmit={state.submitPre}
          />
        );
      case 'GAME':
        return (
          <GameScreen
            game={state.currentGame ?? state.resumeState?.game ?? null}
            audioEnabled={state.settings.audioEnabled}
            reduceMotion={state.settings.reduceMotion}
            onToggleAudio={() => {
              const nextEnabled = !state.settings.audioEnabled;
              soundEngine.setConfig({
                enabled: nextEnabled,
                volume: state.settings.audioVolume,
              });
              if (nextEnabled) {
                soundEngine.play('click');
              }
              void state.updateSettings({ audioEnabled: nextEnabled });
            }}
            onPauseToMenu={() => state.navigateTo('MENU')}
            onCheckpoint={state.saveGameCheckpoint}
            onComplete={state.completeGameSession}
          />
        );
      case 'POST':
        return (
          <PostScreen
            game={state.currentGame ?? state.resumeState?.game ?? null}
            onBack={() => state.navigateTo('MENU')}
            onSubmit={state.submitPost}
          />
        );
      case 'RESULTS':
        return (
          <ResultsScreen
            game={state.currentGame}
            onBackToMenu={() => state.navigateTo('MENU')}
            onPlayAgain={state.playAgain}
          />
        );
    }
  };

  return (
    <div ref={shellRef} className="app-shell">
      {state.errorMessage && state.screen !== 'USER_SELECT' && (
        <div className="error-banner" role="alert">
          <span>{state.errorMessage}</span>
          <button
            type="button"
            className="btn btn-beige"
            onClick={state.clearError}
            aria-label="Cerrar aviso de error"
          >
            Cerrar
          </button>
        </div>
      )}
      {renderScreen()}
    </div>
  );
}
