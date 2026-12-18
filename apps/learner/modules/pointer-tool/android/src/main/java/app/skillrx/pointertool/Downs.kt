package app.skillrx.pointertool

import android.os.SystemClock
import android.view.MotionEvent
import kotlin.math.hypot

/**
 * The last few pointer landings, written on the UI thread as the window dispatches them and read on the JS thread.
 * A landing is recorded before any view (and so Gesture Handler) sees it, so when the pen's JS asks about a touch it has
 * just been told of, that touch is already here.
 */
internal object Downs {
  /** `MotionEvent.TOOL_TYPE_PALM` (API 33); named here so older SDK stubs still compile. */
  private const val TOOL_TYPE_PALM = 5
  /** A "finger" whose contact is this wide (mm) is the side of a hand: a palm. A fingertip is about 7–12 mm. */
  private const val PALM_MM = 20f
  /** How near (dp) a landing must be to the point asked about. Gesture Handler's point is the same landing's, so 0. */
  private const val NEAR_DP = 12f
  private const val SIZE = 16

  private class Down(val tool: String, val x: Float, val y: Float, val t: Long)

  private val downs = arrayOfNulls<Down>(SIZE)
  private var next = 0

  fun toolOf(type: Int, majorMm: Float): String = when (type) {
    MotionEvent.TOOL_TYPE_STYLUS -> "stylus"
    MotionEvent.TOOL_TYPE_ERASER -> "eraser"
    MotionEvent.TOOL_TYPE_MOUSE -> "mouse"
    TOOL_TYPE_PALM -> "palm"
    MotionEvent.TOOL_TYPE_FINGER -> if (majorMm >= PALM_MM) "palm" else "finger"
    else -> "unknown"
  }

  @Synchronized
  fun record(tool: String, x: Float, y: Float, t: Long) {
    downs[next] = Down(tool, x, y, t)
    next = (next + 1) % SIZE
  }

  /** What landed nearest (`x`, `y`) in the last `withinMs` ms; of two as near, the later. "unknown" if none did. */
  @Synchronized
  fun toolAt(x: Float, y: Float, withinMs: Long): String {
    val since = SystemClock.uptimeMillis() - withinMs
    var best: Down? = null
    var bestD = 0f
    for (d in downs) {
      if (d == null || d.t < since) continue
      val dist = hypot(d.x - x, d.y - y)
      if (dist > NEAR_DP) continue
      // Within half a dp is as near: the later landing is the one asked about.
      val nearer = best == null || dist < bestD - 0.5f || (dist <= bestD + 0.5f && d.t > best.t)
      if (nearer) {
        best = d
        bestD = dist
      }
    }
    return best?.tool ?: "unknown"
  }
}
