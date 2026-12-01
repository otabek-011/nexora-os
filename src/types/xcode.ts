export type ApplePlatform = 'iOS' | 'macOS' | 'watchOS' | 'tvOS' | 'visionOS';

export interface SimulatorDestination {
  id: string;
  name: string;
  platform: ApplePlatform;
  osVersion: string;
  deviceType: 'iPhone' | 'iPad' | 'Mac' | 'Apple Watch';
  screenSize: { width: number; height: number };
  scale: number;
}

export interface XcodeTarget {
  name: string;
  platform: ApplePlatform;
  bundleId: string;
  deploymentTarget: string;
}

export interface XcodeScheme {
  name: string;
  target: string;
  configuration: 'Debug' | 'Release';
}

export type PreviewMode = 'browser' | 'native_remote';

export interface SwiftUIComponentProperty {
  id: string;
  name: string;
  type: 'string' | 'number' | 'color' | 'boolean' | 'enum';
  value: any;
  options?: string[];
}

export interface SwiftUIComponentDoc {
  name: string;
  category: 'Layout' | 'Control' | 'Text' | 'Navigation' | 'Shapes';
  snippet: string;
  description: string;
  properties: SwiftUIComponentProperty[];
}
