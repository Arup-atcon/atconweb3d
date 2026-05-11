import { BlobServiceClient } from "@azure/storage-blob";

let cachedService: BlobServiceClient | null = null;

export function azureConfigured(): boolean {
  return Boolean(
    process.env.AZURE_STORAGE_CONNECTION_STRING && process.env.AZURE_STORAGE_CONTAINER,
  );
}

function getService(): BlobServiceClient {
  if (cachedService) return cachedService;
  cachedService = BlobServiceClient.fromConnectionString(
    process.env.AZURE_STORAGE_CONNECTION_STRING!,
  );
  return cachedService;
}

export function getCvContainer() {
  return getService().getContainerClient(process.env.AZURE_STORAGE_CONTAINER!);
}
