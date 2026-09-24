"""Run the database preparation step once before starting a new application release."""

from .schema import expected_revision, upgrade


if __name__ == "__main__":
    upgrade()
    print(f"容量评估数据库已就绪：{expected_revision()}")
