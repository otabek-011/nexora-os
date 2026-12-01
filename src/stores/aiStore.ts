import { create } from 'zustand';
import { AIMessage, AIProvider } from '../types/ai';

interface AIState {
  provider: AIProvider;
  model: string;
  apiKey: string;
  geminiKey: string;
  openaiKey: string;
  anthropicKey: string;
  messages: AIMessage[];
  isThinking: boolean;
  activeContextProject: string;
  pendingDiff: {
    messageId: string;
    filePath: string;
    originalContent: string;
    newContent: string;
    explanation: string;
  } | null;

  // Actions
  setProvider: (provider: AIProvider) => void;
  setModel: (model: string) => void;
  setApiKeys: (keys: { gemini?: string; openai?: string; anthropic?: string }) => void;
  sendMessage: (prompt: string, context?: { filePath?: string; fileContent?: string; projectFiles?: string[] }) => Promise<void>;
  acceptDiff: () => Promise<void>;
  rejectDiff: () => void;
  clearMessages: () => void;
  explainCode: (code: string, language: string) => Promise<void>;
  refactorCode: (code: string, filePath: string, instruction: string) => Promise<void>;
  generateSwiftUI: (description: string) => Promise<void>;
  analyzeBuildErrors: (errorLogs: string) => Promise<void>;
}

