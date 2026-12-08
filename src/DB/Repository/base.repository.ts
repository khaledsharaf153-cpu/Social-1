import type {
  AnyKeys,
  CreateOptions,
  DeleteResult,
  FlattenMaps,
  HydratedDocument,
  Model,
  MongooseBaseQueryOptions,
  MongooseUpdateQueryOptions,
  ProjectionType,
  QueryFilter,
  QueryOptions,
  Types,
  UpdateQuery,
  UpdateWriteOpResult,
} from "mongoose";

export abstract class DBRepository<T> {
  constructor(protected model: Model<T>) {}

  async createDoc({ docs }: { docs: AnyKeys<T> }): Promise<HydratedDocument<T>>;

  async createDoc({
    docs,
    options,
  }: {
    docs: AnyKeys<T>[];
    options?: CreateOptions;
  }): Promise<HydratedDocument<T>[]>;

  async createDoc({
    docs,
    options,
  }: {
    docs: AnyKeys<T>[];
    options?: CreateOptions;
  }): Promise<HydratedDocument<T>[] | HydratedDocument<T>> {
    return await this.model.create(docs as any, options);
  }

  async findOneDoc({
    filter,
    projection,
    options,
  }: {
    filter: QueryFilter<T>;
    projection?: ProjectionType<T>;
    options: QueryOptions<T> & { lean: true };
  }): Promise<FlattenMaps<T> | null>;

  async findOneDoc({
    filter,
    projection,
    options,
  }: {
    filter: QueryFilter<T>;
    projection?: ProjectionType<T>;
    options?: QueryOptions<T> & { lean?: false };
  }): Promise<HydratedDocument<T> | null>;

  async findOneDoc({
    filter,
    projection,
    options,
  }: {
    filter: QueryFilter<T>;
    projection?: ProjectionType<T>;
    options?: QueryOptions<T>;
  }): Promise<HydratedDocument<T> | null | FlattenMaps<T>> {
    return await this.model.findOne(filter, projection, options);
  }

  async findOneById({
    id,
    projection,
    options,
  }: {
    id: Types.ObjectId | string;
    projection?: ProjectionType<T>;
    options: QueryOptions<T> & { lean: true };
  }): Promise<FlattenMaps<T> | null>;

  async findOneById({
    id,
    projection,
    options,
  }: {
    id: Types.ObjectId | string;
    projection?: ProjectionType<T>;
    options?: QueryOptions<T> & { lean?: false };
  }): Promise<HydratedDocument<T> | null>;

  async findOneById({
    id,
    projection,
    options,
  }: {
    id: Types.ObjectId | string;
    projection?: ProjectionType<T>;
    options?: QueryOptions<T>;
  }): Promise<HydratedDocument<T> | null | FlattenMaps<T>> {
    return await this.model.findById(id, projection, options);
  }

  async findAndCountAll({
    filter,
    projection,
    options,
    pagination,
  }: {
    filter: QueryFilter<T>;
    projection?: ProjectionType<T>;
    options: QueryOptions<T> & { lean: true };
    pagination?: { limit: number; page: number };
  }): Promise<{ docs: FlattenMaps<T>[]; count: number } | []>;

  async findAndCountAll({
    filter,
    projection,
    options,
    pagination,
  }: {
    filter: QueryFilter<T>;
    projection?: ProjectionType<T>;
    options?: QueryOptions<T> & { lean?: false };
    pagination?: { limit: number; page: number };
  }): Promise<{ docs: HydratedDocument<T>[]; count: number } | []>;

  async findAndCountAll({
    filter,
    projection,
    options,
    pagination = { limit: 5, page: 1 },
  }: {
    filter: QueryFilter<T>;
    projection?: ProjectionType<T>;
    options?: QueryOptions<T>;
    pagination?: { limit: number; page: number };
  }): Promise<
    { docs: HydratedDocument<T>[] | FlattenMaps<T>[]; count: number } | []
  > {
    const query = this.model.find(filter, projection, options);

    if (pagination) {
      const { limit, page } = pagination;
      const skip = (page - 1) * limit;

      query.skip(skip);
      query.limit(limit);
    }

    return {
      docs: await query.exec(),
      count: await this.model.countDocuments(filter),
    };
  }

  async updateOneDoc({
    filter,
    update,
    options,
  }: {
    filter: QueryFilter<T>;
    update: UpdateQuery<T>;
    options?: MongooseUpdateQueryOptions<T> | null;
  }): Promise<UpdateWriteOpResult> {
    return await this.model.updateOne(filter, update, options);
  }

  async deleteOneDoc({
    filter,
    options,
  }: {
    filter: QueryFilter<T>;
    options?: MongooseBaseQueryOptions<T> | null;
  }): Promise<DeleteResult> {
    return await this.model.deleteOne(filter, options);
  }
}
