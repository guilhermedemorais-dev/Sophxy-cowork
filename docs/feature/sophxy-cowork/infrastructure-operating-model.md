# Sophxy Cowork - AI and Infrastructure Operating Model

> Date: 2026-04-19
> Scope: model strategy, serving, deployment, cost, observability, security, and fallback for Sophxy Cowork
> Grounding: this plan is aligned with AionUi's existing support for local providers, OpenAI-compatible backends, NewAPI-style gateways, WebUI remote mode, and remote agents

## 1. Executive Recommendation

Sophxy Cowork should use a **local-first, hybrid** operating model:

1. **Run the app and control plane on a cheap CPU VPS** such as Hostinger.
2. **Do not run the main reasoning model on that VPS.** Use it for WebUI, session state, routing, auth, and light background jobs only.
3. **Use self-hosted local inference first** when the user has a capable desktop or workstation.
4. **Use a dedicated GPU node only for the "strong model" tier.**
5. **Keep a cloud/API fallback path** for spikes, onboarding, and low-end devices.

This is the practical tradeoff:

- Hostinger-style VPS plans are cheap and good for the app layer.
- They are not a good home for serious LLM inference.
- Strong self-hosted open models are realistic only on a user workstation or a dedicated GPU host.

## 2. Recommended Open/Free Model Strategy

### 2.1 Product strategy

Use a **three-tier model lineup** instead of forcing one model to do everything:

| Tier   | Role                     | Recommended model family                                               | Where it runs                       | Why                                                                         |
| ------ | ------------------------ | ---------------------------------------------------------------------- | ----------------------------------- | --------------------------------------------------------------------------- |
| Tier A | Fast local assistant     | `Qwen3-8B` or `Llama 3 8B` class                                       | User machine via Ollama / LM Studio | Cheap, private, good enough for drafting, summarization, tool orchestration |
| Tier B | Strong self-hosted model | `Qwen3-30B-A3B` as default, `Llama 3 70B` class as premium alternative | Dedicated GPU host                  | Best balance of quality vs self-hosting cost                                |
| Tier C | Cloud fallback           | OpenAI / Anthropic / Gemini / NewAPI-routed commercial model           | Hosted API                          | Handles overflow, low-end devices, and critical tasks                       |

### 2.2 Why `Qwen3-30B-A3B` is the practical default

If Sophxy Cowork wants one serious self-hosted open model today, the default should be:

- **`Qwen3-30B-A3B` for the shared GPU tier**

Why:

- Apache 2.0 is simpler for product use than Llama's custom license.
- Qwen explicitly positions Qwen3 for coding, agentic usage, and MCP-style workflows.
- Qwen officially recommends **SGLang** and **vLLM** for deployment, and **Ollama / LM Studio** for local usage.
- The MoE design gives better quality per active parameter than a dense model of similar effective quality.

### 2.3 Where Llama still fits

Llama should still be supported, but not as the only default:

- **Use Llama when you want ecosystem familiarity, broad community support, or Meta alignment.**
- **Do not assume "Llama = cheaper."** Strong Llama-class quality usually still means heavy VRAM requirements.
- A Llama-family 8B model is good for local/private use, but a Llama-family 70B class model is a real infrastructure decision, not a casual VPS add-on.

### 2.4 What not to do

Do not:

- make Hostinger the inference box for the main model
- require every user to self-host a large model
- couple the whole product to one model family
- depend on a single GPU host with no cloud escape hatch

## 3. Serving Stack Options

### 3.1 Option A - Ollama / LM Studio

Best for:

- single-user local usage
- onboarding
- privacy-sensitive desktop use
- low-ops installations

Pros:

- easiest setup
- already familiar to AionUi users
- simple local HTTP API
- great for 3B/8B/14B-class models

Cons:

- limited scheduling and batching
- weaker multi-tenant behavior
- not the best choice for shared production throughput

Recommendation:

- **Use Ollama as the default local runtime**
- Keep LM Studio as a supported alternative for users who prefer its UI

### 3.2 Option B - vLLM

Best for:

