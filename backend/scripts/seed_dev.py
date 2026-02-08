"""Seed the trashdash dev database with a test user profile."""

import psycopg2

DEV_USER_ID = "00000000-0000-0000-0000-000000000001"
# DB name kept as 'haulaway' to avoid breaking existing dev data
DB_URL = "postgresql://postgres:postgres@localhost:5432/haulaway"


def main():
    conn = psycopg2.connect(DB_URL)
    conn.autocommit = True
    cur = conn.cursor()

    cur.execute(
        """
        INSERT INTO profiles (id, first_name, last_name, phone)
        VALUES (%s, %s, %s, %s)
        ON CONFLICT (id) DO NOTHING
        """,
        (DEV_USER_ID, "Dev", "User", "+15555550001"),
    )

    cur.execute("SELECT id, first_name, last_name FROM profiles WHERE id = %s", (DEV_USER_ID,))
    row = cur.fetchone()
    print(f"Dev user seeded: {row[1]} {row[2]} ({row[0]})")

    cur.close()
    conn.close()


if __name__ == "__main__":
    main()
