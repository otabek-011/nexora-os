export interface TemplateFile {
  name: string;
  path: string;
  type: 'file' | 'directory';
  content: string;
}

export function generateXcodeProjPbxproj(cleanName: string): string {
  return `// !$*UTF8*$!
{
	archiveVersion = 1;
	classes = {
	};
	objectVersion = 56;
	objects = {

/* Begin PBXBuildFile section */
		500000000000000000000002 /* ${cleanName}App.swift in Sources */ = {isa = PBXBuildFile; fileRef = 400000000000000000000002 /* ${cleanName}App.swift */; };
		500000000000000000000003 /* ContentView.swift in Sources */ = {isa = PBXBuildFile; fileRef = 400000000000000000000003 /* ContentView.swift */; };
		500000000000000000000004 /* WorkoutModel.swift in Sources */ = {isa = PBXBuildFile; fileRef = 400000000000000000000004 /* WorkoutModel.swift */; };
/* End PBXBuildFile section */

/* Begin PBXFileReference section */
		400000000000000000000001 /* ${cleanName}.app */ = {isa = PBXFileReference; explicitFileType = wrapper.application; includeInIndex = 0; path = "${cleanName}.app"; sourceTree = BUILT_PRODUCTS_DIR; };
		400000000000000000000002 /* ${cleanName}App.swift */ = {isa = PBXFileReference; lastKnownFileType = sourcecode.swift; path = "${cleanName}App.swift"; sourceTree = "<group>"; };
		400000000000000000000003 /* ContentView.swift */ = {isa = PBXFileReference; lastKnownFileType = sourcecode.swift; path = "ContentView.swift"; sourceTree = "<group>"; };
		400000000000000000000004 /* WorkoutModel.swift */ = {isa = PBXFileReference; lastKnownFileType = sourcecode.swift; path = "WorkoutModel.swift"; sourceTree = "<group>"; };
/* End PBXFileReference section */

/* Begin PBXGroup section */
		300000000000000000000001 /* Main Group */ = {
			isa = PBXGroup;
			children = (
				400000000000000000000002 /* ${cleanName}App.swift */,
				400000000000000000000003 /* ContentView.swift */,
				400000000000000000000004 /* WorkoutModel.swift */,
				300000000000000000000002 /* Products */,
			);
			sourceTree = "<group>";
		};
		300000000000000000000002 /* Products */ = {
			isa = PBXGroup;
			children = (
				400000000000000000000001 /* ${cleanName}.app */,
			);
			name = Products;
			sourceTree = "<group>";
		};
/* End PBXGroup section */

/* Begin PBXNativeTarget section */
		200000000000000000000001 /* ${cleanName} */ = {
			isa = PBXNativeTarget;
			buildConfigurationList = 700000000000000000000002 /* Build configuration list for PBXNativeTarget "${cleanName}" */;
			buildPhases = (
				600000000000000000000001 /* Sources */,
			);
			buildRules = (
			);
			dependencies = (
			);
			name = "${cleanName}";
			productName = "${cleanName}";
			productReference = 400000000000000000000001 /* ${cleanName}.app */;
			productType = "com.apple.product-type.application";
		};
/* End PBXNativeTarget section */

/* Begin PBXProject section */
		100000000000000000000001 /* Project object */ = {
			isa = PBXProject;
			attributes = {
				BuildIndependentTargetsInParallel = 1;
				LastSwiftUpdateCheck = 1600;
				LastUpgradeCheck = 1600;
				TargetAttributes = {
					200000000000000000000001 = {
						CreatedOnToolsVersion = 16.0;
					};
				};
			};
			buildConfigurationList = 700000000000000000000001 /* Build configuration list for PBXProject "${cleanName}" */;
			compatibilityVersion = "Xcode 14.0";
			developmentRegion = en;
			hasScannedForEncodings = 0;
			knownRegions = (
				en,
				Base,
			);
			mainGroup = 300000000000000000000001 /* Main Group */;
			productRefGroup = 300000000000000000000002 /* Products */;
			projectDirPath = "";
			projectRoot = "";
			targets = (
				200000000000000000000001 /* ${cleanName} */,
			);
		};
/* End PBXProject section */

/* Begin PBXSourcesBuildPhase section */
		600000000000000000000001 /* Sources */ = {
			isa = PBXSourcesBuildPhase;
			buildActionMask = 2147483647;
			files = (
				500000000000000000000002 /* ${cleanName}App.swift in Sources */,
				500000000000000000000003 /* ContentView.swift in Sources */,
				500000000000000000000004 /* WorkoutModel.swift in Sources */,
			);
			runOnlyForDeploymentPostprocessing = 0;
		};
/* End PBXSourcesBuildPhase section */

/* Begin XCBuildConfiguration section */
		800000000000000000000001 /* Debug */ = {
			isa = XCBuildConfiguration;
			buildSettings = {
				ALWAYS_SEARCH_USER_PATHS = NO;
				CLANG_ANALYZER_NONNULL = YES;
				CLANG_CXX_LANGUAGE_STANDARD = "gnu++20";
				CLANG_ENABLE_MODULES = YES;
				CLANG_ENABLE_OBJC_ARC = YES;
				COPY_PHASE_STRIP = NO;
				DEBUG_INFORMATION_FORMAT = dwarf;
				ENABLE_STRICT_OBJC_MSGSEND = YES;
				ENABLE_TESTABILITY = YES;
				GCC_DYNAMIC_NO_PIC = NO;
				GCC_OPTIMIZATION_LEVEL = 0;
				GCC_PREPROCESSOR_DEFINITIONS = (
					"DEBUG=1",
					"$(inherited)",
				);
				MTL_ENABLE_DEBUG_INFO = INCLUDE_SOURCE;
				ONLY_ACTIVE_ARCH = YES;
				SDKROOT = iphoneos;
				SUPPORTED_PLATFORMS = "iphoneos iphonesimulator";
				SWIFT_ACTIVE_COMPILATION_CONDITIONS = "DEBUG $(inherited)";
				SWIFT_OPTIMIZATION_LEVEL = "-Onone";
			};
			name = Debug;
		};
		800000000000000000000002 /* Release */ = {
			isa = XCBuildConfiguration;
			buildSettings = {
				ALWAYS_SEARCH_USER_PATHS = NO;
				CLANG_ANALYZER_NONNULL = YES;
				CLANG_CXX_LANGUAGE_STANDARD = "gnu++20";
				CLANG_ENABLE_MODULES = YES;
				CLANG_ENABLE_OBJC_ARC = YES;
				COPY_PHASE_STRIP = NO;
				DEBUG_INFORMATION_FORMAT = "dwarf-with-dsym";
				ENABLE_NS_ASSERTIONS = NO;
				ENABLE_STRICT_OBJC_MSGSEND = YES;
				MTL_ENABLE_DEBUG_INFO = NO;
				SDKROOT = iphoneos;
				SUPPORTED_PLATFORMS = "iphoneos iphonesimulator";
				SWIFT_COMPILATION_MODE = wholemodule;
				SWIFT_OPTIMIZATION_LEVEL = "-O";
			};
			name = Release;
		};
		800000000000000000000003 /* Debug */ = {
			isa = XCBuildConfiguration;
			buildSettings = {
				ASSETCATALOG_COMPILER_APPICON_NAME = AppIcon;
				CODE_SIGN_STYLE = Automatic;
				CURRENT_PROJECT_VERSION = 1;
				ENABLE_PREVIEWS = YES;
				GENERATE_INFOPLIST_FILE = YES;
				INFOPLIST_KEY_CFBundleDisplayName = "${cleanName}";
				INFOPLIST_KEY_LSRequiresIPhoneOS = YES;
				INFOPLIST_KEY_UIApplicationSceneManifest_Generation = YES;
				INFOPLIST_KEY_UISupportedInterfaceOrientations_iPhone = "UIInterfaceOrientationPortrait UIInterfaceOrientationLandscapeLeft UIInterfaceOrientationLandscapeRight";
				IPHONEOS_DEPLOYMENT_TARGET = 17.0;
				LD_RUNPATH_SEARCH_PATHS = (
					"$(inherited)",
					"@executable_path/Frameworks",
				);
				MARKETING_VERSION = 1.0;
				PRODUCT_BUNDLE_IDENTIFIER = "com.nexora.${cleanName}";
				PRODUCT_NAME = "$(TARGET_NAME)";
				SWIFT_EMIT_LOC_STRINGS = YES;
				SWIFT_VERSION = 5.0;
				TARGETED_DEVICE_FAMILY = "1,2";
			};
			name = Debug;
		};
		800000000000000000000004 /* Release */ = {
			isa = XCBuildConfiguration;
			buildSettings = {
				ASSETCATALOG_COMPILER_APPICON_NAME = AppIcon;
				CODE_SIGN_STYLE = Automatic;
				CURRENT_PROJECT_VERSION = 1;
				ENABLE_PREVIEWS = YES;
				GENERATE_INFOPLIST_FILE = YES;
				INFOPLIST_KEY_CFBundleDisplayName = "${cleanName}";
				INFOPLIST_KEY_LSRequiresIPhoneOS = YES;
				INFOPLIST_KEY_UIApplicationSceneManifest_Generation = YES;
				INFOPLIST_KEY_UISupportedInterfaceOrientations_iPhone = "UIInterfaceOrientationPortrait UIInterfaceOrientationLandscapeLeft UIInterfaceOrientationLandscapeRight";
				IPHONEOS_DEPLOYMENT_TARGET = 17.0;
				LD_RUNPATH_SEARCH_PATHS = (
					"$(inherited)",
					"@executable_path/Frameworks",
				);
				MARKETING_VERSION = 1.0;
				PRODUCT_BUNDLE_IDENTIFIER = "com.nexora.${cleanName}";
				PRODUCT_NAME = "$(TARGET_NAME)";
				SWIFT_EMIT_LOC_STRINGS = YES;
				SWIFT_VERSION = 5.0;
				TARGETED_DEVICE_FAMILY = "1,2";
			};
			name = Release;
		};
/* End XCBuildConfiguration section */

/* Begin XCConfigurationList section */
		700000000000000000000001 /* Build configuration list for PBXProject "${cleanName}" */ = {
			isa = XCConfigurationList;
			buildConfigurations = (
				800000000000000000000001 /* Debug */,
				800000000000000000000002 /* Release */,
			);
			defaultConfigurationIsVisible = 0;
			defaultConfigurationName = Release;
		};
		700000000000000000000002 /* Build configuration list for PBXNativeTarget "${cleanName}" */ = {
			isa = XCConfigurationList;
			buildConfigurations = (
				800000000000000000000003 /* Debug */,
				800000000000000000000004 /* Release */,
			);
			defaultConfigurationIsVisible = 0;
			defaultConfigurationName = Release;
		};
/* End XCConfigurationList section */
	};
	rootObject = 100000000000000000000001 /* Project object */;
}
`;
}

