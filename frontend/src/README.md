# Frontend Component Structure

This document describes the organization and structure of the React components in the Cohere Chat App.

## Directory Structure

```
src/
├── components/          # Reusable UI components
│   ├── Sidebar.tsx     # Left sidebar with navigation buttons
│   ├── Header.tsx      # Top header with title and controls
│   ├── WelcomeScreen.tsx # Welcome screen when no messages
│   ├── Message.tsx     # Individual chat message component
│   ├── TypingIndicator.tsx # AI typing indicator
│   ├── ChatInput.tsx   # Message input area
│   └── index.ts        # Component exports
├── containers/         # Container components with business logic
│   ├── ChatContainer.tsx # Main container managing all chat state
│   ├── ChatArea.tsx    # Chat area container
│   └── index.ts        # Container exports
├── types/              # TypeScript type definitions
│   └── chat.ts         # Chat-related types
├── lib/                # Utility libraries
│   └── api.ts          # API client functions
├── design-system/      # Design system components
└── App.tsx            # Main app entry point
```

## Component Hierarchy

```
App
└── ChatContainer (manages all state and logic)
    ├── Sidebar (navigation buttons)
    ├── Header (title, Wikipedia toggle, header buttons)
    └── ChatArea (chat messages and input)
        ├── WelcomeScreen (when no messages)
        ├── Message (individual messages)
        ├── TypingIndicator (when AI is typing)
        └── ChatInput (message input)
```

## Component Responsibilities

### Components (`src/components/`)

- **Sidebar**: Renders the left sidebar with navigation buttons and tooltips
- **Header**: Renders the top header with app title, Wikipedia toggle, and header buttons
- **WelcomeScreen**: Displays welcome message and suggestion buttons when no messages exist
- **Message**: Renders individual chat messages with copy/retry functionality
- **TypingIndicator**: Shows animated typing indicator when AI is responding
- **ChatInput**: Handles message input with character count and keyboard shortcuts

### Containers (`src/containers/`)

- **ChatContainer**: Main container that manages all application state, API calls, and coordinates between components
- **ChatArea**: Container that manages the chat messages display and input area

### Types (`src/types/`)

- **chat.ts**: Defines the `Message` type used throughout the application

## Key Features

### State Management

- All state is managed in `ChatContainer`
- Props are passed down to child components
- Event handlers are defined in containers and passed to components

### Tooltip System

- Uses the design system `Tooltip` component
- Tooltip state is managed centrally in `ChatContainer`
- Each component receives `tooltipStates`, `showTooltip`, and `hideTooltip` props

### Error Handling

- Auto-retry mechanism for network errors
- Error messages displayed in chat
- Retry functionality for failed messages

### Keyboard Shortcuts

- Cmd/Ctrl + Enter to send message
- Escape to clear input
- Enter to send, Shift+Enter for new line

### Accessibility

- Proper ARIA roles and labels
- Keyboard navigation support
- Screen reader friendly

## Usage

```typescript
// Import components
import { Sidebar, Header, Message } from "./components";
import { ChatContainer } from "./containers";

// Use in your app
function App() {
  return <ChatContainer />;
}
```

## Benefits of This Structure

1. **Separation of Concerns**: Components handle UI, containers handle logic
2. **Reusability**: Components can be easily reused and tested
3. **Maintainability**: Clear structure makes code easier to understand and modify
4. **Scalability**: Easy to add new components or modify existing ones
5. **Type Safety**: Shared types ensure consistency across components
