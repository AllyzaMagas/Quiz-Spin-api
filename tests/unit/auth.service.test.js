// Unit test for the auth service with mocked bcrypt/jwt/model.
jest.mock('../../src/models', () => {
  const User = {
    findOne: jest.fn(),
    create: jest.fn(),
    findForLogin: jest.fn(),
    findByPk: jest.fn(),
  };
  return { User };
});
jest.mock('../../src/utils/password', () => ({
  hash: jest.fn(),
  compare: jest.fn(),
  dummyHash: jest.fn('dummy-hash'),
}));
jest.mock('../../src/utils/token', () => ({ sign: jest.fn() }));

const { register, login, me } = require('../../src/services/auth.service');
const { User } = require('../../src/models');
const { hash, compare, dummyHash } = require('../../src/utils/password');
const { sign } = require('../../src/utils/token');

beforeEach(() => jest.clearAllMocks());

describe('auth.service.register', () => {
  it('creates a player and returns the user without the hash', async () => {
    User.findOne.mockResolvedValue(null);
    hash.mockResolvedValue('hashed');
    User.create.mockResolvedValue({
      user_id: 7,
      school_id: '2024007',
      full_name: 'New User',
      email: 'new@example.com',
      role: 'player',
    });

    const user = await register({
      school_id: '2024007',
      full_name: 'New User',
      email: 'new@example.com',
      password: 'Secret1234',
    });

    expect(hash).toHaveBeenCalledWith('Secret1234');
    expect(User.create).toHaveBeenCalledWith(
      expect.objectContaining({ role: 'player', password_hash: 'hashed' })
    );
    expect(user.role).toBe('player');
  });

  it('rejects a duplicate school id with 409', async () => {
    User.findOne.mockResolvedValue({ school_id: '2024001' });
    await expect(
      register({ school_id: '2024001', full_name: 'X', email: 'x@x.com', password: 'Secret1234' })
    ).rejects.toMatchObject({ status: 409 });
  });

  it('rejects a weak password with 400', async () => {
    User.findOne.mockResolvedValue(null);
    await expect(
      register({ school_id: '2024007', full_name: 'X', email: 'x@x.com', password: 'weak' })
    ).rejects.toMatchObject({ status: 400 });
  });
});

describe('auth.service.login', () => {
  it('returns a token for valid credentials', async () => {
    const user = { user_id: 2, password_hash: 'hash', school_id: '2024002', role: 'player' };
    User.findForLogin.mockResolvedValue(user);
    compare.mockResolvedValue(true);
    sign.mockReturnValue('token-123');

    const result = await login({ school_id: '2024002', password: 'Secret1234' });
    expect(compare).toHaveBeenCalledWith('Secret1234', 'hash');
    expect(sign).toHaveBeenCalled();
    expect(result.token).toBe('token-123');
  });

  it('uses the dummy hash for unknown accounts and rejects', async () => {
    User.findForLogin.mockResolvedValue(null);
    dummyHash.mockReturnValue('dummy');
    compare.mockResolvedValue(false);
    await expect(
      login({ school_id: 'nosuch', password: 'Secret1234' })
    ).rejects.toMatchObject({ status: 401 });
    expect(compare).toHaveBeenCalledWith('Secret1234', 'dummy');
  });

  it('rejects a wrong password with 401', async () => {
    const user = { user_id: 2, password_hash: 'hash' };
    User.findForLogin.mockResolvedValue(user);
    compare.mockResolvedValue(false);
    await expect(login({ school_id: '2024002', password: 'wrong' })).rejects.toMatchObject({ status: 401 });
  });
});

describe('auth.service.me', () => {
  it('returns the account for a valid user id', async () => {
    User.findByPk.mockResolvedValue({
      user_id: 2, school_id: '2024002', full_name: 'Maria', email: 'm@x.com', role: 'player',
    });
    const user = await me(2);
    expect(user.school_id).toBe('2024002');
  });

  it('rejects with 401 when the account is missing', async () => {
    User.findByPk.mockResolvedValue(null);
    await expect(me(999)).rejects.toMatchObject({ status: 401 });
  });
});
