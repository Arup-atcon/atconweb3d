import { BlobServiceClient, StorageSharedKeyCredential } from "@azure/storage-blob";

let cachedService: BlobServiceClient | null = null;

export function azureConfigured(): boolean {
  return Boolean(
    process.env.AZURE_STORAGE_ACCOUNT &&
      process.env.AZURE_STORAGE_KEY &&
      process.env.AZURE_STORAGE_CONTAINER,
  );
}

function getService(): BlobServiceClient {
  if (cachedService) return cachedService;
  const account = process.env.AZURE_STORAGE_ACCOUNT!;
  const key = process.env.AZURE_STORAGE_KEY!;
  const cred = new StorageSharedKeyCredential(account, key);
  cachedService = new BlobServiceClient(`https://${account}.blob.core.windows.net`, cred);
  return cachedService;
}

export function getCvContainer() {
  return getService().getContainerClient(process.env.AZURE_STORAGE_CONTAINER!);
}
