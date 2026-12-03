# 🧠 Neural Engine

### Multi-RAG Autonomous Research Orchestrator

<p align="center">
  <img src="https://readme-typing-svg.demolab.com?font=Orbitron&weight=600&size=24&duration=3000&pause=1000&color=00D9FF&center=true&vCenter=true&width=750&lines=Autonomous+Research+Orchestrator;Agentic+RAG+Routing;Graph+%2B+Vector+%2B+Vision+RAG;Research+%7C+Reasoning+%7C+Verification" alt="Typing SVG" />
</p>

<p align="center">
  <img src="https://img.shields.io/badge/AI-Agentic%20Architecture-7C3AED?style=for-the-badge" />
  <img src="https://img.shields.io/badge/RAG-Multi--Pipeline-00A67E?style=for-the-badge" />
  <img src="https://img.shields.io/badge/FastAPI-Backend-009688?style=for-the-badge&logo=fastapi&logoColor=white" />
  <img src="https://img.shields.io/badge/Next.js-Frontend-000000?style=for-the-badge&logo=next.js&logoColor=white" />
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Python-3.9%2B-3776AB?style=flat-square&logo=python&logoColor=white" />
  <img src="https://img.shields.io/badge/LangChain-Framework-1C3C3C?style=flat-square" />
  <img src="https://img.shields.io/badge/Neo4j-Graph-4581C3?style=flat-square&logo=neo4j&logoColor=white" />
  <img src="https://img.shields.io/badge/PostgreSQL-pgvector-336791?style=flat-square&logo=postgresql&logoColor=white" />
  <img src="https://img.shields.io/badge/Groq-LLM-black?style=flat-square" />
</p>

<p align="center">
  <strong>Neural Engine</strong> is an autonomous research intelligence system that dynamically selects the most appropriate retrieval strategy for every query.
</p>

<p align="center">
  <em>One interface. Multiple reasoning engines. Intelligent retrieval.</em>
</p>

---

## 🎥 Demo

<p align="center">
  href="https://youtu.be/VLIMc_9Lizg"
  </a>
</p>

<p align="center">
Click the preview above to watch the full demo.
</p>



## ⚡ What is Neural Engine?

Traditional RAG systems generally rely on a single retrieval strategy regardless of the question being asked.

**Neural Engine takes a different approach.**

It introduces an **Agentic Router** that analyzes the incoming query, conversation context, and attached media before deciding which retrieval architecture is best suited to answer the request.

```mermaid
flowchart LR
    A["👤 User Query<br/>+ Optional Image"] --> B["⚡ FastAPI API"]

    B --> C{"🧠 Agentic Router"}

    C -->|Image / Diagram| D["👁️ Vision RAG"]
    C -->|Relationships / Multi-hop| E["🕸️ Graph RAG"]
    C -->|Verification / Fact Checking| F["🛡️ Corrective RAG"]
    C -->|Semantic / General| G["🔍 Hybrid Vector RAG"]

    D --> H["Groq Vision Model"]
    E --> I[("Neo4j")]
    F --> J[("PostgreSQL<br/>pgvector")]
    G --> J

    H --> K["🧠 LLM Reasoning"]
    I --> K
    J --> K

    K --> L["✨ Next.js UI"]

    style C fill:#7C3AED,color:#fff
    style D fill:#2563EB,color:#fff
    style E fill:#0891B2,color:#fff
    style F fill:#059669,color:#fff
    style G fill:#D97706,color:#fff
    style L fill:#111827,color:#fff
```

---

# 🧩 Architecture

Neural Engine consists of **four specialized retrieval pipelines**, coordinated by an autonomous routing layer.

| Engine                   | Purpose                            | Primary Technology    |
| ------------------------ | ---------------------------------- | --------------------- |
| 🔍 **Hybrid Vector RAG** | Semantic + keyword retrieval       | PostgreSQL + pgvector |
| 🕸️ **Graph RAG**        | Multi-hop relational reasoning     | Neo4j + Cypher        |
| 🛡️ **Corrective RAG**   | Retrieval verification & filtering | LLM Grader + pgvector |
| 👁️ **Vision RAG**       | Reasoning over images & diagrams   | Groq Vision           |

The router determines which pipeline should handle the request instead of forcing every query through the same retrieval mechanism.

---

# 🧠 1. Agentic Router

The **Agentic Router** acts as the decision-making layer of Neural Engine.

It evaluates:

* Query intent
* Conversation context
* Presence of images
* Relational requirements
* Verification requirements
* Semantic retrieval requirements

### Routing Logic

