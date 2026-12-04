# 石蹴り Web 版の Cloudflare 配信

Cloudflare Workers Builds で `amadokuno/shumatsu` を接続します。Worker と R2 バケットの名前は両方とも `ishikeri-in-an-apocalypse` です。先に R2 バケットを非公開で作成し、ビルド用 API トークンに Workers Scripts の編集と Workers R2 Storage の編集権限を付与します。

| Workers Builds | 設定値 |
| --- | --- |
| Production branch | `main` |
| Root directory | リポジトリのルート |
| Build command | 空欄 |
| Deploy command | `bash deploy.sh` |
| Preview builds | 無効 |

設定後は Godot の Web 出力一式をこのリポジトリのルートへ上書きし、コミットして `main` に push します。WASM と PCK は両方とも R2 のハッシュ付きパスに置き、アップロードが揃った後に Worker を反映します。ロールバックに使うビルドのオブジェクトは R2 に残してください。

`bash deploy.sh --check` で HTML に記録された WASM・PCK のサイズとの一致をローカル確認できます。初回配信後は `/?pass=…` での起動、WASM と PCK の取得、実機での入室を確認します。公開 URL が確定した段階で、Godot の招待 QR とリンクを Cloudflare に切り替えます。

[Cloudflare Workers Builds の設定](https://developers.cloudflare.com/workers/ci-cd/builds/configuration/)
