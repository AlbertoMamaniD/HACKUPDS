import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    include: ['src/tests/**/*.test.ts'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html'],
      include: ['src/domain/**/*.ts', 'src/application/**/*.ts', 'src/interfaces/**/*.ts'],
      exclude: [
        '**/dist/**',
        'src/tests/**',
        'src/main/**',
        'src/application/ports/**',
        'src/application/dtos/**',
        'src/domain/entities/User.ts',
        'src/domain/entities/ServiceRequest.ts',
        'src/domain/entities/JobAssignment.ts'
      ]
    }
  }
});
