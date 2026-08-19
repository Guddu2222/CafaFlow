import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';
import { env } from '../config/env.js';
import { UserRole, JWTPayload } from '../types/index.js';
import { ConflictError, NotFoundError, UnauthorizedError, BadRequestError } from '../utils/errors.js';
import { logger } from '../utils/logger.js';

export interface RegisterInput {
  name: string;
  email: string;
  password: string;
  role?: UserRole;
  phone?: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface UpdateProfileInput {
  name?: string;
  phone?: string;
  avatar?: string;
}

export class AuthService {
  private static generateToken(userId: string, email: string, role: UserRole): string {
    const payload: JWTPayload = { userId, email, role };
    return jwt.sign(payload, env.JWT_SECRET, {
      expiresIn: env.JWT_EXPIRES_IN as any,
    });
  }

  public static async register(input: RegisterInput) {
    const existingUser = await User.findOne({ email: input.email.toLowerCase() });
    if (existingUser) {
      throw new ConflictError('An account with this email address already exists');
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(input.password, salt);

    const user = await User.create({
      name: input.name,
      email: input.email.toLowerCase(),
      passwordHash,
      role: input.role || 'CUSTOMER',
      phone: input.phone || '',
      lastLoginAt: new Date(),
    });

    const token = this.generateToken(user._id.toString(), user.email, user.role);

    logger.info(`User registered successfully: ${user.email} (${user.role})`);

    const userObj = user.toJSON();

    return { user: userObj, token };
  }

  public static async login(input: LoginInput) {
    // Need passwordHash explicitly since select: false
    const user = await User.findOne({ email: input.email.toLowerCase() }).select('+passwordHash');

    if (!user) {
      throw new UnauthorizedError('Invalid email or password');
    }

    if (!user.isActive) {
      throw new UnauthorizedError('Your account has been deactivated. Please contact support.');
    }

    const isMatch = await bcrypt.compare(input.password, user.passwordHash);
    if (!isMatch) {
      throw new UnauthorizedError('Invalid email or password');
    }

    user.lastLoginAt = new Date();
    await user.save();

    const token = this.generateToken(user._id.toString(), user.email, user.role);

    logger.info(`User logged in: ${user.email} (${user.role})`);

    const userObj = user.toJSON();

    return { user: userObj, token };
  }

  public static async getUserById(userId: string) {
    const user = await User.findById(userId);
    if (!user) {
      throw new NotFoundError('User profile not found');
    }
    return user.toJSON();
  }

  public static async updateProfile(userId: string, updates: UpdateProfileInput) {
    const user = await User.findById(userId);
    if (!user) {
      throw new NotFoundError('User profile not found');
    }

    if (updates.name !== undefined) user.name = updates.name;
    if (updates.phone !== undefined) user.phone = updates.phone;
    if (updates.avatar !== undefined) user.avatar = updates.avatar;

    await user.save();

    logger.info(`Profile updated for user ID: ${userId}`);

    return user.toJSON();
  }

  public static async changePassword(userId: string, currentPassword: string, newPassword: string) {
    const user = await User.findById(userId).select('+passwordHash');
    if (!user) {
      throw new NotFoundError('User profile not found');
    }

    const isMatch = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!isMatch) {
      throw new BadRequestError('Current password is incorrect');
    }

    const salt = await bcrypt.genSalt(10);
    user.passwordHash = await bcrypt.hash(newPassword, salt);
    await user.save();

    logger.info(`Password changed successfully for user ID: ${userId}`);

    return { message: 'Password updated successfully' };
  }
}
