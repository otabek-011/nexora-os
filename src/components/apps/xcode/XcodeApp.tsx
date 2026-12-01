import React, { useEffect } from 'react';
import { useXcodeStore } from '../../../stores/xcodeStore';
import { useProjectStore } from '../../../stores/projectStore';
import { BuildStatusToolbar } from './BuildStatusToolbar';
import { ProjectNavigator } from './ProjectNavigator';
import { XcodeEditor } from './XcodeEditor';
import { SwiftUIPreview } from './SwiftUIPreview';
import { NativeRemotePreview } from './NativeRemotePreview';
import { InspectorPanel } from './InspectorPanel';
import { ComponentLibrary } from './ComponentLibrary';
import { ProjectDashboard } from './ProjectDashboard';
import { VersionHistoryDrawer } from './VersionHistoryDrawer';
import { ActivityLogDrawer } from './ActivityLogDrawer';

export const XcodeApp: React.FC = () => {
  const { isNavigatorOpen, isInspectorOpen, isLibraryOpen, previewMode } = useXcodeStore();
  const { activeProject, isDashboardOpen, loadProjects } = useProjectStore();

  useEffect(() => {
    loadProjects();
  }, [loadProjects]);

  // If no project selected or dashboard is requested, show ProjectDashboard
  if (!activeProject || isDashboardOpen) {
    return <ProjectDashboard />;
  }

  return (
    <div className="flex-1 h-full flex flex-col bg-[#1e2029] overflow-hidden select-none relative font-sans">
      {/* Top Xcode Toolbar */}
      <BuildStatusToolbar />

      {/* Main Workspace Body */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* Left: Project Navigator */}
        {isNavigatorOpen && <ProjectNavigator />}

        {/* Center-Left: Monaco Code Editor */}
        <div className="flex-1 min-w-[340px] h-full flex flex-col overflow-hidden border-r border-[#2a2e3d]">
          <XcodeEditor />
        </div>

        {/* Center-Right: SwiftUI Canvas / Preview */}
        <div className="flex-1 min-w-[360px] h-full flex flex-col overflow-hidden">
          {previewMode === 'browser' ? <SwiftUIPreview /> : <NativeRemotePreview />}
        </div>

        {/* Right: SwiftUI Properties Inspector */}
        {isInspectorOpen && <InspectorPanel />}

        {/* Slide-over Drawers */}
        <VersionHistoryDrawer />
        <ActivityLogDrawer />
      </div>

      {/* Component Library Modal */}
      {isLibraryOpen && <ComponentLibrary />}
    </div>
  );
};
