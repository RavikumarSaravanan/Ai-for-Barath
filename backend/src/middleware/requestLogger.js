export const requestLogger = (req, res, next) => {
  const startTime = Date.now();
  
  // Log request
  console.log(`➡️  ${req.method} ${req.url}`, {
    timestamp: new Date().toISOString(),
    body: req.method !== 'GET' ? req.body : undefined
  });

  // Log response when finished
  res.on('finish', () => {
    const duration = Date.now() - startTime;
    console.log(`⬅️  ${req.method} ${req.url} - ${res.statusCode} (${duration}ms)`);
  });

  next();
};
