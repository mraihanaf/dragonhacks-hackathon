import { Controller, Get, Header, Req } from '@nestjs/common';
import type { Request } from 'express';
import { ReferenceService } from './reference.service';

@Controller()
export class ReferenceController {
  constructor(public readonly referenceService: ReferenceService) {}

  @Get()
  @Header('Content-Type', 'text/html')
  scalar(@Req() req: Request) {
    const protocol =
      (req.headers['x-forwarded-proto'] as string)?.split(',')[0]?.trim() ||
      'http';
    const host = req.headers['host'] ?? 'localhost:3000';
    const baseHref = `${protocol}://${host}/`;
    return `
        <!doctype html>
        <html>
        <head>
            <base href="${baseHref}" />
            <title>ORPC Playground</title>
            <meta charset="utf-8" />
            <meta name="viewport" content="width=device-width, initial-scale=1" />
            <link rel="icon" type="image/svg+xml" href="https://orpc.dev/icon.svg" />
        </head>
        <body>
            <script
            id="api-reference"
            data-url="/spec.json"
            data-configuration="${JSON.stringify({
              authentication: {
                securitySchemes: {
                  bearerAuth: {
                    token: 'default-token',
                  },
                },
              },
            }).replaceAll('"', '&quot;')}">
            </script>
            <script src="https://cdn.jsdelivr.net/npm/@scalar/api-reference"></script>
        </body>
        </html>
    `;
  }

  @Get('spec.json')
  spec() {
    return this.referenceService.spec();
  }
}
