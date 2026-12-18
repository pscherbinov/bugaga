import { readFile } from 'node:fs/promises'
import { createServer } from 'node:http'
import { extname } from 'node:path'

const root = new URL('../', import.meta.url)
const host = '127.0.0.1'
const port = 8001
const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.ico': 'image/x-icon',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.webp': 'image/webp'
}

// Serve the game and browser fixtures without exposing the rest of the checkout.
const publicPath = /^\/(?:index\.html|style\.css|assets\/favicon\.svg|src\/[\w-]+\.js|tests\/[\w-]+\.(?:html|js)|assets\/icons\/[\w-]+\.(?:ico|png|webp))$/

const server = createServer(async (request, response) => {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    response.writeHead(405, { Allow: 'GET, HEAD' }).end()
    return
  }

  const path = request.url.split('?', 1)[0]
  const file = path === '/' ? '/index.html' : path
  if (!publicPath.test(file)) {
    response.writeHead(404).end()
    return
  }

  try {
    const body = await readFile(new URL(file.slice(1), root))
    response.writeHead(200, {
      'Content-Type': types[extname(file)],
      'Content-Length': body.length,
      'Cache-Control': 'no-store'
    })
    response.end(body)
  } catch (error) {
    response.writeHead(error.code === 'ENOENT' ? 404 : 500).end()
  }
})

server.listen(port, host, () => {
  console.log(`Bugaga running at http://${host}:${port}/`)
})
