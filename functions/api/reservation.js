import { pagesSubmission } from '../../server/submissions/handler.js'

export const onRequest = pagesSubmission('reservation')
