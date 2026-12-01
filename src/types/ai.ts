export type AIProvider = 'gemini' | 'openai' | 'anthropic' | 'local';

export interface AIMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: number;
  diffProposal?: {
    filePath: string;
    originalContent: string;
    newContent: string;
    explanation: string;
    status: 'pending' | 'accepted' | 'rejected';
  };
  toolCalls?: {
    tool: string;
    args: Record<string, any>;
    result?: string;
  }[];
}

export interface AIThread {
  id: string;
  title: string;
  messages: AIMessage[];
  createdAt: number;
  updatedAt: number;
}
