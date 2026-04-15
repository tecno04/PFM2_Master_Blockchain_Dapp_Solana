export interface CreateProductResponse {
  status: number;
  message: string;
}

export interface BulkEnqueueResponse {
  status: number;
  message: string;
  enqueuedCount: number;
  jobs: { jobId: string; productName: string }[];
}
