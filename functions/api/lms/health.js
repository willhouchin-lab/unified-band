// Public, read-only connectivity check. No student data or database details returned.
function reply(status, body) {
  return new Response(JSON.stringify(body), {
    status, headers: {'Content-Type':'application/json; charset=utf-8',
      'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}
  });
}
export async function onRequest({request,env}) {
  if (request.method !== 'GET') return reply(405,{ok:false,status:'method-not-allowed'});
  if (!env.DB) return reply(503,{ok:false,status:'binding-missing'});
  try {
    await env.DB.prepare('SELECT 1').first();
  } catch {
    return reply(503,{ok:false,status:'database-unavailable'});
  }
  try {
    const version = await env.DB.prepare('SELECT version FROM ub_schema WHERE version=1').first();
    if (!version) return reply(503,{ok:false,status:'schema-required'});
    return reply(200,{ok:true,status:'ready',schema:1});
  } catch {
    return reply(503,{ok:false,status:'schema-required'});
  }
}
