import argparse
import json
import urllib.parse
import urllib.request


def main() -> None:
    parser = argparse.ArgumentParser(
        description="Привязка Telegram Webhook к развёрнутому Google Apps Script Web App."
    )
    parser.add_argument("--token", required=True, help="Токен бота от @BotFather")
    parser.add_argument("--url", required=True, help="URL веб-приложения Apps Script (/exec)")
    args = parser.parse_args()

    api_url = (
        f"https://api.telegram.org/bot{args.token}/setWebhook"
        f"?url={urllib.parse.quote(args.url, safe='')}"
    )
    with urllib.request.urlopen(api_url, timeout=15) as resp:
        data = json.loads(resp.read().decode("utf-8"))
    print(json.dumps(data, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
