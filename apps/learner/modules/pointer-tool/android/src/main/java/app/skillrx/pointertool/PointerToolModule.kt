package app.skillrx.pointertool

import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

/**
 * What touched the glass, per pointer (R1-167, Benson's Galaxy Tab S9 Ultra). Gesture Handler reports one pointer type
 * per gesture, read from the first pointer, so the pen's JS cannot tell a finger from the S Pen by itself. Android knows:
 * `MotionEvent.getToolType(pointerIndex)` for every pointer. This module records each pointer's landing as the window
 * dispatches it (`ToolCallback`) and answers, synchronously, what landed nearest a point a moment ago (`Downs.toolAt`).
 *
 * Nothing runs until the pen's JS adapter calls `install` (only with the pen on): until then no window is touched.
 */
class PointerToolModule : Module() {
  @Volatile private var wanted = false

  override fun definition() = ModuleDefinition {
    Name("PointerTool")

    Function("install") {
      wanted = true
      attach()
    }

    /** `x`, `y`: Gesture Handler's absolute point (dp from the content view); `withinMs`: how far back to look. */
    Function("toolAt") { x: Double, y: Double, withinMs: Double ->
      runCatching { Downs.toolAt(x.toFloat(), y.toFloat(), withinMs.toLong()) }.getOrDefault("unknown")
    }

    // A new or re-created activity has a new window: record its touches too.
    OnActivityEntersForeground {
      if (wanted) attach()
    }
  }

  private fun attach() {
    // Never throws (R1-167 review M3): without the wrapper the pen answers `unknown` and falls back to its rules.
    runCatching {
      val activity = appContext.currentActivity ?: return
      activity.runOnUiThread { ToolCallback.attach(activity.window) }
    }
  }
}
