/**
 * SwiftUI Parser Engine for Web OS Xcode Studio & iOS Simulator.
 * Parses authentic Swift / SwiftUI source code into an AST hierarchy for live rendering.
 */

export interface SwiftUIModifier {
  name: string;
  rawArgs: string;
}

export interface SwiftUIElement {
  id: string;
  type: string;
  props: Record<string, any>;
  children?: SwiftUIElement[];
  modifiers: SwiftUIModifier[];
  line?: number;
  raw?: string;
  diagnostic?: string;
}

export interface SwiftUIParseResult {
  root: SwiftUIElement | null;
  stateVars: Record<string, any>;
  diagnostics: string[];
}

/**
 * Extracts balanced braces substring from a given starting index.
 */
function extractBalancedBlock(code: string, startIndex: number, openChar = '{', closeChar = '}'): { content: string; endIndex: number } | null {
  let depth = 0;
  let start = -1;

  for (let i = startIndex; i < code.length; i++) {
    const char = code[i];

    // Ignore string contents
    if (char === '"') {
      i++;
      while (i < code.length && (code[i] !== '"' || code[i - 1] === '\\')) {
        i++;
      }
      continue;
    }

    // Ignore line comments
    if (char === '/' && code[i + 1] === '/') {
      while (i < code.length && code[i] !== '\n') i++;
      continue;
    }

    if (char === openChar) {
      if (depth === 0) start = i + 1;
      depth++;
    } else if (char === closeChar) {
      depth--;
      if (depth === 0 && start !== -1) {
        return { content: code.substring(start, i), endIndex: i };
      }
    }
  }

  return null;
}

/**
 * Extracts @State variables from the SwiftUI struct.
 */
export function extractStateVariables(code: string): Record<string, any> {
  const stateVars: Record<string, any> = {};
  const stateRegex = /@State\s+(?:private\s+)?var\s+([a-zA-Z0-9_]+)\s*(?::\s*[a-zA-Z0-9_]+)?\s*=\s*([^;\n]+)/g;
  let match: RegExpExecArray | null;

  while ((match = stateRegex.exec(code)) !== null) {
    const varName = match[1];
    let rawVal = match[2].trim();

    if (rawVal === 'true') stateVars[varName] = true;
    else if (rawVal === 'false') stateVars[varName] = false;
    else if (!isNaN(Number(rawVal))) stateVars[varName] = Number(rawVal);
    else if (rawVal.startsWith('"') && rawVal.endsWith('"')) stateVars[varName] = rawVal.slice(1, -1);
    else stateVars[varName] = rawVal;
  }

  return stateVars;
}

/**
 * Extracts chained SwiftUI modifiers supporting nested parentheses and multiline calls,
 * e.g. .font(.title2.bold()).foregroundColor(.blue).padding(.horizontal, 24)
 */
export function extractChainedModifiers(code: string, startIndex: number): { modifiers: SwiftUIModifier[]; nextIndex: number } {
  let i = startIndex;
  const modifiers: SwiftUIModifier[] = [];

  while (i < code.length) {
    // Skip whitespace including newlines
    let w = i;
    while (w < code.length && /\s/.test(code[w])) w++;
    if (w >= code.length || code[w] !== '.') break;

    // Check if next token is a dot-call modifier
    const match = code.substring(w).match(/^\.([a-zA-Z0-9_]+)/);
    if (!match) break;

    const modName = match[1];
    w += match[0].length;

    // Check if there are arguments in parentheses
    let rawArgs = '';
    if (w < code.length && code[w] === '(') {
      const parenBlock = extractBalancedBlock(code, w, '(', ')');
      if (parenBlock) {
        rawArgs = parenBlock.content;
        w = parenBlock.endIndex + 1;
      }
    }

    modifiers.push({ name: modName, rawArgs: rawArgs.trim() });
    i = w;
  }

  return { modifiers, nextIndex: i };
}

/**
 * Recursively parses SwiftUI View declarations inside a block.
 */
