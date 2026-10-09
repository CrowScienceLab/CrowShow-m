package lab.crowscience.crowshow

import android.content.Context
import android.content.Intent
import android.net.Uri
import android.provider.OpenableColumns
import android.util.Base64
import org.json.JSONObject
import java.io.File
import java.io.RandomAccessFile
import java.util.UUID

/** Native URI permissions stay here; the WebView receives bounded byte chunks. */
class AndroidPdfInbox(private val context: Context) {
  private val lock = Any()
  private val files = mutableMapOf<String, File>()
  private var pending: JSONObject? = null
  private var generation = 0
  private var closed = false

  @Suppress("DEPRECATION")
  fun receive(intent: Intent?) {
    val uri: Uri = when (intent?.action) {
      Intent.ACTION_VIEW -> intent.data
      Intent.ACTION_SEND -> intent.getParcelableExtra<Uri>(Intent.EXTRA_STREAM)
      else -> null
    } ?: return
    if (uri.scheme != "content") return
    val request = synchronized(lock) { if (closed) return; ++generation }
    Thread {
      var temporary: File? = null
      try {
        val id = UUID.randomUUID().toString()
        val name = context.contentResolver.query(uri, arrayOf(OpenableColumns.DISPLAY_NAME), null, null, null)?.use { cursor ->
          if (cursor.moveToFirst()) cursor.getString(0) else null
        } ?: "document.pdf"
        val file = File.createTempFile("crowshow-import-", ".pdf", context.cacheDir)
        temporary = file
        val input = context.contentResolver.openInputStream(uri) ?: error("PDF 파일을 읽을 권한이 없습니다.")
        input.use { source ->
          file.outputStream().use { target ->
            val buffer = ByteArray(64 * 1024)
            var total = 0L
            while (true) {
              val count = source.read(buffer)
              if (count < 0) break
              total += count
              if (total > 256L * 1024 * 1024) error("256MB 이하 PDF를 선택해주세요.")
              synchronized(lock) { if (closed || request != generation) error("다른 PDF를 여는 중입니다.") }
              target.write(buffer, 0, count)
            }
          }
        }
        val header = ByteArray(minOf(file.length().toInt(), 1024))
        file.inputStream().use { it.read(header) }
        if (!String(header, Charsets.ISO_8859_1).contains("%PDF-")) error("PDF 형식의 파일이 아닙니다.")
        synchronized(lock) {
          if (closed || request != generation) return@synchronized
          pending?.optString("id")?.let { files.remove(it)?.delete() }
          files[id] = file
          pending = JSONObject().put("id", id).put("name", name).put("size", file.length())
          temporary = null
        }
      } catch (error: Exception) {
        synchronized(lock) {
          if (!closed && request == generation) pending = JSONObject().put("error", error.message ?: "PDF 불러오기 오류")
        }
      } finally { temporary?.delete() }
    }.start()
  }

  fun takePending(): String = synchronized(lock) {
    val value = pending?.toString() ?: ""
    pending = null
    value
  }

  fun readChunk(id: String, offset: Int, length: Int): String = synchronized(lock) {
    val file = files[id] ?: return@synchronized ""
    if (offset < 0 || offset.toLong() >= file.length() || length !in 1..262144) return@synchronized ""
    val bytes = ByteArray(minOf(length, (file.length() - offset).toInt()))
    RandomAccessFile(file, "r").use { it.seek(offset.toLong()); it.readFully(bytes) }
    Base64.encodeToString(bytes, Base64.NO_WRAP)
  }

  fun release(id: String) = synchronized(lock) { files.remove(id)?.delete(); Unit }

  fun close() = synchronized(lock) {
    closed = true
    files.values.forEach { it.delete() }
    files.clear()
    pending = null
  }
}
