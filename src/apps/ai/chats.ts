import { create } from '../../store/create';

export type Role = 'user' | 'assistant' | 'notice';

export interface Message {
  id: string;
  role: Role;
  content: string;
  createdAt: number;
  /** Assistant metadata */
  provider?: string;
  model?: string;
  ms?: number;
  pending?: boolean;
  stopped?: boolean;
  error?: string;
}

export interface Chat {
  id: string;
  title: string;
  createdAt: number;
  updatedAt: number;
  messages: Message[];
  /** Pre-written sample shown in demo mode. Never sent to a model and never presented as generated. */
  example?: boolean;
}

const KEY = 'neelabh-ai:chats';
const MAX_CHATS = 40;

export const uid = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;

function load(): Chat[] {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return [];
    const list = JSON.parse(raw) as Chat[];
    // A reload can interrupt a stream; mark those replies as stopped rather than spinning forever.
    return list.filter((c) => !c.example).map((c) => ({ ...c, messages: c.messages.map((m) => (m.pending ? { ...m, pending: false, stopped: true } : m)) }));
  } catch {
    return [];
  }
}

let saveTimer = 0;
function save(chats: Chat[]) {
  clearTimeout(saveTimer);
  saveTimer = window.setTimeout(() => {
    try {
      window.localStorage.setItem(KEY, JSON.stringify(chats.filter((c) => !c.example && c.messages.length).slice(0, MAX_CHATS)));
    } catch {
      /* storage full or blocked — chats last for this session */
    }
  }, 300);
}

export const titleFrom = (text: string) => {
  const t = text.replace(/\s+/g, ' ').trim();
  return t.length > 48 ? `${t.slice(0, 46)}…` : t || 'New chat';
};

interface ChatState {
  chats: Chat[];
  activeId: string | null;
  newChat: () => string;
  select: (id: string | null) => void;
  rename: (id: string, title: string) => void;
  remove: (id: string) => void;
  clear: (id: string) => void;
  update: (id: string, fn: (c: Chat) => Chat) => void;
  addExamples: (examples: Chat[]) => void;
}

export const useChats = create<ChatState>((set, get) => {
  const commit = (chats: Chat[], extra: Partial<ChatState> = {}) => {
    set({ chats, ...extra });
    save(chats);
  };
  const initial = load();
  return {
    chats: initial,
    activeId: initial[0]?.id ?? null,
    newChat: () => {
      const cur = get().chats.find((c) => c.id === get().activeId);
      if (cur && !cur.messages.length && !cur.example) return cur.id;
      const chat: Chat = { id: uid(), title: 'New chat', createdAt: Date.now(), updatedAt: Date.now(), messages: [] };
      commit([chat, ...get().chats], { activeId: chat.id });
      return chat.id;
    },
    select: (activeId) => set({ activeId }),
    rename: (id, title) => commit(get().chats.map((c) => (c.id === id ? { ...c, title: title.trim() || c.title } : c))),
    remove: (id) => {
      const chats = get().chats.filter((c) => c.id !== id);
      commit(chats, { activeId: get().activeId === id ? (chats[0]?.id ?? null) : get().activeId });
    },
    clear: (id) => commit(get().chats.map((c) => (c.id === id ? { ...c, messages: [], title: 'New chat', updatedAt: Date.now() } : c))),
    update: (id, fn) => commit(get().chats.map((c) => (c.id === id ? fn(c) : c))),
    addExamples: (examples) => {
      const have = new Set(get().chats.map((c) => c.id));
      const add = examples.filter((e) => !have.has(e.id));
      if (add.length) set({ chats: [...get().chats, ...add] });
    },
  };
});

/** Pre-written sample conversations for demo mode. Labelled in the UI as not generated. */
export const EXAMPLES: Chat[] = [
  {
    id: 'example-rag',
    title: 'Example · How RAG works',
    createdAt: 0,
    updatedAt: 0,
    example: true,
    messages: [
      { id: 'ex1u', role: 'user', content: 'Explain retrieval-augmented generation (RAG) in a few steps, with a tiny Python sketch.', createdAt: 0 },
      {
        id: 'ex1a',
        role: 'assistant',
        createdAt: 0,
        content: `**Retrieval-augmented generation** gives a language model relevant documents at question time, so answers are grounded in your data instead of only the model's training.

1. **Chunk** your documents into passages (a few hundred tokens each).
2. **Embed** every chunk into a vector and store it in a vector index.
3. **Retrieve** the chunks closest to the user's question.
4. **Augment** the prompt with those chunks as context.
5. **Generate** the answer, ideally citing which chunks it used.

\`\`\`python
def answer(question, index, embed, llm, k=4):
    q_vec = embed(question)
    chunks = index.search(q_vec, top_k=k)          # nearest neighbours
    context = "\\n\\n".join(c.text for c in chunks)
    prompt = f"Use only this context:\\n{context}\\n\\nQuestion: {question}"
    return llm(prompt)
\`\`\`

| Step | Typical tool |
|---|---|
| Embeddings | sentence-transformers, provider embedding APIs |
| Index | FAISS, pgvector, Chroma |
| Generation | Llama 3, Gemini |`,
      },
    ],
  },
  {
    id: 'example-debounce',
    title: 'Example · Debounced search in React',
    createdAt: 0,
    updatedAt: 0,
    example: true,
    messages: [
      { id: 'ex2u', role: 'user', content: 'Write a small React hook that debounces a search input.', createdAt: 0 },
      {
        id: 'ex2a',
        role: 'assistant',
        createdAt: 0,
        content: `Here's a typed \`useDebounce\` hook — the value only updates after the user stops typing for \`delay\` ms:

\`\`\`tsx
import { useEffect, useState } from 'react';

export function useDebounce<T>(value: T, delay = 300): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(id); // cancel if value changes again
  }, [value, delay]);
  return debounced;
}

// Usage
function Search() {
  const [q, setQ] = useState('');
  const query = useDebounce(q, 300);
  useEffect(() => {
    if (query) fetch(\`/api/search?q=\${encodeURIComponent(query)}\`);
  }, [query]);
  return <input value={q} onChange={(e) => setQ(e.target.value)} />;
}
\`\`\`

> Cleaning up the timeout in the effect is what makes it a debounce: every keystroke cancels the previous timer.`,
      },
    ],
  },
];
