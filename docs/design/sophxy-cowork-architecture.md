# Sophxy Cowork Target Architecture

## Goal

Define a pragmatic target architecture for turning the current AionUi foundation into **Sophxy Cowork**: a Claude-like multi-agent coding workspace that runs as a web-first product, talks to local and remote CLI agents, supports shared or isolated workspaces, and can grow into a broader tool-and-provider platform without a rewrite.

This proposal is intentionally incremental. It optimizes for reusing the strongest parts of the current codebase first, then filling the gaps that block a clean Cowork experience.

## 1. Current-State Constraints And Opportunities

### What AionUi already gives us

- **A shared process model that already fits Cowork**: renderer, main process, worker process, preload bridge, and a standalone Node server mode are already separated cleanly.
- **A web transport equivalent to Electron IPC**: WebUI/server mode already routes browser calls through HTTP auth + WebSocket into the same bridge/service layer used by Electron.
- **A real team substrate**: `TeamSessionService`, `TeamSession`, `TeamMcpServer`, mailbox, and task persistence already support leader/teammate orchestration.
- **A usable multi-agent runtime base**: current backends already cover Gemini, ACP-routed CLIs, Aionrs, Nanobot, OpenClaw Gateway, and remote agents.
- **A plugin and provider system**: `ExtensionRegistry` already resolves assistants, agents, ACP adapters, MCP servers, skills, themes, settings tabs, model providers, and WebUI contributions.
- **A strong local persistence baseline**: SQLite already stores conversations, messages, teams, mailbox, tasks, and remote agents; workspace snapshot support already exists for git and non-git directories.
- **Existing Cowork product language**: the app already exposes Cowork as a first-class assistant/preset and product concept.

### Constraints that matter for Sophxy Cowork

- **Team mode is close, but not yet a full product boundary**. Team features are spread across bridges, task managers, conversations, and renderer pages rather than a dedicated Cowork domain.
- **Workspace isolation is not real yet**. `workspaceMode='isolated'` exists in data/UI but does not yet create separate execution workspaces.
- **The persisted team agent model is too thin**. It lacks stable runtime metadata like `cwd`, `worktreePath`, effective sandbox mode, model selection, prompt profile, and subscriptions.
- **Team backend support is intentionally narrow today**. `TEAM_SUPPORTED_BACKENDS` only includes `claude`, `codex`, and `gemini`, even though the wider runtime supports more backends.
- **Conversation persistence and team persistence overlap conceptually**. Conversations/messages are runtime chat logs; teams/mailbox/tasks are orchestration state. Cowork needs a clearer boundary between session state and chat state.
- **Bridge surface is broad and generic**. Good for reuse, but Cowork needs a smaller product-facing facade instead of exposing raw team/runtime pieces directly to UI clients.

### Bottom line

Sophxy Cowork should **not** be built as a greenfield system. The right move is:

1. Keep the existing transport, persistence, extension, and multi-agent runtime foundations.
2. Introduce a dedicated Cowork application layer on top of them.
3. Add real workspace isolation and cleaner runtime/provider contracts in later phases.

## 2. Target Modules And Process Boundaries

### Product boundary

Sophxy Cowork should become a bounded context layered on top of existing AionUi primitives.

### Target module map

```text
src/
├── renderer/
│   └── pages/
│       └── cowork/
│           ├── Workspace/
│           ├── TeamBoard/
│           ├── ChatPane/
│           ├── FileChanges/
│           └── Settings/
├── process/
│   ├── bridge/
│   │   └── coworkBridge.ts
│   ├── cowork/
│   │   ├── session/
│   │   ├── runtime/
│   │   ├── workspace/
│   │   ├── provider/
│   │   ├── plugin/
│   │   ├── state/
│   │   └── orchestration/
│   ├── team/              # retained as low-level coordination substrate
│   ├── task/              # retained as low-level agent runtime managers
│   ├── extensions/        # retained as contribution registry
│   ├── services/database/ # retained as persistence base
│   └── webserver/         # retained as browser transport
└── common/
    └── types/
        └── cowork.ts
```

