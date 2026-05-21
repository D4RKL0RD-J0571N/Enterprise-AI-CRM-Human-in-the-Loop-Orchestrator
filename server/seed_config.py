from scripts.seed_config import seed_data


if __name__ == "__main__":
    import asyncio

    asyncio.run(seed_data())
