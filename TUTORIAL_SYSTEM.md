# Tutorial System Documentation

## Overview

The DraftDrop tutorial system provides a guided walkthrough for first-time users, explaining how to:

1. Create a new project
2. Play the Falling Words game
3. Use scenes and the inbox for writing

## Implementation

### Technologies Used

- **react-joyride**: A React library for creating guided tours with tooltips and walkthroughs
- Integrates with the existing theme system for consistent styling
- Automatically tracks whether a user has completed the tutorial

### Components

#### 1. TutorialContext (`client/src/contexts/TutorialContext.tsx`)

A React context that manages the tutorial state across the application:

**Features:**

- Provides `startTutorial()` method to initiate a tutorial on any page
- Provides `skipTutorial()` method to skip and mark as completed
- Integrates with Joyride component for rendering the tutorial UI
- Styled using the active theme's colors
- Automatically marks tutorial as completed when user finishes

**Usage:**

```tsx
import { useTutorial } from '../contexts/TutorialContext';

const { startTutorial } = useTutorial();

// Define tutorial steps
const steps = [
  {
    target: '.my-element',
    content: (
      <div>
        <h3>Title</h3>
        <p>Description</p>
      </div>
    ),
  },
];

// Start the tutorial
startTutorial(steps, 'page-name');
```

#### 2. User Model Updates (`server/src/models/User.ts`)

Added `hasCompletedTutorial` field to track tutorial completion:

```typescript
hasCompletedTutorial: { type: Boolean, default: false }
```

#### 3. Auth API Updates (`server/src/routes/authRoutes.ts`)

Added `/auth/complete-tutorial` endpoint to mark tutorial as completed:

- **Method:** POST
- **Authentication:** Required
- **Response:** Updated user object with `hasCompletedTutorial: true`

Updated existing endpoints to include `hasCompletedTutorial`:

- `/auth/register`
- `/auth/login`
- `/auth/me`

#### 4. AuthContext Updates (`client/src/contexts/AuthContext.tsx`)

Added:

- `hasCompletedTutorial` field to User interface
- `completeTutorial()` method to call the API endpoint

### Tutorial Flows

#### ProjectPickerPage Tutorial

**Triggers:** When a new user (hasn't completed tutorial) has no projects

**Steps:**

1. Welcome message introducing DraftDrop
2. Highlights the "New Project" button and explains project creation

#### PlayPage Tutorial

**Triggers:** When a first-time user navigates to the play page for the first time

**Steps:**

1. Introduction to the Falling Words game
2. Explanation of how to play
3. Points to the "Write" button for the next step

#### WritePage Tutorial

**Triggers:** When a first-time user navigates to the write page with at least one scene

**Steps:**

1. Welcome to the writing space
2. Explanation of scenes and scene list
3. Introduction to the Inbox
4. Explanation of the editor
5. Final completion message

### Tutorial Behavior

- **Automatic Start:** Tutorial automatically starts for first-time users on appropriate pages
- **Progressive:** Tutorial flows through the app naturally (ProjectPicker → Play → Write)
- **Skippable:** Users can skip the tutorial at any time
- **One-Time:** Tutorial only shows once; after completion, it never appears again
- **Theme-Aware:** Tutorial styling matches the user's selected theme

### Data Tour Attributes

Throughout the app, key UI elements are tagged with `data-tour` attributes for tutorial targeting:

**ProjectPickerPage:**

- `data-tour="new-project"` - New Project button

**PlayPage:**

- `data-tour="write-button"` - Write button

**WritePage:**

- `data-tour="inbox-button"` - Inbox button
- `class="scene-list"` - Scene list sidebar
- `class="editor-container"` - Editor section

## Testing the Tutorial

To test the tutorial:

1. Create a new user account
2. Log in
3. The tutorial should automatically start on the ProjectPickerPage
4. Follow through to create a project
5. Navigate to Play page - tutorial continues
6. Navigate to Write page - tutorial concludes

## Customization

### Adding New Tutorial Steps

To add tutorial steps to a new page:

```tsx
import { useTutorial } from '../contexts/TutorialContext';
import { Step } from 'react-joyride';

const MyPage = () => {
  const { user } = useAuth();
  const { startTutorial } = useTutorial();

  const tutorialSteps: Step[] = [
    {
      target: '.my-element',
      content: (
        <div>
          <h3>Step Title</h3>
          <p>Step description</p>
        </div>
      ),
      placement: 'bottom', // or 'top', 'left', 'right', 'center'
    },
  ];

  useEffect(() => {
    if (!loading && user && !user.hasCompletedTutorial) {
      setTimeout(() => {
        startTutorial(tutorialSteps, 'my-page');
      }, 500);
    }
  }, [loading, user]);

  return (
    <div>
      <div className="my-element" data-tour="my-element">
        Content here
      </div>
    </div>
  );
};
```

### Styling

Tutorial styling is controlled in `TutorialContext.tsx` and uses theme colors:

- Primary color for buttons
- Background/surface colors for tooltips
- Text colors for readability

## Dependencies

New package added to `client/package.json`:

- `react-joyride@^2.9.3`
- `@types/react-joyride` (dev dependency)
