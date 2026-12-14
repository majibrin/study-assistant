import json
import logging
import os
import signal
import subprocess
import sys
import tempfile

from pathlib import Path

from .file_extractor import (
    validate_file,
    MAX_FILE_SIZE,
    FileExtractionError,
    ExtractionUnavailableError,
    ExtractionTimeoutError,
)


logger = logging.getLogger(__name__)

EXTRACTION_TIMEOUT = 120
BACKEND_DIR = Path(__file__).resolve().parent.parent


def terminate_worker(process):
    try:
        os.killpg(process.pid, signal.SIGKILL)

    except ProcessLookupError:
        pass

    finally:
        process.wait()


def extract_file_isolated(uploaded_file):
    validate_file(uploaded_file)

    uploaded_file.seek(0)

    data = uploaded_file.read(MAX_FILE_SIZE + 1)

    if len(data) > MAX_FILE_SIZE:
        raise FileExtractionError(
            "The file must not exceed 10 MB."
        )

    if not data:
        raise FileExtractionError(
            "The selected file is empty."
        )

    with tempfile.TemporaryDirectory(
        prefix="thinkora-extract-"
    ) as directory:
        directory = Path(directory)

        input_path = directory / "input"
        output_path = directory / "result.json"

        input_path.write_bytes(data)

        env = os.environ.copy()

        env["OMP_THREAD_LIMIT"] = "1"
        env["TMPDIR"] = str(directory)

        try:
            process = subprocess.Popen(
                [
                    sys.executable,
                    "-m",
                    "api.extraction_worker",
                    str(input_path),
                    str(output_path),
                    Path(uploaded_file.name).name,
                ],
                cwd=BACKEND_DIR,
                env=env,
                stdin=subprocess.DEVNULL,
                stdout=subprocess.DEVNULL,
                stderr=subprocess.DEVNULL,
                start_new_session=True,
            )

        except OSError as exc:
            raise ExtractionUnavailableError(
                "File extraction is temporarily unavailable."
            ) from exc

        try:
            process.wait(timeout=EXTRACTION_TIMEOUT)

        except subprocess.TimeoutExpired as exc:
            terminate_worker(process)

            raise ExtractionTimeoutError(
                "File processing took too long. "
                "Try a smaller document."
            ) from exc

        except BaseException:
            terminate_worker(process)
            raise

        if process.returncode != 0:
            terminate_worker(process)

            logger.warning(
                "Extraction worker exited with code %s.",
                process.returncode,
            )

            raise ExtractionUnavailableError(
                "Unable to complete file processing. "
                "Please try again."
            )

        try:
            response = json.loads(
                output_path.read_text(encoding="utf-8")
            )

            if not isinstance(response, dict):
                raise ValueError("Invalid worker response.")

            if response.get("success") is True:
                result = response["result"]

                if not isinstance(result, dict):
                    raise ValueError("Invalid extraction result.")

                return result

            error = response["error"]
            status_code = response["status_code"]

            if not isinstance(error, str):
                raise ValueError("Invalid worker error.")

        except (OSError, ValueError, KeyError) as exc:
            logger.warning("Invalid extraction worker response.")

            raise ExtractionUnavailableError(
                "Unable to retrieve extracted text."
            ) from exc

        error_classes = {
            400: FileExtractionError,
            503: ExtractionUnavailableError,
            504: ExtractionTimeoutError,
        }

        error_class = error_classes.get(
            status_code,
            ExtractionUnavailableError,
        )

        raise error_class(error)
