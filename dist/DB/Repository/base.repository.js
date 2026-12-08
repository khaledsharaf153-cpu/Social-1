export class DBRepository {
    model;
    constructor(model) {
        this.model = model;
    }
    async createDoc({ docs, options, }) {
        return await this.model.create(docs, options);
    }
    async findOneDoc({ filter, projection, options, }) {
        return await this.model.findOne(filter, projection, options);
    }
    async findOneById({ id, projection, options, }) {
        return await this.model.findById(id, projection, options);
    }
    async findAndCountAll({ filter, projection, options, pagination = { limit: 5, page: 1 }, }) {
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
    async updateOneDoc({ filter, update, options, }) {
        return await this.model.updateOne(filter, update, options);
    }
    async deleteOneDoc({ filter, options, }) {
        return await this.model.deleteOne(filter, options);
    }
}
