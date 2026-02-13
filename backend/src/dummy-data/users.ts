/**
 * Dummy user records for auth. No DB – replace with real persistence later.
 * Password hashes are bcrypt (e.g. run: node -e "require('bcrypt').hash('password123',10).then(h=>console.log(h))").
 */
export interface DummyUser {
  id: string;
  email: string;
  passwordHash: string;
  role?: string;
}

export const dummyUsers: DummyUser[] = [
  {
    id: '1',
    email: 'user@aspire.com',
    passwordHash:
      '$2b$10$ULmG8JmYHyR8ykXrAElxBOpjagLq4Bn2BCYd3lsO6u1d7ZM6JXiVy',
    role: 'user',
  },
  {
    id: '2',
    email: 'admin@aspire.com',
    passwordHash:
      '$2b$10$ULmG8JmYHyR8ykXrAElxBOpjagLq4Bn2BCYd3lsO6u1d7ZM6JXiVy',
    role: 'admin',
  },
];
