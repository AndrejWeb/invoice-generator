import jwt from 'jsonwebtoken';
import { User, IUser } from '../models/index.js';
import config from '../config/index.js';

export class AuthService {
  static generateToken(userId: string): string {
    return jwt.sign({ userId }, config.jwtSecret, {
      expiresIn: config.jwtExpiresIn,
    } as jwt.SignOptions);
  }

  static async register(data: { name: string; email: string; password: string }): Promise<{ user: IUser; token: string }> {
    const existing = await User.findOne({ email: data.email });
    if (existing) {
      throw Object.assign(new Error('Email already registered'), { statusCode: 409 });
    }

    const user = await User.create({
      name: data.name,
      email: data.email,
      password: data.password,
    });

    const token = this.generateToken(user._id.toString());
    return { user, token };
  }

  static async login(email: string, password: string): Promise<{ user: IUser; token: string }> {
    const user = await User.findOne({ email });
    if (!user) {
      throw Object.assign(new Error('Invalid email or password'), { statusCode: 401 });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      throw Object.assign(new Error('Invalid email or password'), { statusCode: 401 });
    }

    const token = this.generateToken(user._id.toString());
    return { user, token };
  }

  static async updateProfile(userId: string, data: Partial<IUser>): Promise<IUser> {
    const user = await User.findById(userId);
    if (!user) {
      throw Object.assign(new Error('User not found'), { statusCode: 404 });
    }

    const allowedFields = ['name', 'company', 'taxId', 'currency', 'invoicePrefix'] as const;
    for (const field of allowedFields) {
      if (data[field] !== undefined) {
        (user as any)[field] = data[field];
      }
    }

    await user.save();
    return user;
  }

  static async changePassword(userId: string, currentPassword: string, newPassword: string): Promise<void> {
    const user = await User.findById(userId);
    if (!user) {
      throw Object.assign(new Error('User not found'), { statusCode: 404 });
    }

    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) {
      throw Object.assign(new Error('Current password is incorrect'), { statusCode: 400 });
    }

    user.password = newPassword;
    await user.save();
  }
}