```mermaid
flowchart TD
    A["Incoming Request"] --> B["Analyze Query"]
    B --> C{"Image Attached?"}

    C -->|Yes| D["👁️ Vision RAG"]

    C -->|No| E{"Relational Query?"}

    E -->|Yes| F["🕸️ Graph RAG"]

    E -->|No| G{"Requires Verification?"}

    G -->|Yes| H["🛡️ Corrective RAG"]

    G -->|No| I["🔍 Hybrid Vector RAG"]

    D --> J["Generate Response"]
    F --> J
    H --> J
    I --> J

    style B fill:#7C3AED,color:#fff
    style D fill:#2563EB,color:#fff
    style F fill:#0891B2,color:#fff
    style H fill:#059669,color:#fff
    style I fill:#D97706,color:#fff
```

---

# 🔍 2. Hybrid Vector RAG

The foundational retrieval engine combines semantic understanding with vector similarity search.

### Pipeline

```mermaid
flowchart LR
    A["Research Papers"] --> B["Document Loader"]
    B --> C["Chunking"]
    C --> D["HuggingFace Embeddings"]
    D --> E[("PostgreSQL<br/>pgvector")]

    Q["User Query"] --> R["Query Embedding"]
    R --> E

    E --> S["Top-K Relevant Chunks"]
    S --> T["LLM"]
    T --> U["Answer"]

    style E fill:#336791,color:#fff
    style T fill:#7C3AED,color:#fff
```

### Key Components

* `all-MiniLM-L6-v2` embeddings
* PostgreSQL
* pgvector
* Semantic similarity retrieval
* Research-paper document ingestion
* LLM-based answer generation

---

# 🕸️ 3. Graph RAG

Some research questions cannot be answered effectively through similarity search alone.

For example:

> *"Which papers introduced algorithms related to X, and what datasets were used to evaluate them?"*

This requires understanding relationships between entities.

Neural Engine uses **Neo4j** to represent research knowledge as a graph.

```mermaid
graph LR
    A["👨‍🔬 Author"] -->|WROTE| B["📄 Paper"]
    B -->|USES| C["⚙️ Algorithm"]
    B -->|EVALUATED_ON| D["📊 Dataset"]
    B -->|CITES| E["📚 Paper"]
    C -->|IMPROVES| F["⚙️ Algorithm"]

    style A fill:#7C3AED,color:#fff
    style B fill:#2563EB,color:#fff
    style C fill:#0891B2,color:#fff
    style D fill:#059669,color:#fff
    style E fill:#D97706,color:#fff
    style F fill:#DC2626,color:#fff
```

### Graph RAG Flow

```mermaid
sequenceDiagram
    participant U as User
    participant R as Agentic Router
    participant L as LLM
    participant N as Neo4j
    participant G as Graph UI

    U->>R: Relational Query
    R->>L: Analyze Intent
    L->>L: Generate Cypher
    L->>N: Execute Query
    N-->>L: Graph Results
    L->>G: Return Subgraph
    G-->>U: Visual Graph + Answer
```

### Capabilities

* Multi-hop reasoning
* Entity relationships
* Author → Paper → Algorithm traversal
* Paper → Dataset relationships
* Citation exploration
* Dynamic Cypher generation
* Interactive graph visualization

---

# 🛡️ 4. Corrective RAG — CRAG

Retrieval quality directly affects answer quality.

Instead of blindly passing retrieved documents to the LLM, Neural Engine introduces an additional **self-grading layer**.

```mermaid
sequenceDiagram
    participant U as User
    participant S as Neural Engine
    participant V as PGVector
    participant G as LLM Grader
    participant L as Generator

    U->>S: Research Question

    S->>V: Retrieve Top-K Documents
    V-->>S: Raw Context

    loop Retrieved Documents
        S->>G: Is document relevant?
        G-->>S: Relevant / Irrelevant
    end

    S->>S: Remove Irrelevant Context

    S->>L: Verified Context
    L-->>U: Grounded Response
```

### CRAG Pipeline

```mermaid
flowchart TD
    A["User Query"] --> B["Vector Retrieval"]
    B --> C["Top-K Documents"]
    C --> D["LLM Relevance Grader"]

    D --> E{"Relevant?"}

    E -->|Yes| F["Keep Context"]
    E -->|No| G["Discard Context"]

    F --> H["Verified Context"]
    G --> H

    H --> I["Answer Generator"]
    I --> J["Grounded Response"]

    style D fill:#7C3AED,color:#fff
    style H fill:#059669,color:#fff
    style J fill:#2563EB,color:#fff
```

### Why CRAG?

It helps reduce:

* Irrelevant context
* Retrieval noise
* Unsupported answers
* Context contamination
* Hallucination risk

---

# 👁️ 5. Multi-Modal Vision RAG

Research isn't limited to text.

Academic papers contain:

* Architecture diagrams
* Charts
* Graphs
* Tables
* Mathematical visualizations
* Model architectures

Neural Engine allows users to attach an image and ask questions about it.

