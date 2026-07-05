import ExpoModulesCore

public class FitnessMuscleMapModule: Module {
  public func definition() -> ModuleDefinition {
    Name("FitnessMuscleMap")

    View(FitnessMuscleMapView.self) {
      Prop("gender") { (view: FitnessMuscleMapView, value: String?) in
        view.gender = value ?? "female"
      }

      Prop("view") { (view: FitnessMuscleMapView, value: String?) in
        view.bodySide = value ?? "front"
      }

      Prop("activeLayer") { (view: FitnessMuscleMapView, value: String?) in
        view.activeLayer = value ?? "workload"
      }

      Prop("theme") { (view: FitnessMuscleMapView, value: String?) in
        view.theme = value ?? "dark"
      }

      Prop("selectedMuscles") { (view: FitnessMuscleMapView, value: [String]?) in
        view.selectedMuscles = value ?? []
      }

      Prop("intensities") { (view: FitnessMuscleMapView, value: [[String: Any]]?) in
        view.intensities = value ?? []
      }

      Events("onMusclePress", "onMuscleLongPress", "onSelectionChange")
    }
  }
}