- single shared GPU server
- OpenAI-compatible production serving
- predictable API integration with Cowork

Pros:

- OpenAI-compatible HTTP server
- strong ecosystem
- Docker-ready
- easy to put behind auth and routing

Cons:

- more ops than Ollama
- still wants real GPU memory for strong models

Recommendation:

- **Use vLLM as the default production self-hosted server**

### 3.3 Option C - SGLang

Best for:

- high-throughput GPU serving
- advanced reasoning-model deployment
- teams that can tolerate more infra complexity

Pros:

- strong performance on modern reasoning models
- officially recommended by Qwen for Qwen3 deployment

Cons:

- more specialized
- less beginner-friendly than Ollama or vLLM

Recommendation:

- **Use SGLang only when throughput becomes the bottleneck**

### 3.4 Gateway layer

Sophxy Cowork should support two modes:

1. **Direct provider mode**
   - AionUi points directly to Ollama, LM Studio, vLLM, or a cloud API.
2. **Gateway mode**
   - A central gateway routes requests to local, self-hosted, or cloud providers.

For early product stages:

- start with **direct provider mode**
- add a gateway only when you need centralized routing, quotas, audit, or hybrid fallback logic

Since AionUi already supports **Custom** and **New API** style providers, this integration path already fits the product shape.

## 4. How Local or Self-Hosted Inference Integrates with Cowork

## 4.1 Integration principle

Treat every model endpoint as a provider behind the same contract:

- `chat completions`
- streaming output
- tool-call capable model metadata
- health and latency status

This matches AionUi's current direction:

- configured providers already support **custom base URLs**
- `aionrs` already expects **OpenAI-compatible protocol**
- remote access and remote agent plumbing already exist

## 4.2 Recommended request flow

```text
Sophxy Cowork UI
  -> provider/router
  -> local Ollama OR shared vLLM OR cloud fallback
  -> response stream back to Cowork
  -> tool execution remains in Cowork runtime, not in model server
```

Important:

- the model server should generate plans, reasoning, summaries, and tool calls
- Cowork should continue to own permissions, tool execution, file access, and workspace boundaries
- keep inference stateless when possible; keep user state in the app layer

## 4.3 Recommended routing logic

| Task type                                | Default route        |
| ---------------------------------------- | -------------------- |
| quick chat, summarize, rewrite           | local Ollama         |
| coding, planning, tool-heavy workflows   | shared GPU model     |
| image/audio or unsupported model feature | specialized provider |
| overload, timeout, or no local model     | cloud/API fallback   |

## 5. Docker Deployment Topology for a VPS such as Hostinger

## 5.1 Recommended topology

Use **two planes**, not one:

### Plane A - CPU VPS control plane

Runs on Hostinger:

- `reverse-proxy` (`caddy` or `nginx`)
- `sophxy-app` or `aionui-webui`
- `auth/session` service
- optional `gateway-router`
- optional `redis` for queues or presence
- lightweight log shipping

### Plane B - inference plane

Runs elsewhere:

- user desktop with Ollama
- private workstation GPU
- rented GPU pod with vLLM or SGLang

This split is the key design decision. It avoids pretending that a low-cost VPS is an inference cluster.

## 5.2 Minimal compose layout on the VPS

```text
docker-compose
  reverse-proxy
  app-webui
  api-router
  redis (optional)
```

Keep the GPU server separate and reachable over:

- Tailscale
- WireGuard
- private VPC peering
- or a locked-down HTTPS endpoint with API key auth

## 5.3 Why not a single-box deployment

A single Hostinger box is fine for:

- demos
- solo use
- control plane

It is not fine for:

- shared strong inference
- bursty team usage
- reliable low-latency tool-heavy workloads

## 6. Minimum and Recommended Hardware Tiers

## 6.1 Hostinger VPS role mapping

Current Hostinger VPS pricing page shows:

- **KVM 1**: 1 vCPU / 4 GB RAM / 50 GB NVMe
- **KVM 2**: 2 vCPU / 8 GB RAM / 100 GB NVMe
- **KVM 4**: 4 vCPU / 16 GB RAM / 200 GB NVMe
- **KVM 8**: 8 vCPU / 32 GB RAM / 400 GB NVMe

