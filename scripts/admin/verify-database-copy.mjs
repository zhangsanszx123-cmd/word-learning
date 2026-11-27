import fs from 'node:fs'
import { createHash } from 'node:crypto'
import postgres from 'postgres'
import { parse } from 'dotenv'
import { databaseConfig } from '../../db/connection.mjs'
const raw=fs.readFileSync('.env','utf8')
const sourceUrl=parse(raw.split(/\r?\n/).filter(l=>/^\s*#\s*DATABASE_URL\s*=/.test(l)).map(l=>l.replace(/^\s*#\s*/, '')).join('\n')).DATABASE_URL
const c=databaseConfig()
const source=postgres(sourceUrl,{ssl:'require',prepare:false,max:1,connect_timeout:15})
const target=postgres(c.connectionString,{...c.options,max:1})
const q=v=>'"'+v.replaceAll('"','""')+'"'
async function inspect(s) {
 return s.begin(async t=>{
  await t.unsafe('set transaction isolation level repeatable read read only')
  await t.unsafe("set local timezone = 'UTC'")
  const tables=await t.unsafe("select schemaname,tablename from pg_tables where schemaname in ('public','drizzle') order by 1,2")
  const results=[]
  for(const x of tables){const name=q(x.schemaname)+'.'+q(x.tablename);const rows=await t.unsafe('select to_jsonb(r)::text as data from '+name+' r');const values=rows.map(r=>r.data).sort();results.push({table:x.schemaname+'.'+x.tablename,rows:rows.length,sha256:createHash('sha256').update(JSON.stringify(values)).digest('hex')})}
  const sequences=await t.unsafe("select schemaname,sequencename from pg_sequences where schemaname in ('public','drizzle') order by 1,2")
  for(const x of sequences){const value=await t.unsafe('select last_value::text,is_called from '+q(x.schemaname)+'.'+q(x.sequencename));results.push({sequence:x.schemaname+'.'+x.sequencename,...value[0]})}
  const queries={
   columns:"select table_schema,table_name,column_name,ordinal_position,column_default,is_nullable,data_type,udt_name,is_identity,identity_generation from information_schema.columns where table_schema in ('public','drizzle') order by 1,2,4",
   // PostgreSQL 18 catalogs NOT NULL separately; columns already compare nullability.
   constraints:"select n.nspname,c.relname,con.conname,pg_get_constraintdef(con.oid) as def from pg_constraint con join pg_class c on c.oid=con.conrelid join pg_namespace n on n.oid=c.relnamespace where n.nspname in ('public','drizzle') and con.contype <> 'n' order by 1,2,3",
   indexes:"select schemaname,tablename,indexname,indexdef from pg_indexes where schemaname in ('public','drizzle') order by 1,2,3",
   triggers:"select c.relname,t.tgname,pg_get_triggerdef(t.oid) as def from pg_trigger t join pg_class c on c.oid=t.tgrelid join pg_namespace n on n.oid=c.relnamespace where n.nspname='public' and not t.tgisinternal order by 1,2",
   functions:"select p.proname,pg_get_functiondef(p.oid) as def from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public' order by 1",
   rls:"select n.nspname,c.relname,c.relrowsecurity,c.relforcerowsecurity from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname in ('public','drizzle') and c.relkind='r' order by 1,2"
  }
  for(const [kind,query] of Object.entries(queries)){const rows=await t.unsafe(query);results.push({kind,items:rows.length,sha256:createHash('sha256').update(JSON.stringify([...rows])).digest('hex')})}
  return results
 })
}
try {
 const a=await inspect(source),b=await inspect(target)
 const equal=JSON.stringify(a)===JSON.stringify(b)
 const report={checkedAt:new Date().toISOString(),equal,source:a,target:b}
 fs.writeFileSync('.data/database-migration/verification.json',JSON.stringify(report,null,2))
 for(let i=0;i<Math.max(a.length,b.length);i++)console.log(JSON.stringify(a[i])===JSON.stringify(b[i])?'MATCH':'MISMATCH',JSON.stringify(a[i]),JSON.stringify(a[i])===JSON.stringify(b[i])?'':JSON.stringify(b[i]))
 if(!equal)process.exitCode=1
}finally{await source.end();await target.end()}
