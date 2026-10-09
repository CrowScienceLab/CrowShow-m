package lab.crowscience.crowshow

import android.os.Bundle
import android.os.Build
import android.app.Activity
import android.content.Intent
import android.net.Uri
import android.util.Base64
import android.webkit.JavascriptInterface
import android.webkit.WebView
import android.view.View
import androidx.core.view.ViewCompat
import androidx.core.view.WindowInsetsCompat
import org.json.JSONObject
import androidx.activity.enableEdgeToEdge
import androidx.activity.OnBackPressedCallback

class MainActivity : TauriActivity() {
  override val handleBackNavigation = false
  private var saving = false
  override fun onCreate(savedInstanceState: Bundle?) {
    enableEdgeToEdge()
    super.onCreate(savedInstanceState)
  }

  override fun onWebViewCreate(webView: WebView) {
    super.onWebViewCreate(webView)
    // The app handles pen strokes itself. Native handwriting replaced the
    // keyboard with a small icon strip when an emulator mouse focused text.
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
      webView.setAutoHandwritingEnabled(false)
    }
    // Reserve native system bars and the camera cutout in both orientations.
    // CSS cannot receive these Android insets reliably from the WebView.
    val content = findViewById<View>(android.R.id.content)
    ViewCompat.setOnApplyWindowInsetsListener(content) { view, insets ->
      val safe = insets.getInsets(WindowInsetsCompat.Type.systemBars() or WindowInsetsCompat.Type.displayCutout())
      view.setPadding(safe.left, safe.top, safe.right, safe.bottom)
      insets
    }
    ViewCompat.requestApplyInsets(content)
    onBackPressedDispatcher.addCallback(this, object : OnBackPressedCallback(true) {
      override fun handleOnBackPressed() {
        if (webView.canGoBack()) webView.goBack()
        // Keep the root task in the background, as Android does for launcher activities.
        // Finishing the Wry activity can race WebView teardown on this emulator.
        else moveTaskToBack(true)
      }
    })
    webView.addJavascriptInterface(object {
      @JavascriptInterface
      fun saveFile(requestId: String, name: String, mime: String, base64: String) {
        runOnUiThread {
          // Only the bundled app may request native file output.
          val origin = Uri.parse(webView.url ?: "")
          if (origin.host != "tauri.localhost" || origin.scheme !in listOf("http", "https")) return@runOnUiThread
          fun finish(error: String? = null) {
            val detail = JSONObject().put("requestId", requestId)
            if (error != null) detail.put("error", error)
            webView.evaluateJavascript("window.dispatchEvent(new CustomEvent('crowshow-save-result',{detail:$detail}))", null)
          }
          if (saving) { finish("다른 파일을 저장 중입니다."); return@runOnUiThread }
          saving = true
          try {
            val intent = Intent(Intent.ACTION_CREATE_DOCUMENT).apply {
              addCategory(Intent.CATEGORY_OPENABLE)
              type = mime
              putExtra(Intent.EXTRA_TITLE, name.substringAfterLast('/').substringAfterLast('\\'))
            }
            launchActivityForResult(intent) { result ->
              val uri = result?.data?.data
              if (result?.resultCode != Activity.RESULT_OK || uri == null) {
                saving = false
                finish()
              } else {
                Thread {
                  val error = runCatching {
                    val bytes = Base64.decode(base64, Base64.DEFAULT)
                    val output = contentResolver.openOutputStream(uri, "wt") ?: error("저장 위치를 열 수 없습니다.")
                    output.use { it.write(bytes) }
                  }.exceptionOrNull()?.message
                  runOnUiThread { saving = false; finish(error) }
                }.start()
              }
            }
          } catch (error: Exception) { saving = false; finish(error.message ?: "파일 저장 오류") }
        }
      }
    }, "CrowShowAndroid")
  }
}