```mermaid
flowchart LR
    A["🖼️ Uploaded Image"] --> B["Vision Model"]
    C["💬 User Question"] --> B

    B --> D["Visual Understanding"]
    D --> E["Context + Reasoning"]
    E --> F["LLM Response"]

    style B fill:#2563EB,color:#fff
    style E fill:#7C3AED,color:#fff
    style F fill:#059669,color:#fff
```

Example use cases:

> "Explain this neural network architecture."

> "What does this graph indicate?"

> "Explain the relationship between these components."

---

# 🔄 Complete System Flow

```mermaid
flowchart TB

    U["👤 User"] --> UI["✨ Next.js Interface"]

    UI --> API["⚡ FastAPI"]

    API --> ROUTER["🧠 Agentic Router"]

    ROUTER --> VECTOR["🔍 Hybrid Vector RAG"]
    ROUTER --> GRAPH["🕸️ Graph RAG"]
    ROUTER --> CRAG["🛡️ Corrective RAG"]
    ROUTER --> VISION["👁️ Vision RAG"]

    VECTOR --> PG[("PostgreSQL<br/>pgvector")]
    CRAG --> PG
    GRAPH --> NEO[("Neo4j")]
    VISION --> GROQ["Groq Vision"]

    PG --> LLM["🤖 LLM"]
    NEO --> LLM
    GROQ --> LLM

    LLM --> UI

    style ROUTER fill:#7C3AED,color:#fff
    style UI fill:#111827,color:#fff
    style LLM fill:#2563EB,color:#fff
```

---

# 🏗️ Technology Stack

### Frontend

| Technology            | Role                |
| --------------------- | ------------------- |
| ⚛️ React              | UI architecture     |
| ▲ Next.js             | Frontend framework  |
| 🎨 Tailwind CSS       | Styling             |
| ✨ Framer Motion       | UI animations       |
| 🕸️ React Force Graph | Graph visualization |

### Backend

| Technology     | Role                  |
| -------------- | --------------------- |
| 🐍 Python      | Core backend          |
| ⚡ FastAPI      | REST API              |
| 🦜 LangChain   | LLM/RAG orchestration |
| 🤗 HuggingFace | Embeddings & NLP      |

### Data & AI Infrastructure

| Technology    | Role                        |
| ------------- | --------------------------- |
| 🐘 PostgreSQL | Relational/vector storage   |
| 🔢 pgvector   | Vector similarity search    |
| 🕸️ Neo4j     | Knowledge graph             |
| ⚡ Groq        | LLM inference               |
| 🤖 Qwen       | Language / vision reasoning |

---

# 📊 System Comparison

Neural Engine uses different retrieval strategies because **not every question is a vector-search problem**.

```mermaid
quadrantChart
    title Retrieval Strategy Selection
    x-axis Low Relational Complexity --> High Relational Complexity
    y-axis Low Verification Requirement --> High Verification Requirement

    "Hybrid Vector RAG": [0.25, 0.25]
    "Graph RAG": [0.85, 0.35]
    "Corrective RAG": [0.40, 0.90]
    "Vision RAG": [0.70, 0.75]
```

| Query Type                           | Best Engine        |
| ------------------------------------ | ------------------ |
| "What is Transformer architecture?"  | 🔍 Hybrid RAG      |
| "Which authors worked on X?"         | 🕸️ Graph RAG      |
| "Verify information about X."        | 🛡️ Corrective RAG |
| "Explain this architecture diagram." | 👁️ Vision RAG     |
| "Find connections between papers."   | 🕸️ Graph RAG      |

---

# 🖥️ Interface

Neural Engine provides an interactive research workspace designed around a modern **glassmorphic interface**.

### Interface capabilities

* 💬 Conversational research interface
* 📎 Image upload
* 🧠 Autonomous RAG routing
* 🕸️ Interactive knowledge graphs
* ✨ Animated UI transitions
* 📚 Research-focused responses
* ⚡ Streaming-ready architecture

---

# 📁 Project Structure

```text
neural-engine/
│
├── backend/
│   ├── main.py
│   ├── ingest_batch.py
│   ├── requirements.txt
│   │
│   ├── agents/
│   │   ├── router.py
│   │   ├── vector_rag.py
│   │   ├── graph_rag.py
│   │   ├── corrective_rag.py
│   │   └── vision_rag.py
│   │
│   ├── papers/
│   │   └── *.pdf
│   │
│   └── ...
│
├── frontend/
│   ├── app/
│   ├── components/
│   ├── public/
│   ├── package.json
│   └── ...
│
├── .gitignore
└── README.md
```

---

# 🚀 Installation

## Prerequisites

Make sure you have:

* Python **3.9+**
* Node.js **18+**
* PostgreSQL with **pgvector**
* Neo4j
* Groq API key

---

## 1. Clone

```bash
git clone https://github.com/yourusername/neural-engine.git
cd neural-engine
```

---

