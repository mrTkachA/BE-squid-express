import pkg from "pg";
const { Pool } = pkg;

// Hosting (Vercel, Neon, ...) gives one DATABASE_URL.
// Locally we keep using the separate POSTGRES_* variables (Docker).
export const pool = new Pool(
  process.env.DATABASE_URL
    ? { connectionString: process.env.DATABASE_URL, max: 5 }
    : {
        host: process.env.POSTGRES_HOST,
        port: Number(process.env.POSTGRES_PORT),
        database: process.env.POSTGRES_DATABASE,
        user: process.env.POSTGRES_USER,
        password: process.env.POSTGRES_PASSWORD,
      },
);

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
