import io
import tarfile
import threading
import time
from dataclasses import dataclass

import docker
from docker.errors import DockerException

from app.core.config import get_settings


@dataclass
class ExecutionResult:
    status: str
    stdout: str = ""
    stderr: str = ""
    exit_code: int | None = None
    duration_ms: int = 0


class DockerExecutor:
    _semaphore = threading.BoundedSemaphore(get_settings().max_concurrent_executions)

    def execute(self, files: dict[str, str], command: list[str]) -> ExecutionResult:
        settings = get_settings()
        started = time.monotonic()
        container = None
        if not self._semaphore.acquire(blocking=False):
            return ExecutionResult("busy", stderr="Execution capacity is currently full")
        try:
            client = docker.from_env()
            client.ping()
            container = client.containers.create(
                settings.sandbox_image,
                command,
                network_disabled=True,
                read_only=True,
                mem_limit=settings.execution_memory_limit,
                nano_cpus=int(settings.execution_cpu_limit * 1_000_000_000),
                pids_limit=settings.execution_pids_limit,
                cap_drop=["ALL"],
                security_opt=["no-new-privileges"],
                tmpfs={"/workspace": "rw,noexec,nosuid,size=16m"},
                working_dir="/workspace",
                user="10001:10001",
            )
            archive = io.BytesIO()
            with tarfile.open(fileobj=archive, mode="w") as tar:
                for path, content in files.items():
                    data = content.encode()
                    info = tarfile.TarInfo(path)
                    info.size = len(data)
                    info.mode = 0o600
                    tar.addfile(info, io.BytesIO(data))
            container.put_archive("/workspace", archive.getvalue())
            container.start()
            result = container.wait(timeout=settings.execution_timeout)
            stdout = container.logs(stdout=True, stderr=False)[: settings.max_output_bytes].decode(errors="replace")
            stderr = container.logs(stdout=False, stderr=True)[: settings.max_output_bytes].decode(errors="replace")
            return ExecutionResult("completed", stdout, stderr, result["StatusCode"], int((time.monotonic()-started)*1000))
        except DockerException as exc:
            return ExecutionResult("unavailable", stderr=f"Docker execution unavailable: {type(exc).__name__}", duration_ms=int((time.monotonic()-started)*1000))
        except Exception as exc:
            if container:
                try: container.kill()
                except Exception: pass
            return ExecutionResult("timeout", stderr="Execution exceeded the time limit", duration_ms=int((time.monotonic()-started)*1000))
        finally:
            if container:
                try: container.remove(force=True)
                except Exception: pass
            self._semaphore.release()

