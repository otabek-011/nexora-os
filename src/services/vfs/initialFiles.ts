import { VFSNode } from '../../types/vfs';

export const INITIAL_VFS_NODES: VFSNode[] = [
  // Root & System Directories
  { id: '1', name: '', path: '/', type: 'directory', createdAt: Date.now(), updatedAt: Date.now() },
  { id: '2', name: 'Users', path: '/Users', type: 'directory', parentId: '1', createdAt: Date.now(), updatedAt: Date.now() },
  { id: '3', name: 'developer', path: '/Users/developer', type: 'directory', parentId: '2', createdAt: Date.now(), updatedAt: Date.now() },
  { id: '4', name: 'Developer', path: '/Developer', type: 'directory', parentId: '1', createdAt: Date.now(), updatedAt: Date.now() },
  { id: '5', name: 'Projects', path: '/Developer/Projects', type: 'directory', parentId: '4', createdAt: Date.now(), updatedAt: Date.now() },

  // ==================== PROJECT 1: SwiftPulse (iOS SwiftUI App) ====================
  { id: 'p1', name: 'SwiftPulse', path: '/Developer/Projects/SwiftPulse', type: 'directory', parentId: '5', createdAt: Date.now(), updatedAt: Date.now() },
  { id: 'p1_src', name: 'SwiftPulse', path: '/Developer/Projects/SwiftPulse/SwiftPulse', type: 'directory', parentId: 'p1', createdAt: Date.now(), updatedAt: Date.now() },
  {
    id: 'p1_app',
    name: 'SwiftPulseApp.swift',
    path: '/Developer/Projects/SwiftPulse/SwiftPulse/SwiftPulseApp.swift',
    type: 'file',
    parentId: 'p1_src',
    createdAt: Date.now(),
    updatedAt: Date.now(),
    content: `//
//  SwiftPulseApp.swift
//  SwiftPulse
//
//  Created for Web OS Developer Edition.
//

import SwiftUI

@main
struct SwiftPulseApp: App {
    @StateObject private var healthStore = HealthStore()

    var body: some Scene {
        WindowGroup {
            ContentView()
                .environmentObject(healthStore)
        }
    }
}
`
  },
  {
    id: 'p1_content',
    name: 'ContentView.swift',
    path: '/Developer/Projects/SwiftPulse/SwiftPulse/ContentView.swift',
    type: 'file',
    parentId: 'p1_src',
    createdAt: Date.now(),
    updatedAt: Date.now(),
    content: `//
//  ContentView.swift
//  SwiftPulse
//
//  Interactive SwiftUI View
//

import SwiftUI

struct ContentView: View {
    @State private var heartRate: Int = 74
    @State private var dailySteps: Int = 8420
    @State private var activeCalories: Int = 460
    @State private var isTracking: Bool = true
    @State private var selectedTab: Int = 0

    var body: some View {
        NavigationStack {
            ScrollView {
                VStack(spacing: 20) {
                    Text("Hello from Web OS")
                        .font(.title2.bold())
                        .foregroundColor(.blue)

                    // Header Activity Rings
                    ZStack {
                        RoundedRectangle(cornerRadius: 24, style: .continuous)
                            .fill(Color(uiColor: .secondarySystemBackground))
                            .frame(height: 200)

                        VStack(spacing: 12) {
                            HStack {
                                Label("Today's Activity", systemImage: "flame.fill")
                                    .font(.headline)
                                    .foregroundColor(.orange)
                                Spacer()
                                Text("84% Goal")
                                    .font(.subheadline.bold())
                                    .foregroundColor(.green)
                            }
                            .padding(.horizontal, 24)

                            HStack(spacing: 30) {
                                MetricPill(title: "Steps", value: "\\(dailySteps)", unit: "steps", color: .blue)
                                MetricPill(title: "Heart", value: "\\(heartRate)", unit: "BPM", color: .red)
                                MetricPill(title: "Active", value: "\\(activeCalories)", unit: "kcal", color: .orange)
                            }
                        }
                    }
                    .padding(.horizontal)

                    // Quick Actions
                    VStack(alignment: .leading, spacing: 12) {
                        Text("Live Workout Controls")
                            .font(.title3.bold())
                            .padding(.horizontal)

                        HStack(spacing: 12) {
                            Button(action: {
                                withAnimation {
                                    isTracking.toggle()
                                    if isTracking {
                                        heartRate += Int.random(in: 5...12)
                                        dailySteps += 25
                                    }
                                }
                            }) {
                                HStack {
                                    Image(systemName: isTracking ? "pause.fill" : "play.fill")
                                    Text(isTracking ? "Pause Workout" : "Start Workout")
                                }
                                .font(.body.bold())
                                .foregroundColor(.white)
                                .frame(maxWidth: .infinity)
                                .frame(height: 50)
                                .background(isTracking ? Color.red : Color.green)
                                .cornerRadius(14)
                            }

                            Button(action: {
                                withAnimation {
                                    heartRate = 72 + Int.random(in: 0...10)
                                    dailySteps += 100
                                    activeCalories += 15
                                }
                            }) {
                                Image(systemName: "arrow.clockwise")
                                    .font(.title3)
                                    .foregroundColor(.blue)
                                    .frame(width: 50, height: 50)
                                    .background(Color(uiColor: .tertiarySystemBackground))
                                    .cornerRadius(14)
                            }
                        }
                        .padding(.horizontal)
                    }

                    // Recent History Card
                    VStack(alignment: .leading, spacing: 10) {
                        Text("Weekly Performance")
                            .font(.headline)
                        Text("Your cardio endurance improved by 14% this week. Keep up the rhythm!")
                            .font(.subheadline)
                            .foregroundColor(.secondary)
                    }
                    .padding(20)
                    .frame(maxWidth: .infinity, alignment: .leading)
                    .background(Color(uiColor: .secondarySystemBackground))
                    .cornerRadius(18)
                    .padding(.horizontal)
                }
                .padding(.vertical)
            }
            .navigationTitle("SwiftPulse")
            .toolbar {
                ToolbarItem(placement: .topBarTrailing) {
                    Button(action: {}) {
                        Image(systemName: "person.crop.circle")
                            .font(.title2)
                    }
                }
            }
        }
    }
}

struct MetricPill: View {
    let title: String
    let value: String
    let unit: String
    let color: Color

    var body: some View {
        VStack(spacing: 4) {
            Text(title)
                .font(.caption)
                .foregroundColor(.secondary)
            Text(value)
                .font(.title2.bold())
                .foregroundColor(color)
            Text(unit)
                .font(.caption2)
                .foregroundColor(.secondary)
        }
    }
}

#Preview {
    ContentView()
}
`
  },
  {
    id: 'p1_models',
    name: 'WorkoutModel.swift',
    path: '/Developer/Projects/SwiftPulse/SwiftPulse/WorkoutModel.swift',
    type: 'file',
    parentId: 'p1_src',
    createdAt: Date.now(),
    updatedAt: Date.now(),
    content: `//
//  WorkoutModel.swift
//  SwiftPulse
//

import Foundation

public struct WorkoutItem: Identifiable, Codable {
    public let id: UUID
    public var title: String
    public var durationSeconds: TimeInterval
    public var caloriesBurned: Double
    public var timestamp: Date

    public init(id: UUID = UUID(), title: String, durationSeconds: TimeInterval, caloriesBurned: Double, timestamp: Date = Date()) {
        self.id = id
        self.title = title
        self.durationSeconds = durationSeconds
        self.caloriesBurned = caloriesBurned
        self.timestamp = timestamp
    }
}

public class HealthStore: ObservableObject {
    @Published public var workouts: [WorkoutItem] = [
        WorkoutItem(title: "Morning HIIT Run", durationSeconds: 1800, caloriesBurned: 285),
        WorkoutItem(title: "Core Strength", durationSeconds: 1200, caloriesBurned: 140),
        WorkoutItem(title: "Evening Yoga Flow", durationSeconds: 2400, caloriesBurned: 160)
    ]

    public init() {}

    public func addWorkout(title: String, duration: TimeInterval, calories: Double) {
        let item = WorkoutItem(title: title, durationSeconds: duration, caloriesBurned: calories)
        workouts.insert(item, at: 0)
    }
}
`
  },
  {
    id: 'p1_proj',
    name: 'project.pbxproj',
    path: '/Developer/Projects/SwiftPulse/SwiftPulse.xcodeproj/project.pbxproj',
    type: 'file',
    parentId: 'p1',
    createdAt: Date.now(),
    updatedAt: Date.now(),
    content: `// !$*UTF8*$!
{
    archiveVersion = 1;
    classes = {};
    objectVersion = 56;
    objects = {
        /* Xcode Project PBX Configuration for SwiftPulse */
        PRODUCT_NAME = "SwiftPulse";
        BUNDLE_IDENTIFIER = "com.apple.developer.SwiftPulse";
        IPHONEOS_DEPLOYMENT_TARGET = "18.0";
        SWIFT_VERSION = "6.0";
    };
    rootObject = SwiftPulse;
}
`
  },

  // ==================== PROJECT 2: CoreNetwork (Swift Package) ====================
  { id: 'p2', name: 'CoreNetwork', path: '/Developer/Projects/CoreNetwork', type: 'directory', parentId: '5', createdAt: Date.now(), updatedAt: Date.now() },
  {
    id: 'p2_pkg',
    name: 'Package.swift',
    path: '/Developer/Projects/CoreNetwork/Package.swift',
    type: 'file',
    parentId: 'p2',
    createdAt: Date.now(),
    updatedAt: Date.now(),
    content: `// swift-tools-version: 6.0
// The swift-tools-version declares the minimum version of Swift required to build this package.

import PackageDescription

let package = Package(
    name: "CoreNetwork",
    platforms: [
        .iOS(.v17),
        .macOS(.v14)
    ],
    products: [
        .library(
            name: "CoreNetwork",
            targets: ["CoreNetwork"]
        ),
    ],
    dependencies: [],
    targets: [
        .target(
            name: "CoreNetwork",
            dependencies: []
        ),
        .testTarget(
            name: "CoreNetworkTests",
            dependencies: ["CoreNetwork"]
        ),
    ]
)
`
  },
  { id: 'p2_src', name: 'Sources', path: '/Developer/Projects/CoreNetwork/Sources', type: 'directory', parentId: 'p2', createdAt: Date.now(), updatedAt: Date.now() },
  { id: 'p2_target', name: 'CoreNetwork', path: '/Developer/Projects/CoreNetwork/Sources/CoreNetwork', type: 'directory', parentId: 'p2_src', createdAt: Date.now(), updatedAt: Date.now() },
  {
    id: 'p2_net',
    name: 'NetworkClient.swift',
    path: '/Developer/Projects/CoreNetwork/Sources/CoreNetwork/NetworkClient.swift',
    type: 'file',
    parentId: 'p2_target',
    createdAt: Date.now(),
    updatedAt: Date.now(),
    content: `//
//  NetworkClient.swift
//  CoreNetwork
//
//  Production-ready Swift concurrency HTTP Client
//

import Foundation

public enum NetworkError: LocalizedError {
    case invalidURL
    case requestFailed(statusCode: Int)
    case decodingFailed(Error)
    case networkUnreachable

    public var errorDescription: String? {
        switch self {
        case .invalidURL: return "The provided URL is invalid."
        case .requestFailed(let code): return "HTTP Request failed with status code \\(code)."
        case .decodingFailed(let err): return "Failed to decode payload: \\(err.localizedDescription)"
        case .networkUnreachable: return "Network host is currently unreachable."
        }
    }
}

public actor NetworkClient {
    public static let shared = NetworkClient()
    private let session: URLSession

    public init(configuration: URLSessionConfiguration = .default) {
        self.session = URLSession(configuration: configuration)
    }

    public func fetch<T: Decodable>(_ type: T.Type, from urlString: String) async throws -> T {
        guard let url = URL(string: urlString) else {
            throw NetworkError.invalidURL
        }

        let (data, response) = try await session.data(from: url)
        guard let httpResponse = response as? HTTPURLResponse else {
            throw NetworkError.requestFailed(statusCode: 0)
        }

        guard (200...299).contains(httpResponse.statusCode) else {
            throw NetworkError.requestFailed(statusCode: httpResponse.statusCode)
        }

        do {
            let decoder = JSONDecoder()
            decoder.dateDecodingStrategy = .iso8601
            return try decoder.decode(T.self, from: data)
        } catch {
            throw NetworkError.decodingFailed(error)
        }
    }
}
`
  },

  // ==================== PROJECT 3: Python Data Science ====================
  { id: 'p3', name: 'DataScience', path: '/Developer/Projects/DataScience', type: 'directory', parentId: '5', createdAt: Date.now(), updatedAt: Date.now() },
  {
    id: 'p3_py',
    name: 'analysis.py',
    path: '/Developer/Projects/DataScience/analysis.py',
    type: 'file',
    parentId: 'p3',
    createdAt: Date.now(),
    updatedAt: Date.now(),
    content: `# Python Data Science & Mathematical Simulation
import math
import json

def analyze_sensor_data(values):
    n = len(values)
    mean = sum(values) / n
    variance = sum((x - mean) ** 2 for x in values) / n
    std_dev = math.sqrt(variance)
    
    # Calculate quantiles
    sorted_v = sorted(values)
    median = sorted_v[n // 2]
    
    return {
        "count": n,
        "mean": round(mean, 2),
        "median": round(median, 2),
        "std_dev": round(std_dev, 2),
        "min": min(values),
        "max": max(values)
    }

samples = [72, 74, 76, 75, 78, 85, 92, 88, 81, 79, 74, 73, 71, 70, 75]
result = analyze_sensor_data(samples)

print("=== Heart Rate Sensor Metrics ===")
for k, v in result.items():
    print(f"{k.capitalize()}: {v}")

print("\\nSimulating exponential decay model:")
decay_rate = 0.05
for t in range(0, 10, 2):
    intensity = 100 * math.exp(-decay_rate * t)
    print(f"Time t={t}s -> Signal Intensity: {intensity:.2f}%")
`
  },

  // ==================== PROJECT 4: Fullstack Web (TypeScript) ====================
  { id: 'p4', name: 'WebDashboard', path: '/Developer/Projects/WebDashboard', type: 'directory', parentId: '5', createdAt: Date.now(), updatedAt: Date.now() },
  {
    id: 'p4_js',
    name: 'app.ts',
    path: '/Developer/Projects/WebDashboard/app.ts',
    type: 'file',
    parentId: 'p4',
    createdAt: Date.now(),
    updatedAt: Date.now(),
    content: `// WebDashboard TypeScript Service
interface BuildSummary {
  jobId: string;
  scheme: string;
  durationMs: number;
  success: boolean;
}

function processBuilds(builds: BuildSummary[]): void {
  const successCount = builds.filter(b => b.success).length;
  const avgDuration = builds.reduce((acc, b) => acc + b.durationMs, 0) / builds.length;

  console.log("=== Build Analytics Report ===");
  console.log(\`Total Builds: \${builds.length}\`);
  console.log(\`Success Rate: \${((successCount / builds.length) * 100).toFixed(1)}%\`);
  console.log(\`Average Duration: \${(avgDuration / 1000).toFixed(2)}s\`);
}

const mockBuilds: BuildSummary[] = [
  { jobId: "job-001", scheme: "SwiftPulse", durationMs: 14200, success: true },
  { jobId: "job-002", scheme: "CoreNetwork", durationMs: 4100, success: true },
  { jobId: "job-003", scheme: "SwiftPulse-Release", durationMs: 29500, success: true }
];

processBuilds(mockBuilds);
`
  },

  // User Home Directory Configuration
  {
    id: 'u_zshrc',
    name: '.zshrc',
    path: '/Users/developer/.zshrc',
    type: 'file',
    parentId: '3',
    createdAt: Date.now(),
    updatedAt: Date.now(),
    content: `# macOS Developer Edition ZSH Config
export PATH="/usr/local/bin:/usr/bin:/bin:/Developer/Toolchains/swift/bin:$PATH"
export DEVELOPER_DIR="/Developer"
export SWIFT_VERSION="6.0"

alias ll="ls -la"
alias xcode="open -a Xcode"
alias code="open -a CodeStudio"
alias sim="open -a Simulator"
alias build="swift build"
`
  },
  {
    id: 'u_readme',
    name: 'README.md',
    path: '/Users/developer/README.md',
    type: 'file',
    parentId: '3',
    createdAt: Date.now(),
    updatedAt: Date.now(),
    content: `# Welcome to macOS Sequoia — Advanced Developer Edition

This is a full-featured Virtual Operating System built for Apple platforms (Swift & SwiftUI) and universal software engineering inside your web browser.

### Included Developer Tools:
- **Xcode Web Studio**: Apple-inspired IDE with Project Navigator, Monaco Editor, SwiftUI Live Browser Preview, Native Remote Host Preview, Component Inspector, and Xcode Scheme management.
- **Code Studio**: Full VS Code-style IDE supporting TypeScript, JavaScript, Python (via Pyodide WebAssembly), C/C++, Rust, Go, Java, Git, Integrated Terminal, and extensions.
- **Remote Xcode Engine**: Multi-tiered build architecture (Browser -> API Gateway -> Queue -> macOS Build Agent -> Xcode Toolchain -> Artifacts) with live build logs and genuine status handling.
- **iOS Simulator**: High-fidelity interactive device preview (iPhone 16 Pro, iPad Pro) with WebRTC remote streaming protocol support.
- **AI Developer Assistant**: Multi-provider AI (Gemini, OpenAI, Anthropic) capable of project code generation, refactoring, error diagnosis, and user-approved file diffs.
`
  }
];
