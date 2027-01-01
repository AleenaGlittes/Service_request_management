const jwt = require('jsonwebtoken');

const getJwtConfig = () => {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error('JWT_SECRET is not configured');
  }
  return {
    secret,
    expiresIn: process.env.JWT_EXPIRES_IN || '1d',
  };
};

const signToken = (payload) => {
  const { secret, expiresIn } = getJwtConfig();
  return jwt.sign(payload, secret, { expiresIn });
};

const verifyToken = (token) => {
  const { secret } = getJwtConfig();
  return jwt.verify(token, secret);
};

const getCookieMaxAgeMs = () => {
  const raw = process.env.JWT_EXPIRES_IN || '1d';
  const match = /^(\d+)([smhd])$/.exec(String(raw).trim());
  if (!match) {
    return 24 * 60 * 60 * 1000;
  }
  const value = Number(match[1]);
  const unit = match[2];
  const multipliers = {
    s: 1000,
    m: 60 * 1000,
    h: 60 * 60 * 1000,
    d: 24 * 60 * 60 * 1000,
  };
  return value * multipliers[unit];
};

const getCookieOptions = () => {
  const isProduction = process.env.NODE_ENV === 'production';
  return {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? 'strict' : 'lax',
    path: '/',
    maxAge: getCookieMaxAgeMs(),
  };
};

const getClearCookieOptions = () => {
  const isProduction = process.env.NODE_ENV === 'production';
  return {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? 'strict' : 'lax',
    path: '/',
  };
};

module.exports = {
  signToken,
  verifyToken,
  getCookieOptions,
  getClearCookieOptions,
};
