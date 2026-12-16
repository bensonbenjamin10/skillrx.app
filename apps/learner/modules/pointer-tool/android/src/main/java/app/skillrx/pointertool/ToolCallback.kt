package app.skillrx.pointertool

import android.view.KeyboardShortcutGroup
import android.view.Menu
import android.view.MotionEvent
import android.view.View
import android.view.Window

/**
 * Wraps a window's callback to see every touch before the views do, and passes each one on unchanged: it records the
 * landing of each pointer (`ACTION_DOWN`, `ACTION_POINTER_DOWN`) and nothing else. Everything else is the window's
 * own callback, by delegation; the two methods Java gives a default body are passed on by hand.
 */
internal class ToolCallback private constructor(
  private val inner: Window.Callback,
  private val content: View?,
) : Window.Callback by inner {
  private val at = IntArray(2)

  override fun dispatchTouchEvent(event: MotionEvent): Boolean {
    val action = event.actionMasked
    if (action == MotionEvent.ACTION_DOWN || action == MotionEvent.ACTION_POINTER_DOWN) record(event)
    return inner.dispatchTouchEvent(event)
  }

  private fun record(event: MotionEvent) {
    val i = event.actionIndex
    val view = content ?: return
    val density = view.resources.displayMetrics.density
    val mmPerPx = 25.4f / view.resources.displayMetrics.xdpi
    // As Gesture Handler measures it (`GestureHandler.dispatchTouchDownEvent`): the screen point, from the content
    // view's top left, in dp.
    view.getLocationOnScreen(at)
    val screenX = event.getX(i) + (event.rawX - event.x)
    val screenY = event.getY(i) + (event.rawY - event.y)
    Downs.record(
      Downs.toolOf(event.getToolType(i), event.getTouchMajor(i) * mmPerPx),
      (screenX - at[0]) / density,
      (screenY - at[1]) / density,
      event.eventTime,
    )
  }

  override fun onProvideKeyboardShortcuts(data: MutableList<KeyboardShortcutGroup>?, menu: Menu?, deviceId: Int) =
    inner.onProvideKeyboardShortcuts(data, menu, deviceId)

  override fun onPointerCaptureChanged(hasCapture: Boolean) = inner.onPointerCaptureChanged(hasCapture)

  companion object {
    /** Once per window: a window already wrapped is left as it is. */
    fun attach(window: Window) {
      val inner = window.callback ?: return
      if (inner is ToolCallback) return
      window.callback = ToolCallback(inner, window.decorView.findViewById(android.R.id.content))
    }
  }
}
