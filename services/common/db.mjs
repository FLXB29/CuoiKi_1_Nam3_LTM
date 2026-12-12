// Kết nối PostgreSQL. Mỗi service sở hữu một schema riêng (auth, room, problem)
// và không service nào đọc bảng của service khác: muốn lấy dữ liệu thì phải gọi qua mạng.
// Thông tin kết nối lấy từ các biến chuẩn PGHOST, PGPORT, PGUSER, PGPASSWORD, PGDATABASE.
import pg from 'pg';
import './config.mjs';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function explain(err) {
  if (err.code === '28P01' || err.code === '28000' || /password/i.test(err.message)) {
    return 'Không đăng nhập được PostgreSQL: kiểm tra PGUSER và PGPASSWORD trong file .env.';
  }
  if (err.code === 'ECONNREFUSED') {
    return `Không kết nối được PostgreSQL tại ${process.env.PGHOST || 'localhost'}:${process.env.PGPORT || 5432}.`;
  }
  return err.message;
}

// Tạo database nếu chưa có. Nhiều service khởi động cùng lúc nên lỗi "đã tồn tại" được coi là thành công.
async function ensureDatabase() {
  const name = (process.env.PGDATABASE ||= 'interview_platform');
  for (let attempt = 1; ; attempt++) {
    const client = new pg.Client({ database: 'postgres' });
    try {
      await client.connect();
      const found = await client.query('SELECT 1 FROM pg_database WHERE datname = $1', [name]);
      if (!found.rowCount) await client.query(`CREATE DATABASE "${name.replace(/"/g, '""')}"`);
      await client.end();
      return;
    } catch (err) {
      await client.end().catch(() => {});
      if (err.code === '42P04' || err.code === '23505') return;
      const authProblem = err.code === '28P01' || err.code === '28000' || /password/i.test(err.message);
      if (authProblem || attempt >= 20) throw new Error(explain(err));
      await sleep(1500);
    }
  }
}

export async function openDb(schema, ddl) {
  await ensureDatabase();
  const pool = new pg.Pool({ max: 5 });
  pool.on('error', (err) => console.error(`[db:${schema}]`, err.message));
  await pool.query(`CREATE SCHEMA IF NOT EXISTS ${schema}`);
  await pool.query(ddl);
  return pool;
}
