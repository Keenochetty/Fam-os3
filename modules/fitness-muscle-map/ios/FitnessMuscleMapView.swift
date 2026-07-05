import ExpoModulesCore
import SwiftUI

public final class FitnessMuscleMapView: ExpoView {
  let onMusclePress = EventDispatcher()
  let onMuscleLongPress = EventDispatcher()
  let onSelectionChange = EventDispatcher()

  var activeLayer: String = "workload" {
    didSet { render() }
  }

  var bodySide: String = "front" {
    didSet { render() }
  }

  var gender: String = "female" {
    didSet { render() }
  }

  var intensities: [[String: Any]] = [] {
    didSet { render() }
  }

  var selectedMuscles: [String] = [] {
    didSet { render() }
  }

  var theme: String = "dark" {
    didSet { render() }
  }

  private var hostingController: UIHostingController<FitnessMuscleMapBridgePlaceholder>?

  public required init(appContext: AppContext? = nil) {
    super.init(appContext: appContext)
    clipsToBounds = true
    render()
  }

  private func render() {
    let rootView = FitnessMuscleMapBridgePlaceholder(
      activeLayer: activeLayer,
      bodySide: bodySide,
      gender: gender,
      selectedMuscles: selectedMuscles,
      theme: theme
    )

    if let hostingController {
      hostingController.rootView = rootView
      return
    }

    let controller = UIHostingController(rootView: rootView)
    controller.view.backgroundColor = .clear
    controller.view.translatesAutoresizingMaskIntoConstraints = false
    addSubview(controller.view)
    NSLayoutConstraint.activate([
      controller.view.leadingAnchor.constraint(equalTo: leadingAnchor),
      controller.view.trailingAnchor.constraint(equalTo: trailingAnchor),
      controller.view.topAnchor.constraint(equalTo: topAnchor),
      controller.view.bottomAnchor.constraint(equalTo: bottomAnchor)
    ])
    hostingController = controller
  }
}

struct FitnessMuscleMapBridgePlaceholder: View {
  let activeLayer: String
  let bodySide: String
  let gender: String
  let selectedMuscles: [String]
  let theme: String

  var body: some View {
    ZStack {
      RoundedRectangle(cornerRadius: 28)
        .fill(theme == "dark" ? Color(red: 0.05, green: 0.07, blue: 0.12) : Color(red: 0.94, green: 0.95, blue: 0.98))

      VStack(spacing: 12) {
        Image(systemName: "figure.strengthtraining.traditional")
          .font(.system(size: 58, weight: .semibold))
          .foregroundStyle(Color(red: 0.42, green: 0.30, blue: 1.0))

        Text("MuscleMap Native Bridge")
          .font(.headline)

        Text("\(gender) \(bodySide) · \(activeLayer)")
          .font(.caption)
          .foregroundStyle(.secondary)

        if !selectedMuscles.isEmpty {
          Text(selectedMuscles.joined(separator: ", "))
            .font(.caption2)
            .foregroundStyle(.secondary)
        }
      }
      .padding()
    }
  }
}
