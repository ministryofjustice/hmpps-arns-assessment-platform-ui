import http, { IncomingHttpHeaders } from 'node:http'
import { AddressInfo } from 'node:net'
import { AgentConfig, RestClient, SanitisedError } from '@ministryofjustice/hmpps-rest-client'
import GotenbergClient, { GotenbergConfig } from './gotenbergClient'

type ReceivedRequest = {
  method?: string
  url?: string
  headers: IncomingHttpHeaders
  body: string
}

type StubResponse = {
  status: number
  body: string | Buffer
  headers?: Record<string, string>
}

describe('GotenbergClient', () => {
  let server: http.Server
  let config: GotenbergConfig
  let stubResponse: StubResponse
  let receivedRequests: ReceivedRequest[]

  beforeAll(async () => {
    server = http.createServer((req, res) => {
      const chunks: Buffer[] = []
      req.on('data', chunk => chunks.push(chunk))
      req.on('end', () => {
        receivedRequests.push({
          method: req.method,
          url: req.url,
          headers: req.headers,
          body: Buffer.concat(chunks).toString(),
        })
        res.writeHead(stubResponse.status, stubResponse.headers)
        res.end(stubResponse.body)
      })
    })

    await new Promise<void>(resolve => {
      server.listen(0, '127.0.0.1', resolve)
    })

    const { port } = server.address() as AddressInfo
    config = {
      url: `http://127.0.0.1:${port}`,
      renderUrl: 'http://assessment-ui',
      timeout: {
        response: 1_000,
        deadline: 2_000,
      },
      agent: new AgentConfig(1_000),
    }
  })

  afterAll(async () => {
    await new Promise<void>((resolve, reject) => {
      server.close(error => (error ? reject(error) : resolve()))
    })
  })

  beforeEach(() => {
    receivedRequests = []
  })

  it('renders the authenticated print preview as a PDF', async () => {
    const pdf = Buffer.from('%PDF-1.7')
    stubResponse = { status: 200, body: pdf, headers: { 'Content-Type': 'application/pdf' } }

    const client = new GotenbergClient(config)
    expect(client).toBeInstanceOf(RestClient)

    const result = await client.renderPdfFromUrl({
      path: '/sentence-plan/v1.0/plan/print-preview',
      sessionCookie: 'hmpps-arns-assessment-platform-ui.session=session-value',
      requestId: 'request-id',
    })

    expect(result).toEqual(pdf)
    expect(receivedRequests).toHaveLength(1)

    const [request] = receivedRequests
    expect(request.method).toBe('POST')
    expect(request.url).toBe('/forms/chromium/convert/url')
    expect(request.headers['gotenberg-trace']).toBe('request-id')
    expect(request.body).toContain('http://assessment-ui/sentence-plan/v1.0/plan/print-preview')
    expect(request.body).toContain(
      'hmpps-arns-assessment-platform-ui.session=session-value;scope=^http://assessment-ui/',
    )
    expect(request.body).toContain('x-gotenberg-render')
    expect(request.body).toContain('true;scope=^http://assessment-ui/')
    expect(request.body).toContain('skipNetworkIdleEvent')
    expect(request.body).toContain('printBackground')
  })

  it('rejects when Gotenberg cannot create the PDF', async () => {
    stubResponse = { status: 503, body: 'Service unavailable' }

    const client = new GotenbergClient(config)

    const render = client.renderPdfFromUrl({
      path: '/sentence-plan/v1.0/plan/print-preview',
      sessionCookie: 'hmpps-arns-assessment-platform-ui.session=session-value',
    })

    await expect(render).rejects.toBeInstanceOf(SanitisedError)
    await expect(render).rejects.toMatchObject({ responseStatus: 503 })
    await expect(render).rejects.not.toHaveProperty('request')
  })
})
