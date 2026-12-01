import type { Monaco } from '@monaco-editor/react';

export function configureSwiftLanguage(monaco: Monaco) {
  try {
    // Register Swift language if not registered
    const languages = monaco.languages.getLanguages();
    const hasSwift = languages.some((l: any) => l.id === 'swift');

    if (!hasSwift) {
      monaco.languages.register({ id: 'swift' });
    }

    // Define Monarch tokens for Swift
    monaco.languages.setMonarchTokensProvider('swift', {
      defaultToken: '',
      tokenPostfix: '.swift',

      escapes: /\\(?:[abfnrtv\\"']|x[0-9A-Fa-f]{1,4}|u[0-9A-Fa-f]{4}|U[0-9A-Fa-f]{8})/,

      keywords: [
      'associatedtype', 'class', 'deinit', 'enum', 'extension', 'fileprivate', 'func', 'import',
      'init', 'inout', 'internal', 'let', 'open', 'operator', 'private', 'precedencegroup',
      'protocol', 'public', 'rethrows', 'static', 'struct', 'subscript', 'typealias', 'var',
      'break', 'case', 'catch', 'continue', 'default', 'defer', 'do', 'else', 'fallthrough',
      'for', 'guard', 'if', 'in', 'repeat', 'return', 'throw', 'switch', 'where', 'while',
      'as', 'Any', 'false', 'is', 'nil', 'rethrows', 'super', 'self', 'Self', 'true', 'try',
      'throws', 'actor', 'nonisolated', 'isolated', 'some', 'any', 'macro'
    ],

    attributes: [
      '@State', '@Binding', '@ObservedObject', '@StateObject', '@EnvironmentObject',
      '@Environment', '@AppStorage', '@Published', '@main', '@ViewBuilder', '@Preview',
      '@discardableResult', '@escaping', '@Sendable', '@frozen', '@objc'
    ],

    typeKeywords: [
      'Int', 'Double', 'Float', 'String', 'Bool', 'Character', 'Array', 'Dictionary',
      'Set', 'Optional', 'UUID', 'Date', 'URL', 'View', 'Scene', 'App', 'VStack', 'HStack',
      'ZStack', 'Text', 'Button', 'Image', 'Spacer', 'Divider', 'Color', 'Font',
      'NavigationStack', 'List', 'ScrollView', 'RoundedRectangle', 'Circle'
    ],

    operators: [
      '=', '>', '<', '!', '~', '?', ':', '==', '<=', '>=', '!=',
      '&&', '||', '++', '--', '+', '-', '*', '/', '&', '|', '^', '%',
      '<<', '>>', '>>>', '+=', '-=', '*=', '/=', '&=', '|=', '^=',
      '%=', '<<=', '>>=', '>>>=', '->', '...', '..<'
    ],

    symbols: /[=><!~?:&|+\-*\/\^%]+/,

    tokenizer: {
      root: [
        // Identifiers and keywords
        [/[a-zA-Z_$][\w$]*/, {
          cases: {
            '@keywords': 'keyword',
            '@attributes': 'type.identifier',
            '@typeKeywords': 'type',
            '@default': 'identifier'
          }
        }],

        // Attributes with @
        [/@[a-zA-Z_]\w*/, 'type.identifier'],

        // Whitespace
        { include: '@whitespace' },

        // Delimiters and operators
        [/[{}()\[\]]/, '@brackets'],
        [/[<>](?!@symbols)/, '@brackets'],
        [/@symbols/, {
          cases: {
            '@operators': 'operator',
            '@default': ''
          }
        }],

        // Numbers
        [/\d*\.\d+([eE][\-+]?\d+)?/, 'number.float'],
        [/0[xX][0-9a-fA-F]+/, 'number.hex'],
        [/\d+/, 'number'],

        // Strings
        [/"([^"\\]|\\.)*$/, 'string.invalid'],
        [/"/, { token: 'string.quote', bracket: '@open', next: '@string' }],

        // Characters
        [/'[^\\']'/, 'string'],
        [/(')(@escapes)(')/, ['string', 'string.escape', 'string']],
        [/'/, 'string.invalid']
      ],

      string: [
        [/[^\\"]+/, 'string'],
        [/\\./, 'string.escape'],
        [/"/, { token: 'string.quote', bracket: '@close', next: '@pop' }]
      ],

      whitespace: [
        [/[ \t\r\n]+/, 'white'],
        [/\/\*/, 'comment', '@comment'],
        [/\/\/.*$/, 'comment']
      ],

      comment: [
        [/[^\/*]+/, 'comment'],
        [/\/\*/, 'comment', '@push'],
        ["\\*/", 'comment', '@pop'],
        [/[\/*]/, 'comment']
      ]
    }
  });

  // Provide Swift Autocomplete and SwiftUI snippets
  monaco.languages.registerCompletionItemProvider('swift', {
    provideCompletionItems: (model: any, position: any) => {
      const word = model.getWordUntilPosition(position);
      const range = {
        startLineNumber: position.lineNumber,
        endLineNumber: position.lineNumber,
        startColumn: word.startColumn,
        endColumn: word.endColumn
      };

      const suggestions = [
        {
          label: 'VStack',
          kind: monaco.languages.CompletionItemKind.Snippet,
          insertText: 'VStack(spacing: ${1:12}) {\n\t${2:// content}\n}',
          insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
          documentation: 'Creates a vertical stack layout.',
          range
        },
        {
          label: 'HStack',
          kind: monaco.languages.CompletionItemKind.Snippet,
          insertText: 'HStack(spacing: ${1:12}) {\n\t${2:// content}\n}',
          insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
          documentation: 'Creates a horizontal stack layout.',
          range
        },
        {
          label: 'ZStack',
          kind: monaco.languages.CompletionItemKind.Snippet,
          insertText: 'ZStack {\n\t${1:// content}\n}',
          insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
          documentation: 'Creates an overlaying depth stack layout.',
          range
        },
        {
          label: 'Button',
          kind: monaco.languages.CompletionItemKind.Snippet,
          insertText: 'Button(action: {\n\t${1:// action}\n}) {\n\tText("${2:Click Me}")\n}',
          insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
          documentation: 'SwiftUI standard interactive button.',
          range
        },
        {
          label: 'NavigationStack',
          kind: monaco.languages.CompletionItemKind.Snippet,
          insertText: 'NavigationStack {\n\t${1:ContentView()}\n\t\t.navigationTitle("${2:Title}")\n}',
          insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
          documentation: 'Container that enables navigation across a stack of views.',
          range
        },
        {
          label: '@State private var',
          kind: monaco.languages.CompletionItemKind.Snippet,
          insertText: '@State private var ${1:variableName}: ${2:Type} = ${3:value}',
          insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
          documentation: 'SwiftUI mutable state variable.',
          range
        },
        {
          label: 'actor NetworkClient',
          kind: monaco.languages.CompletionItemKind.Snippet,
          insertText: 'actor ${1:ClientName} {\n\tpublic static let shared = ${1:ClientName}()\n\tprivate init() {}\n}',
          insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
          documentation: 'Swift concurrency actor.',
          range
        }
      ];

      return { suggestions };
    }
  });
  } catch (err) {
    console.warn('Notice: Swift language configuration handled gracefully:', err);
  }
}
