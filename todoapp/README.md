# Todo Chat App

A conversational todo application where you chat with an LLM assistant to plan and organize tasks. The assistant helps you think through what you want to accomplish and translates that into actionable todo items.

## Features

-  **Conversational Planning** - Chat naturally about your goals, the LLM creates todos
- [OK] **Full Todo Management** - Add, edit, delete, reorder, mark complete
-  **Drag-and-Drop** - Reorder todos with drag-and-drop
-  **Persistent Storage** - Lists saved to `~/.todoapp/lists/` as JSON
-  **LLM Tool Calling** - 10 tools for the LLM to manipulate todos
- ⌨ **Keyboard Shortcuts** - Cmd+N (new todo), Cmd+Shift+N (new list), Cmd+/ (focus chat)
-  **Dark Mode** - Easy on the eyes

## Tech Stack

- **Runtime:** Bun
- **Frontend:** React 18 + TypeScript
- **Styling:** CSS Modules
- **Drag-and-Drop:** @dnd-kit
- **LLM:** OpenAI-compatible API

## Setup

### 1. Install Dependencies

```bash
cd todoapp
bun install
```

### 2. Configure LLM

The app reads LLM configuration from:
- **Profile:** `~/.llxprt/profiles/syntheticglm47.json`
- **API Key:** `~/.llxprt/keys/.synthetic_key`

#### Create the profile

Copy the example profile to the expected location:

```bash
mkdir -p ~/.llxprt/profiles ~/.llxprt/keys
cp setup/example-profile.json ~/.llxprt/profiles/syntheticglm47.json
```

Edit the profile to match your LLM provider. The app reads:
- `model` - The model identifier
- `ephemeralSettings.base-url` - The API endpoint (OpenAI-compatible)
- `modelParams.temperature` - Temperature setting

#### Create your API key file

**You need to provide your own API key.** Create the key file:

```bash
echo "your-api-key-here" > ~/.llxprt/keys/.synthetic_key
chmod 600 ~/.llxprt/keys/.synthetic_key
```

Replace `your-api-key-here` with your actual API key from your LLM provider.

> WARNING: **Security Note:** The API key file should contain ONLY the key, no JSON or other formatting. Keep this file secure and never commit it to version control.

### 3. Run the App

```bash
bun run dev
```

Open http://localhost:3000

## Usage

1. **Start chatting** - Tell the assistant what you're planning ("I want to plan a trip to Rome")
2. **Assistant creates todos** - It will suggest and add tasks based on your conversation
3. **Manage directly** - Click todos to edit, drag to reorder, check to complete
4. **Multiple lists** - Use the dropdown to create/switch between lists

## Project Structure

```
todoapp/
├── src/
│   ├── client/           # React frontend
│   │   ├── components/   # UI components
│   │   ├── hooks/        # Custom hooks
│   │   ├── state/        # Context & reducer
│   │   └── styles/       # Global CSS
│   ├── server/           # Bun backend
│   │   ├── llm/          # LLM integration
│   │   └── storage.ts    # File persistence
│   ├── types/            # TypeScript types
│   └── utils/            # Utilities
├── public/               # Static assets
├── setup/                # Example configuration
└── project-plans/        # Design docs & mockups
```

## LLM Tools

The assistant can use these tools:

| Tool | Description | Confirmation |
|------|-------------|--------------|
| addTodo | Add a new todo | No |
| editTodo | Edit todo text/date | No |
| deleteTodo | Remove a todo | No |
| markTodoDone | Mark complete | No |
| markTodoUndone | Mark incomplete | No |
| reorderTodos | Change order | No |
| listLists | Show available lists | No |
| createList | Create new list | **Yes** |
| loadList | Switch lists | **Yes** |
| deleteList | Delete a list | **Yes** |

## License

MIT
