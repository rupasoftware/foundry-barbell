export async function submitForm(endpoint, data) {
  const response = await fetch('/api/' + endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
    signal: AbortSignal.timeout(20_000),
  })

  if (!response.ok) throw new Error('Submission failed')
  return response.status === 204 ? null : response.json()
}
