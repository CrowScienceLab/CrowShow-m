package lab.crowscience.crowshow

import android.os.Bundle
import android.os.Build
import android.app.Activity
import android.content.Intent
import android.provider.Settings
import android.net.Uri
import android.util.Base64
import android.webkit.JavascriptInterface
import android.webkit.WebView
import android.view.KeyEvent
import android.view.View
import androidx.core.view.ViewCompat
import androidx.core.view.WindowInsetsCompat
import org.json.JSONObject
import androidx.activity.enableEdgeToEdge
import androidx.activity.OnBackPressedCallback

class MainActivity : TauriActivity() {
  override val handleBackNavigation = false
  private var saving = false
  private val pdfInbox by lazy { AndroidPdfInbox(this) }
  @Volatile private var slidePreview = false
  private var activeWebView: WebView? = null
  private val output by lazy { AndroidOutput(this) { activeWebView?.evaluateJavascript("window.dispatchEvent(new Event('crowshow-audience-closed'))",null) } }
  override fun onCreate(savedInstanceState: Bundle?) {
    enableEdgeToEdge()
    super.onCreate(savedInstanceState)
    pdfInbox.receive(intent)
  }

  override fun onNewIntent(intent: Intent) {
    super.onNewIntent(intent)
    setIntent(intent)
    pdfInbox.receive(intent)
  }

  override fun onDestroy() {
    output.close()
    pdfInbox.close()
    super.onDestroy()
  }

  // WebView consumes the first D-pad press to leave touch mode.
  override fun dispatchKeyEvent(event: KeyEvent): Boolean {
    val step = when (event.keyCode) {
      KeyEvent.KEYCODE_DPAD_LEFT -> -1
      KeyEvent.KEYCODE_DPAD_RIGHT -> 1
      else -> return super.dispatchKeyEvent(event)
    }
    val webView = activeWebView
    if (!slidePreview || webView == null || !event.hasNoModifiers()) return super.dispatchKeyEvent(event)
    if (event.action == KeyEvent.ACTION_DOWN) {
      webView.evaluateJavascript("window.dispatchEvent(new CustomEvent('crowshow-slide-step',{detail:$step}))", null)
    }
    return true
  }