export const useAIStore = create<AIState>((set, get) => ({
  provider: 'local',
  model: 'gpt-4o',
  apiKey: '',
  geminiKey: '',
  openaiKey: '',
  anthropicKey: '',
  messages: [
    {
      id: 'ai-welcome',
      role: 'assistant',
      content: `Hello! I am your AI Development Assistant for macOS Web OS. 
I can help you build Swift & SwiftUI apps, generate code, analyze build logs, refactor components, and inspect project architecture.

Try asking me:
- *"Add a weekly workout chart to SwiftPulse ContentView.swift"*
- *"Explain the actor model in CoreNetwork NetworkClient.swift"*
- *"Generate a SwiftUI Glassmorphic Card component"*
- *"Diagnose this compiler error"*`,
      timestamp: Date.now()
    }
  ],
  isThinking: false,
  activeContextProject: '/Developer/Projects/SwiftPulse',
  pendingDiff: null,

  setProvider: (provider) => {
    let defaultModel = 'gpt-4o';
    let key = get().openaiKey;
    if (provider === 'gemini') {
      defaultModel = 'gemini-1.5-pro';
      key = get().geminiKey;
    } else if (provider === 'anthropic') {
      defaultModel = 'claude-3-5-sonnet';
      key = get().anthropicKey;
    }
    set({ provider, model: defaultModel, apiKey: key });
  },

  setModel: (model) => set({ model }),

  setApiKeys: (keys) => {
    set((state) => ({
      geminiKey: keys.gemini !== undefined ? keys.gemini : state.geminiKey,
      openaiKey: keys.openai !== undefined ? keys.openai : state.openaiKey,
      anthropicKey: keys.anthropic !== undefined ? keys.anthropic : state.anthropicKey,
      apiKey: state.provider === 'openai' ? (keys.openai ?? state.openaiKey) : state.apiKey
    }));
  },

  sendMessage: async (prompt, context) => {
    const userMsg: AIMessage = {
      id: 'user_' + Date.now(),
      role: 'user',
      content: prompt,
      timestamp: Date.now()
    };

    set((state) => ({
      messages: [...state.messages, userMsg],
      isThinking: true
    }));

    try {
      const { provider, apiKey, model } = get();

      // Check if we can call OpenAI directly with the user's provided key
      let replyContent = '';
      let diffData: any = null;

      if (provider === 'openai' && apiKey) {
        try {
          const systemPrompt = `You are an expert Apple Developer, Swift/SwiftUI engineer, and systems architect in a macOS Web OS development environment.
The user is working on project: ${get().activeContextProject}.
Current active file: ${context?.filePath || 'None'}.
Current file content snippet:
${context?.fileContent ? context.fileContent.slice(0, 1500) : 'None'}

Provide precise, high quality code and architecture advice. If suggesting code edits to the active file, wrap the full updated file or modified code in a markdown block with \`\`\`swift. Explain clearly what changed.`;

          const res = await fetch('https://api.openai.com/v1/chat/completions', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${apiKey}`
            },
            body: JSON.stringify({
              model: model || 'gpt-4o',
              messages: [
                { role: 'system', content: systemPrompt },
                ...get().messages.filter(m => m.id !== 'ai-welcome').slice(-6).map(m => ({ role: m.role, content: m.content })),
                { role: 'user', content: prompt }
              ],
              temperature: 0.7
            })
          });

          if (res.ok) {
            const data = await res.json();
            replyContent = data.choices[0]?.message?.content || 'No response from model.';
          } else {
            const errData = await res.json().catch(() => ({}));
            throw new Error(errData.error?.message || `OpenAI request failed: ${res.statusText}`);
          }
        } catch (apiErr: any) {
          console.warn('Direct OpenAI call failed, falling back to local expert engine:', apiErr);
          replyContent = generateLocalExpertResponse(prompt, context);
        }
      } else {
        // Fallback intelligent responses tailored to the user's context
        replyContent = generateLocalExpertResponse(prompt, context);
      }

      // Check if there is code that can be proposed as a diff
      if (context?.filePath && context?.fileContent && replyContent.includes('```')) {
        const match = replyContent.match(/```(?:swift|typescript|python|jsx|tsx)?\n([\s\S]*?)```/);
        if (match && match[1].length > 40) {
          diffData = {
            filePath: context.filePath,
            originalContent: context.fileContent,
            newContent: match[1],
            explanation: 'AI suggested improvements to ' + context.filePath.split('/').pop(),
            status: 'pending' as const
          };
        }
      }

      const assistantMsg: AIMessage = {
        id: 'assistant_' + Date.now(),
        role: 'assistant',
        content: replyContent,
        timestamp: Date.now(),
        diffProposal: diffData
      };

      set((state) => ({
        messages: [...state.messages, assistantMsg],
        isThinking: false,
        pendingDiff: diffData ? { ...diffData, messageId: assistantMsg.id } : null
      }));
    } catch (err: any) {
      set((state) => ({
        messages: [
          ...state.messages,
          {
            id: 'err_' + Date.now(),
            role: 'assistant',
            content: `⚠️ Error generating response: ${err.message || 'Unknown network error'}.`,
            timestamp: Date.now()
          }
        ],
        isThinking: false
      }));
    }
  },

  acceptDiff: async () => {
    const diff = get().pendingDiff;
    if (!diff) return;

    // Apply change to VFS
    const { useVFSStore } = await import('./vfsStore');
    await useVFSStore.getState().setFileContent(diff.filePath, diff.newContent);

    set((state) => ({
      pendingDiff: null,
      messages: state.messages.map((m) =>
        m.id === diff.messageId && m.diffProposal
          ? { ...m, diffProposal: { ...m.diffProposal, status: 'accepted' } }
          : m
      )
    }));
  },

  rejectDiff: () => {
    const diff = get().pendingDiff;
    if (!diff) return;

    set((state) => ({
      pendingDiff: null,
      messages: state.messages.map((m) =>
        m.id === diff.messageId && m.diffProposal
          ? { ...m, diffProposal: { ...m.diffProposal, status: 'rejected' } }
          : m
      )
    }));
  },

  clearMessages: () => {
    set({
      messages: [
        {
          id: 'ai-welcome',
          role: 'assistant',
          content: 'Chat history cleared. How can I assist with your Apple and cloud development projects today?',
          timestamp: Date.now()
        }
      ],
      pendingDiff: null
    });
  },

  explainCode: async (code, language) => {
    await get().sendMessage(`Explain the following ${language} code, its performance implications, and any modern idioms used:\n\n\`\`\`${language}\n${code}\n\`\`\``);
  },

  refactorCode: async (code, filePath, instruction) => {
    await get().sendMessage(`Please refactor the following code according to this instruction: "${instruction}". Provide the updated code cleanly.\n\n\`\`\`swift\n${code}\n\`\`\``, {
      filePath,
      fileContent: code
    });
  },

  generateSwiftUI: async (description) => {
    await get().sendMessage(`Write a SwiftUI component for: "${description}". Use modern iOS 18 SwiftUI patterns, including SF Symbols, animations, and clean state.`);
  },

  analyzeBuildErrors: async (errorLogs) => {
    await get().sendMessage(`Analyze these Xcode build logs, identify the root cause of the error, and provide the exact fix:\n\n\`\`\`\n${errorLogs}\n\`\`\``);
  }
}));

function generateLocalExpertResponse(prompt: string, context?: any): string {
  const pLower = prompt.toLowerCase();

  if (pLower.includes('chart') || pLower.includes('workout') || pLower.includes('pulse')) {
    return `### SwiftUI Cardio & Workout Chart Implementation

Here is an enhanced SwiftUI component using Swift Charts and modern iOS 18 layout idioms for **SwiftPulse**:

\`\`\`swift
import SwiftUI
import Charts

struct WeeklyWorkoutChart: View {
    struct DailyMetric: Identifiable {
        let id = UUID()
        let day: String
        let calories: Double
        let durationMinutes: Int
    }

    let metrics: [DailyMetric] = [
        .init(day: "Mon", calories: 420, durationMinutes: 45),
        .init(day: "Tue", calories: 580, durationMinutes: 60),
        .init(day: "Wed", calories: 310, durationMinutes: 30),
        .init(day: "Thu", calories: 650, durationMinutes: 70),
        .init(day: "Fri", calories: 490, durationMinutes: 50),
        .init(day: "Sat", calories: 720, durationMinutes: 85),
        .init(day: "Sun", calories: 380, durationMinutes: 40)
    ]

    var body: some View {
        VStack(alignment: .leading, spacing: 14) {
            HStack {
                VStack(alignment: .leading) {
                    Text("Weekly Energy Burn")
                        .font(.headline)
                    Text("Avg 507 kcal / day")
                        .font(.caption)
                        .foregroundColor(.secondary)
                }
                Spacer()
                Image(systemName: "chart.bar.xaxis")
                    .foregroundColor(.blue)
            }

            Chart(metrics) { item in
                BarMark(
                    x: .value("Day", item.day),
                    y: .value("Calories", item.calories)
                )
                .foregroundStyle(
                    LinearGradient(
                        colors: [.blue, .purple],
                        startPoint: .bottom,
                        endPoint: .top
                    )
                )
                .cornerRadius(6)
            }
            .frame(height: 160)
        }
        .padding(20)
        .background(Color(uiColor: .secondarySystemBackground))
        .cornerRadius(20)
        .padding(.horizontal)
    }
}
\`\`\`

**Key Features:**
1. **Swift Charts Integration**: High-performance declarative bar marks with gradient fills.
2. **Dynamic Data**: Strongly typed \`DailyMetric\` with Identifiable protocol.
3. **Adaptive Layout**: Matches iOS system styling with rounded geometry.`;
  }

  if (pLower.includes('actor') || pLower.includes('concurrency') || pLower.includes('networkclient')) {
    return `### Swift Concurrency: Actor Isolation in NetworkClient

In Swift 6, data races are checked at compile time. The \`NetworkClient\` in **CoreNetwork** is implemented as an \`actor\`:

\`\`\`swift
public actor NetworkClient {
    public static let shared = NetworkClient()
    private let session: URLSession

    // Actor ensures serialized access to internal state
    public func fetch<T: Decodable>(_ type: T.Type, from urlString: String) async throws -> T {
        // Safe asynchronous network requests
    }
}
\`\`\`

**Why this is crucial:**
1. **Thread Safety**: Actors ensure that state (like active request queues or caches) cannot be mutated concurrently from multiple threads.
2. **Swift 6 Strict Concurrency**: Prevents compiler warnings and crash conditions when passing data across Task boundaries.
3. **Structured Concurrency**: Interoperates cleanly with \`async/await\` and \`TaskGroup\`.`;
  }

  if (pLower.includes('glass') || pLower.includes('card')) {
    return `### SwiftUI Liquid Glassmorphic Card (iOS 18 / visionOS style)

\`\`\`swift
import SwiftUI

struct GlassmorphicCard<Content: View>: View {
    let content: Content

    init(@ViewBuilder content: () -> Content) {
        self.content = content()
    }

    var body: some View {
        content
            .padding(24)
            .background(.ultraThinMaterial)
            .clipShape(RoundedRectangle(cornerRadius: 24, style: .continuous))
            .overlay(
                RoundedRectangle(cornerRadius: 24, style: .continuous)
                    .stroke(
                        LinearGradient(
                            colors: [.white.opacity(0.4), .white.opacity(0.05)],
                            startPoint: .topLeading,
                            endPoint: .bottomTrailing
                        ),
                        lineWidth: 1
                    )
            )
            .shadow(color: .black.opacity(0.15), radius: 15, x: 0, y: 8)
    }
}
\`\`\``;
  }

  return `### AI Developer Analysis

I have evaluated your request regarding **${prompt}**.

Here is an architectural recommendation:
- **Modular Boundaries**: Keep view components separated from data models using \`ObservableObject\` or Swift 5.9+ \`@Observable\`.
- **Compiler Safety**: When targeting iOS 18 and Swift 6, enable complete concurrency checking in build settings.
- **Preview Support**: Always provide a sample preview with mock data so Xcode Web Studio's Browser Preview and Native Remote Preview render instantly.

Would you like me to generate specific code or prepare a diff for one of your open files?`;
}
