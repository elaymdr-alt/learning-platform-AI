import type { ContentPack } from '../types.js';

/** Machine-drafted by scripts/generate-content.mts, then cleaned by scripts/review-content.mts. Awaiting human review. */
export const pack: ContentPack = {
  "pack_id": "rag-and-embedding-foundations-draft",
  "domain_slug": "rag-and-embedding",
  "title": "Introductory Course to RAG and Embedding",
  "language": "en",
  "origin": "model",
  "source": {
    "source_id": "src_rag-and-embedding-foundations-draft",
    "title": "Rag And Embedding foundations (machine-drafted course, awaiting review)",
    "uri": "internal://content/rag-and-embedding-foundations-draft",
    "version_label": "0.1.0-draft",
    "license": "internal"
  },
  "units": [
    {
      "unit_id": "unt_rag-and-embedding-basics-of-text-and-embeddings",
      "title": "What Are Text and Embeddings?",
      "objective": "Explain what text and embeddings are and why they matter for RAG.",
      "skill_ids": [
        "skl_rag-and-embedding-basics-of-text-and-embeddings"
      ],
      "prerequisite_unit_ids": [],
      "difficulty": "introductory",
      "target_capability": 0.8,
      "estimated_minutes": 20,
      "exit_criteria": "You can describe the difference between raw text and its vector representation.",
      "mastery_criteria": {
        "required_aspects": [
          "knowledge",
          "practical_skill"
        ],
        "mastery_threshold": 0.7,
        "min_evidence_count": 4,
        "min_confidence": 0.4,
        "allow_assessment_gate": true
      },
      "expected_evidence": [
        "activity_completion",
        "assessment_result"
      ],
      "suggested_activity_types": [
        "explain",
        "guided_practice",
        "assessment"
      ]
    },
    {
      "unit_id": "unt_rag-and-embedding-choosing-and-using-embedding-models",
      "title": "Choosing and Using Embedding Models",
      "objective": "Select an appropriate embedding model for a given task.",
      "skill_ids": [
        "skl_rag-and-embedding-choosing-and-using-embedding-models"
      ],
      "prerequisite_unit_ids": [
        "unt_rag-and-embedding-basics-of-text-and-embeddings"
      ],
      "difficulty": "introductory",
      "target_capability": 0.8,
      "estimated_minutes": 25,
      "exit_criteria": "You can pick a pre-trained embedding model and generate vectors for sample sentences.",
      "mastery_criteria": {
        "required_aspects": [
          "knowledge",
          "practical_skill"
        ],
        "mastery_threshold": 0.7,
        "min_evidence_count": 4,
        "min_confidence": 0.4,
        "allow_assessment_gate": true
      },
      "expected_evidence": [
        "activity_completion"
      ],
      "suggested_activity_types": [
        "worked_example",
        "guided_practice",
        "independent_practice"
      ]
    },
    {
      "unit_id": "unt_rag-and-embedding-building-a-simple-rag-pipeline",
      "title": "Building a Simple RAG Pipeline",
      "objective": "Construct a basic retrieval-augmented generation workflow.",
      "skill_ids": [
        "skl_rag-and-embedding-building-a-simple-rag-pipeline"
      ],
      "prerequisite_unit_ids": [
        "unt_rag-and-embedding-choosing-and-using-embedding-models"
      ],
      "difficulty": "intermediate",
      "target_capability": 0.85,
      "estimated_minutes": 30,
      "exit_criteria": "You can implement a minimal RAG pipeline that retrieves context and generates an answer.",
      "mastery_criteria": {
        "required_aspects": [
          "knowledge",
          "practical_skill"
        ],
        "mastery_threshold": 0.7,
        "min_evidence_count": 4,
        "min_confidence": 0.4,
        "allow_assessment_gate": true
      },
      "expected_evidence": [
        "activity_completion",
        "problem_solving"
      ],
      "suggested_activity_types": [
        "explain",
        "guided_practice",
        "problem_solving"
      ]
    },
    {
      "unit_id": "unt_rag-and-embedding-optimizing-retrieval-and-context-quality",
      "title": "Optimizing Retrieval and Context Quality",
      "objective": "Improve retrieval effectiveness by tuning indexing and query strategies.",
      "skill_ids": [
        "skl_rag-and-embedding-optimizing-retrieval-and-context-quality"
      ],
      "prerequisite_unit_ids": [
        "unt_rag-and-embedding-building-a-simple-rag-pipeline"
      ],
      "difficulty": "intermediate",
      "target_capability": 0.85,
      "estimated_minutes": 35,
      "exit_criteria": "You can adjust indexing parameters and evaluate retrieval results to enhance answer relevance.",
      "mastery_criteria": {
        "required_aspects": [
          "knowledge",
          "practical_skill"
        ],
        "mastery_threshold": 0.7,
        "min_evidence_count": 4,
        "min_confidence": 0.4,
        "allow_assessment_gate": true
      },
      "expected_evidence": [
        "activity_completion",
        "problem_solving"
      ],
      "suggested_activity_types": [
        "worked_example",
        "independent_practice",
        "problem_solving"
      ]
    },
    {
      "unit_id": "unt_rag-and-embedding-advanced-rag-techniques-and-best-practices",
      "title": "Advanced RAG Techniques and Best Practices",
      "objective": "Apply advanced RAG techniques such as multi-step retrieval and prompt engineering.",
      "skill_ids": [
        "skl_rag-and-embedding-advanced-rag-techniques-and-best-practices"
      ],
      "prerequisite_unit_ids": [
        "unt_rag-and-embedding-optimizing-retrieval-and-context-quality"
      ],
      "difficulty": "advanced",
      "target_capability": 0.85,
      "estimated_minutes": 40,
      "exit_criteria": "You can design and evaluate a sophisticated RAG system with multiple retrieval strategies and optimized prompts.",
      "mastery_criteria": {
        "required_aspects": [
          "knowledge",
          "practical_skill"
        ],
        "mastery_threshold": 0.7,
        "min_evidence_count": 4,
        "min_confidence": 0.4,
        "allow_assessment_gate": true
      },
      "expected_evidence": [
        "problem_solving",
        "practical_task"
      ],
      "suggested_activity_types": [
        "problem_solving",
        "worked_example",
        "review"
      ]
    }
  ],
  "skills": [
    {
      "skill_id": "skl_rag-and-embedding-basics-of-text-and-embeddings",
      "label": "What Are Text Embeddings",
      "capability_aspects": [
        "knowledge",
        "conceptual_understanding"
      ],
      "explanation": "Text is the raw language we write or speak, such as sentences and paragraphs. An embedding is a numerical vector that captures the meaning of that text in a compact form. By converting words into vectors, models can measure similarity, retrieve relevant information, and power systems like RAG. Embeddings preserve semantic relationships, so similar texts have nearby vectors, making them essential for tasks like search, recommendation, and question answering.",
      "worked_example": "Sentence: 'The quick brown fox jumps over the lazy dog.' Embedding (example): [0.12, -0.45, 0.33, 0.78, -0.21]. This vector captures the overall meaning, allowing the system to compare it with other vectors.",
      "misconception_hint": "A common mistake is thinking embeddings are just word counts; they actually represent semantic meaning.",
      "key_points": [
        "Text is raw language",
        "Embeddings are numeric vectors",
        "They capture semantic meaning",
        "They enable similarity search"
      ],
      "questions": [
        {
          "question_id": "qst_rag-and-embedding-basics-of-text-and-embeddings-1",
          "version_id": "qvr_rag-and-embedding-basics-of-text-and-embeddings-1-1",
          "prompt": "What is a text embedding?",
          "expected_answer": "vector representing meaning",
          "rubric": [
            "Identifies vector nature",
            "Mentions meaning"
          ],
          "difficulty": 0.3,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_rag-and-embedding-basics-of-text-and-embeddings-2",
          "version_id": "qvr_rag-and-embedding-basics-of-text-and-embeddings-2-1",
          "prompt": "Why are embeddings used in RAG?",
          "expected_answer": "Find similar docs",
          "rubric": [
            "Explains retrieval purpose",
            "Uses key term"
          ],
          "difficulty": 0.4,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_rag-and-embedding-basics-of-text-and-embeddings-3",
          "version_id": "qvr_rag-and-embedding-basics-of-text-and-embeddings-3-1",
          "prompt": "Which of the following best describes an embedding?",
          "expected_answer": "A numeric vector",
          "rubric": [
            "Selects correct definition",
            "Rejects distractors"
          ],
          "difficulty": 0.5,
          "format": "multiple_choice",
          "capability_level": "understanding",
          "options": [
            "A dictionary definition",
            "A numeric vector",
            "A handwritten note",
            "A sentence length"
          ]
        }
      ]
    },
    {
      "skill_id": "skl_rag-and-embedding-choosing-and-using-embedding-models",
      "label": "Choosing Embedding Models",
      "capability_aspects": [
        "knowledge",
        "conceptual_understanding"
      ],
      "explanation": "Choosing the right embedding model depends on your task, hardware, and data. Start by defining the text length you’ll encode—short sentences work well with compact models like all‑MiniLM‑L6‑v2, while longer documents may need larger models such as BERT‑base. Consider whether you need domain‑specific knowledge; fine‑tuning a pre‑trained model can boost relevance. Decide between open‑source and proprietary options based on cost, licensing, and customization needs. Finally, benchmark a few candidates using the downstream metric you care about, such as retrieval accuracy or clustering quality.",
      "worked_example": "Goal: cluster product reviews. Choose all‑MiniLM‑L6‑v2 (fast, good for short text). Load with sentence_transformers, encode each review, then apply k‑means(3) to group similar opinions. The resulting clusters reveal common themes like price, durability, and support.",
      "misconception_hint": "A common mistake is assuming larger models always give better results; you must also consider speed, memory, and task fit.",
      "key_points": [
        "Model size vs speed trade‑off",
        "Domain‑specific fine‑tuning",
        "Open‑source vs proprietary options",
        "Evaluating with downstream metrics"
      ],
      "questions": [
        {
          "question_id": "qst_rag-and-embedding-choosing-and-using-embedding-models-1",
          "version_id": "qvr_rag-and-embedding-choosing-and-using-embedding-models-1-1",
          "prompt": "Which embedding model is a good default for short text similarity on a CPU?",
          "expected_answer": "all-MiniLM-L6-v2",
          "rubric": [
            "recognizes default choice",
            "understands CPU constraints"
          ],
          "difficulty": 0.3,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_rag-and-embedding-choosing-and-using-embedding-models-2",
          "version_id": "qvr_rag-and-embedding-choosing-and-using-embedding-models-2-1",
          "prompt": "What is a key advantage of using a domain‑specific fine‑tuned model?",
          "expected_answer": "Better relevance",
          "rubric": [
            "identifies domain benefit",
            "explains fine‑tuning value"
          ],
          "difficulty": 0.4,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_rag-and-embedding-choosing-and-using-embedding-models-3",
          "version_id": "qvr_rag-and-embedding-choosing-and-using-embedding-models-3-1",
          "prompt": "Which of the following statements about embedding models is true?",
          "expected_answer": "Open‑source models are free",
          "rubric": [
            "identifies cost advantage",
            "recognizes open‑source benefit"
          ],
          "difficulty": 0.5,
          "format": "multiple_choice",
          "capability_level": "application",
          "options": [
            "All models require expensive proprietary licenses",
            "Embedding models always outperform TF‑IDF on any task",
            "Open‑source models are free",
            "Larger models are always faster to compute"
          ]
        }
      ]
    },
    {
      "skill_id": "skl_rag-and-embedding-building-a-simple-rag-pipeline",
      "label": "Simple RAG Pipeline",
      "capability_aspects": [
        "conceptual_understanding",
        "practical_skill"
      ],
      "explanation": "Building a simple RAG pipeline starts by turning the user’s question into a vector using an embedding model. This vector is then searched against a collection of stored documents to find the most relevant passages. The retrieved texts are combined with a prompt template that tells the language model how to use the context. Finally, the model generates an answer based on both its training knowledge and the supplied context, producing more accurate and up‑to‑date responses.",
      "worked_example": "# Example RAG pipeline\nquery = \"What causes rain?\"\nquery_vec = embed_model.embed_query(query)\ndocs = vector_store.similarity_search_by_vector(query_vec, k=3)\ncontext = \"\\n\".join([doc.page_content for doc in docs])\nprompt = f\"Use the following context to answer: {context}\\nQuestion: {query}\"\nanswer = llm.invoke(prompt)\nprint(answer)",
      "misconception_hint": "A common mistake is to skip embedding the query, which leads to irrelevant retrieval.",
      "key_points": [
        "Embed the user query",
        "Retrieve relevant documents",
        "Combine context with prompt",
        "Generate answer with LLM"
      ],
      "questions": [
        {
          "question_id": "qst_rag-and-embedding-building-a-simple-rag-pipeline-1",
          "version_id": "qvr_rag-and-embedding-building-a-simple-rag-pipeline-1-1",
          "prompt": "What is the purpose of embedding the user query in a RAG pipeline?",
          "expected_answer": "Convert query to vector",
          "rubric": [
            "Identifies embedding purpose",
            "Links to retrieval"
          ],
          "difficulty": 0.3,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_rag-and-embedding-building-a-simple-rag-pipeline-2",
          "version_id": "qvr_rag-and-embedding-building-a-simple-rag-pipeline-2-1",
          "prompt": "Name one step that ensures the retrieved context is used effectively.",
          "expected_answer": "Add context to prompt",
          "rubric": [
            "Mentions context integration",
            "Describes usage"
          ],
          "difficulty": 0.4,
          "format": "short_answer",
          "capability_level": "application"
        },
        {
          "question_id": "qst_rag-and-embedding-building-a-simple-rag-pipeline-3",
          "version_id": "qvr_rag-and-embedding-building-a-simple-rag-pipeline-3-1",
          "prompt": "Which component is responsible for converting text into vectors?",
          "expected_answer": "Embedding Model",
          "rubric": [
            "Identifies embedding component",
            "Selects correct model"
          ],
          "difficulty": 0.2,
          "format": "multiple_choice",
          "capability_level": "memorization",
          "options": [
            "Document Loader",
            "Prompt Template",
            "LLM",
            "Embedding Model"
          ]
        }
      ]
    },
    {
      "skill_id": "skl_rag-and-embedding-optimizing-retrieval-and-context-quality",
      "label": "Optimizing Retrieval and Context Quality",
      "capability_aspects": [
        "practical_skill",
        "application"
      ],
      "explanation": "To get better results from a RAG system, you need to fine‑tune both how you store information and how you ask for it. Choose an appropriate text chunk size so each piece contains enough context without becoming too generic. Add metadata filters to narrow searches to relevant documents. Combine vector similarity with keyword search (hybrid retrieval) to catch both semantic and exact matches. Adjust the similarity threshold to balance precision and recall, and consider re‑ranking retrieved passages to surface the most useful ones. These steps together improve how well the system retrieves and presents information.",
      "worked_example": "Suppose you have a 10‑page policy document. You split it into 200‑word chunks (optimal size). You embed each chunk and store them in a vector index, adding a metadata field \"section\" (e.g., Introduction, Pricing). When a user asks \"What are the refund rules?\", you perform a hybrid search: first retrieve vectors similar to the query, then filter results where section = \"Pricing\". Finally, you set a similarity threshold of 0.75 and re‑rank the top 5 results by keyword match for \"refund\". The final context now contains concise, relevant paragraphs directly answering the question.",
      "misconception_hint": "You might think larger chunks always give better context, but they can dilute relevance and increase noise.",
      "key_points": [
        "Choose optimal chunk size",
        "Use metadata filters",
        "Combine vector and keyword search",
        "Tune similarity threshold"
      ],
      "questions": [
        {
          "question_id": "qst_rag-and-embedding-optimizing-retrieval-and-context-quality-1",
          "version_id": "qvr_rag-and-embedding-optimizing-retrieval-and-context-quality-1-1",
          "prompt": "What is one way to improve retrieval recall when using embeddings?",
          "expected_answer": "Use hybrid search",
          "rubric": [
            "Identify technique",
            "Explain benefit"
          ],
          "difficulty": 0.5,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_rag-and-embedding-optimizing-retrieval-and-context-quality-2",
          "version_id": "qvr_rag-and-embedding-optimizing-retrieval-and-context-quality-2-1",
          "prompt": "Why might a very large text chunk reduce context quality?",
          "expected_answer": "It dilutes relevance",
          "rubric": [
            "Explain impact",
            "Link to context"
          ],
          "difficulty": 0.6,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_rag-and-embedding-optimizing-retrieval-and-context-quality-3",
          "version_id": "qvr_rag-and-embedding-optimizing-retrieval-and-context-quality-3-1",
          "prompt": "Which of the following is NOT a common strategy for optimizing retrieval quality?",
          "expected_answer": "Increasing embedding dimensionality",
          "rubric": [
            "Select correct option",
            "Explain why others help"
          ],
          "difficulty": 0.4,
          "format": "multiple_choice",
          "capability_level": "memorization",
          "options": [
            "Increasing embedding dimensionality",
            "Using metadata filters",
            "Applying query re‑ranking",
            "Tuning similarity threshold"
          ]
        }
      ]
    },
    {
      "skill_id": "skl_rag-and-embedding-advanced-rag-techniques-and-best-practices",
      "label": "Advanced RAG Techniques",
      "capability_aspects": [
        "practical_skill",
        "application"
      ],
      "explanation": "Advanced RAG techniques go beyond simple retrieval by adding multiple stages to improve answer quality. Multi‑step retrieval may combine dense and sparse searches, re‑rank results, and even query expansion. Prompt engineering then crafts instructions that tell the model how to use the retrieved context, encouraging step‑by‑step reasoning or concise summaries. Caching and latency optimizations keep responses fast, while evaluation metrics guide iterative improvements. Mastering these practices helps build systems that are both accurate and efficient, handling complex queries reliably.",
      "worked_example": "1. Query: “What causes climate change?” → Dense retrieval finds articles on greenhouse gases. 2. Re‑ranker orders them by relevance. 3. Prompt: “List the top three primary causes in bullet form.” 4. Model uses ranked context to generate a concise bullet list.",
      "misconception_hint": "A common mistake is skipping re‑ranking, which can let irrelevant documents slip into the answer.",
      "key_points": [
        "Multi‑step retrieval pipelines",
        "Prompt engineering for context use",
        "Re‑ranking and relevance scoring",
        "Caching and latency optimization"
      ],
      "questions": [
        {
          "question_id": "qst_rag-and-embedding-advanced-rag-techniques-and-best-practices-1",
          "version_id": "qvr_rag-and-embedding-advanced-rag-techniques-and-best-practices-1-1",
          "prompt": "What is the purpose of using a re‑ranker in a RAG pipeline?",
          "expected_answer": "Improve retrieval relevance",
          "rubric": [
            "Identify re‑ranker role",
            "Explain relevance improvement"
          ],
          "difficulty": 0.6,
          "format": "short_answer",
          "capability_level": "understanding"
        },
        {
          "question_id": "qst_rag-and-embedding-advanced-rag-techniques-and-best-practices-2",
          "version_id": "qvr_rag-and-embedding-advanced-rag-techniques-and-best-practices-2-1",
          "prompt": "Describe how a chain‑of‑thought prompt helps the model generate answers.",
          "expected_answer": "Guides step‑by‑step reasoning",
          "rubric": [
            "Explain chain‑of‑thought",
            "Link to reasoning steps"
          ],
          "difficulty": 0.7,
          "format": "short_answer",
          "capability_level": "understanding"
        }
      ]
    }
  ]
};
