import { create } from 'zustand';
import { BuildJob, BuildLogLine, BuildDiagnostic, RemoteMacHost, SigningConfiguration } from '../types/build';
import { useAuthStore } from './authStore';

interface BuildHostState {
  host: RemoteMacHost;
  activeJob: BuildJob | null;
  jobHistory: BuildJob[];
  signingConfig: SigningConfiguration;
  selectedDestination: string;
  isBuildModalOpen: boolean;
  selectedDiagnostic: BuildDiagnostic | null;
  pollIntervalId: any | null;

  // Actions
  initHostConnection: () => Promise<void>;
  updateSigningConfig: (config: Partial<SigningConfiguration>) => void;
  setSelectedDestination: (destination: string) => void;
  setSelectedDiagnostic: (diag: BuildDiagnostic | null) => void;
  startBuildJob: (params: {
    projectId: string;
    projectName: string;
    scheme: string;
    configuration: 'Debug' | 'Release';
    destination: string;
    files: { path: string; content: string }[];
  }) => Promise<BuildJob>;
  cancelBuildJob: (jobId: string) => void;
  clearHistory: () => void;
}

export const useBuildHostStore = create<BuildHostState>((set, get) => ({
  host: {
    id: 'github-actions-macos',
    name: 'GitHub Actions (macos-latest)',
    address: 'https://api.github.com',
    authToken: '',
    status: 'disconnected',
    isSimulated: false,
    isVerifiedHardware: false,
  },
  activeJob: null,
  jobHistory: [],
  signingConfig: {
    teamId: 'TEAM789APPLE',
    teamName: 'Apple Developer Team',
    bundleIdentifier: 'com.nexora.SwiftPulse',
    provisioningProfileType: 'Development',
    automaticSigning: true,
    certificateName: 'Apple Development (Generic Simulator)'
  },
  selectedDestination: 'iPhone 16 Pro',
  isBuildModalOpen: false,
  selectedDiagnostic: null,
  pollIntervalId: null,

  initHostConnection: async () => {
    if (get().host.status === 'connecting') return;
    set((state) => ({ host: { ...state.host, status: 'connecting' } }));
    try {
      const response = await fetch('http://localhost:4040/api/build/host', {
        signal: AbortSignal.timeout(5000),
      });
      if (!response.ok) throw new Error('Build status is unavailable');
      const data = await response.json();
      set((state) => ({
        host: {
          ...state.host,
          status: data.connected ? 'connected' : 'disconnected',
          name: data.hostName || state.host.name,
        }
      }));
    } catch {
      set((state) => ({ host: { ...state.host, status: 'disconnected' } }));
    }
  },

  updateSigningConfig: (config) => set((state) => ({
    signingConfig: { ...state.signingConfig, ...config },
  })),

  setSelectedDestination: (destination: string) => {
    set({ selectedDestination: destination });
  },

  setSelectedDiagnostic: (diag: BuildDiagnostic | null) => {
    set({ selectedDiagnostic: diag });
  },

  startBuildJob: async (params) => {
    // Clear any existing poll timer
    const prevTimer = get().pollIntervalId;
    if (prevTimer) clearInterval(prevTimer);

    const localJobId = 'job_' + Date.now().toString().slice(-6);
    const newJob: BuildJob = {
      id: localJobId,
      projectName: params.projectName,
      scheme: params.scheme,
      configuration: params.configuration,
      destination: params.destination,
      status: 'queued',
      progressPercent: 15,
      currentStep: 'Triggering workflow on GitHub Actions (macos-latest)...',
      startedAt: Date.now(),
      logs: [{
        id: 'log-start',
        timestamp: Date.now(),
        type: 'info',
        message: 'Dispatched project to GitHub Actions macOS runner...'
      }],
      artifacts: [],
      diagnostics: [],
      isSimulated: false
    };

    set({ activeJob: newJob });

    try {
      const token = useAuthStore.getState().token;
      const res = await fetch('http://localhost:4040/api/build/jobs', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          projectId: params.projectId,
          scheme: params.scheme,
          destination: params.destination
        })
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        const errMsg = errData.message || `Build dispatch rejected (HTTP ${res.status})`;

        const failedJob: BuildJob = {
          ...newJob,
          status: 'failed',
          currentStep: errMsg,
          finishedAt: Date.now(),
          error: errMsg,
          logs: [
            ...newJob.logs,
            {
              id: 'log-err',
              timestamp: Date.now(),
              type: 'error',
              message: `error: ${errMsg}`
            }
          ]
        };

        set((state) => ({
          activeJob: failedJob,
          jobHistory: [failedJob, ...state.jobHistory]
        }));

        return failedJob;
      }

      const jobData = await res.json();
      const serverJobId = jobData.jobId;
      const runUrl = jobData.runUrl;

      set((state) => {
        if (!state.activeJob) return state;
        return {
          activeJob: {
            ...state.activeJob,
            id: serverJobId,
            runUrl,
            status: 'queued',
            currentStep: 'Queued on GitHub Actions runner...',
            logs: [
              ...state.activeJob.logs,
              {
                id: 'log-queued',
                timestamp: Date.now(),
                type: 'info',
                message: `Run created: ${runUrl}`
              }
            ]
          }
        };
      });

      // Start Polling Loop (polls every 2.5 seconds)
      const pollTimer = setInterval(async () => {
        try {
          const pollRes = await fetch(`http://localhost:4040/api/build/jobs/${serverJobId}`, {
            headers: { Authorization: `Bearer ${token}` }
          });

          if (!pollRes.ok) return;

          const updated = await pollRes.json();
          const currentStatus = updated.status; // queued, running, succeeded, failed, cancelled

          // Map raw log string into BuildLogLine[]
          const rawLogText = updated.log || '';
          const lines = rawLogText.split('\n').filter(Boolean);
          const logLines: BuildLogLine[] = lines.slice(-100).map((line: string, idx: number) => ({
            id: `log-${idx}`,
            timestamp: Date.now(),
            type: line.toLowerCase().includes('error:')
              ? 'error'
              : line.toLowerCase().includes('warning:')
              ? 'warning'
              : line.includes('BUILD SUCCEEDED')
              ? 'success'
              : 'stdout',
            message: line
          }));

          set((state) => {
            if (!state.activeJob || state.activeJob.id !== serverJobId) return state;

            let stepLabel = 'Running build on Apple Silicon runner...';
            if (currentStatus === 'queued') stepLabel = 'Queued in GitHub Actions queue...';
            if (currentStatus === 'succeeded') stepLabel = 'Build Succeeded (Simulator Screenshot Ready)';
            if (currentStatus === 'failed') stepLabel = updated.error_message || 'Build Failed';

            const jobUpdate: BuildJob = {
              ...state.activeJob,
              status: currentStatus === 'running' ? 'compiling' : currentStatus,
              currentStep: stepLabel,
              runUrl: updated.run_url || state.activeJob.runUrl,
              screenshotUrl: updated.screenshot_url || state.activeJob.screenshotUrl,
              diagnostics: updated.diagnostics || [],
              exitCode: updated.exit_code,
              logs: logLines.length > 0 ? logLines : state.activeJob.logs,
              finishedAt: (currentStatus === 'succeeded' || currentStatus === 'failed') ? Date.now() : undefined,
              error: currentStatus === 'failed' ? (updated.error_message || 'Build Failed') : undefined
            };

            return { activeJob: jobUpdate };
          });

          // If reached terminal state, stop polling
          if (currentStatus === 'succeeded' || currentStatus === 'failed' || currentStatus === 'cancelled') {
            clearInterval(pollTimer);
            set((state) => ({
              pollIntervalId: null,
              jobHistory: state.activeJob ? [state.activeJob, ...state.jobHistory] : state.jobHistory
            }));
          }
        } catch (pollErr) {
          console.warn('[Build Store] Polling tick error:', pollErr);
        }
      }, 2500);

      set({ pollIntervalId: pollTimer });
      return get().activeJob!;
    } catch (e: any) {
      const failedJob: BuildJob = {
        ...newJob,
        status: 'failed',
        currentStep: 'Network error communicating with Nexora backend',
        finishedAt: Date.now(),
        error: e.message
      };

      set((state) => ({
        activeJob: failedJob,
        jobHistory: [failedJob, ...state.jobHistory]
      }));

      return failedJob;
    }
  },

  cancelBuildJob: (jobId: string) => {
    const timer = get().pollIntervalId;
    if (timer) clearInterval(timer);

    set((state) => {
      if (state.activeJob && state.activeJob.id === jobId) {
        const cancelled: BuildJob = {
          ...state.activeJob,
          status: 'cancelled',
          currentStep: 'Build Cancelled',
          finishedAt: Date.now()
        };
        return {
          activeJob: null,
          pollIntervalId: null,
          jobHistory: [cancelled, ...state.jobHistory]
        };
      }
      return state;
    });
  },

  clearHistory: () => {
    set({ jobHistory: [] });
  }
}));
