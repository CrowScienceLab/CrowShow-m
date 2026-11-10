package lab.crowscience.crowshow

import android.app.Activity
import android.app.Presentation
import android.graphics.BitmapFactory
import android.hardware.display.DisplayManager
import android.print.PrintAttributes
import android.print.PrintManager
import android.util.Base64
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.ImageView
import android.widget.Toast
import android.view.WindowManager
import java.util.concurrent.atomic.AtomicInteger

class AndroidOutput(private val activity: Activity, private val onAudienceClosed: () -> Unit) {
  private var printView: WebView? = null
  private var presentation: Presentation? = null
  private var image: ImageView? = null
  private val generation = AtomicInteger(0)
  @Volatile private var closed = false

  fun print(html: String) {
    printView?.destroy()
    val view = WebView(activity)
    printView = view
    var started = false
    view.settings.allowFileAccess = false
    view.settings.blockNetworkLoads = true
    view.webViewClient = object : WebViewClient() {
      override fun onPageFinished(webView: WebView, url: String) {
        if (started || closed) return
        started = true
        val manager = activity.getSystemService(Activity.PRINT_SERVICE) as PrintManager
        val media = if(html.contains("size:A4 landscape")) PrintAttributes.MediaSize.ISO_A4.asLandscape() else PrintAttributes.MediaSize.ISO_A4.asPortrait()
        manager.print("CrowShow-m", webView.createPrintDocumentAdapter("CrowShow-m"), PrintAttributes.Builder().setMediaSize(media).setMinMargins(PrintAttributes.Margins.NO_MARGINS).build())
      }
    }
    view.loadDataWithBaseURL(null, html, "text/html", "UTF-8", null)
  }

  fun openAudience(): Boolean {
    val displays = (activity.getSystemService(Activity.DISPLAY_SERVICE) as DisplayManager)
      .getDisplays(DisplayManager.DISPLAY_CATEGORY_PRESENTATION)
    val display = displays.firstOrNull() ?: return false
    activity.runOnUiThread {
      try {
        val previous = presentation
        presentation = null
        previous?.dismiss()
        val next = Presentation(activity, display)
        val frame = ImageView(next.context)
        frame.setBackgroundColor(android.graphics.Color.BLACK)
        frame.scaleType = ImageView.ScaleType.FIT_CENTER
        next.setContentView(frame)
        next.window?.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
        next.setOnDismissListener { if(presentation === next) { image = null; presentation = null; onAudienceClosed() } }
        next.show()
        presentation = next
        image = frame
      } catch(error: Exception) { Toast.makeText(activity, "외부 화면을 열 수 없습니다: ${error.message}", Toast.LENGTH_LONG).show() }
    }
    return true
  }

  fun updateFrame(base64: String) {
    if (closed || base64.length > 12 * 1024 * 1024) return
    val request = generation.incrementAndGet()
    Thread {
      val bitmap = runCatching { val data = Base64.decode(base64, Base64.DEFAULT); BitmapFactory.decodeByteArray(data, 0, data.size) }.getOrNull() ?: return@Thread
      activity.runOnUiThread {
        if (!closed && generation.get() == request && image != null) image?.setImageBitmap(bitmap)
        else bitmap.recycle()
      }
    }.start()
  }

  fun close() {
    closed = true
    generation.incrementAndGet()
    presentation?.dismiss()
    presentation = null
    image = null
    printView?.destroy()
    printView = null
  }
}
