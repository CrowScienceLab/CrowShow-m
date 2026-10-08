import java.io.File
import org.gradle.api.DefaultTask
import org.gradle.api.GradleException
import org.gradle.api.tasks.Input
import org.gradle.api.tasks.TaskAction
import javax.inject.Inject
import org.gradle.process.ExecOperations

abstract class BuildTask : DefaultTask() {
    @get:Inject abstract val execOperations: ExecOperations
    @Input var rootDirRel: String? = null
    @Input var projectDir: String? = null
    @Input var target: String? = null
    @Input var release: Boolean? = null

    @TaskAction
    fun assemble() {
        val root = File(projectDir, rootDirRel ?: throw GradleException("Missing Rust project root")).canonicalFile
        val script = File(root.parentFile, "scripts/android-native-build.ps1")
        if (!script.isFile) throw GradleException("Native build script not found: $script")
        val powershell = File(System.getenv("SystemRoot"), "System32/WindowsPowerShell/v1.0/powershell.exe")
        val arguments = mutableListOf("-NoProfile", "-ExecutionPolicy", "Bypass", "-File", script.absolutePath,
            "-Target", target ?: throw GradleException("Missing target"))
        if (release == true) arguments.add("-Release")
        execOperations.exec {
            workingDir(root.parentFile)
            executable(powershell.absolutePath)
            args(arguments)
        }.assertNormalExitValue()
    }
}
