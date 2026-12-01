export interface RunResult {
  success: boolean;
  logs: string[];
  error?: string;
  executionTimeMs: number;
}

export async function runJavaScript(code: string): Promise<RunResult> {
  const logs: string[] = [];
  const start = performance.now();

  try {
    // Intercept console
    const originalLog = console.log;
    const originalError = console.error;
    const originalWarn = console.warn;

    const customLog = (...args: any[]) => {
      logs.push(args.map(a => typeof a === 'object' ? JSON.stringify(a, null, 2) : String(a)).join(' '));
    };

    // Strip basic typescript types if any
    let executableJs = code
      .replace(/:\s*(?:string|number|boolean|any|void|unknown|never|Record<[^>]+>|Array<[^>]+>|string\[\]|number\[\])\b/g, '')
      .replace(/\binterface\s+\w+\s*\{[^}]*\}/g, '')
      .replace(/\btype\s+\w+\s*=[^;]+;/g, '');

    const sandbox = new Function('console', `
      try {
        ${executableJs}
      } catch (err) {
        console.error(err.message || String(err));
        throw err;
      }
    `);

    sandbox({
      log: customLog,
      error: customLog,
      warn: customLog,
      info: customLog
    });

    const duration = performance.now() - start;
    return {
      success: true,
      logs: logs.length > 0 ? logs : ['Execution finished with code 0 (no output).'],
      executionTimeMs: Math.round(duration)
    };
  } catch (err: any) {
    const duration = performance.now() - start;
    return {
      success: false,
      logs,
      error: err.message || String(err),
      executionTimeMs: Math.round(duration)
    };
  }
}
