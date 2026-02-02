# Todo App - Project Overview

## Vision

A conversational todo application where users chat with an LLM to collaboratively plan and organize their tasks. The LLM acts as a planning assistant, helping users think through what they want to accomplish and translating conversations into actionable todo items.

**Initial Prompt:** "Where would you like to go today?"

---

## Core Features

### Chat Interface
- Side-by-side layout: chat on left, todos on right
- Conversational planning assistant (e.g., "I'd like to go to Rome, help me arrange the travel")
- LLM suggests, adds, edits, reorders, and marks todos done/undone
- LLM explains its reasoning when making changes (especially reordering)
- Session-persistent chat history (survives list switches)
- Context truncation at 131k tokens using simple FIFO (drop oldest messages)
- Clear context button for manual reset
- Fail-fast error handling with user notification

### Todo Management
- **Todo Item Structure:**
  - Text/description
  - Due date (optional) - format: `yyyy.mm.dd` or `yyyy.mm.dd:hh:mm`
  - Done/not-done status
  - Numeric order (position in list)

- **User Capabilities:**
  - Inline editing of todo text and due dates
  - Drag-and-drop reordering
  - Mark done/undone (checkbox)
  - Delete todos
  - Create, save, load, delete lists

- **LLM Capabilities:**
  - Add, edit, reorder, delete todos (freely, no confirmation)
  - Mark todos done/undone
  - Create, save, load, delete lists (with user confirmation for file operations)
  - Notified when user makes direct edits

### List Management
- Multiple named lists stored as JSON files
- One active list at a time
- LLM aware of all available lists
- Storage location: `~/.todoapp/lists/`
- Auto-save on every change

### Visual Design
- Dark mode only
- Completed todos: strikethrough, moved to bottom of list
- Visual treatment for overdue items (highlight/color)
- Clean, simple interface

---

## Technical Stack

- **Runtime:** Bun
- **Language:** TypeScript
- **Frontend:** React
- **LLM Integration:** OpenAI-compatible API with function/tool calling
- **Storage:** File-based JSON in `~/.todoapp/lists/`

### LLM Configuration
- URL and model from: `~/.llxprt/profiles/syntheticglm47.json`
- API key from: `~/.llxprt/keys/.synthetic_key` (file contains only the key)
- Key must never be hardcoded or displayed; read from file or environment variable

---

## Data Structures

### Todo Item
```json
{
  "id": "uuid",
  "text": "Book flight to Rome",
  "dueDate": "2025.03.15:14:00",
  "done": false,
  "order": 1
}
```

### Todo List File
```json
{
  "name": "Rome Trip",
  "createdAt": "2025.02.01:10:00",
  "updatedAt": "2025.02.02:14:30",
  "todos": [...]
}
```

---

## LLM Tool Functions

The LLM will have access to these tools via OpenAI function calling:

1. **addTodo** - Add a new todo to the active list
2. **editTodo** - Edit text or due date of an existing todo
3. **deleteTodo** - Remove a todo from the active list
4. **reorderTodos** - Change the order of todos (with explanation)
5. **markTodoDone** - Mark a todo as complete
6. **markTodoUndone** - Mark a todo as incomplete
7. **listLists** - Get all available todo lists
8. **createList** - Create a new list (requires confirmation)
9. **loadList** - Load/switch to a different list (requires confirmation)
10. **deleteList** - Delete a list (requires confirmation)

---

## UI Layout

```
┌─────────────────────────────────────────────────────────────────┐
│  [List: Rome Trip ▼]                        [+ New] [Clear Chat]│
├─────────────────────────────┬───────────────────────────────────┤
│                             │                                   │
│  Chat Panel                 │  Todo Panel                       │
│                             │                                   │
│  ┌─────────────────────┐    │   Book flight        2025.03.10  │
│  │ Where would you     │    │   Reserve hotel      2025.03.12  │
│  │ like to go today?   │    │   Plan itinerary     2025.03.14  │
│  └─────────────────────┘    │  ──────────────────────────────── │
│                             │   Research flights   2025.03.01  │
│  ┌─────────────────────┐    │                                   │
│  │ I want to plan a    │    │                                   │
│  │ trip to Rome...     │    │                                   │
│  └─────────────────────┘    │                                   │
│                             │                                   │
│  ...                        │                                   │
│                             │                                   │
├─────────────────────────────┤                                   │
│  [Type a message...]   [⏎]  │                                   │
└─────────────────────────────┴───────────────────────────────────┘
```

---

## Behavior Notes

1. **Conversational Flow:** The LLM should engage in natural conversation about planning, proactively suggesting todos based on the discussion, not just responding to explicit commands.

2. **Context Awareness:** When the user edits todos directly, the LLM receives notification and can acknowledge/incorporate changes into the conversation.

3. **File Operation Confirmations:** The LLM must ask for confirmation before:
   - Creating a new list
   - Loading/switching to a different list
   - Deleting a list

4. **No Confirmation Needed:** The LLM can freely:
   - Add, edit, delete, reorder todos in the active list
   - Mark todos done/undone

5. **Overdue Visual Treatment:** Todos past their due date should be visually distinct (e.g., red text, warning icon).

6. **Completed Todos:** Shown with strikethrough, automatically moved to the bottom of the list.
