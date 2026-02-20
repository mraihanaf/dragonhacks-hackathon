import { Injectable } from '@nestjs/common';
import { OpenAPIGenerator } from '@orpc/openapi';
import { ZodToJsonSchemaConverter } from '@orpc/zod/zod4';
import { contract } from 'src/contract';

@Injectable()
export class ReferenceService {
  private readonly openapiGenerator = new OpenAPIGenerator({
    schemaConverters: [new ZodToJsonSchemaConverter()],
  });

  spec() {
    const baseUrl =
      process.env.APP_URL ||
      (process.env.PORT
        ? `http://localhost:${process.env.PORT}`
        : 'http://localhost:3000');
    return this.openapiGenerator.generate(contract, {
      info: {
        title: 'Backend',
        version: '1.0.0',
      },
      servers: [{ url: baseUrl }],
    });
  }
}
