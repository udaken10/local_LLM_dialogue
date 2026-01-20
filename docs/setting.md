# 事前設定ガイド (Settings Guide)

このアプリケーションを実行する前に、以下の設定が必要です。

## 1. Docker のインストール

本アプリは Docker を使用して実行されます。

### Windows / macOS
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) をダウンロードしてインストールしてください。
- インストール後、Docker Desktop を起動し、クジラのアイコンが「Running」になっていることを確認してください。

### Linux (Ubuntu)
- 公式の [Docker Engine インストールガイド](https://docs.docker.com/engine/install/ubuntu/) に従ってインストールしてください。
- `sudo usermod -aG docker $USER` を実行して、sudo なしで docker コマンドが打てるように設定することをお勧めします。

---

## 2. Ollama の設定

ローカル LLM を使用するために Ollama が必要です。

### インストール
- [Ollama 公式サイト](https://ollama.com/) からインストールしてください。

### 起動とモデルの準備
- Ollama を起動しておきます。
- 使用するモデル（例: `gemma2` や `llama3`）を事前にプルしておいてください。
  ```bash
  ollama pull gemma2
  ```

### API 接続設定 (Windows の場合)
Docker コンテナからホストマシンの Ollama にアクセスするため、環境変数 `OLLAMA_HOST` が `0.0.0.0` に設定されている必要がある場合があります。
- タスクバーの Ollama アイコンを終了させ、ターミナルで以下を実行してから再起動してください：
  ```powershell
  $env:OLLAMA_HOST="0.0.0.0"
  ollama serve
  ```

---

## 3. トラブルシューティング：Docker 接続エラー

Windows で `start.bat` を実行した際、以下のようなエラーが出ることがあります：
`unable to get image ... open //./pipe/dockerDesktopLinuxEngine: The system cannot find the file specified.`

### 対処法
1. **Docker Desktop が起動しているか確認**:
   タスクバーのインジケーターで Docker が起動中であることを確認してください。
2. **WSL 2 の確認**:
   Docker Desktop の設定で `Use the WSL 2 based engine` が有効になっているか確認してください。
3. **管理権限で実行**:
   `start.bat` を右クリックして「管理者として実行」を試してください。
