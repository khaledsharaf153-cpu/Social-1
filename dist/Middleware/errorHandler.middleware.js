export function GlobalErrorHandler(error, req, res, next) {
    res.status(error.statusCode || 500).json({
        errMsg: error.message,
        errStack: error.stack,
        extra: error.cause,
    });
}
