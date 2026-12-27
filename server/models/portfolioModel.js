import db from "../config/db.js";

export const add_portfolio = async (data) => {
  const sql = `
    INSERT INTO portfolio
    (image, discription, title, github_link, live_link, technology)
    VALUES (?, ?, ?, ?, ?, ?)
  `;

  const [result] = await db.query(sql, [
    data.image || null,
    data.discription || data.description || null,
    data.title,
    data.github_link || null,
    data.live_link || null,
    Array.isArray(data.technology)
      ? data.technology.join(", ")
      : data.technology || null,
  ]);

  return result;
};

export const get_all_retrive = async () => {
  const [rows] = await db.query(
    "SELECT * FROM portfolio ORDER BY id DESC"
  );
  return rows;
};

export const get_by_id = async (id) => {
  const [rows] = await db.query(
    "SELECT * FROM portfolio WHERE id = ?",
    [id]
  );
  return rows;
};

export const updatPortfolio = async (id, data) => {
  const sql = `
    UPDATE portfolio
    SET image = ?,
        discription = ?,
        title = ?,
        github_link = ?,
        live_link = ?,
        technology = ?
    WHERE id = ?
  `;

  const [result] = await db.query(sql, [
    data.image || null,
    data.discription || data.description || null,
    data.title,
    data.github_link || null,
    data.live_link || null,
    Array.isArray(data.technology)
      ? data.technology.join(", ")
      : data.technology || null,
    id,
  ]);

  return result;
};

export const deletPortfolio = async (id) => {
  const [result] = await db.query(
    "DELETE FROM portfolio WHERE id = ?",
    [id]
  );
  return result;
};