export function getProjectTemplateFiles(projectName: string, templateType: string): TemplateFile[] {
  const cleanName = projectName.replace(/[^a-zA-Z0-9_]/g, '') || 'MyProject';

  switch (templateType) {
    case 'swift':
      return [
        {
          name: 'Package.swift',
          path: '/Package.swift',
          type: 'file',
          content: `// swift-tools-version: 6.0
import PackageDescription

let package = Package(
    name: "${cleanName}",
    platforms: [.macOS(.v14)],
    products: [
        .executable(name: "${cleanName}", targets: ["${cleanName}"])
    ],
    targets: [
        .executableTarget(name: "${cleanName}", path: "Sources")
    ]
)
`
        },
        {
          name: 'Sources',
          path: '/Sources',
          type: 'directory',
          content: ''
        },
        {
          name: 'main.swift',
          path: '/Sources/main.swift',
          type: 'file',
          content: `import Foundation

print("Hello from Nexora OS Swift CLI: ${cleanName}!")
let timestamp = Date()
print("Execution started at: \\(timestamp)")
`
        },
        {
          name: 'README.md',
          path: '/README.md',
          type: 'file',
          content: `# ${projectName}

Nexora OS Swift Executable Project.
Build and run using Nexora X Studio or Terminal.
`
        }
      ];

    case 'package':
      return [
        {
          name: 'Package.swift',
          path: '/Package.swift',
          type: 'file',
          content: `// swift-tools-version: 6.0
import PackageDescription

let package = Package(
    name: "${cleanName}",
    platforms: [.iOS(.v17), .macOS(.v14)],
    products: [
        .library(name: "${cleanName}", targets: ["${cleanName}"])
    ],
    targets: [
        .target(name: "${cleanName}", path: "Sources"),
        .testTarget(name: "${cleanName}Tests", dependencies: ["${cleanName}"], path: "Tests")
    ]
)
`
        },
        {
          name: 'Sources',
          path: '/Sources',
          type: 'directory',
          content: ''
        },
        {
          name: `${cleanName}.swift`,
          path: `/Sources/${cleanName}.swift`,
          type: 'file',
          content: `import Foundation

public struct ${cleanName}Client: Sendable {
    public let endpoint: URL
    
    public init(endpoint: URL) {
        self.endpoint = endpoint
    }
    
    public func fetchStatus() async throws -> String {
        return "Nexora OS Package Active"
    }
}
`
        },
        {
          name: 'Tests',
          path: '/Tests',
          type: 'directory',
          content: ''
        },
        {
          name: `${cleanName}Tests.swift`,
          path: `/Tests/${cleanName}Tests.swift`,
          type: 'file',
          content: `import Testing
@testable import ${cleanName}

@Test func testInitialization() async throws {
    let client = ${cleanName}Client(endpoint: URL(string: "https://nexora.os")!)
    let status = try await client.fetchStatus()
    #expect(status.contains("Nexora"))
}
`
        }
      ];

    case 'macos':
      return [
        {
          name: 'Package.swift',
          path: '/Package.swift',
          type: 'file',
          content: `// swift-tools-version: 6.0
import PackageDescription

let package = Package(
    name: "${cleanName}",
    platforms: [.macOS(.v14)],
    products: [
        .executable(name: "${cleanName}", targets: ["${cleanName}"])
    ],
    targets: [
        .executableTarget(
            name: "${cleanName}",
            path: ".",
            sources: ["ContentView.swift", "${cleanName}App.swift"]
        )
    ]
)
`
        },
        {
          name: `${cleanName}App.swift`,
          path: `/${cleanName}App.swift`,
          type: 'file',
          content: `import SwiftUI

@main
struct ${cleanName}App: App {
    var body: some Scene {
        WindowGroup {
            ContentView()
        }
        .windowStyle(.hiddenTitleBar)
    }
}
`
        },
        {
          name: 'ContentView.swift',
          path: '/ContentView.swift',
          type: 'file',
          content: `import SwiftUI

struct ContentView: View {
    @State private var statusText: String = "Nexora macOS App"

    var body: some View {
        VStack(spacing: 20) {
            Image(systemName: "macwindow")
                .font(.system(size: 48))
                .foregroundStyle(.blue)

            Text(statusText)
                .font(.title2.bold())

            Button("Click Me") {
                statusText = "Running on Nexora OS"
            }
            .buttonStyle(.borderedProminent)
        }
        .padding(40)
        .frame(minWidth: 400, minHeight: 300)
    }
}
`
        },
        {
          name: 'README.md',
          path: '/README.md',
          type: 'file',
          content: `# ${projectName}

Nexora OS macOS Desktop Application.
`
        }
      ];

    case 'empty':
      return [
        {
          name: 'README.md',
          path: '/README.md',
          type: 'file',
          content: `# ${projectName}

Empty Nexora OS Project. Add files using the Project Navigator (+) button.
`
        }
      ];

    case 'swiftui':
    default:
      return [
        {
          name: 'project.yml',
          path: '/project.yml',
          type: 'file',
          content: `name: ${cleanName}
options:
  bundleIdPrefix: com.nexora
  deploymentTarget:
    iOS: "17.0"
settings:
  base:
    SWIFT_VERSION: "5.0"
    IPHONEOS_DEPLOYMENT_TARGET: "17.0"
    CODE_SIGNING_ALLOWED: NO
    CODE_SIGN_IDENTITY: ""
    CODE_SIGNING_REQUIRED: NO
targets:
  ${cleanName}:
    type: application
    platform: iOS
    sources:
      - path: ContentView.swift
      - path: ${cleanName}App.swift
      - path: WorkoutModel.swift
    settings:
      base:
        GENERATE_INFOPLIST_FILE: YES
        INFOPLIST_KEY_CFBundleDisplayName: ${cleanName}
        INFOPLIST_KEY_LSRequiresIPhoneOS: YES
        INFOPLIST_KEY_UIApplicationSceneManifest_Generation: YES
        INFOPLIST_KEY_UISupportedInterfaceOrientations_iPhone: "UIInterfaceOrientationPortrait UIInterfaceOrientationLandscapeLeft UIInterfaceOrientationLandscapeRight"
        PRODUCT_BUNDLE_IDENTIFIER: com.nexora.${cleanName}
        PRODUCT_NAME: $(TARGET_NAME)
        TARGETED_DEVICE_FAMILY: "1,2"
`
        },
        {
          name: 'project.pbxproj',
          path: `/${cleanName}.xcodeproj/project.pbxproj`,
          type: 'file',
          content: generateXcodeProjPbxproj(cleanName)
        },
        {
          name: 'Package.swift',
          path: '/Package.swift',
          type: 'file',
          content: `// swift-tools-version: 6.0
import PackageDescription

let package = Package(
    name: "${cleanName}",
    platforms: [.iOS(.v17), .macOS(.v14)],
    products: [
        .executable(name: "${cleanName}", targets: ["${cleanName}"])
    ],
    targets: [
        .executableTarget(
            name: "${cleanName}",
            path: ".",
            sources: ["ContentView.swift", "${cleanName}App.swift", "WorkoutModel.swift"]
        )
    ]
)
`
        },
        {
          name: `${cleanName}App.swift`,
          path: `/${cleanName}App.swift`,
          type: 'file',
          content: `import SwiftUI

@main
struct ${cleanName}App: App {
    var body: some Scene {
        WindowGroup {
            ContentView()
        }
    }
}
`
        },
        {
          name: 'ContentView.swift',
          path: '/ContentView.swift',
          type: 'file',
          content: `import SwiftUI

struct ContentView: View {
    @State private var heartRate: Int = 74
    @State private var isTracking: Bool = true
    @State private var stepCount: Int = 8420

    var body: some View {
        VStack(spacing: 16) {
            HStack {
                VStack(alignment: .leading, spacing: 4) {
                    Text("SWIFTPULSE IOS")
                        .font(.caption.bold())
                        .foregroundStyle(.secondary)
                    Text("Health Dashboard")
                        .font(.title2.bold())
                        .foregroundStyle(.primary)
                }
                Spacer()
                Circle()
                    .fill(Color.blue.opacity(0.2))
                    .frame(width: 36, height: 36)
                    .overlay(Text("JD").font(.caption.bold()).foregroundStyle(.blue))
            }
            .padding(.bottom, 8)

            VStack(alignment: .leading, spacing: 8) {
                HStack {
                    Label("Workout Progress", systemImage: "flame.fill")
                        .foregroundStyle(.orange)
                        .font(.subheadline.bold())
                    Spacer()
                    Text("84%")
                        .font(.subheadline.bold())
                        .foregroundStyle(.green)
                }

                HStack(spacing: 12) {
                    VStack(alignment: .leading, spacing: 4) {
                        Text("Heart Rate")
                            .font(.caption2)
                            .foregroundStyle(.secondary)
                        HStack(spacing: 4) {
                            Text("\\(heartRate)")
                                .font(.title3.bold())
                            Image(systemName: "heart.fill")
                                .font(.caption)
                                .foregroundStyle(.red)
                        }
                    }
                    .frame(maxWidth: .infinity, alignment: .leading)
                    .padding(10)
                    .background(Color.secondary.opacity(0.1))
                    .cornerRadius(8)

                    VStack(alignment: .leading, spacing: 4) {
                        Text("Daily Steps")
                            .font(.caption2)
                            .foregroundStyle(.secondary)
                        Text("\\(stepCount)")
                            .font(.title3.bold())
                    }
                    .frame(maxWidth: .infinity, alignment: .leading)
                    .padding(10)
                    .background(Color.secondary.opacity(0.1))
                    .cornerRadius(8)
                }
            }
            .padding(14)
            .background(Color.secondary.opacity(0.08))
            .cornerRadius(12)

            Button(action: {
                isTracking.toggle()
            }) {
                HStack {
                    Image(systemName: isTracking ? "pause.fill" : "play.fill")
                    Text(isTracking ? "Pause Tracking" : "Resume Tracking")
                        .font(.headline)
                }
                .frame(maxWidth: .infinity)
                .padding()
                .background(isTracking ? Color.red.opacity(0.85) : Color.blue)
                .foregroundStyle(.white)
                .cornerRadius(12)
            }

            Button(action: {
                heartRate = Int.random(in: 65...110)
                stepCount += 150
            }) {
                Label("Simulate Cardio Activity", systemImage: "waveform.path.ecg")
                    .frame(maxWidth: .infinity)
                    .padding(12)
                    .background(Color.secondary.opacity(0.12))
                    .foregroundStyle(.primary)
                    .cornerRadius(10)
            }

            Spacer()
        }
        .padding(20)
    }
}
`
        },
        {
          name: 'WorkoutModel.swift',
          path: '/WorkoutModel.swift',
          type: 'file',
          content: `import Foundation

public struct WorkoutSession: Identifiable, Codable, Sendable {
    public let id: UUID
    public let title: String
    public let caloriesBurned: Double
    public let durationMinutes: Int
    public let timestamp: Date
    
    public init(id: UUID = UUID(), title: String, caloriesBurned: Double, durationMinutes: Int, timestamp: Date = Date()) {
        self.id = id
        self.title = title
        self.caloriesBurned = caloriesBurned
        self.durationMinutes = durationMinutes
        self.timestamp = timestamp
    }
}
`
        },
        {
          name: 'README.md',
          path: '/README.md',
          type: 'file',
          content: `# ${projectName}

Nexora OS SwiftUI iOS & macOS Application.
Compiled using Apple Swift 6.0 toolchain.
`
        }
      ];
  }
}