### Boundary rules

- **Renderer**
  - Owns Cowork UX only: layout, tabs, workspace tree, patch review, run timeline, team roster.
  - Never talks to CLIs or filesystem directly.
  - Calls a single product-facing `coworkBridge`.

- **Process / Cowork application layer**
  - Owns sessions, orchestration, runtime selection, workspace policy, run lifecycle, and UI-facing DTO shaping.
  - Wraps existing `team`, `task`, `extensions`, `database`, and `webserver` modules instead of bypassing them.

- **Process / Team substrate**
  - Remains responsible for mailbox, task board, wake/sleep, teammate naming, and team MCP tools.
  - Stops being the primary product API; it becomes an internal coordination primitive used by Cowork.

- **Process / Task and agent managers**
  - Continue to own backend-specific CLI/session behavior.
  - Must be hidden behind a thinner `RuntimeAdapter` contract for Cowork.

- **Process / Workspace layer**
  - Owns shared vs isolated workspace creation, snapshots, worktrees, diffs, and writeback policy.
  - Must be separate from chat/session orchestration.

## 3. How The Claude-Like Web UI Talks To Cowork Via CLI

The browser should never speak to a CLI directly. The correct path is:

```text
Browser UI
  -> HTTP login / session bootstrap
  -> WebSocket + product API calls
  -> coworkBridge
  -> CoworkSessionService
  -> RuntimeAdapter
  -> backend-specific agent manager
  -> local or remote CLI / MCP / stdio / WebSocket runtime
```

### Recommended interaction flow

1. User opens a Cowork session in the browser.
2. Browser authenticates with existing WebUI auth.
3. Browser opens WebSocket and subscribes to Cowork session events.
4. `coworkBridge` translates product actions:
   - create/open session
   - send user prompt
   - spawn teammate
   - assign task
   - approve tool action
   - switch workspace mode
   - apply patch / stage / discard
5. `CoworkSessionService` resolves:
   - which workspace to use
   - which runtime adapter to launch
   - which team/session metadata to update
6. Runtime adapter forwards to:
   - local CLI adapters through ACP or direct managers
   - remote runtimes over WebSocket where needed
7. Streamed runtime events are normalized into:
   - chat events
   - tool events
   - file-change events
   - task status events
   - approval requests
8. Those normalized events are pushed back over WebSocket to the browser.

### Why this fits AionUi

- The browser transport already exists.
- The bridge registry already supports a dual Electron/WebSocket transport model.
- Team MCP injection already gives teammate agents a coordination protocol without building custom CLI wrappers for each backend.

## 4. Paperclip-Inspired Forked Workspace Architecture

Paperclip-style Cowork depends on treating the workspace as a first-class runtime object, not just a string path.

### Target workspace model

Each Cowork session should have:

- **workspaceRoot**: the user-selected project root
- **workspaceMode**: `shared` or `isolated`
- **baselineMode**: `git-repo` or `snapshot`
- **allowedPaths**: team-level path whitelist
- **members[]** with:
  - `cwd`
  - `worktreePath` or `snapshotPath`
  - `writePolicy`
  - `branchName` when applicable

### Shared mode

- All agents run against the same workspace root.
- Fastest path for non-coding or low-conflict collaboration.
- Default for v1, because current AionUi already behaves this way.

### Isolated mode

#### For git repos

- Create a per-agent worktree under a managed directory such as:
  - `.cowork/worktrees/<slotId>/`
  - or app-managed storage with a pointer back to the repo
- Each agent gets:
  - its own `cwd`
  - its own branch
  - its own diff/snapshot lifecycle
- Lead or user can review and cherry-pick/merge changes back into the shared branch.

#### For non-git directories

- Use the existing snapshot pattern as the fallback.
- Materialize a per-agent snapshot workspace in app-managed storage.
- Track changed files and support selective writeback to the root workspace.

### Recommended implementation sequence