export function parseViewBlock(code: string, stateVars: Record<string, any> = {}): SwiftUIElement[] {
  const elements: SwiftUIElement[] = [];
  let i = 0;
  const len = code.length;

  while (i < len) {
    // Skip whitespace & comments
    while (i < len && /\s/.test(code[i])) i++;
    if (i >= len) break;

    if (code[i] === '/' && code[i + 1] === '/') {
      while (i < len && code[i] !== '\n') i++;
      continue;
    }

    const rest = code.substring(i);

    // 1. Text("...")
    const textMatch = rest.match(/^Text\s*\(\s*(".*?"|[^)]+)\s*\)/s);
    if (textMatch) {
      const rawArg = textMatch[1].trim();
      let textValue = rawArg;

      // Extract string literal or resolve variable / interpolation
      if (rawArg.startsWith('"') && rawArg.endsWith('"')) {
        textValue = rawArg.slice(1, -1);
        // Resolve \(var) interpolation
        textValue = textValue.replace(/\\\((\w+)\)/g, (_, varName) => {
          return stateVars[varName] !== undefined ? String(stateVars[varName]) : varName;
        });
      } else if (stateVars[rawArg] !== undefined) {
        textValue = String(stateVars[rawArg]);
      }

      i += textMatch[0].length;
      // Read chained modifiers (supporting nested parentheses and newlines)
      const { modifiers, nextIndex } = extractChainedModifiers(code, i);
      i = nextIndex;

      elements.push({
        id: 'text_' + Math.random().toString(36).substring(2, 8),
        type: 'Text',
        props: { text: textValue },
        modifiers
      });
      continue;
    }

    // 2. Label("...", systemImage: "...")
    const labelMatch = rest.match(/^Label\s*\(\s*(".*?"|[^,]+)\s*,\s*systemImage:\s*(".*?"|[^)]+)\s*\)/s);
    if (labelMatch) {
      const textVal = labelMatch[1].replace(/^"|"$/g, '');
      const iconVal = labelMatch[2].replace(/^"|"$/g, '');
      i += labelMatch[0].length;

      const { modifiers, nextIndex } = extractChainedModifiers(code, i);
      i = nextIndex;

      elements.push({
        id: 'label_' + Math.random().toString(36).substring(2, 8),
        type: 'Label',
        props: { text: textVal, systemImage: iconVal },
        modifiers
      });
      continue;
    }

    // 3. Image(systemImage: "...")
    const imgMatch = rest.match(/^Image\s*\(\s*systemImage:\s*(".*?"|[^)]+)\s*\)/s);
    if (imgMatch) {
      const iconVal = imgMatch[1].replace(/^"|"$/g, '');
      i += imgMatch[0].length;

      const { modifiers, nextIndex } = extractChainedModifiers(code, i);
      i = nextIndex;

      elements.push({
        id: 'image_' + Math.random().toString(36).substring(2, 8),
        type: 'Image',
        props: { systemImage: iconVal },
        modifiers
      });
      continue;
    }

    // 4. MetricPill(title: ..., value: ..., unit: ..., color: ...)
    const metricMatch = rest.match(/^MetricPill\s*\(\s*title:\s*(".*?"|[^,]+)\s*,\s*value:\s*(".*?"|[^,]+)\s*,\s*unit:\s*(".*?"|[^,]+)\s*,\s*color:\s*([^)]+)\s*\)/s);
    if (metricMatch) {
      let title = metricMatch[1].replace(/^"|"$/g, '');
      let val = metricMatch[2].replace(/^"|"$/g, '');
      // Interpolation resolution
      val = val.replace(/\\\((\w+)\)/g, (_, varName) => stateVars[varName] !== undefined ? String(stateVars[varName]) : varName);

      const unit = metricMatch[3].replace(/^"|"$/g, '');
      const color = metricMatch[4].trim().replace(/^\./, '');
      i += metricMatch[0].length;

      elements.push({
        id: 'metric_' + Math.random().toString(36).substring(2, 8),
        type: 'MetricPill',
        props: { title, value: val, unit, color },
        modifiers: []
      });
      continue;
    }

    // 5. Spacer() & Divider()
    const spacerMatch = rest.match(/^(Spacer|Divider)\s*\(\s*\)/);
    if (spacerMatch) {
      i += spacerMatch[0].length;
      elements.push({
        id: 'spc_' + Math.random().toString(36).substring(2, 8),
        type: spacerMatch[1],
        props: {},
        modifiers: []
      });
      continue;
    }

    // 6. RoundedRectangle(cornerRadius: ...) or Circle() or Rectangle()
    const shapeMatch = rest.match(/^(RoundedRectangle|Circle|Rectangle)\s*(?:\([^)]*\))?/);
    if (shapeMatch) {
      const shapeType = shapeMatch[1];
      i += shapeMatch[0].length;

      const { modifiers, nextIndex } = extractChainedModifiers(code, i);
      i = nextIndex;

      elements.push({
        id: 'shape_' + Math.random().toString(36).substring(2, 8),
        type: shapeType,
        props: { raw: shapeMatch[0] },
        modifiers
      });
      continue;
    }

    // 7. Containers: VStack, HStack, ZStack, NavigationStack, ScrollView, List, Group
    const containerMatch = rest.match(/^(VStack|HStack|ZStack|NavigationStack|ScrollView|List|Group)\s*(?:\(([^)]*)\))?\s*\{/);
    if (containerMatch) {
      const containerType = containerMatch[1];
      const containerArgs = containerMatch[2] || '';
      const openBraceIndex = i + containerMatch[0].lastIndexOf('{');

      const block = extractBalancedBlock(code, openBraceIndex);
      if (block) {
        i = block.endIndex + 1;

        // Parse trailing modifiers on container
        const { modifiers, nextIndex } = extractChainedModifiers(code, i);
        i = nextIndex;

        // Recursively parse children inside container
        const children = parseViewBlock(block.content, stateVars);

        // Parse spacing / alignment from containerArgs
        const spacingMatch = containerArgs.match(/spacing:\s*([0-9.]+)/);
        const spacing = spacingMatch ? Number(spacingMatch[1]) : 12;

        const alignMatch = containerArgs.match(/alignment:\s*\.([a-zA-Z0-9_]+)/);
        const alignment = alignMatch ? alignMatch[1] : 'center';

        elements.push({
          id: 'container_' + Math.random().toString(36).substring(2, 8),
          type: containerType,
          props: { spacing, alignment, rawArgs: containerArgs },
          children,
          modifiers
        });
        continue;
      }
    }

    // 8. Button(action: { ... }) { ... } or Button("...") { ... }
    const btnMatch = rest.match(/^Button\s*(?:\([^)]*\))?\s*\{/);
    if (btnMatch) {
      const openBraceIndex = i + btnMatch[0].lastIndexOf('{');
      const block = extractBalancedBlock(code, openBraceIndex);
      if (block) {
        i = block.endIndex + 1;

        // Modifiers on Button
        const { modifiers, nextIndex } = extractChainedModifiers(code, i);
        i = nextIndex;

        const btnChildren = parseViewBlock(block.content, stateVars);
        elements.push({
          id: 'btn_' + Math.random().toString(36).substring(2, 8),
          type: 'Button',
          props: {},
          children: btnChildren,
          modifiers
        });
        continue;
      }
    }

    // Advance to next token to avoid infinite loop on unrecognized syntax
    i++;
  }

  return elements;
}

