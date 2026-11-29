const Session = require('../models/Session');
const User = require('../models/User');
const Business = require('../models/Business');
const AppError = require('../utils/apiError');
const { hashToken } = require('../utils/password');

async function requireAuth(req, _res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    const [scheme, rawToken] = authHeader.split(' ');

    if (scheme !== 'Bearer' || !rawToken || !rawToken.trim()) {
      return next(
        new AppError('Authentication required. Please log in to access your store.', 401, 'UNAUTHORIZED')
      );
    }

    const tokenHash = hashToken(rawToken.trim());
    const session = await Session.findOne({
      tokenHash,
      expiresAt: { $gt: new Date() },
    }).lean();

    if (!session) {
      return next(
        new AppError('Your session has expired or is invalid. Please log in again.', 401, 'SESSION_INVALID')
      );
    }

    const [user, business] = await Promise.all([
      User.findById(session.userId).lean(),
      Business.findById(session.businessId).lean(),
    ]);

    if (!user || !business) {
      return next(
        new AppError('Account or store record no longer exists.', 401, 'ACCOUNT_NOT_FOUND')
      );
    }

    req.auth = {
      sessionId: session._id,
      tokenHash,
      userId: user._id,
      businessId: business._id,
      user,
      business,
    };

    return next();
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  requireAuth,
};
