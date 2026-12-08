export const responseFormatter = (controllerFn) => {
    return async (req, res, next) => {
        const { statusCode = 200, message = "done", data, } = (await controllerFn(req, res, next)) || {};
        if (res.headersSent)
            return;
        return res.status(statusCode).json({ message, data });
    };
};
