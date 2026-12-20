export const DEFAULT_TEST_DATABASE_URL = "postgres://idlerpg:idlerpg@localhost:5433/idlerpg_test";

export function assertTestDatabase(url: string | undefined): void {
    if (!url) throw new Error("Integration tests need DATABASE_URL to point at a test database");
    const name = new URL(url).pathname.slice(1);
    if (!name.endsWith("_test")) {
        throw new Error(`Refusing to run integration tests against "${name}": the database name must end in _test because every test wipes player data`);
    }
}
