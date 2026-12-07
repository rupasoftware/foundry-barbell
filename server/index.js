import { createServer } from 'node:http'
import { createSubmissionMiddleware } from './submissions/http.js'

const submissions = createSubmissionMiddleware(process.env)

createServer({ requestTimeout: 15000 }, (request, response) => {
  submissions(request, response, () => response.writeHead(404).end())
}).listen(3000, '0.0.0.0')