- **Phase 1**: keep real shared mode, make workspace metadata explicit.
- **Phase 2**: add isolated mode for git repos using worktrees.
- **Phase 3**: add isolated mode for non-git directories using snapshot writeback.

### Key design rule

Isolation belongs in the **Cowork workspace layer**, not inside each backend adapter. Backends should receive a resolved `cwd` and allowed paths, not decide isolation themselves.

## 5. Support For Other Tools And Agents

Sophxy Cowork should support multiple execution classes behind a common runtime contract.

### Execution classes

- **Local CLI agents**
  - Claude Code
  - Codex
  - Gemini CLI / ACP-routed runtimes
  - Aionrs-backed local runtimes
- **Remote runtimes**
  - OpenClaw / WebSocket-backed remote agents
  - future hosted runtimes
- **Builtin process workers**
  - document tools
  - scheduled tasks
  - system helpers
- **MCP tool providers**
  - built-in MCP servers
  - extension-contributed MCP servers
  - team MCP server

### Recommended runtime contract

```ts
type RuntimeAdapter = {
  kind: 'local-cli' | 'remote-agent' | 'builtin-worker';
  supportsTeamMode: boolean;
  supportsMcpInjection: boolean;
  supportsStreaming: boolean;
  supportsWorkspaceIsolation: boolean;
  start(run: CoworkRunConfig): Promise<CoworkRunHandle>;
};
```

Cowork should select adapters by capability, not by hardcoded product branches.

### Recommended provider contract

Keep model providers, agent presets, and MCP servers separate:

- **ModelProvider**: model catalog + auth + default model selection
- **AgentProvider**: how to launch a runtime class
- **ToolProvider**: MCP servers, extension tools, builtin tools
- **WorkspaceProvider**: shared root / worktree / snapshot

This is cleaner than overloading “agent type” to also mean model provider, CLI launcher, and tool source.

## 6. Storage And State Model

### Guiding principle

Keep SQLite as the source of truth. Do not move Cowork state into JSON files.

### Reuse first

Reuse existing tables for v1:

- `conversations`
- `messages`
- `teams`
- `mailbox`
- `team_tasks`
- `remote_agents`

### Extend, do not rewrite, in the first increment

#### Extend `teams.agents` JSON payload

Add fields needed for Cowork:

- `model`
- `promptProfile`
- `cwd`
- `worktreePath`
- `sandboxMode`
- `subscriptions`
- `runtimeKind`
- `supportsMcp`
- `supportsIsolation`

This avoids a premature normalization migration while fixing the most important product gap.

#### Add supplemental Cowork tables

Add new tables only where state is operational and fast-changing:

- `cowork_runs`
  - run lifecycle, backend kind, timestamps, exit status
- `cowork_workspaces`
  - root path, mode, baseline mode, branch/worktree metadata
- `cowork_permissions`
  - tool approval history, scope, always-allow decisions
- `cowork_artifacts`
  - generated diffs, patches, review bundles, exported files

### Keep chat logs separate from orchestration

- `conversations/messages` remain chat history and event history.
- Cowork runtime state lives beside them, not inside them.
- UI composes both streams into one experience.

## 7. Plugin And Provider Abstraction

The existing extension system is already strong enough to become the Cowork capability registry.

### Recommendation

Do **not** build a second plugin system for Sophxy Cowork.

Instead, define Cowork-facing contribution categories that map onto the existing registry:

| Cowork need                 | Existing AionUi contribution                  |
| --------------------------- | --------------------------------------------- |
| Agent presets               | `agents`, `assistants`                        |
| CLI/runtime launch metadata | `acpAdapters`, agent presets                  |
| Model catalogs              | `modelProviders`                              |
| External tools              | `mcpServers`                                  |
| UI additions                | `webuiContribs`, `settingsTabs`, themes, i18n |
| Skills and workflow helpers | `skills`                                      |

### Missing abstraction to add

Add a Cowork-side `CapabilityRegistry` facade that reads from `ExtensionRegistry` and exposes normalized capabilities:

- runnable agents
- available model providers
- installable tool packs
- workspace helpers
- UI contributions

