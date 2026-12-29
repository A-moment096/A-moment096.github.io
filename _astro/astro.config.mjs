import {fileURLToPath} from 'node:url';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';

export default defineConfig({
  publicDir: './.generated/public',
  integrations: [react(),{
    name:'writing-preview',
    hooks:{
      'astro:config:setup':({command,updateConfig})=>{
        if(command==='dev')updateConfig({
          publicDir:new URL('./.preview/public/',import.meta.url),cacheDir:new URL('./node_modules/.astro-writing/',import.meta.url),
          vite:{server:{fs:{allow:['.','../static/avatar.jpg'].map(file=>fileURLToPath(new URL(file,import.meta.url)))},watch:{ignored:['**/.audit/**','**/.preview/**','**/.generated/**']}}}
        });
      },
      'astro:server:setup':({server})=>{
        server.watcher.on('writing:error',message=>server.ws.send({type:'error',err:{message,stack:''}}));
      }
    }
  }],
  trailingSlash: 'always',
  vite: { plugins: [tailwindcss()], resolve: { dedupe: ['react', 'react-dom', 'mafs'] } },
});

