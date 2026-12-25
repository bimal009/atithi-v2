import "dotenv/config"
import { neon } from "@neondatabase/serverless"
const sql = neon(process.env.DATABASE_URL)
const added = await sql`
  insert into member (id, organization_id, user_id, name, email, role, status)
  select gen_random_uuid()::text, o.id, u.id, u.name, lower(u.email), 'Owner', 'Active'
  from organization o join "user" u on u.id = o.owner_id
  where not exists (select 1 from member m where m.organization_id = o.id and m.role = 'Owner')
  on conflict (organization_id, email)
  do update set role = 'Owner', status = 'Active', user_id = excluded.user_id, property_id = null
  returning id`
console.log("owners added:", added.length)
console.log(await sql`select role, status, count(*)::int as rows from member group by role, status`)
