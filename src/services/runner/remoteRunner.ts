import { RunResult } from './jsRunner';

export interface RemoteExecutionOptions {
  language: 'c' | 'cpp' | 'rust' | 'go' | 'java' | 'swift';
  code: string;
  serverUrl?: string;
  authToken?: string;
}

export async function runRemoteLanguage(options: RemoteExecutionOptions): Promise<RunResult> {
  const start = performance.now();
  const serverUrl = options.serverUrl || 'http://localhost:4040/api/execute';

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 3000);

    const response = await fetch(serverUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: options.authToken ? `Bearer ${options.authToken}` : ''
      },
      body: JSON.stringify({
        language: options.language,
        code: options.code
      }),
      signal: controller.signal
    });

    clearTimeout(timeout);

    if (response.ok) {
      const data = await response.json();
      return {
        success: data.success,
        logs: data.output ? data.output.split('\n') : ['Exit code 0'],
        executionTimeMs: Math.round(performance.now() - start)
      };
    } else {
      throw new Error(`Remote execution server returned status ${response.status}`);
    }
  } catch (err: any) {
    const duration = performance.now() - start;
    return {
      success: false,
      logs: [
        `[Remote Execution Engine] Target Runtime: ${options.language.toUpperCase()}`,
        `[Status: Remote Execution Server Not Connected]`,
        `Direct native compilation of ${options.language.toUpperCase()} binaries requires an authenticated host runner (e.g. Docker container or macOS build agent).`,
        `To configure remote execution:`,
        `  1. Launch the included backend: 'npm run server'`,
        `  2. Or connect a remote runner in System Settings -> Execution Agents`,
        `Error detail: ${err.message || 'Connection refused at localhost:4040'}`
      ],
      error: `Remote runner not reachable for ${options.language.toUpperCase()}`,
      executionTimeMs: Math.round(duration)
    };
  }
}
