# Multi-Lingual-RAG-Chatbot-With-Human-In-The-Loop

A help-desk chatbot for colleges and companies. People ask in any language, and
the bot answers from your PDFs, web links, written notices and FAQs. Questions
it can't answer go to a person, whose reply can be saved so the bot answers
the question itself next time.

## How a question is answered

1. **Cache.** From the third time a question is asked, the saved answer is
   returned from Redis without any AI call. Any change to the knowledge makes
   saved answers unusable immediately.
2. **Search.** The question is compared with every passage using a multilingual
   model (`BAAI/bge-m3`), so a Hindi question finds an English document. Between
   passages that match about equally well, newer notices rank first. Expired
   and not-yet-published sources are ignored.
3. **Answer** in the language of the question.
4. **Translation fallback.** If the search misses, the question is translated
   into English and searched once more. If an answer comes back in the wrong
   script, it is translated into the language of the question.
5. **Human.** If there is still no answer, the question appears in
   **Human Inbox**. The reply is shown in the visitor's chat while their
   browser tab stays open.

The cache matches the same wording, ignoring case, spacing and punctuation at
the ends of words. Similar wording is not enough: "B.Tech fee date" and
"M.Tech fee date" look nearly identical to the model but have different answers.

The steps are a LangGraph graph in `backend/src/services/chatbot/graph.py`. All
AI calls go through LangChain in `backend/src/services/ai.py`.

## Become an admin

There is no separate admin account: whoever creates a workspace is its admin,
and sees only their own workspaces.

1. Open http://localhost:5173/signup and create an account.
2. Sign in at http://localhost:5173/signin. You land on the dashboard.
3. Open **My Workspaces > Workspaces Settings** and create a workspace.
4. The admin pages in the sidebar now work for that workspace:

   | Page               | Address            | Use it to                             |
   |--------------------|--------------------|---------------------------------------|
   | Dashboard          | `/dashboard`       | See usage                             |
   | Human Inbox        | `/admin/inbox`     | Answer what the bot couldn't          |
   | Repeated Questions | `/admin/questions` | See what people ask most              |
   | Knowledge Base     | `/knowledge-base`  | Add PDFs, links and notices           |
   | Integrations       | `/integration`     | Create a widget and copy its code     |

To try the chatbot, create a widget under **Integrations**, click **Get Code**
and paste the code into any HTML page.

## Choose the AI model

Set a token and a model name in `backend/.env`, then restart the API:

```
LLM_API_KEY=your-token
LLM_MODEL=the-model-name
```

The provider is worked out from the token for Anthropic, Google, Groq,
OpenRouter, xAI, NVIDIA, Cerebras, Perplexity, Fireworks, Hugging Face and
newer OpenAI tokens. Otherwise add `LLM_PROVIDER`, for example `deepseek`,
`mistral`, `together`, `openai` or `ollama`. For a provider not listed in
`.env.example`, set `LLM_BASE_URL` to its OpenAI-compatible address.

`LLM_FALLBACK_API_KEY` and `LLM_FALLBACK_MODEL` add a second model that takes
over, for answers and translation, whenever the first one fails.

**Search uses a separate model**, because many providers (Anthropic and Groq,
for example) don't offer one. By default that is `BAAI/bge-m3` with `HF_TOKEN`.
To change it, set `EMBEDDING_API_KEY` and `EMBEDDING_MODEL`. The model must be
multilingual and return 1024 numbers; OpenAI and Google models are asked for
that size. Then restart the API and worker and rebuild the index:

```
docker compose up -d --build worker
docker compose exec worker celery -A worker call tasks.reindex_all
```

Scores differ between models, so `SIMILARITY_THRESHOLD` may need adjusting too.

## Services

| Service    | Purpose                                      | Address                                |
|------------|----------------------------------------------|----------------------------------------|
| PostgreSQL | Data and embeddings (pgvector)               | localhost:5432                         |
| RabbitMQ   | Celery job queue                             | http://localhost:15672 (admin / admin) |
| Redis      | Cached answers                               | localhost:6379                         |
| worker     | Celery: reads sources, generates embeddings  |                                        |
| Flower     | Celery monitor                               | http://localhost:5555 (admin / admin)  |
| Adminer    | Database browser                             | http://localhost:8081                  |

## Setup

1. Copy `backend/.env.example` to `backend/.env` (or add the missing values to
   your existing file) and set `HF_TOKEN`, `SECRET_KEY` and, for another AI
   provider, `LLM_API_KEY` and `LLM_MODEL`.
2. Start the services. This also creates or updates the database tables.

   ```
   docker compose up -d --build
   ```

3. Start the API:

   ```
   cd backend
   python -m venv .venv && source .venv/bin/activate
   pip install -r requirements.txt
   cd src && uvicorn main:app --reload
   ```

4. Start the frontend:

   ```
   cd frontend
   npm install
   npm run dev
   ```

If `backend/.env` has `REDIS_HOST`, `REDIS_PORT` and `REDIS_PASSWORD`, the API
uses that Redis server. Remove them, or set `REDIS_URL`, to use the one from
docker compose.

## Development

Run these from `backend/` with the virtual environment active.

```
alembic upgrade head                               # apply migrations
alembic revision --autogenerate -m "what changed"  # after editing a model
pip install pytest && pytest                       # tests
```

To run the worker without Docker:

```
cd src && celery -A worker worker --loglevel=info
```

The worker does not reload by itself. After changing backend code, run
`docker compose up -d --build worker`.
