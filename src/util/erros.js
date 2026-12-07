class ErroApi extends Error {
  constructor(status, code, title, detail, errors) {
    super(detail);
    this.status = status;
    this.code = code;
    this.title = title;
    this.detail = detail;
    this.errors = errors;
  }
}

function problema(req, { status, code, title, detail, errors }) {
  const corpo = {
    type: `https://example.test/problemas/${code}`,
    title,
    status,
    detail,
    instance: req.originalUrl,
    code,
    correlation_id: req.correlationId,
  };
  if (errors) corpo.errors = errors;
  return corpo;
}

module.exports = { ErroApi, problema };