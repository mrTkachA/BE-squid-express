import pkg from "pg";
const { Pool } = pkg;

export const pool = new Pool({
  host: process.env.POSTGRES_HOST,
  port: Number(process.env.POSTGRES_PORT),
  database: process.env.POSTGRES_DATABASE,
  user: process.env.POSTGRES_USER,
  password: process.env.POSTGRES_PASSWORD,
});

//  import pg from "pg"
//
//  const client = new pg.Client({
//    host: "localhost",
//    port: 5432,
//    database: "squid_game",
//    user: "squid_admin",
//    password: "squid_pass",
//  })
//
//  await client.connect() // open the connection
//
//  const result = await client.query("SELECT * FROM players")
//  console.log(result.rows)
//
//  await client.end() // close the connection
