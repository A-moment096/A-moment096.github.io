import { defineCollection } from 'astro:content';
import {bundles} from '../lib/source.mjs';
import { watchWriting } from '../lib/watch.mjs';
import { z } from 'astro/zod';

const posts = defineCollection({
  loader: {
    name: 'markdown-bundles',
    async load({store,parseData,watcher,logger}) {
      async function prepare(){
        const rows=[];
        for(const {id,data:meta,body} of bundles(false,!!watcher)){
          const data=await parseData({id,data:meta});
          rows.push({id,data,body});
        }
        return ()=>{
          store.clear();
          for(const row of rows)store.set(row);
        };
      }
      (await prepare())();
      if(watcher)watchWriting(watcher,prepare,logger);
    }
  },
  schema: z.object({
    title: z.string(), description: z.string(), date: z.coerce.date(),
    image: z.string().optional(), categories: z.array(z.string()).nullish(), tags: z.array(z.string()).nullish(),
    draft: z.boolean().optional(),
    series: z.union([z.string().trim(),z.array(z.string().trim().min(1))]).nullish(),
    weight: z.number().nullish(),
    imageObjectPosition: z.string().nullish(),
    imageHeroPosition: z.string().nullish(),imageThumbPosition: z.string().nullish(),
    imageHeight: z.union([z.number().positive(),z.string().regex(/^(?:auto|[0-9]+(?:\.[0-9]+)?(?:px|rem|vh|vw)?)$/)]).nullish(),
  }),
});
export const collections = { posts };

