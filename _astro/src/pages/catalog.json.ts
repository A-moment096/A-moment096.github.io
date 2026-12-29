import {posts,playlist} from '../series';
export async function GET(){
 return Response.json(playlist(await posts()).map(({key,title,artist,url,date,refs})=>({key,title,artist,url,date,refs})));
}
