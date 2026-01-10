import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from 'react';
import Joyride, { CallBackProps, Step, STATUS, EVENTS } from 'react-joyride';
import { useAuth } from './AuthContext';
import { useTheme } from './ThemeContext';

interface TutorialContextType {
  startTutorial: (
    steps: Step[],
    page: string,
    isFinalTutorial?: boolean
  ) => void;
  skipTutorial: () => void;
  isTutorialActive: boolean;
}

const TutorialContext = createContext<TutorialContextType | undefined>(
  undefined
);

export function TutorialProvider({ children }: { children: ReactNode }) {
  const { user, completeTutorial } = useAuth();
  const { theme } = useTheme();
  const [run, setRun] = useState(false);
  const [steps, setSteps] = useState<Step[]>([]);
  const [currentPage, setCurrentPage] = useState('');
  const [isFinalTutorial, setIsFinalTutorial] = useState(false);
  const [shownPages, setShownPages] = useState<Set<string>>(new Set());

  const startTutorial = (
    tutorialSteps: Step[],
    page: string,
    isFinal = false
  ) => {
    // Only start if user hasn't completed tutorial and hasn't seen this page's tutorial yet
    if (user && !user.hasCompletedTutorial && !shownPages.has(page)) {
      setSteps(tutorialSteps);
      setCurrentPage(page);
      setIsFinalTutorial(isFinal);
      setShownPages((prev) => new Set(prev).add(page));
      setRun(true);
    }
  };

  const skipTutorial = async () => {
    setRun(false);
    try {
      await completeTutorial();
    } catch (error) {
      console.error('Failed to mark tutorial as complete:', error);
    }
  };

  const handleJoyrideCallback = async (data: CallBackProps) => {
    const { status, type } = data;
    const finishedStatuses: string[] = [STATUS.FINISHED, STATUS.SKIPPED];

    if (finishedStatuses.includes(status)) {
      setRun(false);

      // Only mark tutorial as completed if this is the final tutorial OR if user skips
      if (status === STATUS.SKIPPED || isFinalTutorial) {
        try {
          await completeTutorial();
        } catch (error) {
          console.error('Failed to mark tutorial as complete:', error);
        }
      }
    }
  };

  const value: TutorialContextType = {
    startTutorial,
    skipTutorial,
    isTutorialActive: run,
  };

  return (
    <TutorialContext.Provider value={value}>
      {children}
      <Joyride
        steps={steps}
        run={run}
        continuous
        showProgress
        showSkipButton
        callback={handleJoyrideCallback}
        styles={{
          options: {
            primaryColor: theme.colors.primary,
            textColor: theme.colors.text,
            backgroundColor: theme.colors.backgroundSecondary,
            arrowColor: theme.colors.backgroundSecondary,
            overlayColor: 'rgba(0, 0, 0, 0.5)',
            zIndex: 10000,
          },
          tooltip: {
            fontSize: 16,
            borderRadius: 8,
          },
          buttonNext: {
            backgroundColor: theme.colors.primary,
            color: theme.colors.background,
            borderRadius: 6,
            padding: '8px 16px',
          },
          buttonBack: {
            color: theme.colors.text,
            marginRight: 10,
          },
          buttonSkip: {
            color: theme.colors.textSecondary,
          },
        }}
        locale={{
          back: 'Back',
          close: 'Close',
          last: 'Finish',
          next: 'Next',
          skip: 'Skip Tutorial',
        }}
      />
    </TutorialContext.Provider>
  );
}

export function useTutorial() {
  const context = useContext(TutorialContext);
  if (context === undefined) {
    throw new Error('useTutorial must be used within a TutorialProvider');
  }
  return context;
}