These are suitable for the **app layer**, not for strong inference.

## 6.2 Practical tiers

| Tier                         | Use case                              | Practical spec                                                |
| ---------------------------- | ------------------------------------- | ------------------------------------------------------------- |
| Minimum                      | solo demo / prototype                 | Hostinger KVM 2 + local Ollama on user machine                |
| Recommended                  | small team app control plane          | Hostinger KVM 4 or KVM 8 + separate local/GPU inference       |
| Strong self-hosted inference | serious shared model                  | 1x 48 GB to 80 GB GPU class node + 64 GB to 128 GB system RAM |
| Premium inference            | Llama-70B-class or higher concurrency | multi-GPU or 80 GB+ class GPU node                            |

## 6.3 User device expectations

| Device tier                 | Realistic local model tier                                          |
| --------------------------- | ------------------------------------------------------------------- |
| 16 GB RAM CPU laptop        | tiny models only; not recommended for core Cowork quality           |
| 32 GB RAM laptop / desktop  | 3B to 8B class is realistic                                         |
| consumer GPU 24 GB VRAM     | 8B to 14B class is comfortable; larger models become tradeoff-heavy |
| workstation GPU 48 GB+ VRAM | strong local/shared self-hosted tier becomes realistic              |

## 7. Operational Cost Model

## 7.1 Fixed monthly app-layer cost

Using Hostinger's current VPS pricing page:

| Hostinger tier | Promo price | Renewal price | Recommended use                        |
| -------------- | ----------- | ------------- | -------------------------------------- |
| KVM 2          | $8.99/mo    | $14.99/mo     | smallest useful app/control-plane tier |
| KVM 4          | $12.99/mo   | $28.99/mo     | recommended small-team app tier        |
| KVM 8          | $25.99/mo   | $49.99/mo     | app tier with more headroom            |

Important:

- those are **app-layer** costs
- they are not the true cost of strong inference
- Hostinger promo pricing depends on term length

## 7.2 GPU rental reference points

Runpod's published pricing currently shows roughly:

- **RTX 4090 24 GB**: about **$0.34/hr**
- **L4 24 GB**: about **$0.44/hr**
- **L40S 48 GB**: about **$0.79/hr**
- **A100 80 GB**: about **$1.19/hr**

Approximate monthly cost if left on all month (`730h`):

| GPU tier   | Approx. 24/7 monthly |
| ---------- | -------------------- |
| RTX 4090   | about $248/mo        |
| L4         | about $321/mo        |
| L40S       | about $577/mo        |
| A100 80 GB | about $869/mo        |

Approximate monthly cost if run only during business hours (`176h`, 8h x 22 days):

| GPU tier   | Approx. part-time monthly |
| ---------- | ------------------------- |
| RTX 4090   | about $60/mo              |
| L4         | about $77/mo              |
| L40S       | about $139/mo             |
| A100 80 GB | about $209/mo             |

## 7.3 Cost conclusion

For Sophxy Cowork, the cheapest credible path is:

1. cheap CPU VPS for the app
2. local inference when available
3. rented GPU only when required
4. API fallback instead of permanent overprovisioning

That is far more realistic than keeping a 48 GB+ GPU online 24/7 from day one.

## 8. Observability and Reliability

## 8.1 Minimum observability

Track these from the start:

- request count
- latency p50 / p95 / p99
- timeout rate
- fallback rate
- token counts
- model selection by route
- tool-call success/failure
- queue depth if background jobs exist

## 8.2 Recommended small-team setup

For early stages, keep it simple:

- structured JSON logs
- health checks for app and model endpoints
- uptime monitoring
- daily error summary
- alert on model timeout spikes and fallback spikes

Avoid a heavyweight observability stack on day one unless traffic justifies it.

## 8.3 Recommended scale-up setup

When shared GPU serving becomes important:

- Prometheus for metrics
- Grafana for dashboards
- Loki or another log backend
- per-request correlation IDs across Cowork and inference calls
- separate dashboards for app latency vs model latency

