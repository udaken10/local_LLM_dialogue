# Local LLM Dialogue

A simple web interface for interacting with local LLMs via Ollama.

## セットアップと起動 (Setup & Startup)

このプロジェクトを動かすには、事前の設定が必要です。以下のガイドを参照してください。

- [**事前設定ガイド (Settings Guide)**](./docs/setting.md) - Docker や Ollama の準備

### OS別ガイド

お使いの OS に合わせたガイドを確認してください：

- [**Windows 11**](./docs/WINDOWS.md)
- [**macOS**](./docs/MACOS.md)
- [**Linux (Ubuntu)**](./docs/LINUX.md)

### クイックスタート

既に準備ができている場合は、以下のコマンドで起動できます：

- **Windows**: `start.bat` を実行、または `.\start.ps1`
- **Linux/macOS**: `./start.sh`

## Architecture

- **Frontend**: React / Vite (available at [http://localhost](http://localhost))
- **Backend**: Python / FastAPI (available at [http://localhost:8000](http://localhost:8000))
- **LLM**: Connected to Ollama running on the host machine.
