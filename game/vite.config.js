import 'dotenv/config'
import wasm from 'vite-plugin-wasm'
import basicSsl from '@vitejs/plugin-basic-ssl'
import { nodePolyfills } from 'vite-plugin-node-polyfills'

// Portfolio port: when the game's dev server runs on its own (npm --prefix game run dev), "/" goes to the world and
// other pages (/portfolio, /projects/…) explain that they need the full site, instead of Vite's base-URL error
const standaloneHint = {
    name: 'standalone-hint',
    configureServer(server)
    {
        if(server.config.server.middlewareMode)
            return

        server.middlewares.use((req, res, next) =>
        {
            const pathname = req.url.split('?')[0]
            if(pathname.startsWith('/world/'))
                return next()
            if(pathname === '/' || pathname === '/world')
            {
                res.writeHead(302, { Location: '/world/' })
                return res.end()
            }
            res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' })
            res.end('<p style="font:16px/1.5 system-ui,sans-serif;margin:3rem">This server runs only the 3D world, so it has no portfolio pages.<br>In the project folder, run <code>npm run dev</code> and open the address it prints. That serves the world and the portfolio together.</p>')
        })
    },
}

export default {
    root: 'sources/', // Sources files (typically where index.html is)
    envDir: '../',  // Directory where the env file is located
    publicDir: '../static/', // Path from "root" to static assets (files that are served as they are)
    base: '/world/', // Served by the portfolio at /world/ (runtime asset paths are relative, so the URL must end in a slash)
    server:
    {
        // https: true,
        host: true, // Open to local network and display URL
        open: false,
        fs: { allow: [ '../..' ] } // sources/data/portfolio.js reads the portfolio's src/data/content.js
    },
    build:
    {
        outDir: '../../dist/world', // Into the portfolio's build output
        emptyOutDir: true, // Empty the folder first
        sourcemap: false // Add sourcemap
    },
    plugins:
    [
        standaloneHint,
        wasm(),
        // Portfolio port: no vite-plugin-restart. Restarting on every static/ change (e.g. npm run game:content) raced the dep optimizer and crashed dev (ENOTEMPTY)
        nodePolyfills(),
        // basicSsl()
    ]
}