## 8.4 Reliability posture

Use these rules:

- keep the control plane alive even if inference is degraded
- implement hard timeouts and retries with jitter
- never let a stuck model call block the full Cowork session
- degrade to a smaller local model or cloud fallback instead of failing closed

## 9. Security and Privacy Implications

## 9.1 Security boundaries

Keep three boundaries separate:

1. **Cowork runtime and tool execution**
2. **model serving**
3. **public web access**

Do not expose the model server directly to the public internet unless there is no alternative.

## 9.2 Recommended protections

- put GPU/model servers behind Tailscale, WireGuard, or private networking
- require API keys even on internal OpenAI-compatible endpoints
- terminate TLS at the reverse proxy
- store secrets in environment variables or a secret manager, not in the image
- disable prompt/response persistence by default for privacy-sensitive workspaces

## 9.3 Privacy tradeoff

Local inference gives the strongest privacy story.

But:

- local inference quality varies with user hardware
- shared self-hosting improves quality but centralizes sensitive prompts
- cloud fallback gives the best elasticity but weakest privacy guarantees

So the product should make routing explicit:

- `local only`
- `self-hosted shared`
- `allow cloud fallback`

## 10. Hybrid Fallback Options

## 10.1 Recommended fallback order

```text
Preferred local model
  -> shared self-hosted GPU model
  -> cloud/API provider
```

## 10.2 Fallback triggers

Fallback when:

- local endpoint is unavailable
- model timeout exceeds threshold
- context or feature requirement exceeds the local model
- GPU queue is saturated
- the task is marked as high-priority or user-visible critical

## 10.3 Product behavior

Sophxy Cowork should:

- route quietly for transient failures
- surface the active route when privacy or cost is materially affected
- let users pin a route for sensitive work

## 11. Recommended Rollout Plan

## Phase 1 - sensible MVP

- Hostinger KVM 2 or KVM 4 for app/control plane
- local Ollama support as the default self-hosted path
- direct OpenAI-compatible provider integration
- cloud fallback enabled

This is the best cost/complexity ratio.

## Phase 2 - team-ready self-hosting

- add one shared GPU node
- serve `Qwen3-30B-A3B` with vLLM
- keep local Ollama for privacy mode
- add routing and health-based fallback

## Phase 3 - scale and harden

- add SGLang only if throughput justifies it
- add full observability stack
- add per-tenant quotas, audit, and policy controls

## 12. Final Decision

If Sophxy Cowork wants a realistic, defensible plan:

- **CPU VPS for app plane**
- **local Ollama for private/cheap inference**
- **Qwen3-30B-A3B on a separate GPU host as the primary strong self-hosted model**
- **Llama-family support as an optional model family, not the only default**
- **cloud fallback for resilience and low-end users**

That gives Sophxy Cowork:

- a strong privacy story
- low starting cost
- credible self-hosting
- a clear path from solo prototype to shared team product

## References

### AionUi repository references

- `readme.md`
- `docs/SERVER_DEPLOY_GUIDE.md`
- `docs/WEBUI_GUIDE.md`
- `src/renderer/utils/model/modelPlatforms.ts`
- `src/renderer/pages/conversation/utils/createConversationParams.ts`
- `src/common/adapter/ipcBridge.ts`

### External references

- Qwen3 official announcement: https://qwenlm.github.io/blog/qwen3/
- vLLM OpenAI-compatible server: https://docs.vllm.ai/en/latest/serving/openai_compatible_server/
- vLLM Docker deployment: https://docs.vllm.ai/en/latest/deployment/docker.html
- Ollama docs: https://docs.ollama.com/
- Ollama Linux install: https://docs.ollama.com/linux
- Ollama Docker docs: https://docs.ollama.com/docker
- Hostinger VPS pricing: https://www.hostinger.com/pricing/vps-hosting
- Runpod GPU pricing: https://www.runpod.io/gpu-pricing
- Meta Llama 3 official announcement: https://ai.meta.com/blog/meta-llama-3/