This lets the product evolve without making the renderer or Cowork services understand raw extension internals.

## 8. Migration Path From Current AionUi

### Phase 0: Reframe, do not rebuild

- Treat current team mode as the Cowork kernel.
- Keep current desktop + WebUI + standalone server modes.
- Add a dedicated Cowork architecture doc and implementation boundary first.

### Phase 1: Product-facing Cowork shell

- Add `coworkBridge` and `src/process/cowork/` application layer.
- Reuse `TeamSessionService`, mailbox, tasks, and current team page behavior.
- Rebrand/refactor the renderer into a Cowork-first page structure without changing runtime internals yet.
- Extend `TeamAgent` persisted metadata with `cwd`, `sandboxMode`, `runtimeKind`, and model fields.

### Phase 2: Runtime normalization

- Wrap current agent managers behind `RuntimeAdapter`.
- Normalize streaming/tool/approval/file-change events into one Cowork event model.
- Expand supported backends for Cowork based on capability checks rather than a small hardcoded allowlist.

### Phase 3: Real workspace architecture

- Add `CoworkWorkspaceService`.
- Use existing `WorkspaceSnapshotService` as the non-git baseline.
- Implement git worktree-backed isolated mode.
- Expose file diff/review/apply flows in the Cowork UI.

### Phase 4: Capability registry and tools

- Add Cowork `CapabilityRegistry` facade over `ExtensionRegistry`.
- Let extensions contribute agent/tool/provider bundles in a product-safe way.
- Add install/health/compatibility checks surfaced in Cowork settings.

### Phase 5: State hardening and observability

- Add `cowork_runs`, `cowork_workspaces`, and approval history tables.
- Add richer run telemetry, failure surfaces, and resumability.
- Only then consider normalizing `teams.agents` out of JSON if query needs justify it.

## 9. Technical Risks And Sequencing

### Main risks

#### 1. Product boundary drift

If Cowork keeps talking directly to team/task/bridge internals, the system will stay hard to evolve.

Mitigation:

- create `coworkBridge`
- create `src/process/cowork/`
- force renderer to use Cowork DTOs only

#### 2. Workspace isolation complexity

Git worktrees, non-git snapshots, writeback, and permissions can easily sprawl across runtime adapters.

Mitigation:

- centralize all isolation in `CoworkWorkspaceService`
- pass resolved `cwd` and policy into adapters
- ship shared mode first

#### 3. Backend capability mismatch

Not every runtime supports the same transport, MCP injection, approval flow, or isolation semantics.

Mitigation:

- capability-driven `RuntimeAdapter`
- explicit compatibility matrix
- degrade gracefully instead of faking support

#### 4. State duplication

Cowork events, chat logs, task state, and runtime state can drift if stored in too many places.

Mitigation:

- SQLite as source of truth
- conversations/messages for chat
- dedicated Cowork tables for operational state
- keep derived UI state ephemeral

#### 5. Extension surface instability

Using raw extension manifests directly in product code will couple Sophxy Cowork to internal registry details.

Mitigation:

- add `CapabilityRegistry` facade
- version Cowork-facing capability DTOs

### Recommended sequencing

1. Introduce the Cowork application boundary.
2. Extend team agent metadata and normalize runtime events.
3. Ship web-first Cowork on existing shared workspaces.
4. Add real git worktree isolation.
5. Add snapshot-based isolated mode for non-git workspaces.
6. Add capability registry and broader tool/provider packaging.
7. Normalize storage further only if real usage proves the need.

## Recommended Decision

Build Sophxy Cowork as a **new product layer over AionUi’s existing runtime kernel**, not as a separate system.

The highest-leverage architecture is:

- **Web-first UI**
- **existing bridge + WebSocket transport**
- **existing SQLite persistence**
- **existing team/session/task substrate**
- **existing extension registry**
- **new Cowork application layer**
- **later addition of real worktree-backed isolation**

That yields the shortest path to a usable Cowork product while keeping room for a cleaner long-term architecture.
