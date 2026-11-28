import type { ImageStoragePort } from '../application/ports/ImageStoragePort.js';
import { DemoAuthUseCases } from '../application/use-cases/auth/DemoAuthUseCases.js';
import { UpdateUserAvatar } from '../application/use-cases/auth/UpdateUserAvatar.js';
import { ConfirmJobCompletion } from '../application/use-cases/jobs/ConfirmJobCompletion.js';
import { GetPilotMetrics } from '../application/use-cases/metrics/GetPilotMetrics.js';
import { GetProviderProfile } from '../application/use-cases/providers/GetProviderProfile.js';
import { AcceptQuotes } from '../application/use-cases/quotes/AcceptQuotes.js';
import { SubmitQuote } from '../application/use-cases/quotes/SubmitQuote.js';
import { CreateServiceRequest } from '../application/use-cases/requests/CreateServiceRequest.js';
import { GetRequestDetail } from '../application/use-cases/requests/GetRequestDetail.js';
import { ListRequests } from '../application/use-cases/requests/ListRequests.js';
import { CreateReview } from '../application/use-cases/reviews/CreateReview.js';
import type { AppEnv } from '../infrastructure/config/env.js';
import { seedTarijaDatabase } from '../infrastructure/database/seeds/seedTarijaDatabase.js';
import { createSqliteDatabase } from '../infrastructure/database/sqliteConnection.js';
import {
  SqliteJobRepository,
  SqlitePilotMetricRepository,
  SqliteReviewRepository
} from '../infrastructure/repositories/SqliteJobReviewMetricRepositories.js';
import { SqliteQuoteRepository } from '../infrastructure/repositories/SqliteQuoteRepository.js';
import { SqliteRequestRepository } from '../infrastructure/repositories/SqliteRequestRepository.js';
import { SqliteUserRepository } from '../infrastructure/repositories/SqliteUserRepository.js';
import { CloudinaryImageStorage } from '../infrastructure/services/CloudinaryImageStorage.js';
import { FallbackImageStorage } from '../infrastructure/services/FallbackImageStorage.js';

function createImageStorage(env: AppEnv): ImageStoragePort {
  if (env.CLOUDINARY_CLOUD_NAME && env.CLOUDINARY_API_KEY && env.CLOUDINARY_API_SECRET) {
    return new CloudinaryImageStorage({
      cloudName: env.CLOUDINARY_CLOUD_NAME,
      apiKey: env.CLOUDINARY_API_KEY,
      apiSecret: env.CLOUDINARY_API_SECRET
    });
  }
  return new FallbackImageStorage();
}

/** Wires repositories, SQLite database, storage adapter, and application use cases. */
export function buildContainer(env: AppEnv) {
  const db = createSqliteDatabase(env.SQLITE_PATH);
  seedTarijaDatabase(db);
  const users = new SqliteUserRepository(db);
  const requests = new SqliteRequestRepository(db);
  const quotes = new SqliteQuoteRepository(db);
  const jobs = new SqliteJobRepository(db);
  const reviews = new SqliteReviewRepository(db);
  const metrics = new SqlitePilotMetricRepository(db);
  const imageStorage = createImageStorage(env);
  return {
    db,
    env,
    imageStorage,
    demoAuth: new DemoAuthUseCases(users),
    updateUserAvatar: new UpdateUserAvatar(users, imageStorage),
    listRequests: new ListRequests(requests),
    getRequestDetail: new GetRequestDetail(requests, quotes, jobs, users, reviews),
    createRequest: new CreateServiceRequest(requests, metrics),
    submitQuote: new SubmitQuote(requests, quotes, metrics),
    acceptQuotes: new AcceptQuotes(requests, quotes, jobs, metrics),
    confirmCompletion: new ConfirmJobCompletion(jobs, requests),
    createReview: new CreateReview(jobs, requests, reviews),
    getProviderProfile: new GetProviderProfile(users, reviews),
    getPilotMetrics: new GetPilotMetrics(requests, quotes, metrics)
  };
}

export type AppContainer = ReturnType<typeof buildContainer>;