## 2. Backend

```bash
cd backend

python -m venv venv
```

### Windows

```bash
venv\Scripts\activate
```

### Linux / macOS

```bash
source venv/bin/activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Create `.env`:

```env
GROQ_API_KEY=your_groq_api_key

NEO4J_URI=bolt://localhost:7687
NEO4J_USERNAME=neo4j
NEO4J_PASSWORD=your_neo4j_password

CONNECTION_STRING=postgresql+psycopg://user:password@host/dbname?sslmode=require
```

---

# 📚 Data Ingestion

Place your research papers inside:

```text
backend/papers/
```

Then run:

```bash
python ingest_batch.py
```

The ingestion pipeline prepares the research documents for vector retrieval.

---

# 🌐 Frontend

```bash
cd frontend
npm install
```

Run the development server:

```bash
npm run dev
```

---

# ⚡ Start Backend

From the `backend` directory:

```bash
uvicorn main:app --reload --port 8000
```

The services will be available at:

```text
Frontend → http://localhost:3000
Backend  → http://localhost:8000
```

---

# 🔌 API Architecture

The frontend communicates with the FastAPI backend through a centralized chat endpoint.

```mermaid
sequenceDiagram
    participant UI as Next.js
    participant API as FastAPI
    participant R as Router
    participant DB as Retrieval Layer
    participant LLM as LLM

    UI->>API: POST /api/chat
    API->>R: Analyze request
    R->>DB: Execute selected retrieval
    DB-->>R: Retrieved context
    R->>LLM: Generate response
    LLM-->>API: Final answer
    API-->>UI: Response + metadata
```

---

# 🎯 Engineering Highlights

### 🧠 Intelligent Routing

Instead of implementing a single RAG pipeline, Neural Engine dynamically selects between multiple retrieval architectures.

### 🔗 Hybrid Retrieval Architecture

Combines different retrieval paradigms according to the semantic and structural characteristics of a query.

### 🕸️ Knowledge Graph Reasoning

Uses Neo4j to model relationships between research entities and support multi-hop exploration.

### 🛡️ Retrieval Verification

Introduces an LLM-based grading stage before generation to improve contextual relevance.

### 👁️ Multi-Modal Research

Extends RAG beyond text by allowing the system to reason over research images and diagrams.

### 📊 Explainable Retrieval

Graph-based responses can be visually inspected through an interactive frontend graph.

---

# 🔬 Example Research Queries

```text
"What is the architecture of ResNet?"

"Which papers introduced attention-based image models?"

"Find the relationship between Transformer, BERT and GPT."

"Which datasets were used to evaluate this algorithm?"

"Verify whether this paper actually uses contrastive learning."

[Upload Architecture Diagram]
"Explain the components of this architecture."
```

The system determines the appropriate retrieval strategy automatically.

---

# 🗺️ Roadmap

```text
[x] Hybrid Vector RAG
[x] PostgreSQL + pgvector
[x] Agentic Routing
[x] Graph RAG
[x] Neo4j Integration
[x] Corrective RAG
[x] Multi-Modal Vision RAG
[x] Interactive Graph Visualization

[ ] Web Search Integration
[ ] Citation-aware generation
[ ] Research-paper comparison engine
[ ] Automatic knowledge graph construction
[ ] Long-term research memory
[ ] Multi-agent research planning
[ ] Evaluation & benchmarking framework
```

---

# 🧪 Future Evaluation

Future iterations will introduce a dedicated evaluation framework measuring:

```mermaid
flowchart LR
    A["Evaluation Dataset"] --> B["Retrieval Evaluation"]
    A --> C["Generation Evaluation"]
    A --> D["Routing Evaluation"]

    B --> E["Recall@K"]
    B --> F["Precision@K"]

    C --> G["Faithfulness"]
    C --> H["Answer Relevance"]

    D --> I["Routing Accuracy"]
    D --> J["Pipeline Efficiency"]
```

---

# 💡 Why Neural Engine?

The central idea behind Neural Engine is simple:

> **Different questions require different retrieval strategies.**

A vector database is excellent for semantic similarity.

A knowledge graph is better for relationships.

Corrective RAG is useful when retrieval quality needs verification.

Vision models are necessary when the information exists inside an image.

Neural Engine brings these capabilities together behind a single autonomous interface.

---

# 👨‍💻 Author

**Faaiz Imtiaz**

Artificial Intelligence Engineer | RAG | LLMs | Agentic AI | Generative AI

<p align="center">
  <em>Building intelligent systems that retrieve, reason, verify, and act.</em>
</p>

---

<p align="center">
  ⭐ If you found Neural Engine interesting, consider giving the repository a star.
</p>

<p align="center">
  <img src="https://capsule-render.vercel.app/api?type=waving&color=0:7C3AED,100:00D9FF&height=120&section=footer" />
</p>
