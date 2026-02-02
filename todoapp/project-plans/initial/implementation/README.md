# Todo Chat App - Implementation Plan

This document provides an overview of the phased implementation plan for the Todo Chat App.

## Quick Reference

- **Project Overview:** `todoapp/project-plans/initial/overview.md`
- **Visual Mockups:** `todoapp/project-plans/mockups/` (open `index.html` in browser)
- **LLM Credentials:**
  - Profile: `~/.llxprt/profiles/syntheticglm47.json`
  - API Key: `~/.llxprt/keys/.synthetic_key`
- **Data Storage:** `~/.todoapp/lists/`

## Project Structure

```
todoapp/
├── project-plans/
│   ├── initial/
│   │   ├── overview.md              # Project requirements and design
│   │   └── implementation/          # This directory
│   │       ├── README.md            # This file
│   │       ├── phase-1-foundation.md
│   │       ├── phase-2-ui-components.md
│   │       ├── phase-3-todo-management.md
│   │       ├── phase-4-llm-integration.md
│   │       ├── phase-5-file-operations.md
│   │       └── phase-6-polish.md
│   └── mockups/                     # HTML mockups for visual reference
├── src/
│   ├── client/
│   │   ├── components/              # React components
│   │   │   ├── shared/              # Button, Input, Toast, etc.
│   │   │   ├── layout/              # AppLayout, Header
│   │   │   ├── chat/                # ChatPanel, Messages, etc.
│   │   │   └── todo/                # TodoPanel, TodoItem, etc.
│   │   ├── hooks/                   # Custom React hooks
│   │   ├── state/                   # Context, reducer
│   │   ├── styles/                  # Global CSS, variables
│   │   ├── App.tsx                  # Main app component
│   │   └── index.tsx                # Entry point
│   ├── server/
│   │   ├── index.ts                 # Bun server entry
│   │   ├── api.ts                   # API route handlers
│   │   ├── config.ts                # LLM config loader
│   │   ├── storage.ts               # File system operations
│   │   ├── static.ts                # Static file serving
│   │   └── llm/
│   │       ├── client.ts            # LLM API client
│   │       ├── tools.ts             # Tool definitions
│   │       ├── executor.ts          # Tool execution
│   │       └── systemPrompt.ts      # System prompt generation
│   ├── types/                       # TypeScript type definitions
│   └── utils/                       # Utility functions
├── public/
│   └── index.html                   # HTML entry point
├── package.json
└── tsconfig.json
```

## Phases Overview

| Phase | Name | Description | Est. Effort |
|-------|------|-------------|-------------|
| 1 | Foundation | Project setup, types, basic structure | Small |
| 2 | UI Components | React components matching mockups | Medium |
| 3 | Todo Management | State management, drag-drop, CRUD | Medium |
| 4 | LLM Integration | OpenAI-compatible chat with tool calling | Large |
| 5 | File Operations | Save/load lists, persistence | Medium |
| 6 | Polish | Error handling, edge cases, UX refinements | Medium |

## Phase Dependencies

```
Phase 1 (Foundation)
    │
    ▼
Phase 2 (UI Components)
    │
    ▼
Phase 3 (Todo Management)
    │
    ▼
Phase 4 (LLM Integration)
    │
    ▼
Phase 5 (File Operations)
    │
    ▼
Phase 6 (Polish)
```

## Technology Stack

- **Runtime:** Bun 1.0+ (fast, TypeScript-native)
- **Language:** TypeScript (strict mode)
- **Frontend:** React 18+
- **Styling:** CSS Modules with CSS Variables (dark mode only)
- **State Management:** React Context + useReducer
- **Drag-and-Drop:** @dnd-kit/core (modern, accessible)
- **LLM Client:** Native fetch with OpenAI-compatible API
- **File I/O:** Bun's native fs via backend endpoints

## Key Design Decisions

1. **Full-Stack Bun:** Single runtime for both frontend serving and backend API
2. **Backend Required:** File operations need server (browser can't write to ~/.todoapp)
3. **State Architecture:** Single source of truth in React context, auto-synced to files
4. **LLM Tool Calling:** OpenAI function calling format for structured todo operations
5. **No External State Libraries:** Built-in React primitives only
6. **Dark Mode Only:** No theme switching, single dark theme

## Subagent Execution Instructions

### Before Starting a Phase

1. **Read the phase document completely** - understand all deliverables
2. **Read the overview** - `todoapp/project-plans/initial/overview.md`
3. **Check mockups** - `todoapp/project-plans/mockups/` for visual reference
4. **Verify prerequisites** - ensure previous phase is complete

### During Implementation

1. **Use exact file paths** specified in the phase document
2. **Follow existing conventions** - match style of existing code
3. **Dark mode colors** from CSS variables (see phase-2)
4. **No hardcoded API keys** - read from file system only

### After Completing a Phase

1. **Run verification steps** listed in the phase document
2. **Check all acceptance criteria** before marking complete
3. **Fix any TypeScript errors** (`bun run tsc --noEmit`)
4. **Test in browser** where applicable

### Critical Rules

- **NEVER hardcode or display the API key**
- **NEVER add dependencies** not specified in the phase
- **ALWAYS use absolute paths** starting with the workspace root
- **ALWAYS match mockup colors** exactly (use CSS variables)
- **ALWAYS include aria-labels** on interactive elements

## Running the Project

```bash
# Install dependencies
cd todoapp
bun install

# Start development server
bun run dev

# Type check
bun run tsc --noEmit

# Build for production
bun run build
```

## File Naming Conventions

- Components: `PascalCase.tsx` with `PascalCase.module.css`
- Hooks: `useCamelCase.ts`
- Utils: `camelCase.ts`
- Types: `camelCase.ts` with `PascalCase` interfaces

## Support Files

Each phase document includes:
- Objective and deliverables
- Complete code snippets for each file
- Acceptance criteria checklist
- Verification commands
- Notes specific to subagent execution
