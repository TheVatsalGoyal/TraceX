from app.models.database import seed_if_empty


def main() -> None:
    count = seed_if_empty()
    print(f"TraceX SQLite database ready with {count} indexed cases.")


if __name__ == "__main__":
    main()
