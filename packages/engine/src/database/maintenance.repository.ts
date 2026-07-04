import db from "./database";

export function clearHistory() {
    db.prepare("DELETE FROM historical_data").run();

    console.log("Historical data cleared.");
}

export function totalRows() {
    const row = db
        .prepare("SELECT COUNT(*) AS total FROM historical_data")
        .get() as { total: number };

    console.log(`Rows : ${row.total}`);
}