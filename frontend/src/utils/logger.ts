import log from "loglevel";

const originalFactory = log.methodFactory;
log.methodFactory = function (methodName, logLevel, loggerName) {
  const rawMethod = originalFactory(methodName, logLevel, loggerName);
  return function (...messages) {
    const timestampIST = new Date().toLocaleString("en-IN", {
      timeZone: "Asia/Kolkata",
    });
    rawMethod(`[${timestampIST}]`, ...messages);
  };
};

log.setLevel("debug");

export default log;
