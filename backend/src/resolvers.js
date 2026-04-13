const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Employee = require('./models/Employee');
const { signToken, getUserIdFromReq } = require('./auth');

const MAX_PICTURE_CHARS = 2_500_000;

function requireAuth(context) {
  if (!context.userId) {
    const err = new Error('Unauthorized');
    err.extensions = { code: 'UNAUTHENTICATED' };
    throw err;
  }
}

function mapUser(doc) {
  return {
    id: doc._id.toString(),
    username: doc.username,
    email: doc.email,
  };
}

function mapEmployee(doc) {
  if (!doc) return null;
  return {
    id: doc._id.toString(),
    firstName: doc.firstName,
    lastName: doc.lastName,
    email: doc.email,
    department: doc.department,
    position: doc.position,
    profilePicture: doc.profilePicture || null,
    createdAt: doc.createdAt ? doc.createdAt.toISOString() : null,
    updatedAt: doc.updatedAt ? doc.updatedAt.toISOString() : null,
  };
}

function buildEmployeeFilter(filter) {
  const q = {};
  if (!filter) return q;
  if (filter.department && String(filter.department).trim()) {
    q.department = new RegExp(filter.department.trim(), 'i');
  }
  if (filter.position && String(filter.position).trim()) {
    q.position = new RegExp(filter.position.trim(), 'i');
  }
  return q;
}

function validatePicture(pic) {
  if (pic == null || pic === '') return;
  const s = String(pic);
  if (s.length > MAX_PICTURE_CHARS) {
    const err = new Error('Profile picture is too large');
    err.extensions = { code: 'BAD_USER_INPUT' };
    throw err;
  }
  if (!s.startsWith('data:image/')) {
    const err = new Error('Profile picture must be a base64 data URL (image/*)');
    err.extensions = { code: 'BAD_USER_INPUT' };
    throw err;
  }
}

const resolvers = {
  Query: {
    async me(_, __, context) {
      requireAuth(context);
      const user = await User.findById(context.userId);
      return user ? mapUser(user) : null;
    },
    async employees(_, { filter }, context) {
      requireAuth(context);
      const mongoFilter = buildEmployeeFilter(filter);
      const list = await Employee.find(mongoFilter).sort({ createdAt: -1 });
      return list.map(mapEmployee);
    },
    async employee(_, { id }, context) {
      requireAuth(context);
      const doc = await Employee.findById(id);
      return mapEmployee(doc);
    },
    async searchEmployees(_, { department, position }, context) {
      requireAuth(context);
      const filter = {};
      if (department && String(department).trim()) {
        filter.department = new RegExp(department.trim(), 'i');
      }
      if (position && String(position).trim()) {
        filter.position = new RegExp(position.trim(), 'i');
      }
      const list = await Employee.find(filter).sort({ createdAt: -1 });
      return list.map(mapEmployee);
    },
  },
  Mutation: {
    async signup(_, { username, email, password }) {
      if (!password || password.length < 6) {
        const err = new Error('Password must be at least 6 characters');
        err.extensions = { code: 'BAD_USER_INPUT' };
        throw err;
      }
      const passwordHash = await bcrypt.hash(password, 10);
      const user = await User.create({ username, email, passwordHash });
      return {
        token: signToken(user._id),
        user: mapUser(user),
      };
    },
    async login(_, { username, password }) {
      const user = await User.findOne({
        $or: [{ username }, { email: username }],
      });
      if (!user) {
        const err = new Error('Invalid username or password');
        err.extensions = { code: 'UNAUTHENTICATED' };
        throw err;
      }
      const ok = await bcrypt.compare(password, user.passwordHash);
      if (!ok) {
        const err = new Error('Invalid username or password');
        err.extensions = { code: 'UNAUTHENTICATED' };
        throw err;
      }
      return {
        token: signToken(user._id),
        user: mapUser(user),
      };
    },
    async addEmployee(_, { input }, context) {
      requireAuth(context);
      validatePicture(input.profilePicture);
      const doc = await Employee.create({
        firstName: input.firstName,
        lastName: input.lastName,
        email: input.email,
        department: input.department,
        position: input.position,
        profilePicture: input.profilePicture || '',
        createdBy: context.userId,
      });
      return mapEmployee(doc);
    },
    async updateEmployee(_, { id, input }, context) {
      requireAuth(context);
      validatePicture(input.profilePicture);
      const doc = await Employee.findByIdAndUpdate(
        id,
        {
          firstName: input.firstName,
          lastName: input.lastName,
          email: input.email,
          department: input.department,
          position: input.position,
          ...(input.profilePicture !== undefined && input.profilePicture !== null
            ? { profilePicture: input.profilePicture }
            : {}),
        },
        { new: true, runValidators: true }
      );
      if (!doc) {
        const err = new Error('Employee not found');
        err.extensions = { code: 'NOT_FOUND' };
        throw err;
      }
      return mapEmployee(doc);
    },
    async deleteEmployee(_, { id }, context) {
      requireAuth(context);
      const result = await Employee.findByIdAndDelete(id);
      return !!result;
    },
  },
};

module.exports = { resolvers };
