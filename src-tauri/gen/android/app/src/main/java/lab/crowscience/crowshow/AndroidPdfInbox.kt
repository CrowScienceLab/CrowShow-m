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
import java.util.concurrent.ArrayBlockingQueue
import java.util.concurrent.ThreadPoolExecutor
import java.util.concurrent.TimeUnit

/** Native URI permissions stay here; the WebView receives bounded byte chunks. */
class AndroidPdfInbox(private val context: Context) {
  private val lock = Any()
  private val importer = ThreadPoolExecutor(1, 1, 0L, TimeUnit.MILLISECONDS,
    ArrayBlockingQueue<Runnable>(1), ThreadPoolExecutor.DiscardOldestPolicy())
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
    importer.execute {
      var temporary: File? = null
      try {
        val id = UUID.randomUUID().toString()
        val suppliedName = context.contentResolver.query(uri, arrayOf(OpenableColumns.DISPLAY_NAME), null, null, null)?.use { cursor ->
          if (cursor.moveToFirst()) cursor.getString(0) else null
        }
        val displayName = suppliedName?.substringAfterLast('/')?.substringAfterLast('\\')?.takeLast(240)
          ?.takeIf { it.isNotBlank() }
        val suffix = when (intent?.type) {
            "application/vnd.ms-powerpoint" -> ".ppt"
            "application/vnd.openxmlformats-officedocument.presentationml.presentation" -> ".pptx"
            else -> ""
        }
        val name = if (suffix.isNotEmpty() && displayName?.substringAfterLast('.')?.lowercase() !in setOf("pdf", "ppt", "pptx", "hwp", "hwpx")) {
            (displayName ?: "document") + suffix
        } else displayName ?: when(intent?.type) {
            "application/x-hwp", "application/haansofthwp" -> "document.hwp"
            "application/hwp+zip", "application/vnd.hancom.hwpx" -> "document.hwpx"
            else -> "document.pdf"
          }
        val extension = name.substringAfterLast('.').lowercase(java.util.Locale.ROOT)
        val maxBytes = if (extension in setOf("hwp", "hwpx", "ppt", "pptx")) 64L else 256L
        val file = File.createTempFile("crowshow-import-", ".tmp", context.cacheDir)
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
              if (total > maxBytes * 1024 * 1024) error("${maxBytes}MB 이하 문서를 선택해 주세요.")
              synchronized(lock) { if (closed || request != generation) error("다른 PDF를 여는 중입니다.") }
              target.write(buffer, 0, count)
            }
          }
        }
        val header = ByteArray(minOf(file.length().toInt(), 1024))
        file.inputStream().use { java.io.DataInputStream(it).readFully(header) }
        val valid = when(extension) {
          "hwp", "ppt" -> header.take(8).map { it.toInt() and 255 } == listOf(0xd0,0xcf,0x11,0xe0,0xa1,0xb1,0x1a,0xe1)
          "hwpx", "pptx" -> header.take(4) == listOf<Byte>(0x50,0x4b,0x03,0x04)
          else -> String(header, Charsets.ISO_8859_1).contains("%PDF-")
        }
        if (!valid) error("지원하는 문서 형식이 아니거나 파일이 손상되었습니다.")
        synchronized(lock) {
          if (closed || request != generation) return@synchronized
          pending?.optString("id")?.let { files.remove(it)?.delete() }
          files[id] = file
          pending = JSONObject().put("id", id).put("name", name).put("size", file.length())
          temporary = null
        }
      } catch (error: Exception) {
        synchronized(lock) {
          if (!closed && request == generation) {
            pending?.optString("id")?.let { files.remove(it)?.delete() }
            pending = JSONObject().put("error", if (error is IllegalStateException) error.message else "문서를 읽을 수 없습니다.")
          }
        }
      } finally { temporary?.delete() }
    }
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
    importer.shutdownNow()
    files.values.forEach { it.delete() }
    files.clear()
    pending = null
  }
}
