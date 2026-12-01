export type BuildStatus = 'idle' | 'queued' | 'preparing' | 'compiling' | 'linking' | 'signing' | 'succeeded' | 'failed' | 'cancelled';

export interface BuildLogLine {
  id: string;
  timestamp: number;
  type: 'stdout' | 'stderr' | 'info' | 'error' | 'warning' | 'success';
  message: string;
}

export interface BuildArtifact {
  id: string;
  name: string;
  type: 'ipa' | 'app' | 'dSYM' | 'logs' | 'test-results';
  sizeBytes: number;
  createdAt: number;
  downloadUrl?: string;
}

export interface BuildDiagnostic {
  file: string;
  line: number;
  col: number;
  severity: 'error' | 'warning' | 'note';
  message: string;
  raw: string;
}

export interface BuildJob {
  id: string;
  projectName: string;
  scheme: string;
  configuration: 'Debug' | 'Release';
  destination: string;
  status: BuildStatus;
  progressPercent: number;
  currentStep: string;
  startedAt: number;
  finishedAt?: number;
  logs: BuildLogLine[];
  artifacts: BuildArtifact[];
  diagnostics?: BuildDiagnostic[];
  artifactPath?: string;
  exitCode?: number;
  isSimulated?: boolean;
  error?: string;
  runUrl?: string;
  screenshotUrl?: string;
}

export interface RemoteMacHost {
  id: string;
  name: string;
  address: string;
  authToken: string;
  status: 'connected' | 'simulated' | 'disconnected' | 'connecting' | 'error';
  lastSeen?: number;
  isSimulated?: boolean;
  isVerifiedHardware?: boolean;
  systemInfo?: {
    model: string;
    macosVersion: string;
    xcodeVersion: string;
    swiftVersion: string;
    simulators: {
      name: string;
      runtime: string;
      udid: string;
      state: 'Booted' | 'Shutdown';
    }[];
  };
}

export interface SigningConfiguration {
  teamId: string;
  teamName: string;
  bundleIdentifier: string;
  provisioningProfileType: 'Development' | 'App Store' | 'Ad Hoc' | 'Enterprise';
  automaticSigning: boolean;
  certificateName?: string;
}
