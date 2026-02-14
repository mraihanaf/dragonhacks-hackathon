import { Injectable } from '@nestjs/common';
import {
  DeleteObjectCommand,
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

@Injectable()
export class StorageService {
  private readonly s3: S3Client;
  private readonly bucket: string;

  constructor() {
    this.bucket = process.env.S3_BUCKET!;
    this.s3 = new S3Client({
      region: process.env.S3_REGION,
      endpoint: process.env.S3_ENDPOINT,
      credentials: {
        accessKeyId: process.env.S3_ACCESS_KEY!,
        secretAccessKey: process.env.S3_SECRET_KEY!,
      },
      forcePathStyle: true,
    });
  }

  async getPresignedUploadUrl({
    key,
    contentType,
    expiresIn = 300,
  }: {
    key: string;
    contentType?: string;
    expiresIn?: number;
  }) {
    const command = new PutObjectCommand({
      Key: key,
      Bucket: this.bucket,
      ...(contentType && { ContentType: contentType }),
    });
    return await getSignedUrl(this.s3, command, { expiresIn });
  }

  async getPresignedDownloadUrl({
    key,
    expiresIn = 60,
  }: {
    key: string;
    expiresIn?: number;
  }) {
    return await getSignedUrl(
      this.s3,
      new GetObjectCommand({
        Key: key,
        Bucket: this.bucket,
      }),
      { expiresIn },
    );
  }

  async deleteObject({ key }: { key: string }) {
    await this.s3.send(
      new DeleteObjectCommand({
        Bucket: this.bucket,
        Key: key,
      }),
    );
  }
}
