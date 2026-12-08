import { BadRequestException } from "../commen/types/exceptions.js";
export function validationMiddleware(schema) {
    return (req, res, next) => {
        const validatedData = schema.safeParse({
            body: req.body,
            params: req.params,
            query: req.query,
        });
        if (!validatedData.success) {
            throw new BadRequestException({
                cause: { issues: validatedData.error.issues },
            });
        }
        req.validatedData = validatedData.data;
        next();
    };
}
