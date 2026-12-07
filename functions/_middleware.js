// Showcase branch: no server API may touch real data, even if browser simulation is unavailable.
export async function onRequest({request,next}) {
 const path=new URL(request.url).pathname;
 if(path==="/api"||path.startsWith("/api/"))return new Response(JSON.stringify({error:"Live APIs are disabled in this educator showcase."}),{status:403,headers:{"Content-Type":"application/json","Cache-Control":"no-store"}});
 return next();
}