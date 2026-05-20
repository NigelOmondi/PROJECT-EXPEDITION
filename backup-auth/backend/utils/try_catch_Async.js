// Used to catch errors in async functions 
// and pass them to the error handling middleware
const tryCatchAsync = (fn) => {
    return (req, res, next) => {
        fn(req, res, next).catch(next);
    };
};

export default tryCatchAsync;