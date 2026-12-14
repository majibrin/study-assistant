import json
import sys
from pathlib import Path

from .file_extractor import (
    extract_file,
    FileExtractionError,
)


class LocalUploadedFile:
    def __init__(self, path, filename):
        self.name = filename
        self.size = path.stat().st_size
        self.stream = path.open("rb")

    def seek(self, position):
        return self.stream.seek(position)

    def read(self, size=-1):
        return self.stream.read(size)

    def close(self):
        self.stream.close()


def main():
    input_path = Path(sys.argv[1])
    output_path = Path(sys.argv[2])
    filename = sys.argv[3]

    uploaded_file = LocalUploadedFile(
        input_path,
        filename,
    )

    try:
        result = extract_file(uploaded_file)

        response = {
            "success": True,
            "result": result,
        }

    except FileExtractionError as exc:
        response = {
            "success": False,
            "error": str(exc),
            "status_code": exc.status_code,
        }

    finally:
        uploaded_file.close()

    output_path.write_text(
        json.dumps(response, ensure_ascii=False),
        encoding="utf-8",
    )


if __name__ == "__main__":
    main()
