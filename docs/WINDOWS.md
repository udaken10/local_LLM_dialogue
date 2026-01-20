# Windows 11 起動・停止ガイド

Windows 11 環境での操作方法を説明します。

## 起動方法

### 方法 1: バッチファイル (推奨)
1. エクスプローラーで `start.bat` をダブルクリックします。
2. 黒い画面（コマンドプロンプト）が開き、ビルドと起動が始まります。

### 方法 2: PowerShell
1. プロジェクトのフォルダで PowerShell を開きます。
2. 以下のコマンドを実行します：
   ```powershell
   .\start.ps1
   ```

起動が完了すると、ブラウザで [http://localhost](http://localhost) にアクセスできるようになります。

## 停止方法

1. 実行中のターミナル（コマンドプロンプトや PowerShell）を選択します。
2. `Ctrl + C` を押します。
3. `Terminate batch job (Y/N)?` と聞かれたら `y` を入力して `Enter` を押します。

完全にクリーンアップ（コンテナの削除）を行いたい場合は、別の PowerShell で以下を実行してください：
```powershell
docker-compose down
```

## トラブルシューティング
エラーが発生した場合は [setting.md](./setting.md) を参照してください。