/**
 * Main Entry Point: Parses complete Swift file (e.g. ContentView.swift)
 * Supports both full SwiftUI View structs (struct ... : View) AND standalone SwiftUI view snippets.
 */
export function parseSwiftUIFile(swiftCode: string): SwiftUIParseResult {
  const diagnostics: string[] = [];

  if (!swiftCode || !swiftCode.trim()) {
    return { root: null, stateVars: {}, diagnostics: ['Empty Swift file'] };
  }

  // 1. Extract @State properties
  const stateVars = extractStateVariables(swiftCode);

  // 2. Check for full SwiftUI View struct definition: struct ... : View
  const viewStructMatch = swiftCode.match(/struct\s+([a-zA-Z0-9_]+)\s*:\s*View\s*\{/);
  const bodyMatch = swiftCode.match(/var\s+body\s*:\s*some\s+View\s*\{/);

  let viewContentToParse: string | null = null;

  if (viewStructMatch && bodyMatch) {
    const bodyStartIndex = swiftCode.indexOf(bodyMatch[0]) + bodyMatch[0].length - 1;
    const bodyBlock = extractBalancedBlock(swiftCode, bodyStartIndex);

    if (bodyBlock) {
      viewContentToParse = bodyBlock.content;
    } else {
      diagnostics.push('Syntax Error: Unclosed brace "}" in SwiftUI body declaration.');
    }
  } else {
    // Standalone SwiftUI snippet mode (e.g. user wrote Text(...) directly or quick component)
    viewContentToParse = swiftCode;
  }

  if (!viewContentToParse) {
    return { root: null, stateVars, diagnostics };
  }

  // 3. Parse the body AST
  const children = parseViewBlock(viewContentToParse, stateVars);

  if (children.length === 0) {
    if (viewStructMatch && !bodyMatch) {
      diagnostics.push('No "var body: some View" declaration found in View struct.');
    } else {
      diagnostics.push('No renderable SwiftUI views found. Try writing Text("Hello"), VStack { ... }, etc.');
    }
    return { root: null, stateVars, diagnostics };
  }

  return {
    root: children.length === 1 ? children[0] : {
      id: 'root_vstack',
      type: 'VStack',
      props: { spacing: 16, alignment: 'center' },
      children,
      modifiers: []
    },
    stateVars,
    diagnostics
  };
}
