import { Client, IClient } from '../models/index.js';

interface PaginationParams {
  page: number;
  limit: number;
  search?: string;
  sort?: string;
}

const ALLOWED_SORT_FIELDS = ['name', 'email', 'company', 'createdAt'];
const MAX_LIMIT = 100;

function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export class ClientService {
  static async list(userId: string, params: PaginationParams) {
    const { page, search, sort } = params;
    const limit = Math.min(Math.max(params.limit, 1), MAX_LIMIT);
    const query: any = { userId };

    if (search) {
      const safeSearch = escapeRegex(search);
      query.$or = [
        { name: { $regex: safeSearch, $options: 'i' } },
        { email: { $regex: safeSearch, $options: 'i' } },
        { company: { $regex: safeSearch, $options: 'i' } },
      ];
    }

    let sortObj: any = { createdAt: -1 };
    if (sort) {
      const sortDir = sort.startsWith('-') ? -1 : 1;
      const sortField = sort.replace(/^-/, '');
      if (ALLOWED_SORT_FIELDS.includes(sortField)) {
        sortObj = { [sortField]: sortDir };
      }
    }

    const total = await Client.countDocuments(query);
    const clients = await Client.find(query)
      .sort(sortObj)
      .skip((page - 1) * limit)
      .limit(limit);

    return {
      data: clients,
      meta: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    };
  }

  static async getById(userId: string, clientId: string): Promise<IClient> {
    const client = await Client.findOne({ _id: clientId, userId });
    if (!client) {
      throw Object.assign(new Error('Client not found'), { statusCode: 404 });
    }
    return client;
  }

  static async create(userId: string, data: Partial<IClient>): Promise<IClient> {
    const client = await Client.create({ ...data, userId });
    return client;
  }

  static async update(userId: string, clientId: string, data: Partial<IClient>): Promise<IClient> {
    const client = await Client.findOneAndUpdate(
      { _id: clientId, userId },
      { $set: data },
      { new: true, runValidators: true }
    );
    if (!client) {
      throw Object.assign(new Error('Client not found'), { statusCode: 404 });
    }
    return client;
  }

  static async delete(userId: string, clientId: string): Promise<void> {
    const client = await Client.findOneAndDelete({ _id: clientId, userId });
    if (!client) {
      throw Object.assign(new Error('Client not found'), { statusCode: 404 });
    }
  }
}
