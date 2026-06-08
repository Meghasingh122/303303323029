const STORAGE_KEY = 'campus-notifications-logs';

const readLogs = () => {
  if (typeof window === 'undefined') {
    return [];
  }

  try {
    return JSON.parse(window.localStorage.getItem(STORAGE_KEY) || '[]');
  } catch {
    return [];
  }
};

const writeLogs = (logs) => {
  if (typeof window === 'undefined') {
    return;
  }

  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(logs.slice(-500)));
};

const formatMessage = (message, meta) => {
  if (meta === undefined) {
    return String(message);
  }

  if (typeof meta === 'string') {
    return `${String(message)} ${meta}`;
  }

  return `${String(message)} ${JSON.stringify(meta)}`;
};

const createLogEntry = (level, packageName, message, meta) => {
  const entry = {
    timestamp: new Date().toISOString(),
    stack: new Error().stack?.split('\n').slice(3, 6).join(' | ') || '',
    level,
    package: packageName,
    message: formatMessage(message, meta),
  };

  const logs = readLogs();
  logs.push(entry);
  writeLogs(logs);

  if (typeof console !== 'undefined') {
    const printer =
      level === 'error'
        ? console.error
        : level === 'warn'
          ? console.warn
          : level === 'debug'
            ? console.debug
            : console.info;

    printer(entry);
  }

  return entry;
};

const logger = {
  info: (packageName, message, meta) => createLogEntry('info', packageName, message, meta),
  warn: (packageName, message, meta) => createLogEntry('warn', packageName, message, meta),
  error: (packageName, message, meta) => createLogEntry('error', packageName, message, meta),
  debug: (packageName, message, meta) => createLogEntry('debug', packageName, message, meta),
  getLogs: () => readLogs(),
  clearLogs: () => writeLogs([]),
};

export default logger;
