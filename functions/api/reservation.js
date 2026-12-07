import { createSubmissionHandler } from '../../server/submissions.js'

export const onRequest = createSubmissionHandler('reservation')