  override fun onWebViewCreate(webView: WebView) {
    slidePreview = false
    activeWebView = webView
    super.onWebViewCreate(webView)
    webView.settings.allowFileAccess = false
    if (!BuildConfig.DEBUG) WebView.setWebContentsDebuggingEnabled(false)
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
      val keyboard = insets.getInsets(WindowInsetsCompat.Type.ime())
      view.setPadding(safe.left, safe.top, safe.right, maxOf(safe.bottom, keyboard.bottom))
      insets
    }
    ViewCompat.requestApplyInsets(content)
    onBackPressedDispatcher.addCallback(this, object : OnBackPressedCallback(true) {
      override fun handleOnBackPressed() {
        webView.evaluateJavascript("!window.dispatchEvent(new Event('crowshow-back',{cancelable:true}))") { handled ->
          if(handled != "true")moveTaskToBack(true)
        }
      }
    })
    webView.addJavascriptInterface(object {
      @JavascriptInterface
      fun setSlidePreview(visible: Boolean) {
        slidePreview = visible
        if (visible) webView.post {
          if (slidePreview && activeWebView === webView) webView.requestFocusFromTouch()
        }
      }
      @JavascriptInterface
      fun openExternalUrl(value: String) {
        runOnUiThread {
          if(!bundledOrigin())return@runOnUiThread
          val uri = Uri.parse(value)
          if(uri.scheme in listOf("https", "http"))runCatching { startActivity(Intent(Intent.ACTION_VIEW, uri)) }
        }
      }

      @JavascriptInterface
      fun printHtml(html: String) {
        if (html.length <= 48 * 1024 * 1024) runOnUiThread { if (bundledOrigin()) output.print(html) }
      }

      @JavascriptInterface
      fun showAudienceDisplay(): Boolean = output.openAudience()

      @JavascriptInterface
      fun updateAudienceFrame(base64: String) { output.updateFrame(base64) }
      private fun bundledOrigin(): Boolean {
        val origin = Uri.parse(webView.url ?: "")
        return origin.host == "tauri.localhost" && origin.scheme in listOf("http", "https")
      }

      @JavascriptInterface
      fun takePendingPdf(): String = pdfInbox.takePending()

      @JavascriptInterface
      fun readPdfChunk(id: String, offset: Int, length: Int): String = pdfInbox.readChunk(id, offset, length)

      @JavascriptInterface
      fun releasePdf(id: String) { pdfInbox.release(id) }

      @JavascriptInterface
      fun openAppSettings() {
        runOnUiThread {
          if (bundledOrigin()) startActivity(Intent(Settings.ACTION_MANAGE_APPLICATIONS_SETTINGS))
        }
      }

      @JavascriptInterface
      fun saveFile(requestId: String, name: String, mime: String, base64: String) {
        saveDocument(requestId, name, mime, base64, "", true)
      }

      @JavascriptInterface
      fun saveNotebook(requestId: String, name: String, mime: String, base64: String, key: String, saveAs: Boolean) {
        saveDocument(requestId, name, mime, base64, key, saveAs)
      }

      private fun saveDocument(requestId: String, name: String, mime: String, base64: String, key: String, saveAs: Boolean) {
        runOnUiThread {
          // Only the bundled app may request native file output.
          val origin = Uri.parse(webView.url ?: "")
          if (origin.host != "tauri.localhost" || origin.scheme !in listOf("http", "https")) return@runOnUiThread
          fun finish(error: String? = null, cancelled: Boolean = false) {
            val detail = JSONObject().put("requestId", requestId).put("cancelled", cancelled)
            if (error != null) detail.put("error", error)
            webView.evaluateJavascript("window.dispatchEvent(new CustomEvent('crowshow-save-result',{detail:$detail}))", null)
          }
          if (saving) { finish("다른 파일을 저장 중입니다."); return@runOnUiThread }
          if (base64.length > 350 * 1024 * 1024 || name.length > 255 || key.length > 128 ||
              mime !in setOf("application/pdf", "application/json", "application/octet-stream")) {
            finish("저장할 파일의 형식 또는 크기를 확인해 주세요.")
            return@runOnUiThread
          }
          saving = true
          val destinations = getSharedPreferences("notebook_destinations", MODE_PRIVATE)
          val existing = if(key.isNotEmpty() && !saveAs)destinations.getString(key, null) else null
          if(existing != null) {
            Thread {
              val error = runCatching {
                val bytes = Base64.decode(base64, Base64.DEFAULT)
                val stream = contentResolver.openOutputStream(Uri.parse(existing), "wt") ?: error("저장 위치를 열 수 없습니다.")
                stream.use { it.write(bytes) }
              }.exceptionOrNull()
              runOnUiThread {
                saving = false
                if(error == null)finish()
                else { destinations.edit().remove(key).apply(); saveDocument(requestId, name, mime, base64, key, true) }
              }
            }.start()
            return@runOnUiThread
          }
          try {
            val intent = Intent(Intent.ACTION_CREATE_DOCUMENT).apply {
              addCategory(Intent.CATEGORY_OPENABLE)
              addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION or Intent.FLAG_GRANT_WRITE_URI_PERMISSION or Intent.FLAG_GRANT_PERSISTABLE_URI_PERMISSION)
              type = mime
              putExtra(Intent.EXTRA_TITLE, name.substringAfterLast('/').substringAfterLast('\\'))
            }
            launchActivityForResult(intent) { result ->
              val uri = result?.data?.data
              if (result?.resultCode != Activity.RESULT_OK || uri == null) {
                saving = false
                finish(cancelled = true)
              } else {
                val persistable = runCatching {
                  val flags = result.data!!.flags and (Intent.FLAG_GRANT_READ_URI_PERMISSION or Intent.FLAG_GRANT_WRITE_URI_PERMISSION)
                  contentResolver.takePersistableUriPermission(uri, flags)
                }.isSuccess
                Thread {
                  val error = runCatching {
                    val bytes = Base64.decode(base64, Base64.DEFAULT)
                    val output = contentResolver.openOutputStream(uri, "wt") ?: error("저장 위치를 열 수 없습니다.")
                    output.use { it.write(bytes) }
                  }.exceptionOrNull()?.message
                  runOnUiThread {
                    if(error == null && key.isNotEmpty() && persistable)destinations.edit().putString(key,uri.toString()).apply()
                    saving = false; finish(error)
                  }
                }.start()
              }
            }
          } catch (error: Exception) { saving = false; finish(error.message ?: "파일 저장 오류") }
        }
      }
    }, "CrowShowAndroid")
  }
}
